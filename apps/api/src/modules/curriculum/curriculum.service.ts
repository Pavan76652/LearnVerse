import { buildPython36Curriculum } from '@learnverse/python-curriculum';
import { prisma } from '../../config/database.js';

export interface ModuleProgressItem {
  moduleId: string;
  moduleTitle: string;
  sortOrder: number;
  totalLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  progressPct: number;
  totalMinutes: number;
  completedMinutes: number;
}

export interface CurriculumStructureLesson {
  id: string;
  title: string;
  estimatedMinutes: number;
  sortOrder: number;
  publishStatus: string;
}

export interface CurriculumStructureModule {
  id: string;
  title: string;
  description: string | null;
  sortOrder: number;
  chapterCount: number;
  lessonCount: number;
  publishedLessons: number;
  draftLessons: number;
  estimatedMinutes: number;
  /** CMS / curriculum difficulty label when available. */
  difficulty: string | null;
  lessons: CurriculumStructureLesson[];
}

export interface CurriculumStructureResponse {
  course: {
    id: string;
    slug: string;
    title: string;
    subtitle: string | null;
    totalModules: number;
    totalChapters: number;
    totalLessons: number;
    estimatedMinutes: number;
  };
  modules: CurriculumStructureModule[];
}

const PYTHON_COMPLETE_SLUG = 'python-complete';

function difficultyFromAudience(level: string | undefined): string | null {
  if (!level) return null;
  if (level === 'absolute_beginner') return 'beginner';
  if (level === 'ai_engineer' || level === 'professional') return 'advanced';
  return level;
}

export async function getPythonCompleteStructure(): Promise<CurriculumStructureResponse> {
  const planned = buildPython36Curriculum();
  const difficultyByOrder = new Map(
    planned.modules.map((m) => [m.sortOrder, difficultyFromAudience(m.audienceLevel)]),
  );

  const course = await prisma.course.findFirst({
    where: { slug: PYTHON_COMPLETE_SLUG, deletedAt: null },
    include: {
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
                  title: true,
                  publishStatus: true,
                  estimatedMinutes: true,
                  sortOrder: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!course) {
    return {
      course: {
        id: '',
        slug: planned.slug,
        title: planned.title,
        subtitle: planned.subtitle,
        totalModules: planned.totalModules,
        totalChapters: planned.totalChapters,
        totalLessons: planned.totalLessons,
        estimatedMinutes: planned.estimatedMinutes,
      },
      modules: planned.modules.map((m, index) => {
        const lessons = m.chapters.flatMap((ch, ci) =>
          ch.lessons.map((lesson, li) => ({
            id: `planned-${index}-${ci}-${li}`,
            title: lesson.title,
            estimatedMinutes: lesson.estimatedMinutes,
            sortOrder: li,
            publishStatus: 'draft',
          })),
        );
        return {
          id: `planned-${index}`,
          title: m.title,
          description: m.description,
          sortOrder: m.sortOrder,
          chapterCount: m.chapters.length,
          lessonCount: lessons.length,
          publishedLessons: 0,
          draftLessons: lessons.length,
          estimatedMinutes: lessons.reduce((s, l) => s + l.estimatedMinutes, 0),
          difficulty: difficultyFromAudience(m.audienceLevel),
          lessons,
        };
      }),
    };
  }

  let totalChapters = 0;
  let totalLessons = 0;

  const modules: CurriculumStructureModule[] = course.modules.map((module) => {
    const lessons = module.chapters.flatMap((ch) => ch.lessons);
    totalChapters += module.chapters.length;
    totalLessons += lessons.length;
    const estimatedMinutes = lessons.reduce((s, l) => s + l.estimatedMinutes, 0);
    return {
      id: module.id,
      title: module.title,
      description: module.description,
      sortOrder: module.sortOrder,
      chapterCount: module.chapters.length,
      lessonCount: lessons.length,
      publishedLessons: lessons.filter((l) => l.publishStatus === 'published').length,
      draftLessons: lessons.filter((l) => l.publishStatus === 'draft').length,
      estimatedMinutes,
      difficulty: difficultyByOrder.get(module.sortOrder) ?? null,
      lessons: lessons.map((lesson, index) => ({
        id: lesson.id,
        title: lesson.title,
        estimatedMinutes: lesson.estimatedMinutes,
        sortOrder: lesson.sortOrder ?? index,
        publishStatus: lesson.publishStatus,
      })),
    };
  });

  return {
    course: {
      id: course.id,
      slug: course.slug,
      title: course.title,
      subtitle: course.subtitle,
      totalModules: course.modules.length,
      totalChapters,
      totalLessons,
      estimatedMinutes: course.estimatedMinutes,
    },
    modules,
  };
}

export async function getModuleProgress(
  userId: string,
  courseSlug = PYTHON_COMPLETE_SLUG,
): Promise<ModuleProgressItem[]> {
  const course = await prisma.course.findFirst({
    where: { slug: courseSlug, deletedAt: null },
    include: {
      modules: {
        orderBy: { sortOrder: 'asc' },
        include: {
          chapters: {
            include: {
              lessons: { select: { id: true, estimatedMinutes: true } },
            },
          },
        },
      },
    },
  });

  if (!course) return [];

  const lessonIds = course.modules.flatMap((m) =>
    m.chapters.flatMap((ch) => ch.lessons.map((l) => l.id)),
  );

  const progressRows = await prisma.lessonProgress.findMany({
    where: { userId, lessonId: { in: lessonIds } },
    select: { lessonId: true, status: true, timeSpentSeconds: true },
  });

  const progressByLesson = new Map(progressRows.map((r) => [r.lessonId, r]));

  return course.modules.map((module) => {
    const lessons = module.chapters.flatMap((ch) => ch.lessons);
    let completed = 0;
    let inProgress = 0;
    let completedMinutes = 0;
    const totalMinutes = lessons.reduce((s, l) => s + l.estimatedMinutes, 0);

    for (const lesson of lessons) {
      const progress = progressByLesson.get(lesson.id);
      if (progress?.status === 'completed') {
        completed += 1;
        completedMinutes += Math.floor((progress.timeSpentSeconds ?? 0) / 60) || lesson.estimatedMinutes;
      } else if (progress?.status === 'in_progress') {
        inProgress += 1;
        completedMinutes += Math.floor((progress.timeSpentSeconds ?? 0) / 60);
      }
    }

    const total = lessons.length;
    return {
      moduleId: module.id,
      moduleTitle: module.title,
      sortOrder: module.sortOrder,
      totalLessons: total,
      completedLessons: completed,
      inProgressLessons: inProgress,
      progressPct: total > 0 ? Math.round((completed / total) * 1000) / 10 : 0,
      totalMinutes,
      completedMinutes,
    };
  });
}

export async function getAdminCurriculumOverview(courseSlug = PYTHON_COMPLETE_SLUG) {
  const [structure, enrollmentCount, lessonCount] = await Promise.all([
    getPythonCompleteStructure(),
    prisma.courseEnrollment.count({
      where: { course: { slug: courseSlug } },
    }),
    prisma.lesson.count({
      where: { chapter: { module: { course: { slug: courseSlug } } } },
    }),
  ]);

  return {
    ...structure,
    stats: {
      enrollments: enrollmentCount,
      lessonsInDb: lessonCount,
      contentStatus: 'structure_only',
    },
  };
}
