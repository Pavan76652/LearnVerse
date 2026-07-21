import type { Prisma, ProgressStatus, SubmissionStatus } from '@prisma/client';
import {
  CATALOG_VISIBLE_COURSE_STATUSES,
  DEFAULT_PLATFORM_SETTINGS,
  STUDENT_VISIBLE_COURSE_STATUSES,
  isAdminRole,
  type CourseStatus,
  type CourseVisibilityMode,
} from '@learnverse/types';
import {
  DEFAULT_LESSON_SECTION_ORDER,
  SECTION_REGISTRY,
  createDefaultSectionSettings,
} from '@learnverse/content-engine';
import { XP_VALUES } from '@learnverse/utils';
import { prisma } from '../../config/database.js';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../../lib/errors.js';
import { buildEngineSections } from '../ai-learning-engine/ai-learning-engine.service.js';
import {
  onAssignmentSubmit,
  onCourseComplete,
  onLessonProgress,
  onProjectSubmit,
  onQuizAttempt,
} from '../gamification/gamification.engine.js';

function requireCourse(course: { id: string; deletedAt?: Date | null } | null): asserts course is {
  id: string;
  deletedAt?: Date | null;
} {
  if (!course || ('deletedAt' in course && course.deletedAt)) {
    throw new NotFoundError('Course', 'unknown');
  }
}

/**
 * Student catalog visibility is driven by course status (+ platform mode).
 * V1 default is published_only — Coming Soon stays in the status model for later.
 */
function catalogStatusesForVisibility(mode: CourseVisibilityMode): CourseStatus[] {
  return mode === 'published_and_coming_soon'
    ? [...CATALOG_VISIBLE_COURSE_STATUSES]
    : [...STUDENT_VISIBLE_COURSE_STATUSES];
}

export async function listCatalogCourses(input: {
  page: number;
  limit: number;
  search?: string;
}) {
  const catalogStatuses = catalogStatusesForVisibility(DEFAULT_PLATFORM_SETTINGS.courseVisibility);
  const where: Prisma.CourseWhereInput = {
    deletedAt: null,
    status: { in: catalogStatuses },
    ...(input.search
      ? {
          OR: [
            { title: { contains: input.search, mode: 'insensitive' } },
            { subtitle: { contains: input.search, mode: 'insensitive' } },
            { description: { contains: input.search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const items = await prisma.course.findMany({
    where,
    include: {
      category: { select: { slug: true, name: true } },
      modules: {
        select: {
          chapters: {
            select: { _count: { select: { lessons: true } } },
          },
        },
      },
    },
  });

  const summaries = items.map(({ category, modules, ...course }) => {
    const lessonCount = modules.reduce(
      (totalLessons, module) =>
        totalLessons +
        module.chapters.reduce(
          (moduleLessons, chapter) => moduleLessons + chapter._count.lessons,
          0,
        ),
      0,
    );

    return {
      ...course,
      lessonCount,
      xpReward: lessonCount * XP_VALUES.lessonComplete + XP_VALUES.courseComplete,
      categorySlug: category?.slug ?? null,
      categoryName: category?.name ?? null,
    };
  });

  // Published first (newest), then Coming Soon (soonest release) when platform allows.
  summaries.sort((a, b) => {
    if (a.status !== b.status) {
      if (a.status === 'published') return -1;
      if (b.status === 'published') return 1;
      return a.status.localeCompare(b.status);
    }
    if (a.status === 'published') {
      return (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0);
    }
    return (
      (a.estimatedReleaseAt?.getTime() ?? Number.POSITIVE_INFINITY) -
      (b.estimatedReleaseAt?.getTime() ?? Number.POSITIVE_INFINITY)
    );
  });

  const total = summaries.length;
  const start = (input.page - 1) * input.limit;

  return {
    items: summaries.slice(start, start + input.limit),
    total,
    page: input.page,
    limit: input.limit,
  };
}

export async function listAdminCourses(input: {
  page: number;
  limit: number;
  search?: string;
  status?: CourseStatus;
}) {
  const where: Prisma.CourseWhereInput = {
    deletedAt: null,
    ...(input.status ? { status: input.status } : {}),
    ...(input.search
      ? {
          OR: [
            { title: { contains: input.search, mode: 'insensitive' } },
            { slug: { contains: input.search, mode: 'insensitive' } },
            { description: { contains: input.search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.course.findMany({
      where,
      skip: (input.page - 1) * input.limit,
      take: input.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { enrollments: true } },
        modules: {
          select: {
            chapters: {
              select: { _count: { select: { lessons: true } } },
            },
          },
        },
      },
    }),
    prisma.course.count({ where }),
  ]);

  const summaries = items.map(({ _count, modules, ...course }) => ({
    ...course,
    enrollmentCount: _count.enrollments,
    lessonCount: modules.reduce(
      (totalLessons, module) =>
        totalLessons +
        module.chapters.reduce(
          (moduleLessons, chapter) => moduleLessons + chapter._count.lessons,
          0,
        ),
      0,
    ),
  }));

  return { items: summaries, total, page: input.page, limit: input.limit };
}

export async function getCourseBySlug(slug: string) {
  const course = await prisma.course.findFirst({
    where: { slug, deletedAt: null, status: 'published' },
    include: {
      modules: {
        orderBy: { sortOrder: 'asc' },
        include: {
          chapters: {
            orderBy: { sortOrder: 'asc' },
            include: {
              lessons: {
                orderBy: { sortOrder: 'asc' },
              },
            },
          },
        },
      },
      assignments: true,
      miniProjects: true,
      capstoneProjects: true,
    },
  });
  if (!course) {
    throw new NotFoundError('Course', slug);
  }
  return course;
}

/** Compact per-lesson progress map for navigation (checklist + locks). */
export async function getCourseLessonProgress(userId: string, slug: string) {
  const course = await prisma.course.findFirst({
    where: { slug, deletedAt: null },
    select: {
      id: true,
      modules: {
        orderBy: { sortOrder: 'asc' },
        select: {
          chapters: {
            orderBy: { sortOrder: 'asc' },
            select: {
              lessons: {
                orderBy: { sortOrder: 'asc' },
                select: { id: true },
              },
            },
          },
        },
      },
    },
  });
  if (!course) {
    throw new NotFoundError('Course', slug);
  }

  const lessonIds = course.modules.flatMap((m) =>
    m.chapters.flatMap((ch) => ch.lessons.map((l) => l.id)),
  );

  if (lessonIds.length === 0) {
    return { courseId: course.id, items: [] as Array<{ lessonId: string; status: string; completionPct: number }> };
  }

  const rows = await prisma.lessonProgress.findMany({
    where: { userId, lessonId: { in: lessonIds } },
    select: { lessonId: true, status: true, completionPct: true },
  });

  return {
    courseId: course.id,
    items: rows.map((row) => ({
      lessonId: row.lessonId,
      status: row.status,
      completionPct: row.completionPct,
    })),
  };
}

export async function getCourseLandingBySlug(slug: string) {
  const course = await prisma.course.findFirst({
    where: { slug, deletedAt: null, status: 'published' },
    include: {
      category: { select: { name: true, slug: true } },
      createdBy: {
        select: { id: true, displayName: true, bio: true, avatarUrl: true },
      },
      modules: {
        orderBy: { sortOrder: 'asc' },
        include: {
          chapters: {
            orderBy: { sortOrder: 'asc' },
            include: {
              lessons: {
                orderBy: { sortOrder: 'asc' },
                select: { id: true, estimatedMinutes: true },
              },
            },
          },
        },
      },
      miniProjects: {
        select: { id: true, title: true, brief: true },
        orderBy: { createdAt: 'asc' },
      },
      capstoneProjects: {
        select: { id: true, title: true, brief: true },
        orderBy: { createdAt: 'asc' },
      },
      certificateTemplates: {
        where: { isActive: true },
        select: { id: true },
        take: 1,
      },
      prerequisites: {
        include: {
          prerequisiteCourse: {
            select: { id: true, slug: true, title: true, status: true, deletedAt: true },
          },
        },
      },
    },
  });
  if (!course) {
    throw new NotFoundError('Course', slug);
  }
  return toCourseLandingDetail(course);
}

type LandingExtras = {
  skills?: string[];
  careers?: string[];
  prerequisiteNotes?: string[];
  iconKey?: string;
  mentorTitle?: string;
  mentorBlurb?: string;
};

const LANDING_TAG_PREFIXES = {
  skill: 'skill:',
  career: 'career:',
  prereq: 'prereq:',
  icon: 'icon:',
  mentorTitle: 'mentorTitle:',
  mentorBlurb: 'mentorBlurb:',
} as const;

function parseLandingFromTags(tags: string[]): LandingExtras {
  const take = (prefix: string) =>
    tags.filter((tag) => tag.startsWith(prefix)).map((tag) => tag.slice(prefix.length).trim()).filter(Boolean);
  return {
    skills: take(LANDING_TAG_PREFIXES.skill),
    careers: take(LANDING_TAG_PREFIXES.career),
    prerequisiteNotes: take(LANDING_TAG_PREFIXES.prereq),
    iconKey: take(LANDING_TAG_PREFIXES.icon)[0],
    mentorTitle: take(LANDING_TAG_PREFIXES.mentorTitle)[0],
    mentorBlurb: take(LANDING_TAG_PREFIXES.mentorBlurb)[0],
  };
}

function toCourseLandingDetail(course: {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  coverImageUrl: string | null;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert' | null;
  estimatedMinutes: number;
  tags: string[];
  learningObjectives: string[];
  category: { name: string; slug: string } | null;
  createdBy: { id: string; displayName: string; bio: string | null; avatarUrl: string | null };
  modules: Array<{
    id: string;
    title: string;
    description: string | null;
    sortOrder: number;
    chapters: Array<{ lessons: Array<{ id: string; estimatedMinutes: number }> }>;
  }>;
  miniProjects: Array<{ id: string; title: string; brief: string }>;
  capstoneProjects: Array<{ id: string; title: string; brief: string }>;
  certificateTemplates: Array<{ id: string }>;
  prerequisites: Array<{
    prerequisiteCourse: {
      id: string;
      slug: string;
      title: string;
      status: string;
      deletedAt: Date | null;
    };
  }>;
}) {
  const fromTags = parseLandingFromTags(course.tags);
  const extras: LandingExtras = {
    skills: fromTags.skills?.length ? fromTags.skills : undefined,
    careers: fromTags.careers?.length ? fromTags.careers : undefined,
    prerequisiteNotes: fromTags.prerequisiteNotes?.length ? fromTags.prerequisiteNotes : undefined,
    iconKey: fromTags.iconKey,
    mentorTitle: fromTags.mentorTitle,
    mentorBlurb: fromTags.mentorBlurb,
  };
  let lessonCount = 0;
  let firstLessonId: string | null = null;

  const modules = course.modules.map((mod) => {
    const lessons = mod.chapters.flatMap((ch) => ch.lessons);
    if (!firstLessonId && lessons[0]) firstLessonId = lessons[0].id;
    lessonCount += lessons.length;
    return {
      id: mod.id,
      title: mod.title,
      description: mod.description,
      sortOrder: mod.sortOrder,
      lessonCount: lessons.length,
      estimatedMinutes: lessons.reduce((sum, lesson) => sum + lesson.estimatedMinutes, 0),
    };
  });

  const publicTags = course.tags.filter(
    (tag) =>
      !Object.values(LANDING_TAG_PREFIXES).some((prefix) => tag.startsWith(prefix)) &&
      !['beginner', 'intermediate', 'advanced', 'professional', 'complete'].includes(tag),
  );

  const skills =
    extras.skills && extras.skills.length > 0
      ? extras.skills
      : course.learningObjectives.length > 0
        ? course.learningObjectives
        : publicTags;

  const iconKey =
    extras.iconKey ??
    (course.tags.some((tag) => tag.toLowerCase() === 'python' || tag.toLowerCase() === 'icon:python')
      ? 'python'
      : course.category?.slug ?? null);

  return {
    id: course.id,
    slug: course.slug,
    title: course.title,
    subtitle: course.subtitle,
    description: course.description,
    coverImageUrl: course.coverImageUrl,
    difficulty: course.difficulty,
    estimatedMinutes: course.estimatedMinutes,
    tags: publicTags,
    learningObjectives: course.learningObjectives,
    skills,
    careers: extras.careers ?? [],
    prerequisiteNotes: extras.prerequisiteNotes ?? [],
    iconKey,
    lessonCount,
    moduleCount: modules.length,
    xpReward: lessonCount * XP_VALUES.lessonComplete + XP_VALUES.courseComplete,
    certificateAvailable:
      course.certificateTemplates.length > 0 ||
      course.tags.some((tag) => tag === 'certificate:available' || tag === 'cert:true'),
    categoryName: course.category?.name ?? null,
    categorySlug: course.category?.slug ?? null,
    modules,
    projects: [
      ...course.miniProjects.map((project) => ({
        id: project.id,
        title: project.title,
        brief: project.brief,
        kind: 'mini' as const,
      })),
      ...course.capstoneProjects.map((project) => ({
        id: project.id,
        title: project.title,
        brief: project.brief,
        kind: 'capstone' as const,
      })),
    ],
    prerequisites: course.prerequisites
      .filter((row) => !row.prerequisiteCourse.deletedAt && row.prerequisiteCourse.status === 'published')
      .map((row) => ({
        id: row.prerequisiteCourse.id,
        slug: row.prerequisiteCourse.slug,
        title: row.prerequisiteCourse.title,
      })),
    mentor: {
      id: course.createdBy.id,
      displayName: course.createdBy.displayName,
      bio: course.createdBy.bio,
      avatarUrl: course.createdBy.avatarUrl,
      title: extras.mentorTitle ?? 'AI Mentor',
      blurb:
        extras.mentorBlurb ??
        course.createdBy.bio ??
        'Your always-on mentor for explanations, hints, and practice feedback.',
    },
    firstLessonId,
  };
}

export async function getAdminCourse(courseId: string) {
  const course = await prisma.course.findFirst({
    where: { id: courseId, deletedAt: null },
    include: {
      modules: {
        orderBy: { sortOrder: 'asc' },
        include: {
          chapters: {
            orderBy: { sortOrder: 'asc' },
            include: {
              lessons: {
                orderBy: { sortOrder: 'asc' },
                include: {
                  topics: {
                    orderBy: { sortOrder: 'asc' },
                    include: { contentBlocks: { orderBy: { sortOrder: 'asc' } } },
                  },
                  quizzes: { orderBy: { sortOrder: 'asc' } },
                },
              },
            },
          },
        },
      },
      assignments: true,
      miniProjects: true,
      capstoneProjects: true,
    },
  });
  if (!course) {
    throw new NotFoundError('Course', courseId);
  }
  return course;
}

export async function createCourse(
  userId: string,
  input: {
    slug: string;
    title: string;
    subtitle?: string;
    description?: string;
    coverImageUrl?: string;
    estimatedMinutes?: number;
    difficulty?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
    tags?: string[];
  },
) {
  const exists = await prisma.course.findUnique({ where: { slug: input.slug } });
  if (exists) {
    throw new ConflictError('Course slug is already in use');
  }
  return prisma.course.create({
    data: {
      ...input,
      createdById: userId,
      updatedById: userId,
    },
  });
}

export async function updateCourse(
  courseId: string,
  userId: string,
  input: {
    slug?: string;
    title?: string;
    subtitle?: string | null;
    description?: string | null;
    coverImageUrl?: string | null;
    status?: CourseStatus;
    estimatedMinutes?: number;
    estimatedReleaseAt?: string | Date | null;
    difficulty?: 'beginner' | 'intermediate' | 'advanced' | 'expert' | null;
    tags?: string[];
  },
) {
  if (input.slug) {
    const exists = await prisma.course.findFirst({
      where: { slug: input.slug, id: { not: courseId } },
    });
    if (exists) {
      throw new ConflictError('Course slug is already in use');
    }
  }
  const existing = await prisma.course.findFirst({
    where: { id: courseId, deletedAt: null },
    select: { id: true },
  });
  requireCourse(existing);

  return prisma.course.update({
    where: { id: courseId },
    data: {
      ...input,
      publishedAt: input.status === 'published' ? new Date() : undefined,
      updatedById: userId,
    },
  });
}

export async function archiveCourse(courseId: string, userId: string) {
  const existing = await prisma.course.findFirst({
    where: { id: courseId, deletedAt: null },
    select: { id: true },
  });
  requireCourse(existing);
  return prisma.course.update({
    where: { id: courseId },
    data: {
      status: 'archived',
      deletedAt: new Date(),
      updatedById: userId,
    },
  });
}

/**
 * Duplicates course metadata into a new draft. Lesson/content duplication is
 * intentionally excluded so the copied course starts as a clean shell.
 */
export async function duplicateCourse(courseId: string, userId: string) {
  const source = await prisma.course.findFirst({
    where: { id: courseId, deletedAt: null },
  });
  requireCourse(source);

  const slugBase = `${source.slug.slice(0, 145)}-copy`;
  let slug = slugBase;
  let suffix = 2;
  while (await prisma.course.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${slugBase}-${suffix}`;
    suffix += 1;
  }

  return prisma.course.create({
    data: {
      slug,
      title: `${source.title} (Copy)`,
      subtitle: source.subtitle,
      description: source.description,
      coverImageUrl: source.coverImageUrl,
      status: 'draft',
      estimatedMinutes: source.estimatedMinutes,
      difficulty: source.difficulty,
      tags: source.tags,
      learningObjectives: source.learningObjectives,
      categoryId: source.categoryId,
      createdById: userId,
      updatedById: userId,
    },
  });
}

export async function createModule(courseId: string, input: { title: string; description?: string; sortOrder: number }) {
  const course = await prisma.course.findFirst({ where: { id: courseId, deletedAt: null }, select: { id: true } });
  requireCourse(course);
  return prisma.courseModule.create({
    data: { courseId, ...input },
  });
}

export async function updateModule(moduleId: string, input: { title?: string; description?: string; sortOrder?: number }) {
  const module = await prisma.courseModule.findUnique({ where: { id: moduleId }, select: { id: true } });
  if (!module) throw new NotFoundError('Module', moduleId);
  return prisma.courseModule.update({ where: { id: moduleId }, data: input });
}

export async function deleteModule(moduleId: string) {
  const module = await prisma.courseModule.findUnique({ where: { id: moduleId }, select: { id: true } });
  if (!module) throw new NotFoundError('Module', moduleId);
  return prisma.courseModule.delete({ where: { id: moduleId } });
}

export async function createChapter(input: { moduleId: string; title: string; description?: string; sortOrder: number }) {
  const module = await prisma.courseModule.findUnique({ where: { id: input.moduleId }, select: { id: true } });
  if (!module) throw new NotFoundError('Module', input.moduleId);
  return prisma.chapter.create({ data: input });
}

export async function updateChapter(chapterId: string, input: { title?: string; description?: string; sortOrder?: number }) {
  const chapter = await prisma.chapter.findUnique({ where: { id: chapterId }, select: { id: true } });
  if (!chapter) throw new NotFoundError('Chapter', chapterId);
  return prisma.chapter.update({ where: { id: chapterId }, data: input });
}

export async function deleteChapter(chapterId: string) {
  const chapter = await prisma.chapter.findUnique({ where: { id: chapterId }, select: { id: true } });
  if (!chapter) throw new NotFoundError('Chapter', chapterId);
  return prisma.chapter.delete({ where: { id: chapterId } });
}

export async function createLesson(courseId: string, input: {
  chapterId: string;
  slug: string;
  title: string;
  summary?: string;
  estimatedMinutes: number;
  revisionEnabled: boolean;
  sortOrder: number;
}) {
  const chapter = await prisma.chapter.findFirst({
    where: { id: input.chapterId, module: { courseId } },
    select: { id: true },
  });
  if (!chapter) throw new ValidationError('Chapter does not belong to this course');

  return prisma.$transaction(async (tx) => {
    const lesson = await tx.lesson.create({ data: input });
    await tx.topic.create({
      data: { lessonId: lesson.id, title: 'Lesson content', sortOrder: 0 },
    });
    await tx.lessonSection.createMany({
      data: DEFAULT_LESSON_SECTION_ORDER.map((type, sortOrder) => ({
        lessonId: lesson.id,
        type,
        title: SECTION_REGISTRY[type].label,
        settingsJson: createDefaultSectionSettings(type) as Prisma.InputJsonValue,
        sortOrder,
      })),
    });
    return lesson;
  });
}

export async function updateLesson(
  lessonId: string,
  input: {
    slug?: string;
    title?: string;
    summary?: string;
    estimatedMinutes?: number;
    revisionEnabled?: boolean;
    sortOrder?: number;
  },
) {
  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId }, select: { id: true } });
  if (!lesson) throw new NotFoundError('Lesson', lessonId);
  return prisma.lesson.update({ where: { id: lessonId }, data: input });
}

export async function deleteLesson(lessonId: string) {
  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId }, select: { id: true } });
  if (!lesson) throw new NotFoundError('Lesson', lessonId);
  return prisma.lesson.delete({ where: { id: lessonId } });
}

export async function listAdminLessons(input: {
  page: number;
  limit: number;
  search?: string;
  status?: 'draft' | 'published';
  courseId?: string;
}) {
  const where: Prisma.LessonWhereInput = {
    ...(input.status ? { publishStatus: input.status } : {}),
    ...(input.courseId ? { chapter: { module: { courseId: input.courseId } } } : {}),
    ...(input.search
      ? {
          OR: [
            { title: { contains: input.search, mode: 'insensitive' } },
            { slug: { contains: input.search, mode: 'insensitive' } },
            { summary: { contains: input.search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };
  const [items, total] = await Promise.all([
    prisma.lesson.findMany({
      where,
      skip: (input.page - 1) * input.limit,
      take: input.limit,
      orderBy: { updatedAt: 'desc' },
      include: {
        chapter: { include: { module: { include: { course: { select: { id: true, title: true } } } } } },
        _count: { select: { sections: true } },
      },
    }),
    prisma.lesson.count({ where }),
  ]);
  return {
    items: items.map((lesson) => ({
      id: lesson.id,
      courseId: lesson.chapter.module.course.id,
      courseTitle: lesson.chapter.module.course.title,
      moduleId: lesson.chapter.module.id,
      moduleTitle: lesson.chapter.module.title,
      chapterId: lesson.chapter.id,
      chapterTitle: lesson.chapter.title,
      slug: lesson.slug,
      title: lesson.title,
      summary: lesson.summary,
      estimatedMinutes: lesson.estimatedMinutes,
      publishStatus: lesson.publishStatus,
      sortOrder: lesson.sortOrder,
      sectionCount: lesson._count.sections,
      updatedAt: lesson.updatedAt.toISOString(),
    })),
    total,
    page: input.page,
    limit: input.limit,
    totalPages: Math.max(1, Math.ceil(total / input.limit)),
  };
}

export async function duplicateLesson(lessonId: string) {
  const source = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: {
      topics: {
        orderBy: { sortOrder: 'asc' },
        include: { contentBlocks: { orderBy: { sortOrder: 'asc' } } },
      },
      sections: { orderBy: { sortOrder: 'asc' } },
    },
  });
  if (!source) throw new NotFoundError('Lesson', lessonId);

  const siblingCount = await prisma.lesson.count({ where: { chapterId: source.chapterId } });
  const slugBase = `${source.slug}-copy`;
  let slug = slugBase;
  let suffix = 2;
  while (
    await prisma.lesson.findFirst({
      where: { chapterId: source.chapterId, slug },
      select: { id: true },
    })
  ) {
    slug = `${slugBase}-${suffix++}`;
  }

  return prisma.$transaction(async (tx) => {
    const copy = await tx.lesson.create({
      data: {
        chapterId: source.chapterId,
        slug,
        title: `${source.title} (Copy)`,
        summary: source.summary,
        estimatedMinutes: source.estimatedMinutes,
        revisionEnabled: source.revisionEnabled,
        learningObjectives: source.learningObjectives,
        prerequisites: source.prerequisites,
        publishStatus: 'draft',
        sortOrder: siblingCount,
      },
    });

    const sectionIds = new Map<string, string>();
    for (const section of source.sections) {
      const created = await tx.lessonSection.create({
        data: {
          lessonId: copy.id,
          type: section.type,
          title: section.title,
          description: section.description,
          status: 'draft',
          settingsJson: section.settingsJson ?? undefined,
          sortOrder: section.sortOrder,
        },
      });
      sectionIds.set(section.id, created.id);
    }

    for (const topic of source.topics) {
      const newTopic = await tx.topic.create({
        data: {
          lessonId: copy.id,
          title: topic.title,
          description: topic.description,
          sortOrder: topic.sortOrder,
        },
      });

      for (const block of topic.contentBlocks) {
        await tx.lessonContentBlock.create({
          data: {
            topicId: newTopic.id,
            sectionId: block.sectionId ? (sectionIds.get(block.sectionId) ?? null) : null,
            blockKey: block.blockKey,
            type: block.type,
            status: 'draft',
            title: block.title,
            content: block.content,
            contentJson: block.contentJson ?? undefined,
            assetUrl: block.assetUrl,
            metadata: block.metadata ?? undefined,
            sortOrder: block.sortOrder,
          },
        });
      }
    }

    return copy;
  });
}

export async function createTopic(input: {
  lessonId: string;
  title: string;
  description?: string;
  sortOrder: number;
}) {
  const lesson = await prisma.lesson.findUnique({ where: { id: input.lessonId }, select: { id: true } });
  if (!lesson) throw new NotFoundError('Lesson', input.lessonId);
  return prisma.topic.create({ data: input });
}

export async function updateTopic(topicId: string, input: { title?: string; description?: string; sortOrder?: number }) {
  const topic = await prisma.topic.findUnique({ where: { id: topicId }, select: { id: true } });
  if (!topic) throw new NotFoundError('Topic', topicId);
  return prisma.topic.update({ where: { id: topicId }, data: input });
}

export async function deleteTopic(topicId: string) {
  const topic = await prisma.topic.findUnique({ where: { id: topicId }, select: { id: true } });
  if (!topic) throw new NotFoundError('Topic', topicId);
  return prisma.topic.delete({ where: { id: topicId } });
}

export async function createContentBlock(input: {
  topicId: string;
  blockKey?:
    | 'Introduction'
    | 'LearningObjectives'
    | 'Prerequisites'
    | 'RealWorldStory'
    | 'AnimatedExplanation'
    | 'VisualFlowchart'
    | 'ConceptDiagram'
    | 'MemoryTrick'
    | 'SyntaxExplanation'
    | 'InteractiveExamples'
    | 'CodeExecution'
    | 'PracticeProblems'
    | 'Quiz'
    | 'Assignment'
    | 'MiniProject'
    | 'CapstoneProject'
    | 'InterviewQuestions'
    | 'CheatSheet'
    | 'Flashcards'
    | 'RevisionNotes'
    | 'AiTutor'
    | 'NextLesson';
  type:
    | 'markdown'
    | 'rich_text'
    | 'image'
    | 'video'
    | 'animation'
    | 'interactive_diagram'
    | 'flowchart'
    | 'code_editor'
    | 'ai_tutor';
  title?: string;
  content?: string;
  contentJson?: unknown;
  assetUrl?: string;
  metadata?: unknown;
  sortOrder: number;
}) {
  const topic = await prisma.topic.findUnique({ where: { id: input.topicId }, select: { id: true } });
  if (!topic) throw new NotFoundError('Topic', input.topicId);
  return prisma.lessonContentBlock.create({
    data: {
      ...input,
      contentJson: input.contentJson as Prisma.InputJsonValue | undefined,
      metadata: input.metadata as Prisma.InputJsonValue | undefined,
    },
  });
}

export async function updateContentBlock(
  contentBlockId: string,
  input: {
    blockKey?:
      | 'Introduction'
      | 'LearningObjectives'
      | 'Prerequisites'
      | 'RealWorldStory'
      | 'AnimatedExplanation'
      | 'VisualFlowchart'
      | 'ConceptDiagram'
      | 'MemoryTrick'
      | 'SyntaxExplanation'
      | 'InteractiveExamples'
      | 'CodeExecution'
      | 'PracticeProblems'
      | 'Quiz'
      | 'Assignment'
      | 'MiniProject'
      | 'CapstoneProject'
      | 'InterviewQuestions'
      | 'CheatSheet'
      | 'Flashcards'
      | 'RevisionNotes'
      | 'AiTutor'
      | 'NextLesson';
    type?:
      | 'markdown'
      | 'rich_text'
      | 'image'
      | 'video'
      | 'animation'
      | 'interactive_diagram'
      | 'flowchart'
      | 'code_editor'
      | 'ai_tutor';
    title?: string;
    content?: string;
    contentJson?: unknown;
    assetUrl?: string;
    metadata?: unknown;
    sortOrder?: number;
  },
) {
  const block = await prisma.lessonContentBlock.findUnique({
    where: { id: contentBlockId },
    select: { id: true },
  });
  if (!block) throw new NotFoundError('ContentBlock', contentBlockId);
  return prisma.lessonContentBlock.update({
    where: { id: contentBlockId },
    data: {
      ...input,
      contentJson: input.contentJson as Prisma.InputJsonValue | undefined,
      metadata: input.metadata as Prisma.InputJsonValue | undefined,
    },
  });
}

export async function deleteContentBlock(contentBlockId: string) {
  const block = await prisma.lessonContentBlock.findUnique({
    where: { id: contentBlockId },
    select: { id: true },
  });
  if (!block) throw new NotFoundError('ContentBlock', contentBlockId);
  return prisma.lessonContentBlock.delete({ where: { id: contentBlockId } });
}

export async function createQuiz(input: {
  lessonId: string;
  title: string;
  passingScore: number;
  maxAttempts: number;
  timeLimitSeconds?: number | null;
  sortOrder: number;
}) {
  const lesson = await prisma.lesson.findUnique({ where: { id: input.lessonId }, select: { id: true } });
  if (!lesson) throw new NotFoundError('Lesson', input.lessonId);
  return prisma.quiz.create({ data: input });
}

export async function updateQuiz(
  quizId: string,
  input: {
    title?: string;
    passingScore?: number;
    maxAttempts?: number;
    timeLimitSeconds?: number | null;
    sortOrder?: number;
  },
) {
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId }, select: { id: true } });
  if (!quiz) throw new NotFoundError('Quiz', quizId);
  return prisma.quiz.update({ where: { id: quizId }, data: input });
}

export async function deleteQuiz(quizId: string) {
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId }, select: { id: true } });
  if (!quiz) throw new NotFoundError('Quiz', quizId);
  return prisma.quiz.delete({ where: { id: quizId } });
}

export async function createAssignment(courseId: string, input: {
  lessonId?: string;
  title: string;
  instructions: string;
  dueAt?: string;
  maxScore: number;
}) {
  const course = await prisma.course.findFirst({ where: { id: courseId, deletedAt: null }, select: { id: true } });
  requireCourse(course);
  return prisma.assignment.create({
    data: {
      courseId,
      lessonId: input.lessonId,
      title: input.title,
      instructions: input.instructions,
      dueAt: input.dueAt ? new Date(input.dueAt) : null,
      maxScore: input.maxScore,
    },
  });
}

export async function updateAssignment(
  assignmentId: string,
  input: {
    lessonId?: string;
    title?: string;
    instructions?: string;
    dueAt?: string;
    maxScore?: number;
  },
) {
  const assignment = await prisma.assignment.findUnique({ where: { id: assignmentId }, select: { id: true } });
  if (!assignment) throw new NotFoundError('Assignment', assignmentId);
  return prisma.assignment.update({
    where: { id: assignmentId },
    data: {
      lessonId: input.lessonId,
      title: input.title,
      instructions: input.instructions,
      dueAt: input.dueAt ? new Date(input.dueAt) : undefined,
      maxScore: input.maxScore,
    },
  });
}

export async function deleteAssignment(assignmentId: string) {
  const assignment = await prisma.assignment.findUnique({ where: { id: assignmentId }, select: { id: true } });
  if (!assignment) throw new NotFoundError('Assignment', assignmentId);
  return prisma.assignment.delete({ where: { id: assignmentId } });
}

export async function createMiniProject(courseId: string, input: {
  lessonId?: string;
  title: string;
  brief: string;
  rubricJson?: unknown;
  maxScore: number;
}) {
  return prisma.miniProject.create({
    data: {
      courseId,
      lessonId: input.lessonId,
      title: input.title,
      brief: input.brief,
      rubricJson: input.rubricJson as Prisma.InputJsonValue | undefined,
      maxScore: input.maxScore,
    },
  });
}

export async function updateMiniProject(
  miniProjectId: string,
  input: { lessonId?: string; title?: string; brief?: string; rubricJson?: unknown; maxScore?: number },
) {
  const project = await prisma.miniProject.findUnique({ where: { id: miniProjectId }, select: { id: true } });
  if (!project) throw new NotFoundError('MiniProject', miniProjectId);
  return prisma.miniProject.update({
    where: { id: miniProjectId },
    data: {
      lessonId: input.lessonId,
      title: input.title,
      brief: input.brief,
      rubricJson: input.rubricJson as Prisma.InputJsonValue | undefined,
      maxScore: input.maxScore,
    },
  });
}

export async function deleteMiniProject(miniProjectId: string) {
  const project = await prisma.miniProject.findUnique({ where: { id: miniProjectId }, select: { id: true } });
  if (!project) throw new NotFoundError('MiniProject', miniProjectId);
  return prisma.miniProject.delete({ where: { id: miniProjectId } });
}

export async function createCapstoneProject(courseId: string, input: {
  title: string;
  brief: string;
  rubricJson?: unknown;
  maxScore: number;
}) {
  return prisma.capstoneProject.create({
    data: {
      courseId,
      title: input.title,
      brief: input.brief,
      rubricJson: input.rubricJson as Prisma.InputJsonValue | undefined,
      maxScore: input.maxScore,
    },
  });
}

export async function updateCapstoneProject(
  capstoneProjectId: string,
  input: { title?: string; brief?: string; rubricJson?: unknown; maxScore?: number },
) {
  const project = await prisma.capstoneProject.findUnique({
    where: { id: capstoneProjectId },
    select: { id: true },
  });
  if (!project) throw new NotFoundError('CapstoneProject', capstoneProjectId);
  return prisma.capstoneProject.update({
    where: { id: capstoneProjectId },
    data: {
      title: input.title,
      brief: input.brief,
      rubricJson: input.rubricJson as Prisma.InputJsonValue | undefined,
      maxScore: input.maxScore,
    },
  });
}

export async function deleteCapstoneProject(capstoneProjectId: string) {
  const project = await prisma.capstoneProject.findUnique({
    where: { id: capstoneProjectId },
    select: { id: true },
  });
  if (!project) throw new NotFoundError('CapstoneProject', capstoneProjectId);
  return prisma.capstoneProject.delete({ where: { id: capstoneProjectId } });
}

export async function enrollInCourse(userId: string, courseId: string) {
  const course = await prisma.course.findFirst({
    where: { id: courseId, deletedAt: null, status: 'published' },
    select: { id: true },
  });
  if (!course) throw new NotFoundError('Course', courseId);
  return prisma.courseEnrollment.upsert({
    where: { userId_courseId: { userId, courseId } },
    update: { status: 'in_progress' },
    create: { userId, courseId, status: 'in_progress' },
  });
}

export async function listMyEnrollments(userId: string) {
  return prisma.courseEnrollment.findMany({
    where: { userId },
    include: {
      course: true,
    },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function updateLessonProgress(userId: string, input: {
  lessonId: string;
  status?: ProgressStatus;
  completionPct?: number;
  timeSpentSeconds: number;
}) {
  const lesson = await prisma.lesson.findUnique({ where: { id: input.lessonId }, select: { id: true } });
  if (!lesson) throw new NotFoundError('Lesson', input.lessonId);

  const previous = await prisma.lessonProgress.findUnique({
    where: { userId_lessonId: { userId, lessonId: input.lessonId } },
    select: { status: true },
  });

  const progress = await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId: input.lessonId } },
    update: {
      status: input.status,
      completionPct: input.completionPct,
      timeSpentSeconds: { increment: input.timeSpentSeconds },
      lastVisitedAt: new Date(),
      completedAt: input.status === 'completed' ? new Date() : undefined,
    },
    create: {
      userId,
      lessonId: input.lessonId,
      status: input.status ?? 'in_progress',
      completionPct: input.completionPct ?? 0,
      timeSpentSeconds: input.timeSpentSeconds,
      lastVisitedAt: new Date(),
      completedAt: input.status === 'completed' ? new Date() : null,
    },
  });

  const wasCompleted =
    input.status === 'completed' && previous?.status !== 'completed';

  await recalculateEnrollmentProgress(userId, input.lessonId);

  const xpAward = await onLessonProgress(userId, {
    lessonId: input.lessonId,
    status: input.status,
    timeSpentSeconds: input.timeSpentSeconds,
    wasCompleted,
  }).catch(() => null);

  return { progress, xpAward };
}

async function recalculateEnrollmentProgress(userId: string, lessonId: string): Promise<void> {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { chapter: { include: { module: true } } },
  });
  if (!lesson) return;
  const courseId = lesson.chapter.module.courseId;

  const allLessons = await prisma.lesson.count({
    where: { chapter: { module: { courseId } } },
  });
  if (allLessons === 0) return;

  const completedLessons = await prisma.lessonProgress.count({
    where: { userId, status: 'completed', lesson: { chapter: { module: { courseId } } } },
  });
  const pct = (completedLessons / allLessons) * 100;
  const enrollment = await prisma.courseEnrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
    select: { status: true },
  });
  const wasCourseCompleted = enrollment?.status !== 'completed' && pct >= 100;

  await prisma.courseEnrollment.upsert({
    where: { userId_courseId: { userId, courseId } },
    update: {
      progressPct: pct,
      status: pct >= 100 ? 'completed' : 'in_progress',
      completedAt: pct >= 100 ? new Date() : null,
    },
    create: {
      userId,
      courseId,
      progressPct: pct,
      status: pct >= 100 ? 'completed' : 'in_progress',
      completedAt: pct >= 100 ? new Date() : null,
    },
  });

  if (wasCourseCompleted) {
    void onCourseComplete(userId, courseId).catch(() => undefined);
  }
}

export async function submitQuizAttempt(userId: string, input: {
  lessonId: string;
  quizId: string;
  score: number;
  answersJson?: unknown;
}) {
  const quiz = await prisma.quiz.findUnique({
    where: { id: input.quizId },
    select: { id: true, lessonId: true },
  });
  if (!quiz || quiz.lessonId !== input.lessonId) {
    throw new ValidationError('Quiz does not belong to lesson');
  }
  const attempt = await prisma.quizAttempt.create({
    data: {
      userId,
      lessonId: input.lessonId,
      quizId: input.quizId,
      score: input.score,
      answersJson: input.answersJson as Prisma.InputJsonValue | undefined,
    },
  });
  const xpAward = await onQuizAttempt(userId, input.score, input.lessonId).catch(() => null);
  return { attempt, xpAward };
}

export async function submitAssignment(userId: string, input: {
  assignmentId: string;
  lessonId?: string;
  content?: string;
  contentJson?: unknown;
}) {
  const assignment = await prisma.assignment.findUnique({
    where: { id: input.assignmentId },
    select: { id: true, courseId: true, lessonId: true },
  });
  if (!assignment) throw new NotFoundError('Assignment', input.assignmentId);
  if (assignment.lessonId && input.lessonId && assignment.lessonId !== input.lessonId) {
    throw new ValidationError('Assignment does not belong to lesson');
  }
  const submission = await prisma.assignmentSubmission.create({
    data: {
      userId,
      courseId: assignment.courseId,
      lessonId: assignment.lessonId ?? input.lessonId ?? null,
      assignmentId: assignment.id,
      status: 'submitted',
      content: input.content,
      contentJson: input.contentJson as Prisma.InputJsonValue | undefined,
      submittedAt: new Date(),
    },
  });
  void onAssignmentSubmit(userId).catch(() => undefined);
  return submission;
}

export async function submitProject(userId: string, input: {
  lessonId?: string;
  miniProjectId?: string;
  capstoneProjectId?: string;
  content?: string;
  repositoryUrl?: string;
  demoUrl?: string;
}) {
  if (!input.miniProjectId && !input.capstoneProjectId) {
    throw new ValidationError('Either miniProjectId or capstoneProjectId is required');
  }
  if (input.miniProjectId && input.capstoneProjectId) {
    throw new ValidationError('Only one project target is allowed');
  }

  if (input.miniProjectId) {
    const project = await prisma.miniProject.findUnique({
      where: { id: input.miniProjectId },
      select: { id: true, courseId: true, lessonId: true },
    });
    if (!project) throw new NotFoundError('MiniProject', input.miniProjectId);
    const submission = await prisma.projectSubmission.create({
      data: {
        userId,
        courseId: project.courseId,
        lessonId: project.lessonId ?? input.lessonId ?? null,
        miniProjectId: project.id,
        status: 'submitted',
        content: input.content,
        repositoryUrl: input.repositoryUrl,
        demoUrl: input.demoUrl,
      },
    });
    void onProjectSubmit(userId).catch(() => undefined);
    return submission;
  }

  const capstone = await prisma.capstoneProject.findUnique({
    where: { id: input.capstoneProjectId! },
    select: { id: true, courseId: true },
  });
  if (!capstone) throw new NotFoundError('CapstoneProject', input.capstoneProjectId!);
  const submission = await prisma.projectSubmission.create({
    data: {
      userId,
      courseId: capstone.courseId,
      lessonId: input.lessonId ?? null,
      capstoneProjectId: capstone.id,
      status: 'submitted',
      content: input.content,
      repositoryUrl: input.repositoryUrl,
      demoUrl: input.demoUrl,
    },
  });
  void onProjectSubmit(userId).catch(() => undefined);
  return submission;
}

export async function upsertLessonNote(
  userId: string,
  lessonId: string,
  content: string,
  isRevision = false,
) {
  return prisma.lessonNote.upsert({
    where: { userId_lessonId_isRevision: { userId, lessonId, isRevision } },
    update: { content },
    create: { userId, lessonId, content, isRevision },
  });
}

export async function addBookmark(userId: string, input: {
  lessonId: string;
  topicId?: string;
  contentBlockId?: string;
  note?: string;
}) {
  return prisma.lessonBookmark.create({
    data: {
      userId,
      lessonId: input.lessonId,
      topicId: input.topicId ?? null,
      contentBlockId: input.contentBlockId ?? null,
      note: input.note,
    },
  });
}

export async function addComment(userId: string, input: {
  lessonId: string;
  topicId?: string;
  parentId?: string;
  body: string;
}) {
  return prisma.lessonComment.create({
    data: {
      userId,
      lessonId: input.lessonId,
      topicId: input.topicId ?? null,
      parentId: input.parentId ?? null,
      body: input.body,
    },
  });
}

export async function getLessonWorkspace(userId: string, lessonId: string) {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: {
      chapter: {
        include: {
          module: {
            include: {
              course: {
                select: { id: true, slug: true },
              },
            },
          },
        },
      },
      topics: {
        orderBy: { sortOrder: 'asc' },
        include: { contentBlocks: { orderBy: { sortOrder: 'asc' } } },
      },
      quizzes: { orderBy: { sortOrder: 'asc' } },
      assignments: true,
      miniProjects: true,
      flashcardSets: {
        include: {
          flashcards: { orderBy: { sortOrder: 'asc' } },
        },
      },
    },
  });
  if (!lesson) throw new NotFoundError('Lesson', lessonId);

  const courseId = lesson.chapter.module.course.id;
  const courseSlug = lesson.chapter.module.course.slug;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });
  const adminAccess = isAdminRole(user?.role);
  if (!adminAccess) {
    const enrollment = await prisma.courseEnrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
      select: { id: true },
    });
    if (!enrollment) {
      throw new ForbiddenError('Enroll in this course to access the lesson');
    }
  }

  const capstoneProjects = await prisma.capstoneProject.findMany({
    where: { courseId },
  });

  const [
    progress,
    notes,
    revisionNotes,
    bookmarks,
    comments,
    quizAttempts,
    assignmentSubmissions,
    projectSubmissions,
    revisionSessions,
    drafts,
    tutorSessions,
  ] = await Promise.all([
    prisma.lessonProgress.findUnique({ where: { userId_lessonId: { userId, lessonId } } }),
    prisma.lessonNote.findUnique({
      where: { userId_lessonId_isRevision: { userId, lessonId, isRevision: false } },
    }),
    prisma.lessonNote.findUnique({
      where: { userId_lessonId_isRevision: { userId, lessonId, isRevision: true } },
    }),
    prisma.lessonBookmark.findMany({ where: { userId, lessonId }, orderBy: { createdAt: 'desc' } }),
    prisma.lessonComment.findMany({
      where: { lessonId, deletedAt: null },
      include: { user: { select: { id: true, displayName: true, avatarUrl: true } } },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.quizAttempt.findMany({ where: { userId, lessonId }, orderBy: { attemptedAt: 'desc' } }),
    prisma.assignmentSubmission.findMany({ where: { userId, lessonId }, orderBy: { submittedAt: 'desc' } }),
    prisma.projectSubmission.findMany({ where: { userId, lessonId }, orderBy: { submittedAt: 'desc' } }),
    prisma.revisionSession.findMany({
      where: { userId, lessonId },
      orderBy: { startedAt: 'desc' },
      take: 10,
    }),
    prisma.lessonBlockDraft.findMany({
      where: { userId, lessonId },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.aiTutorSession.findMany({
      where: { userId, lessonId },
      orderBy: { updatedAt: 'desc' },
      take: 10,
      select: {
        id: true,
        title: true,
        contentBlockId: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
  ]);

  const visibleTopics = adminAccess
    ? lesson.topics
    : lesson.topics.map((topic) => ({
        ...topic,
        contentBlocks: topic.contentBlocks.filter((block) => block.status === 'published'),
      }));

  const allBlocks = visibleTopics.flatMap((topic) =>
    topic.contentBlocks.map((block) => ({
      ...block,
      topicId: topic.id,
    })),
  );

  const sections = buildEngineSections(allBlocks);
  const nextLesson = await findNextLesson(lesson.chapterId, lesson.sortOrder, courseId);

  return {
    courseId,
    courseSlug,
    lesson: {
      id: lesson.id,
      chapterId: lesson.chapterId,
      slug: lesson.slug,
      title: lesson.title,
      summary: lesson.summary,
      estimatedMinutes: lesson.estimatedMinutes,
      revisionEnabled: lesson.revisionEnabled,
      sortOrder: lesson.sortOrder,
      topics: visibleTopics,
      quizzes: lesson.quizzes,
      assignments: lesson.assignments,
      miniProjects: lesson.miniProjects,
      capstoneProjects,
    },
    sections,
    flashcardSets: lesson.flashcardSets,
    nextLesson,
    progress,
    notes,
    revisionNotes,
    revisionSessions,
    drafts,
    tutorSessions,
    bookmarks,
    comments,
    quizAttempts,
    assignmentSubmissions,
    projectSubmissions,
  };
}

async function findNextLesson(chapterId: string, currentSortOrder: number, courseId: string) {
  const nextInChapter = await prisma.lesson.findFirst({
    where: { chapterId, sortOrder: { gt: currentSortOrder } },
    orderBy: { sortOrder: 'asc' },
    select: { id: true, slug: true, title: true, chapterId: true },
  });
  if (nextInChapter) {
    return { ...nextInChapter, courseId, courseSlug: await getCourseSlug(courseId) };
  }

  const currentChapter = await prisma.chapter.findUnique({
    where: { id: chapterId },
    select: { moduleId: true, sortOrder: true },
  });
  if (!currentChapter) return null;

  const nextChapter = await prisma.chapter.findFirst({
    where: { moduleId: currentChapter.moduleId, sortOrder: { gt: currentChapter.sortOrder } },
    orderBy: { sortOrder: 'asc' },
    select: { id: true },
  });

  if (nextChapter) {
    const firstLesson = await prisma.lesson.findFirst({
      where: { chapterId: nextChapter.id },
      orderBy: { sortOrder: 'asc' },
      select: { id: true, slug: true, title: true, chapterId: true },
    });
    if (firstLesson) {
      return { ...firstLesson, courseId, courseSlug: await getCourseSlug(courseId) };
    }
  }

  const nextModule = await prisma.courseModule.findFirst({
    where: {
      courseId,
      sortOrder: {
        gt: (
          await prisma.courseModule.findFirst({
            where: { id: currentChapter.moduleId },
            select: { sortOrder: true },
          })
        )?.sortOrder ?? -1,
      },
    },
    orderBy: { sortOrder: 'asc' },
    include: {
      chapters: {
        orderBy: { sortOrder: 'asc' },
        take: 1,
        include: {
          lessons: {
            orderBy: { sortOrder: 'asc' },
            take: 1,
            select: { id: true, slug: true, title: true, chapterId: true },
          },
        },
      },
    },
  });

  const firstLesson = nextModule?.chapters[0]?.lessons[0];
  if (firstLesson) {
    return { ...firstLesson, courseId, courseSlug: await getCourseSlug(courseId) };
  }

  return null;
}

async function getCourseSlug(courseId: string) {
  const course = await prisma.course.findUnique({ where: { id: courseId }, select: { slug: true } });
  return course?.slug ?? '';
}

export async function getLearnerStats(userId: string) {
  const [enrollments, completedEnrollments, completedLessons, lessonProgressTime, quizStats, assignmentStats] =
    await Promise.all([
      prisma.courseEnrollment.count({ where: { userId } }),
      prisma.courseEnrollment.count({ where: { userId, status: 'completed' } }),
      prisma.lessonProgress.count({ where: { userId, status: 'completed' } }),
      prisma.lessonProgress.aggregate({
        where: { userId },
        _sum: { timeSpentSeconds: true },
      }),
      prisma.quizAttempt.aggregate({
        where: { userId },
        _avg: { score: true },
      }),
      prisma.assignmentSubmission.aggregate({
        where: { userId, status: { in: ['graded', 'returned'] as SubmissionStatus[] } },
        _avg: { score: true },
      }),
    ]);

  return {
    enrolledCourses: enrollments,
    completedCourses: completedEnrollments,
    completedLessons,
    totalTimeSpentSeconds: lessonProgressTime._sum.timeSpentSeconds ?? 0,
    averageQuizScore: quizStats._avg.score ?? 0,
    averageAssignmentScore: assignmentStats._avg.score ?? 0,
  };
}

export async function createRevisionSession(userId: string, input: {
  courseId: string;
  lessonId?: string;
  durationSeconds: number;
  notes?: string;
}) {
  return prisma.revisionSession.create({
    data: {
      userId,
      courseId: input.courseId,
      lessonId: input.lessonId ?? null,
      durationSeconds: input.durationSeconds,
      notes: input.notes,
      endedAt: new Date(),
    },
  });
}

export async function createFlashcardSet(
  courseId: string,
  input: { lessonId?: string; title: string; description?: string },
) {
  const course = await prisma.course.findFirst({
    where: { id: courseId, deletedAt: null },
    select: { id: true },
  });
  if (!course) throw new NotFoundError('Course', courseId);

  if (input.lessonId) {
    const lesson = await prisma.lesson.findUnique({ where: { id: input.lessonId }, select: { id: true } });
    if (!lesson) throw new NotFoundError('Lesson', input.lessonId);
  }

  return prisma.flashcardSet.create({
    data: {
      courseId,
      lessonId: input.lessonId ?? null,
      title: input.title,
      description: input.description,
    },
    include: { flashcards: { orderBy: { sortOrder: 'asc' } } },
  });
}

export async function updateFlashcardSet(
  setId: string,
  input: { title?: string; description?: string | null; lessonId?: string | null },
) {
  const set = await prisma.flashcardSet.findUnique({ where: { id: setId }, select: { id: true } });
  if (!set) throw new NotFoundError('FlashcardSet', setId);

  return prisma.flashcardSet.update({
    where: { id: setId },
    data: input,
    include: { flashcards: { orderBy: { sortOrder: 'asc' } } },
  });
}

export async function deleteFlashcardSet(setId: string) {
  const set = await prisma.flashcardSet.findUnique({ where: { id: setId }, select: { id: true } });
  if (!set) throw new NotFoundError('FlashcardSet', setId);
  return prisma.flashcardSet.delete({ where: { id: setId } });
}

export async function createFlashcard(input: {
  setId: string;
  front: string;
  back: string;
  sortOrder: number;
}) {
  const set = await prisma.flashcardSet.findUnique({ where: { id: input.setId }, select: { id: true } });
  if (!set) throw new NotFoundError('FlashcardSet', input.setId);

  return prisma.flashcard.create({ data: input });
}

export async function updateFlashcard(
  flashcardId: string,
  input: { front?: string; back?: string; sortOrder?: number },
) {
  const card = await prisma.flashcard.findUnique({ where: { id: flashcardId }, select: { id: true } });
  if (!card) throw new NotFoundError('Flashcard', flashcardId);
  return prisma.flashcard.update({ where: { id: flashcardId }, data: input });
}

export async function deleteFlashcard(flashcardId: string) {
  const card = await prisma.flashcard.findUnique({ where: { id: flashcardId }, select: { id: true } });
  if (!card) throw new NotFoundError('Flashcard', flashcardId);
  return prisma.flashcard.delete({ where: { id: flashcardId } });
}

export async function assertAdminRole(role: string): Promise<void> {
  if (role !== 'admin' && role !== 'super_admin') {
    throw new ForbiddenError('Admin access required');
  }
}
