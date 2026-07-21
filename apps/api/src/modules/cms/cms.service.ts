import type { ContentBlockType, LessonBlockKey, Prisma } from '@prisma/client';
import type { CourseStatus } from '@learnverse/types';
import { prisma } from '../../config/database.js';
import { ConflictError, NotFoundError, ValidationError } from '../../lib/errors.js';

type ReorderEntity =
  | 'module'
  | 'chapter'
  | 'lesson'
  | 'topic'
  | 'content_block'
  | 'quiz_question'
  | 'quiz_option';

async function assertCourse(courseId: string) {
  const course = await prisma.course.findFirst({
    where: { id: courseId, deletedAt: null },
    select: { id: true },
  });
  if (!course) throw new NotFoundError('Course', courseId);
}

async function assertLesson(lessonId: string) {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: { id: true },
  });
  if (!lesson) throw new NotFoundError('Lesson', lessonId);
}

async function getLessonCourseId(lessonId: string): Promise<string> {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: {
      chapter: { select: { module: { select: { courseId: true } } } },
    },
  });
  if (!lesson) throw new NotFoundError('Lesson', lessonId);
  return lesson.chapter.module.courseId;
}

async function buildLessonSnapshot(lessonId: string) {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: {
      topics: {
        orderBy: { sortOrder: 'asc' },
        include: { contentBlocks: { orderBy: { sortOrder: 'asc' } } },
      },
      quizzes: {
        orderBy: { sortOrder: 'asc' },
        include: {
          questions: {
            orderBy: { sortOrder: 'asc' },
            include: { options: { orderBy: { sortOrder: 'asc' } } },
          },
        },
      },
    },
  });
  if (!lesson) throw new NotFoundError('Lesson', lessonId);
  return lesson;
}

export async function searchCms(query: string, limit: number) {
  const [courses, lessons] = await Promise.all([
    prisma.course.findMany({
      where: {
        deletedAt: null,
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { slug: { contains: query, mode: 'insensitive' } },
          { tags: { has: query } },
        ],
      },
      take: limit,
      select: { id: true, slug: true, title: true, status: true, tags: true },
    }),
    prisma.lesson.findMany({
      where: {
        title: { contains: query, mode: 'insensitive' },
      },
      take: limit,
      select: {
        id: true,
        title: true,
        publishStatus: true,
        chapter: {
          select: {
            module: {
              select: { course: { select: { id: true, title: true } } },
            },
          },
        },
      },
    }),
  ]);

  return {
    courses,
    lessons: lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      courseId: lesson.chapter.module.course.id,
      courseTitle: lesson.chapter.module.course.title,
      publishStatus: lesson.publishStatus,
    })),
  };
}

export async function listCategories() {
  return prisma.category.findMany({ orderBy: { name: 'asc' } });
}

export async function createCategory(input: {
  slug: string;
  name: string;
  description?: string;
  parentId?: string;
}) {
  const exists = await prisma.category.findUnique({ where: { slug: input.slug } });
  if (exists) throw new ConflictError('Category slug is already in use');
  return prisma.category.create({ data: input });
}

export async function updateCategory(
  categoryId: string,
  input: { slug?: string; name?: string; description?: string; parentId?: string | null },
) {
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) throw new NotFoundError('Category', categoryId);
  if (input.slug && input.slug !== category.slug) {
    const exists = await prisma.category.findUnique({ where: { slug: input.slug } });
    if (exists) throw new ConflictError('Category slug is already in use');
  }
  return prisma.category.update({ where: { id: categoryId }, data: input });
}

export async function deleteCategory(categoryId: string) {
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) throw new NotFoundError('Category', categoryId);
  await prisma.course.updateMany({ where: { categoryId }, data: { categoryId: null } });
  return prisma.category.delete({ where: { id: categoryId } });
}

export async function getCourseWorkspace(courseId: string) {
  const course = await prisma.course.findFirst({
    where: { id: courseId, deletedAt: null },
    include: {
      category: true,
      prerequisites: { select: { prerequisiteCourseId: true } },
      modules: {
        orderBy: { sortOrder: 'asc' },
        include: {
          chapters: {
            orderBy: { sortOrder: 'asc' },
            include: {
              lessons: {
                orderBy: { sortOrder: 'asc' },
                select: {
                  id: true,
                  chapterId: true,
                  slug: true,
                  title: true,
                  summary: true,
                  estimatedMinutes: true,
                  publishStatus: true,
                  sortOrder: true,
                  sections: {
                    orderBy: { sortOrder: 'asc' },
                    select: {
                      id: true,
                      lessonId: true,
                      type: true,
                      title: true,
                      status: true,
                      sortOrder: true,
                      _count: { select: { blocks: true } },
                    },
                  },
                },
              },
            },
          },
        },
      },
      assignments: true,
      miniProjects: true,
      capstoneProjects: true,
      flashcardSets: { include: { flashcards: { orderBy: { sortOrder: 'asc' } } } },
      certificateTemplates: { orderBy: { createdAt: 'desc' } },
    },
  });
  if (!course) throw new NotFoundError('Course', courseId);

  const { prerequisites, ...rest } = course;
  return {
    ...rest,
    modules: rest.modules.map((module) => ({
      ...module,
      chapters: module.chapters.map((chapter) => ({
        ...chapter,
        lessons: chapter.lessons.map((lesson) => ({
          ...lesson,
          sections: lesson.sections.map(({ _count, ...section }) => ({
            ...section,
            blockCount: _count.blocks,
          })),
        })),
      })),
    })),
    prerequisiteCourseIds: prerequisites.map((item) => item.prerequisiteCourseId),
  };
}

export async function updateCmsCourse(
  courseId: string,
  userId: string,
  input: {
    title?: string;
    subtitle?: string | null;
    description?: string | null;
    coverImageUrl?: string | null;
    status?: CourseStatus;
    estimatedMinutes?: number;
    difficulty?: 'beginner' | 'intermediate' | 'advanced' | 'expert' | null;
    tags?: string[];
    learningObjectives?: string[];
    categoryId?: string | null;
    prerequisiteCourseIds?: string[];
  },
) {
  await assertCourse(courseId);

  if (input.prerequisiteCourseIds) {
    if (input.prerequisiteCourseIds.includes(courseId)) {
      throw new ValidationError('A course cannot be its own prerequisite');
    }
    await prisma.$transaction([
      prisma.coursePrerequisite.deleteMany({ where: { courseId } }),
      prisma.coursePrerequisite.createMany({
        data: input.prerequisiteCourseIds.map((prerequisiteCourseId) => ({
          courseId,
          prerequisiteCourseId,
        })),
        skipDuplicates: true,
      }),
    ]);
  }

  return prisma.course.update({
    where: { id: courseId },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.subtitle !== undefined ? { subtitle: input.subtitle } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.coverImageUrl !== undefined ? { coverImageUrl: input.coverImageUrl } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.estimatedMinutes !== undefined ? { estimatedMinutes: input.estimatedMinutes } : {}),
      ...(input.difficulty !== undefined ? { difficulty: input.difficulty } : {}),
      ...(input.tags !== undefined ? { tags: input.tags } : {}),
      ...(input.learningObjectives !== undefined
        ? { learningObjectives: input.learningObjectives }
        : {}),
      ...(input.categoryId !== undefined ? { categoryId: input.categoryId } : {}),
      publishedAt: input.status === 'published' ? new Date() : undefined,
      updatedById: userId,
    },
  });
}

export async function publishCourse(courseId: string, userId: string) {
  return updateCmsCourse(courseId, userId, { status: 'published' });
}

export async function unpublishCourse(courseId: string, userId: string) {
  return updateCmsCourse(courseId, userId, { status: 'draft' });
}

export async function getLessonBuilder(lessonId: string, userId: string) {
  const courseId = await getLessonCourseId(lessonId);
  const lesson = await buildLessonSnapshot(lessonId);
  const autosave = await prisma.lessonCmsAutosave.findUnique({
    where: { lessonId_userId: { lessonId, userId } },
  });

  return {
    courseId,
    lesson,
    autosave: autosave
      ? { payloadJson: autosave.payloadJson, updatedAt: autosave.updatedAt }
      : null,
  };
}

export async function updateLessonCms(
  lessonId: string,
  input: {
    slug?: string;
    title?: string;
    summary?: string | null;
    estimatedMinutes?: number;
    revisionEnabled?: boolean;
    learningObjectives?: string[];
    prerequisites?: string[];
    publishStatus?: 'draft' | 'published';
  },
) {
  await assertLesson(lessonId);
  return prisma.lesson.update({
    where: { id: lessonId },
    data: {
      ...input,
      publishedAt: input.publishStatus === 'published' ? new Date() : undefined,
    },
  });
}

export async function saveLessonBlocks(
  lessonId: string,
  userId: string,
  input: {
    topicId: string;
    blocks: Array<{
      id?: string;
      type: ContentBlockType;
      blockKey?: string | null;
      title?: string | null;
      content?: string | null;
      contentJson?: unknown | null;
      assetUrl?: string | null;
      metadata?: unknown | null;
      sortOrder: number;
    }>;
  },
) {
  await assertLesson(lessonId);
  const topic = await prisma.topic.findFirst({
    where: { id: input.topicId, lessonId },
    select: { id: true },
  });
  if (!topic) throw new NotFoundError('Topic', input.topicId);

  const existing = await prisma.lessonContentBlock.findMany({
    where: { topicId: input.topicId },
    select: { id: true },
  });
  const incomingIds = new Set(input.blocks.map((block) => block.id).filter(Boolean) as string[]);
  const toDelete = existing.filter((block) => !incomingIds.has(block.id)).map((block) => block.id);

  await prisma.$transaction(async (tx) => {
    if (toDelete.length > 0) {
      await tx.lessonContentBlock.deleteMany({ where: { id: { in: toDelete } } });
    }

    for (const block of input.blocks) {
      const data = {
        type: block.type,
        blockKey: (block.blockKey as LessonBlockKey | null | undefined) ?? null,
        title: block.title ?? null,
        content: block.content ?? null,
        contentJson: (block.contentJson ?? null) as Prisma.InputJsonValue,
        assetUrl: block.assetUrl ?? null,
        metadata: (block.metadata ?? null) as Prisma.InputJsonValue,
        sortOrder: block.sortOrder,
      };

      if (block.id) {
        await tx.lessonContentBlock.update({ where: { id: block.id }, data });
      } else {
        await tx.lessonContentBlock.create({
          data: { topicId: input.topicId, ...data },
        });
      }
    }

    const latest = await tx.lessonContentVersion.aggregate({
      where: { lessonId },
      _max: { version: true },
    });
    const nextVersion = (latest._max.version ?? 0) + 1;
    const snapshot = await buildLessonSnapshot(lessonId);
    await tx.lessonContentVersion.create({
      data: {
        lessonId,
        version: nextVersion,
        snapshotJson: snapshot as unknown as Prisma.InputJsonValue,
        label: `Autosave v${nextVersion}`,
        createdById: userId,
      },
    });
  });

  await prisma.lessonCmsAutosave.deleteMany({ where: { lessonId, userId } });

  return prisma.topic.findUnique({
    where: { id: input.topicId },
    include: { contentBlocks: { orderBy: { sortOrder: 'asc' } } },
  });
}

export async function saveLessonAutosave(
  lessonId: string,
  userId: string,
  payloadJson: unknown,
) {
  await assertLesson(lessonId);
  return prisma.lessonCmsAutosave.upsert({
    where: { lessonId_userId: { lessonId, userId } },
    update: { payloadJson: payloadJson as Prisma.InputJsonValue },
    create: {
      lessonId,
      userId,
      payloadJson: payloadJson as Prisma.InputJsonValue,
    },
  });
}

export async function getLessonAutosave(lessonId: string, userId: string) {
  return prisma.lessonCmsAutosave.findUnique({
    where: { lessonId_userId: { lessonId, userId } },
  });
}

export async function publishLesson(lessonId: string) {
  return updateLessonCms(lessonId, { publishStatus: 'published' });
}

export async function unpublishLesson(lessonId: string) {
  return updateLessonCms(lessonId, { publishStatus: 'draft' });
}

export async function listLessonVersions(lessonId: string) {
  await assertLesson(lessonId);
  return prisma.lessonContentVersion.findMany({
    where: { lessonId },
    orderBy: { version: 'desc' },
    select: {
      id: true,
      lessonId: true,
      version: true,
      label: true,
      createdById: true,
      createdAt: true,
    },
  });
}

export async function createLessonVersion(lessonId: string, userId: string, label?: string) {
  await assertLesson(lessonId);
  const snapshot = await buildLessonSnapshot(lessonId);
  const latest = await prisma.lessonContentVersion.aggregate({
    where: { lessonId },
    _max: { version: true },
  });
  const version = (latest._max.version ?? 0) + 1;
  return prisma.lessonContentVersion.create({
    data: {
      lessonId,
      version,
      snapshotJson: snapshot as unknown as Prisma.InputJsonValue,
      label: label ?? `Version ${version}`,
      createdById: userId,
    },
  });
}

export async function restoreLessonVersion(lessonId: string, versionId: string, userId: string) {
  await assertLesson(lessonId);
  const version = await prisma.lessonContentVersion.findFirst({
    where: { id: versionId, lessonId },
  });
  if (!version) throw new NotFoundError('LessonContentVersion', versionId);

  const snapshot = version.snapshotJson as {
    topics?: Array<{
      id: string;
      title: string;
      description: string | null;
      sortOrder: number;
      contentBlocks?: Array<{
        type: ContentBlockType;
        blockKey: LessonBlockKey | null;
        title: string | null;
        content: string | null;
        contentJson: unknown;
        assetUrl: string | null;
        metadata: unknown;
        sortOrder: number;
      }>;
    }>;
    title?: string;
    summary?: string | null;
    learningObjectives?: string[];
    prerequisites?: string[];
  };

  await prisma.$transaction(async (tx) => {
    if (snapshot.title || snapshot.summary || snapshot.learningObjectives || snapshot.prerequisites) {
      await tx.lesson.update({
        where: { id: lessonId },
        data: {
          ...(snapshot.title ? { title: snapshot.title } : {}),
          ...(snapshot.summary !== undefined ? { summary: snapshot.summary } : {}),
          ...(snapshot.learningObjectives ? { learningObjectives: snapshot.learningObjectives } : {}),
          ...(snapshot.prerequisites ? { prerequisites: snapshot.prerequisites } : {}),
        },
      });
    }

    for (const topic of snapshot.topics ?? []) {
      await tx.topic.update({
        where: { id: topic.id },
        data: { title: topic.title, description: topic.description, sortOrder: topic.sortOrder },
      });
      await tx.lessonContentBlock.deleteMany({ where: { topicId: topic.id } });
      for (const block of topic.contentBlocks ?? []) {
        await tx.lessonContentBlock.create({
          data: {
            topicId: topic.id,
            type: block.type,
            blockKey: block.blockKey,
            title: block.title,
            content: block.content,
            contentJson: block.contentJson as Prisma.InputJsonValue,
            assetUrl: block.assetUrl,
            metadata: block.metadata as Prisma.InputJsonValue,
            sortOrder: block.sortOrder,
          },
        });
      }
    }
  });

  await createLessonVersion(lessonId, userId, `Restored from v${version.version}`);
  return buildLessonSnapshot(lessonId);
}

export async function reorderEntities(entity: ReorderEntity, items: Array<{ id: string; sortOrder: number }>) {
  const updates = items.map((item) => {
    switch (entity) {
      case 'module':
        return prisma.courseModule.update({ where: { id: item.id }, data: { sortOrder: item.sortOrder } });
      case 'chapter':
        return prisma.chapter.update({ where: { id: item.id }, data: { sortOrder: item.sortOrder } });
      case 'lesson':
        return prisma.lesson.update({ where: { id: item.id }, data: { sortOrder: item.sortOrder } });
      case 'topic':
        return prisma.topic.update({ where: { id: item.id }, data: { sortOrder: item.sortOrder } });
      case 'content_block':
        return prisma.lessonContentBlock.update({ where: { id: item.id }, data: { sortOrder: item.sortOrder } });
      case 'quiz_question':
        return prisma.quizQuestion.update({ where: { id: item.id }, data: { sortOrder: item.sortOrder } });
      case 'quiz_option':
        return prisma.quizOption.update({ where: { id: item.id }, data: { sortOrder: item.sortOrder } });
      default:
        throw new ValidationError(`Unsupported reorder entity: ${entity as string}`);
    }
  });
  await prisma.$transaction(updates);
}

export async function listCertificates(courseId: string) {
  await assertCourse(courseId);
  return prisma.certificateTemplate.findMany({
    where: { courseId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function createCertificate(
  courseId: string,
  input: {
    title: string;
    description?: string;
    templateJson?: unknown;
    minCompletionPct?: number;
    isActive?: boolean;
  },
) {
  await assertCourse(courseId);
  return prisma.certificateTemplate.create({
    data: {
      courseId,
      title: input.title,
      description: input.description,
      templateJson: input.templateJson as Prisma.InputJsonValue | undefined,
      minCompletionPct: input.minCompletionPct ?? 100,
      isActive: input.isActive ?? true,
    },
  });
}

export async function updateCertificate(
  certificateId: string,
  input: {
    title?: string;
    description?: string;
    templateJson?: unknown;
    minCompletionPct?: number;
    isActive?: boolean;
  },
) {
  const cert = await prisma.certificateTemplate.findUnique({ where: { id: certificateId } });
  if (!cert) throw new NotFoundError('CertificateTemplate', certificateId);
  return prisma.certificateTemplate.update({
    where: { id: certificateId },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.templateJson !== undefined
        ? { templateJson: input.templateJson as Prisma.InputJsonValue }
        : {}),
      ...(input.minCompletionPct !== undefined ? { minCompletionPct: input.minCompletionPct } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
  });
}

export async function deleteCertificate(certificateId: string) {
  const cert = await prisma.certificateTemplate.findUnique({ where: { id: certificateId } });
  if (!cert) throw new NotFoundError('CertificateTemplate', certificateId);
  return prisma.certificateTemplate.delete({ where: { id: certificateId } });
}

export async function createQuizQuestion(
  quizId: string,
  input: {
    prompt: string;
    explanation?: string;
    sortOrder?: number;
    options?: Array<{ text: string; isCorrect?: boolean; sortOrder?: number }>;
  },
) {
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId }, select: { id: true } });
  if (!quiz) throw new NotFoundError('Quiz', quizId);

  return prisma.quizQuestion.create({
    data: {
      quizId,
      prompt: input.prompt,
      explanation: input.explanation,
      sortOrder: input.sortOrder ?? 0,
      options: input.options
        ? {
            create: input.options.map((option, index) => ({
              text: option.text,
              isCorrect: option.isCorrect ?? false,
              sortOrder: option.sortOrder ?? index,
            })),
          }
        : undefined,
    },
    include: { options: { orderBy: { sortOrder: 'asc' } } },
  });
}

export async function updateQuizQuestion(
  questionId: string,
  input: { prompt?: string; explanation?: string; sortOrder?: number },
) {
  const question = await prisma.quizQuestion.findUnique({ where: { id: questionId } });
  if (!question) throw new NotFoundError('QuizQuestion', questionId);
  return prisma.quizQuestion.update({
    where: { id: questionId },
    data: input,
    include: { options: { orderBy: { sortOrder: 'asc' } } },
  });
}

export async function deleteQuizQuestion(questionId: string) {
  const question = await prisma.quizQuestion.findUnique({ where: { id: questionId } });
  if (!question) throw new NotFoundError('QuizQuestion', questionId);
  return prisma.quizQuestion.delete({ where: { id: questionId } });
}

export async function createQuizOption(
  questionId: string,
  input: { text: string; isCorrect?: boolean; sortOrder?: number },
) {
  const question = await prisma.quizQuestion.findUnique({ where: { id: questionId } });
  if (!question) throw new NotFoundError('QuizQuestion', questionId);
  return prisma.quizOption.create({
    data: {
      questionId,
      text: input.text,
      isCorrect: input.isCorrect ?? false,
      sortOrder: input.sortOrder ?? 0,
    },
  });
}

export async function updateQuizOption(
  optionId: string,
  input: { text?: string; isCorrect?: boolean; sortOrder?: number },
) {
  const option = await prisma.quizOption.findUnique({ where: { id: optionId } });
  if (!option) throw new NotFoundError('QuizOption', optionId);
  return prisma.quizOption.update({ where: { id: optionId }, data: input });
}

export async function deleteQuizOption(optionId: string) {
  const option = await prisma.quizOption.findUnique({ where: { id: optionId } });
  if (!option) throw new NotFoundError('QuizOption', optionId);
  return prisma.quizOption.delete({ where: { id: optionId } });
}
