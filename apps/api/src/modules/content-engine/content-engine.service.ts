import {
  BLOCK_DEFINITIONS,
  BLOCK_REGISTRY,
  type ContentBlockType,
  type ContentBlockPayloadMap,
  validateBlockPayload,
  createDefaultPayload,
} from '@learnverse/content-engine';
import { normalizeBlockType, payloadToLegacyFields } from '@learnverse/content-engine';
import type { ContentBlockType as PrismaContentBlockType, Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { NotFoundError } from '../../lib/errors.js';
import {
  BLOCK_INCLUDE,
  getBlockWithPayload,
  getBlocksForTopic,
  serializeBlock,
  upsertTypedPayload,
} from './block-payload.repository.js';

function toJson<T>(value: T): Prisma.InputJsonValue {
  return value as unknown as Prisma.InputJsonValue;
}

export function listBlockTypes() {
  return BLOCK_DEFINITIONS;
}

export function getBlockTypeSchema(type: string) {
  const normalized = normalizeBlockType(type);
  if (!BLOCK_REGISTRY[normalized as ContentBlockType]) {
    throw new NotFoundError('Block type', type);
  }
  return {
    type: normalized,
    definition: BLOCK_REGISTRY[normalized as ContentBlockType],
    defaultPayload: createDefaultPayload(normalized as ContentBlockType),
  };
}

export async function listBlocksByType(
  type: string,
  topicId: string,
  options?: { allowDraft?: boolean },
) {
  const normalized = normalizeBlockType(type) as ContentBlockType;
  const blocks = await prisma.lessonContentBlock.findMany({
    where: {
      topicId,
      type: normalized as PrismaContentBlockType,
      ...(options?.allowDraft ? {} : { status: 'published' }),
    },
    orderBy: { sortOrder: 'asc' },
    include: BLOCK_INCLUDE,
  });
  return blocks.map(serializeBlock);
}

export async function getBlock(blockId: string, options?: { allowDraft?: boolean }) {
  const block = await getBlockWithPayload(blockId);
  if (!block) throw new NotFoundError('Content block', blockId);
  if (!options?.allowDraft && block.status !== 'published') {
    throw new NotFoundError('Content block', blockId);
  }
  return serializeBlock(block);
}

export async function createBlock<T extends ContentBlockType>(
  type: T,
  input: {
    topicId: string;
    title?: string | null;
    payload: ContentBlockPayloadMap[T];
    sortOrder?: number;
    librarySourceId?: string | null;
    userId: string;
  },
) {
  const normalized = normalizeBlockType(type) as ContentBlockType;
  validateBlockPayload(normalized, input.payload);

  const topic = await prisma.topic.findUnique({ where: { id: input.topicId } });
  if (!topic) throw new NotFoundError('Topic', input.topicId);

  const sortOrder =
    input.sortOrder ??
    (await prisma.lessonContentBlock.count({ where: { topicId: input.topicId } }));

  const legacy = payloadToLegacyFields(normalized, input.payload, input.title);

  const block = await prisma.lessonContentBlock.create({
    data: {
      topicId: input.topicId,
      type: normalized as PrismaContentBlockType,
      status: 'draft',
      librarySourceId: input.librarySourceId,
      title: legacy.title,
      content: legacy.content,
      contentJson: legacy.contentJson as object | undefined,
      assetUrl: legacy.assetUrl,
      metadata: legacy.metadata as object | undefined,
      sortOrder,
    },
  });

  await upsertTypedPayload(block.id, normalized, input.payload);

  if (input.librarySourceId) {
    await prisma.reusableContentBlock.update({
      where: { id: input.librarySourceId },
      data: { usageCount: { increment: 1 } },
    });
  }

  const full = await getBlockWithPayload(block.id);
  return serializeBlock(full!);
}

export async function updateBlock<T extends ContentBlockType>(
  blockId: string,
  input: {
    title?: string | null;
    payload?: Partial<ContentBlockPayloadMap[T]>;
    sortOrder?: number;
    status?: 'draft' | 'published';
    userId: string;
  },
) {
  const existing = await getBlockWithPayload(blockId);
  if (!existing) throw new NotFoundError('Content block', blockId);

  const type = normalizeBlockType(existing.type) as ContentBlockType;
  const currentPayload = serializeBlock(existing).payload as ContentBlockPayloadMap[T];
  const mergedPayload = input.payload
    ? ({ ...currentPayload, ...input.payload } as ContentBlockPayloadMap[T])
    : currentPayload;

  if (input.payload) validateBlockPayload(type, mergedPayload);

  const legacy = payloadToLegacyFields(type, mergedPayload, input.title ?? existing.title);

  await prisma.lessonContentBlock.update({
    where: { id: blockId },
    data: {
      title: legacy.title,
      content: legacy.content,
      contentJson: legacy.contentJson as object | undefined,
      assetUrl: legacy.assetUrl,
      metadata: legacy.metadata as object | undefined,
      sortOrder: input.sortOrder,
      status: input.status,
    },
  });

  if (input.payload) {
    await upsertTypedPayload(blockId, type, mergedPayload);
  }

  const full = await getBlockWithPayload(blockId);
  return serializeBlock(full!);
}

export async function deleteBlock(blockId: string) {
  const block = await prisma.lessonContentBlock.findUnique({ where: { id: blockId } });
  if (!block) throw new NotFoundError('Content block', blockId);
  await prisma.lessonContentBlock.delete({ where: { id: blockId } });
  return { id: blockId };
}

export async function reorderBlocks(topicId: string, items: Array<{ id: string; sortOrder: number }>) {
  const topic = await prisma.topic.findUnique({ where: { id: topicId } });
  if (!topic) throw new NotFoundError('Topic', topicId);

  await prisma.$transaction(
    items.map((item) =>
      prisma.lessonContentBlock.update({
        where: { id: item.id },
        data: { sortOrder: item.sortOrder },
      }),
    ),
  );

  const blocks = await getBlocksForTopic(topicId);
  return blocks.map(serializeBlock);
}

export async function saveTopicBlocks(
  topicId: string,
  blocks: Array<{
    id?: string;
    type: ContentBlockType;
    title?: string | null;
    payload: unknown;
    sortOrder: number;
    status?: 'draft' | 'published';
  }>,
  userId: string,
) {
  const topic = await prisma.topic.findUnique({ where: { id: topicId } });
  if (!topic) throw new NotFoundError('Topic', topicId);

  const existing = await prisma.lessonContentBlock.findMany({ where: { topicId } });
  const incomingIds = new Set(blocks.filter((b) => b.id).map((b) => b.id!));
  const toDelete = existing.filter((b) => !incomingIds.has(b.id));

  await prisma.$transaction([
    ...toDelete.map((b) => prisma.lessonContentBlock.delete({ where: { id: b.id } })),
  ]);

  const results = [];
  for (const block of blocks) {
    const type = normalizeBlockType(block.type) as ContentBlockType;
    validateBlockPayload(type, block.payload);

    if (block.id && existing.some((e) => e.id === block.id)) {
      results.push(
        await updateBlock(block.id, {
          title: block.title,
          payload: block.payload as Partial<ContentBlockPayloadMap[typeof type]>,
          sortOrder: block.sortOrder,
          status: block.status,
          userId,
        }),
      );
    } else {
      results.push(
        await createBlock(type, {
          topicId,
          title: block.title,
          payload: block.payload as ContentBlockPayloadMap[typeof type],
          sortOrder: block.sortOrder,
          userId,
        }),
      );
    }
  }

  return results;
}

export async function createBlockVersion(blockId: string, userId: string, label?: string | null) {
  const block = await getBlock(blockId);
  const latest = await prisma.contentBlockVersion.findFirst({
    where: { contentBlockId: blockId },
    orderBy: { version: 'desc' },
  });
  const version = (latest?.version ?? 0) + 1;

  return prisma.contentBlockVersion.create({
    data: {
      contentBlockId: blockId,
      version,
      label: label ?? null,
      snapshotJson: toJson(block),
      createdById: userId,
    },
  });
}

export async function listBlockVersions(blockId: string) {
  return prisma.contentBlockVersion.findMany({
    where: { contentBlockId: blockId },
    orderBy: { version: 'desc' },
    select: { id: true, contentBlockId: true, version: true, label: true, createdById: true, createdAt: true },
  });
}

export async function restoreBlockVersion(blockId: string, versionId: string, userId: string) {
  const version = await prisma.contentBlockVersion.findFirst({
    where: { id: versionId, contentBlockId: blockId },
  });
  if (!version) throw new NotFoundError('Block version', versionId);

  const snapshot = version.snapshotJson as unknown as ReturnType<typeof serializeBlock>;
  return updateBlock(blockId, {
    title: snapshot.title,
    payload: snapshot.payload,
    status: snapshot.status,
    userId,
  });
}

// ─── Reusable Block Library ───────────────────────────────────────────────────

export async function listLibraryBlocks(type?: string) {
  const normalized = type ? normalizeBlockType(type) : undefined;
  const blocks = await prisma.reusableContentBlock.findMany({
    where: normalized ? { type: normalized as PrismaContentBlockType } : undefined,
    orderBy: { updatedAt: 'desc' },
  });
  return blocks.map((b) => ({
    id: b.id,
    type: normalizeBlockType(b.type),
    name: b.name,
    description: b.description,
    tags: b.tags,
    payload: b.payloadJson,
    usageCount: b.usageCount,
    createdById: b.createdById,
    createdAt: b.createdAt.toISOString(),
    updatedAt: b.updatedAt.toISOString(),
  }));
}

export async function createLibraryBlock(
  input: {
    type: ContentBlockType;
    name: string;
    description?: string | null;
    tags?: string[];
    payload: unknown;
  },
  userId: string,
) {
  const type = normalizeBlockType(input.type) as ContentBlockType;
  validateBlockPayload(type, input.payload);

  const block = await prisma.reusableContentBlock.create({
    data: {
      type: type as PrismaContentBlockType,
      name: input.name,
      description: input.description,
      tags: input.tags ?? [],
      payloadJson: input.payload as object,
      createdById: userId,
    },
  });

  return {
    id: block.id,
    type,
    name: block.name,
    description: block.description,
    tags: block.tags,
    payload: block.payloadJson,
    usageCount: block.usageCount,
    createdById: block.createdById,
    createdAt: block.createdAt.toISOString(),
    updatedAt: block.updatedAt.toISOString(),
  };
}

export async function updateLibraryBlock(
  id: string,
  input: { name?: string; description?: string | null; tags?: string[]; payload?: unknown },
) {
  const existing = await prisma.reusableContentBlock.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Reusable block', id);

  if (input.payload) {
    validateBlockPayload(normalizeBlockType(existing.type) as ContentBlockType, input.payload);
  }

  const block = await prisma.reusableContentBlock.update({
    where: { id },
    data: {
      name: input.name,
      description: input.description,
      tags: input.tags,
      payloadJson: input.payload as object | undefined,
    },
  });

  return {
    id: block.id,
    type: normalizeBlockType(block.type),
    name: block.name,
    description: block.description,
    tags: block.tags,
    payload: block.payloadJson,
    usageCount: block.usageCount,
    createdById: block.createdById,
    createdAt: block.createdAt.toISOString(),
    updatedAt: block.updatedAt.toISOString(),
  };
}

export async function deleteLibraryBlock(id: string) {
  const block = await prisma.reusableContentBlock.findUnique({ where: { id } });
  if (!block) throw new NotFoundError('Reusable block', id);
  await prisma.reusableContentBlock.delete({ where: { id } });
  return { id };
}

export async function cloneLibraryBlockToTopic(
  libraryId: string,
  topicId: string,
  userId: string,
  sortOrder?: number,
) {
  const library = await prisma.reusableContentBlock.findUnique({ where: { id: libraryId } });
  if (!library) throw new NotFoundError('Reusable block', libraryId);

  const type = normalizeBlockType(library.type) as ContentBlockType;
  return createBlock(type, {
    topicId,
    title: library.name,
    payload: library.payloadJson as ContentBlockPayloadMap[typeof type],
    sortOrder,
    librarySourceId: libraryId,
    userId,
  });
}

export async function autosaveLessonBlocks(
  lessonId: string,
  userId: string,
  payload: { blocks: unknown[]; topicId: string },
) {
  await prisma.lessonCmsAutosave.upsert({
    where: { lessonId_userId: { lessonId, userId } },
    create: { lessonId, userId, payloadJson: toJson(payload) },
    update: { payloadJson: toJson(payload) },
  });
  return { savedAt: new Date().toISOString() };
}

export async function publishBlocks(topicId: string) {
  await prisma.lessonContentBlock.updateMany({
    where: { topicId, status: 'draft' },
    data: { status: 'published' },
  });
  const blocks = await getBlocksForTopic(topicId);
  return blocks.map(serializeBlock);
}

export async function unpublishBlocks(topicId: string) {
  await prisma.lessonContentBlock.updateMany({
    where: { topicId, status: 'published' },
    data: { status: 'draft' },
  });
  const blocks = await getBlocksForTopic(topicId);
  return blocks.map(serializeBlock);
}
