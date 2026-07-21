import {
  DEFAULT_LESSON_SECTION_ORDER,
  SECTION_REGISTRY,
  createDefaultSectionSettings,
  isBlockAllowedInSection,
  validateSectionSettings,
  type ContentBlockType,
  type LessonSectionRecord,
  type LessonSectionType,
} from '@learnverse/content-engine';
import type {
  LessonSection as PrismaLessonSection,
  LessonSectionType as PrismaLessonSectionType,
  Prisma,
} from '@prisma/client';
import { prisma } from '../../config/database.js';
import { NotFoundError, ValidationError } from '../../lib/errors.js';
import { BLOCK_INCLUDE, serializeBlock } from './block-payload.repository.js';

/**
 * Lesson Section service — CRUD for the typed pedagogical sections that
 * compose every lesson (Course → Module → Lesson → Section → Blocks).
 * Section content is generic: nothing here knows about a specific course.
 */

type SectionWithBlocks = PrismaLessonSection & {
  blocks: Parameters<typeof serializeBlock>[0][];
};

const SECTION_INCLUDE = {
  blocks: { orderBy: { sortOrder: 'asc' as const }, include: BLOCK_INCLUDE },
};

function toJson<T>(value: T): Prisma.InputJsonValue {
  return value as unknown as Prisma.InputJsonValue;
}

function serializeSection(
  section: SectionWithBlocks,
  options?: { allowDraft?: boolean },
): LessonSectionRecord {
  const type = section.type as LessonSectionType;
  const storedSettings =
    section.settingsJson && typeof section.settingsJson === 'object'
      ? (section.settingsJson as Record<string, unknown>)
      : {};
  const blocks = options?.allowDraft
    ? section.blocks
    : section.blocks.filter((block) => block.status === 'published');
  return {
    id: section.id,
    lessonId: section.lessonId,
    type,
    title: section.title,
    description: section.description,
    status: section.status,
    sortOrder: section.sortOrder,
    // Merge over defaults so new settings keys are always present.
    settings: { ...createDefaultSectionSettings(type), ...storedSettings },
    blocks: blocks.map(serializeBlock),
    createdAt: section.createdAt.toISOString(),
    updatedAt: section.updatedAt.toISOString(),
  };
}

async function requireLesson(lessonId: string): Promise<void> {
  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId }, select: { id: true } });
  if (!lesson) throw new NotFoundError('Lesson', lessonId);
}

export async function listLessonSections(
  lessonId: string,
  options?: { allowDraft?: boolean },
): Promise<LessonSectionRecord[]> {
  await requireLesson(lessonId);
  const sections = await prisma.lessonSection.findMany({
    where: { lessonId },
    orderBy: { sortOrder: 'asc' },
    include: SECTION_INCLUDE,
  });
  return sections.map((section) => serializeSection(section, options));
}

export async function getSection(
  sectionId: string,
  options?: { allowDraft?: boolean },
): Promise<LessonSectionRecord> {
  const section = await prisma.lessonSection.findUnique({
    where: { id: sectionId },
    include: SECTION_INCLUDE,
  });
  if (!section) throw new NotFoundError('Lesson section', sectionId);
  if (!options?.allowDraft && section.status !== 'published') {
    throw new NotFoundError('Lesson section', sectionId);
  }
  return serializeSection(section, options);
}

export async function createSection(input: {
  lessonId: string;
  type: LessonSectionType;
  title?: string | null;
  description?: string | null;
  settings?: unknown;
  sortOrder?: number;
}): Promise<LessonSectionRecord> {
  await requireLesson(input.lessonId);

  const definition = SECTION_REGISTRY[input.type];
  if (definition.unique) {
    const existing = await prisma.lessonSection.findFirst({
      where: { lessonId: input.lessonId, type: input.type as PrismaLessonSectionType },
      select: { id: true },
    });
    if (existing) {
      throw new ValidationError(`Lesson already has a ${definition.label} section`);
    }
  }

  const settings = {
    ...createDefaultSectionSettings(input.type),
    ...(input.settings ? validateSectionSettings(input.type, input.settings) : {}),
  };

  const sortOrder =
    input.sortOrder ??
    (await prisma.lessonSection.count({ where: { lessonId: input.lessonId } }));

  const section = await prisma.lessonSection.create({
    data: {
      lessonId: input.lessonId,
      type: input.type as PrismaLessonSectionType,
      title: input.title ?? definition.label,
      description: input.description ?? null,
      settingsJson: toJson(settings),
      sortOrder,
    },
    include: SECTION_INCLUDE,
  });
  return serializeSection(section);
}

export async function updateSection(
  sectionId: string,
  input: {
    title?: string | null;
    description?: string | null;
    status?: 'draft' | 'published';
    settings?: unknown;
    sortOrder?: number;
  },
): Promise<LessonSectionRecord> {
  const existing = await prisma.lessonSection.findUnique({ where: { id: sectionId } });
  if (!existing) throw new NotFoundError('Lesson section', sectionId);

  const type = existing.type as LessonSectionType;
  let settingsJson: Prisma.InputJsonValue | undefined;
  if (input.settings !== undefined) {
    const patch = validateSectionSettings(type, input.settings);
    const current =
      existing.settingsJson && typeof existing.settingsJson === 'object'
        ? (existing.settingsJson as Record<string, unknown>)
        : {};
    settingsJson = toJson({ ...createDefaultSectionSettings(type), ...current, ...patch });
  }

  const section = await prisma.lessonSection.update({
    where: { id: sectionId },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(settingsJson !== undefined ? { settingsJson } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
    },
    include: SECTION_INCLUDE,
  });
  return serializeSection(section);
}

export async function deleteSection(sectionId: string): Promise<{ id: string }> {
  const existing = await prisma.lessonSection.findUnique({
    where: { id: sectionId },
    select: { id: true },
  });
  if (!existing) throw new NotFoundError('Lesson section', sectionId);
  // Blocks keep living in their topic; the FK is SET NULL on delete.
  await prisma.lessonSection.delete({ where: { id: sectionId } });
  return { id: sectionId };
}

export async function reorderSections(
  lessonId: string,
  items: Array<{ id: string; sortOrder: number }>,
): Promise<LessonSectionRecord[]> {
  await requireLesson(lessonId);
  await prisma.$transaction(
    items.map((item) =>
      prisma.lessonSection.update({
        where: { id: item.id },
        data: { sortOrder: item.sortOrder },
      }),
    ),
  );
  return listLessonSections(lessonId);
}

/** Attach a content block to a section (or detach with sectionId = null). */
export async function assignBlockToSection(input: {
  blockId: string;
  sectionId: string | null;
  sortOrder?: number;
}): Promise<{ blockId: string; sectionId: string | null }> {
  const block = await prisma.lessonContentBlock.findUnique({
    where: { id: input.blockId },
    select: { id: true, type: true },
  });
  if (!block) throw new NotFoundError('Content block', input.blockId);

  if (input.sectionId) {
    const section = await prisma.lessonSection.findUnique({
      where: { id: input.sectionId },
      select: { id: true, type: true },
    });
    if (!section) throw new NotFoundError('Lesson section', input.sectionId);
    const sectionType = section.type as LessonSectionType;
    if (!isBlockAllowedInSection(sectionType, block.type as ContentBlockType)) {
      throw new ValidationError(
        `Block type "${block.type}" is not allowed in a ${SECTION_REGISTRY[sectionType].label} section`,
      );
    }
  }

  await prisma.lessonContentBlock.update({
    where: { id: input.blockId },
    data: {
      sectionId: input.sectionId,
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
    },
  });
  return { blockId: input.blockId, sectionId: input.sectionId };
}

/**
 * Scaffold the default section skeleton for a lesson (one section per
 * canonical type, in pedagogical order). Existing sections are kept;
 * only missing types are created. No content is generated.
 */
export async function scaffoldLessonSections(lessonId: string): Promise<LessonSectionRecord[]> {
  await requireLesson(lessonId);
  const existing = await prisma.lessonSection.findMany({
    where: { lessonId },
    select: { type: true },
  });
  const existingTypes = new Set(existing.map((section) => section.type));

  let sortOrder = existing.length;
  for (const type of DEFAULT_LESSON_SECTION_ORDER) {
    if (existingTypes.has(type as PrismaLessonSectionType)) continue;
    await prisma.lessonSection.create({
      data: {
        lessonId,
        type: type as PrismaLessonSectionType,
        title: SECTION_REGISTRY[type].label,
        settingsJson: toJson(createDefaultSectionSettings(type)),
        sortOrder: sortOrder++,
      },
    });
  }
  return listLessonSections(lessonId);
}
