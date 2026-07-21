import { randomUUID } from 'node:crypto';
import { mkdir, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { MediaKind as PrismaMediaKind, Prisma } from '@prisma/client';
import type {
  MediaAssetListQuery,
  MediaAssetRecord,
  MediaFolderRecord,
  MediaKind,
} from '@learnverse/types';
import { env } from '../../config/env.js';
import { prisma } from '../../config/database.js';
import { ConflictError, NotFoundError, ValidationError } from '../../lib/errors.js';
import { buildSignedMediaContentUrl } from './media-signing.js';

const MIME_POLICY: Record<MediaKind, ReadonlySet<string>> = {
  image: new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  svg: new Set(['image/svg+xml']),
  animation: new Set(['image/gif', 'image/webp', 'application/json']),
  video: new Set(['video/mp4', 'video/webm']),
  icon: new Set(['image/svg+xml', 'image/png', 'image/webp']),
  pdf: new Set(['application/pdf']),
  attachment: new Set([
    'text/plain',
    'text/csv',
    'application/zip',
    'application/json',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  ]),
};

const SIZE_LIMITS: Record<MediaKind, number> = {
  image: 15 * 1024 * 1024,
  svg: 5 * 1024 * 1024,
  animation: 25 * 1024 * 1024,
  video: 100 * 1024 * 1024,
  icon: 5 * 1024 * 1024,
  pdf: 30 * 1024 * 1024,
  attachment: 50 * 1024 * 1024,
};

const STORAGE_ROOT = path.resolve(env.MEDIA_STORAGE_DIR);

function cleanFilename(filename: string) {
  const basename = path.basename(filename).replace(/[^\w.\- ()]/g, '_').trim();
  if (!basename || basename.length > 255) throw new ValidationError('Invalid filename');
  return basename;
}

function extensionFor(filename: string) {
  return path.extname(filename).toLowerCase().slice(0, 20);
}

function assertUpload(kind: MediaKind, mimeType: string, size: number) {
  if (!MIME_POLICY[kind]?.has(mimeType)) {
    throw new ValidationError(`${mimeType || 'Unknown file type'} is not allowed for ${kind}`);
  }
  if (size <= 0) throw new ValidationError('The uploaded file is empty');
  if (size > SIZE_LIMITS[kind]) {
    throw new ValidationError(`File exceeds the ${Math.round(SIZE_LIMITS[kind] / 1024 / 1024)} MB limit`);
  }
}

async function assertFolder(folderId: string | null | undefined) {
  if (!folderId) return;
  const folder = await prisma.mediaFolder.findUnique({ where: { id: folderId }, select: { id: true } });
  if (!folder) throw new NotFoundError('Media folder', folderId);
}

function serializeAsset(asset: {
  id: string;
  name: string;
  originalFilename: string;
  kind: PrismaMediaKind;
  mimeType: string;
  extension: string;
  sizeBytes: bigint;
  folderId: string | null;
  createdAt: Date;
  updatedAt: Date;
}): MediaAssetRecord {
  return {
    id: asset.id,
    name: asset.name,
    originalFilename: asset.originalFilename,
    kind: asset.kind,
    mimeType: asset.mimeType,
    extension: asset.extension,
    sizeBytes: Number(asset.sizeBytes),
    folderId: asset.folderId,
    contentUrl: buildSignedMediaContentUrl(asset.id),
    createdAt: asset.createdAt.toISOString(),
    updatedAt: asset.updatedAt.toISOString(),
  };
}

async function storeBuffer(buffer: Buffer, extension: string) {
  await mkdir(STORAGE_ROOT, { recursive: true });
  const storageKey = `${randomUUID()}${extension}`;
  const destination = path.join(STORAGE_ROOT, storageKey);
  const temporary = `${destination}.uploading`;
  await writeFile(temporary, buffer, { flag: 'wx' });
  await rename(temporary, destination);
  return storageKey;
}

async function removeStoredFile(storageKey: string) {
  await unlink(path.join(STORAGE_ROOT, path.basename(storageKey))).catch(() => undefined);
}

export async function listMediaAssets(query: MediaAssetListQuery) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(60, Math.max(1, Number(query.limit) || 24));
  const where: Prisma.MediaAssetWhereInput = {
    deletedAt: null,
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' } },
            { originalFilename: { contains: query.search, mode: 'insensitive' } },
          ],
        }
      : {}),
    ...(query.kind ? { kind: query.kind } : {}),
    ...(query.folderId === 'root'
      ? { folderId: null }
      : query.folderId
        ? { folderId: query.folderId }
        : {}),
  };
  const [items, total] = await prisma.$transaction([
    prisma.mediaAsset.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.mediaAsset.count({ where }),
  ]);
  return {
    items: items.map(serializeAsset),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getMediaAsset(assetId: string) {
  const asset = await prisma.mediaAsset.findFirst({ where: { id: assetId, deletedAt: null } });
  if (!asset) throw new NotFoundError('Media asset', assetId);
  return serializeAsset(asset);
}

export async function getMediaContent(assetId: string) {
  const asset = await prisma.mediaAsset.findFirst({ where: { id: assetId, deletedAt: null } });
  if (!asset) throw new NotFoundError('Media asset', assetId);
  return {
    path: path.join(STORAGE_ROOT, path.basename(asset.storageKey)),
    mimeType: asset.mimeType,
    filename: asset.originalFilename,
    sizeBytes: Number(asset.sizeBytes),
  };
}

export async function uploadMediaAsset(input: {
  filename: string;
  name?: string;
  kind: MediaKind;
  mimeType: string;
  folderId?: string | null;
  uploadedById: string;
  buffer: Buffer;
}) {
  const filename = cleanFilename(input.filename);
  assertUpload(input.kind, input.mimeType, input.buffer.byteLength);
  await assertFolder(input.folderId);
  const extension = extensionFor(filename);
  const storageKey = await storeBuffer(input.buffer, extension);
  try {
    const asset = await prisma.mediaAsset.create({
      data: {
        name: input.name?.trim() || path.basename(filename, extension),
        originalFilename: filename,
        kind: input.kind,
        mimeType: input.mimeType,
        extension,
        sizeBytes: BigInt(input.buffer.byteLength),
        storageKey,
        folderId: input.folderId || null,
        uploadedById: input.uploadedById,
      },
    });
    return serializeAsset(asset);
  } catch (error) {
    await removeStoredFile(storageKey);
    throw error;
  }
}

export async function replaceMediaAsset(
  assetId: string,
  input: {
    filename: string;
    mimeType: string;
    kind: MediaKind;
    buffer: Buffer;
  },
) {
  const current = await prisma.mediaAsset.findFirst({ where: { id: assetId, deletedAt: null } });
  if (!current) throw new NotFoundError('Media asset', assetId);
  const filename = cleanFilename(input.filename);
  assertUpload(input.kind, input.mimeType, input.buffer.byteLength);
  const extension = extensionFor(filename);
  const storageKey = await storeBuffer(input.buffer, extension);
  try {
    const updated = await prisma.mediaAsset.update({
      where: { id: assetId },
      data: {
        originalFilename: filename,
        kind: input.kind,
        mimeType: input.mimeType,
        extension,
        sizeBytes: BigInt(input.buffer.byteLength),
        storageKey,
      },
    });
    await removeStoredFile(current.storageKey);
    return serializeAsset(updated);
  } catch (error) {
    await removeStoredFile(storageKey);
    throw error;
  }
}

export async function updateMediaAsset(
  assetId: string,
  input: { name?: string; folderId?: string | null },
) {
  const current = await prisma.mediaAsset.findFirst({ where: { id: assetId, deletedAt: null } });
  if (!current) throw new NotFoundError('Media asset', assetId);
  if (input.folderId !== undefined) await assertFolder(input.folderId);
  const asset = await prisma.mediaAsset.update({
    where: { id: assetId },
    data: {
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.folderId !== undefined ? { folderId: input.folderId } : {}),
    },
  });
  return serializeAsset(asset);
}

export async function deleteMediaAsset(assetId: string) {
  const asset = await prisma.mediaAsset.findFirst({ where: { id: assetId, deletedAt: null } });
  if (!asset) throw new NotFoundError('Media asset', assetId);
  await prisma.mediaAsset.update({ where: { id: assetId }, data: { deletedAt: new Date() } });
  await removeStoredFile(asset.storageKey);
  return { id: assetId };
}

export async function listMediaFolders(): Promise<MediaFolderRecord[]> {
  const folders = await prisma.mediaFolder.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { assets: { where: { deletedAt: null } } } } },
  });
  return folders.map((folder) => ({
    id: folder.id,
    name: folder.name,
    parentId: folder.parentId,
    assetCount: folder._count.assets,
    createdAt: folder.createdAt.toISOString(),
    updatedAt: folder.updatedAt.toISOString(),
  }));
}

export async function createMediaFolder(input: {
  name: string;
  parentId?: string | null;
  createdById: string;
}) {
  await assertFolder(input.parentId);
  const name = input.name.trim();
  const duplicate = await prisma.mediaFolder.findFirst({
    where: { name: { equals: name, mode: 'insensitive' }, parentId: input.parentId || null },
  });
  if (duplicate) throw new ConflictError('A folder with this name already exists');
  return prisma.mediaFolder.create({
    data: { name, parentId: input.parentId || null, createdById: input.createdById },
  });
}

export async function updateMediaFolder(
  folderId: string,
  input: { name?: string; parentId?: string | null },
) {
  const folder = await prisma.mediaFolder.findUnique({ where: { id: folderId } });
  if (!folder) throw new NotFoundError('Media folder', folderId);
  if (input.parentId === folderId) throw new ValidationError('A folder cannot contain itself');
  if (input.parentId !== undefined) await assertFolder(input.parentId);
  return prisma.mediaFolder.update({
    where: { id: folderId },
    data: {
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.parentId !== undefined ? { parentId: input.parentId } : {}),
    },
  });
}

export async function deleteMediaFolder(folderId: string) {
  const folder = await prisma.mediaFolder.findUnique({
    where: { id: folderId },
    include: { _count: { select: { children: true } } },
  });
  if (!folder) throw new NotFoundError('Media folder', folderId);
  const activeAssets = await prisma.mediaAsset.count({ where: { folderId, deletedAt: null } });
  if (activeAssets > 0 || folder._count.children > 0) {
    throw new ConflictError('Move or delete the folder contents first');
  }
  await prisma.mediaFolder.delete({ where: { id: folderId } });
  return { id: folderId };
}
