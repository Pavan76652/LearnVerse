import {
  buildPythonLessonBlocks,
  getLessonTemplate,
  listLessonTemplates,
  type PythonLessonTemplateContext,
} from '@learnverse/lesson-templates';
import {
  normalizeBlockType,
  payloadToLegacyFields,
  validateBlockPayload,
  type ContentBlockType,
  type ContentBlockPayloadMap,
} from '@learnverse/content-engine';
import type { ContentBlockType as PrismaContentBlockType, LessonBlockKey, Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { NotFoundError, ValidationError } from '../../lib/errors.js';
import { upsertTypedPayload } from '../content-engine/block-payload.repository.js';

function toJson<T>(value: T): Prisma.InputJsonValue {
  return value as unknown as Prisma.InputJsonValue;
}

export function getTemplates() {
  return listLessonTemplates();
}

export function getTemplate(templateId: string) {
  const template = getLessonTemplate(templateId);
  if (!template) throw new NotFoundError('Lesson template', templateId);
  return template;
}

async function ensureMainTopic(lessonId: string): Promise<string> {
  let topic = await prisma.topic.findFirst({
    where: { lessonId },
    orderBy: { sortOrder: 'asc' },
  });
  if (!topic) {
    topic = await prisma.topic.create({
      data: { lessonId, title: 'Main content', sortOrder: 0 },
    });
  }
  return topic.id;
}

async function createTemplateBlock(
  topicId: string,
  blockKey: LessonBlockKey,
  type: ContentBlockType,
  title: string,
  payload: ContentBlockPayloadMap[ContentBlockType],
  sortOrder: number,
): Promise<string> {
  const normalized = normalizeBlockType(type) as ContentBlockType;
  validateBlockPayload(normalized, payload);

  const legacy = payloadToLegacyFields(normalized, payload, title);

  const block = await prisma.lessonContentBlock.create({
    data: {
      topicId,
      blockKey,
      type: normalized as PrismaContentBlockType,
      status: 'draft',
      title: legacy.title,
      content: legacy.content,
      contentJson: legacy.contentJson as object | undefined,
      assetUrl: legacy.assetUrl,
      metadata: toJson({ templateScaffold: true, ...(legacy.metadata as object) }),
      sortOrder,
    },
  });

  await upsertTypedPayload(block.id, normalized, payload);
  return block.id;
}

export async function applyPythonLessonTemplate(
  lessonId: string,
  options: { force?: boolean } = {},
): Promise<{ lessonId: string; blocksCreated: number; topicId: string }> {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: {
      chapter: {
        select: {
          title: true,
          module: { select: { title: true, course: { select: { slug: true } } } },
        },
      },
    },
  });
  if (!lesson) throw new NotFoundError('Lesson', lessonId);

  const topicId = await ensureMainTopic(lessonId);

  const existingCount = await prisma.lessonContentBlock.count({ where: { topicId } });
  if (existingCount > 0 && !options.force) {
    throw new ValidationError('Lesson already has content blocks. Use force=true to replace.');
  }

  if (options.force && existingCount > 0) {
    await prisma.lessonContentBlock.deleteMany({ where: { topicId } });
  }

  // Premium Module 1 Lesson 1 display title
  if (
    lesson.slug === 'introduction-what-is-python-and-why-learn-it' ||
    lesson.title === 'What is Python and Why Learn It'
  ) {
    await prisma.lesson.update({
      where: { id: lessonId },
      data: {
        title: 'Introduction to Python',
        summary:
          'Absolute beginners: what Python is, why it matters, and your first running program (20-30 min).',
        estimatedMinutes: 25,
      },
    });
  }

  const nextLesson = await prisma.lesson.findFirst({
    where: {
      chapterId: lesson.chapterId,
      sortOrder: { gt: lesson.sortOrder },
    },
    orderBy: { sortOrder: 'asc' },
    select: { title: true },
  });

  const ctx: PythonLessonTemplateContext = {
    lessonTitle: lesson.title,
    lessonSlug: lesson.slug,
    moduleTitle: lesson.chapter.module.title,
    chapterTitle: lesson.chapter.title,
    learningObjectives: lesson.learningObjectives,
    prerequisites: lesson.prerequisites,
    nextLessonTitle: nextLesson?.title ?? null,
  };

  const specs = buildPythonLessonBlocks(ctx);
  let sortOrder = 0;
  for (const spec of specs) {
    await createTemplateBlock(
      topicId,
      spec.blockKey as LessonBlockKey,
      spec.type,
      spec.title,
      spec.payload as ContentBlockPayloadMap[ContentBlockType],
      sortOrder,
    );
    sortOrder += 1;
  }

  return { lessonId, blocksCreated: specs.length, topicId };
}

export async function applyPythonTemplateToCourse(
  courseSlug: string,
  options: { force?: boolean } = {},
): Promise<{ courseSlug: string; lessonsProcessed: number; blocksCreated: number }> {
  const course = await prisma.course.findFirst({
    where: { slug: courseSlug, deletedAt: null },
    include: {
      modules: {
        orderBy: { sortOrder: 'asc' },
        include: {
          chapters: {
            orderBy: { sortOrder: 'asc' },
            include: { lessons: { orderBy: { sortOrder: 'asc' }, select: { id: true } } },
          },
        },
      },
    },
  });
  if (!course) throw new NotFoundError('Course', courseSlug);

  const lessonIds = course.modules.flatMap((m) => m.chapters.flatMap((c) => c.lessons.map((l) => l.id)));

  let blocksCreated = 0;
  for (const lessonId of lessonIds) {
    try {
      const result = await applyPythonLessonTemplate(lessonId, options);
      blocksCreated += result.blocksCreated;
    } catch (error) {
      if (error instanceof ValidationError && !options.force) continue;
      throw error;
    }
  }

  return { courseSlug, lessonsProcessed: lessonIds.length, blocksCreated };
}

export async function getLessonTemplateStatus(lessonId: string) {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: {
      topics: {
        include: {
          contentBlocks: { select: { id: true, blockKey: true, type: true, status: true, sortOrder: true } },
        },
      },
    },
  });
  if (!lesson) throw new NotFoundError('Lesson', lessonId);

  const blocks = lesson.topics.flatMap((t) => t.contentBlocks);
  const template = getLessonTemplate('python-standard')!;

  return {
    lessonId,
    lessonTitle: lesson.title,
    templateId: 'python-standard',
    hasTemplate: blocks.length > 0,
    blockCount: blocks.length,
    expectedBlockCount: template.sectionCount + 1,
    blocks: blocks.sort((a, b) => a.sortOrder - b.sortOrder),
    missingBlockKeys: template.blockKeyOrder.filter(
      (key) => !blocks.some((b) => b.blockKey === key),
    ),
  };
}
