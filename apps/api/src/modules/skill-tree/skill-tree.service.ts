import { buildSkillTree } from '@learnverse/skill-tree-engine';
import type {
  SkillTreeCatalogItem,
  SkillTreeResponse,
  SkillTreeSkillDto,
} from '@learnverse/types';
import { prisma } from '../../config/database.js';
import { NotFoundError } from '../../lib/errors.js';

function toSkillDto(
  skill: {
    id: string;
    title: string;
    description: string | null;
    sortOrder: number;
    status: SkillTreeSkillDto['status'];
    completionPct: number;
    isNext: boolean;
  },
  moduleId: string,
  moduleTitle: string,
): SkillTreeSkillDto {
  return {
    id: skill.id,
    title: skill.title,
    description: skill.description,
    sortOrder: skill.sortOrder,
    status: skill.status,
    completionPct: skill.completionPct,
    isNext: skill.isNext,
    moduleId,
    moduleTitle,
  };
}

async function loadCatalog(userId: string): Promise<SkillTreeCatalogItem[]> {
  const enrollments = await prisma.courseEnrollment.findMany({
    where: { userId },
    include: {
      course: {
        select: {
          id: true,
          title: true,
          slug: true,
          modules: {
            include: {
              chapters: {
                include: {
                  lessons: {
                    where: { publishStatus: 'published' },
                    select: { id: true },
                  },
                },
              },
            },
          },
        },
      },
    },
    orderBy: { updatedAt: 'desc' },
  });

  const allSkillIds = enrollments.flatMap((e) =>
    e.course.modules.flatMap((m) => m.chapters.flatMap((c) => c.lessons.map((l) => l.id))),
  );

  const progressRows =
    allSkillIds.length === 0
      ? []
      : await prisma.lessonProgress.findMany({
          where: { userId, lessonId: { in: allSkillIds }, status: 'completed' },
          select: { lessonId: true },
        });
  const completedSet = new Set(progressRows.map((r) => r.lessonId));

  return enrollments.map((enrollment) => {
    const skillIds = enrollment.course.modules.flatMap((m) =>
      m.chapters.flatMap((c) => c.lessons.map((l) => l.id)),
    );
    const completedSkills = skillIds.filter((id) => completedSet.has(id)).length;
    const totalSkills = skillIds.length;
    return {
      courseId: enrollment.course.id,
      title: enrollment.course.title,
      slug: enrollment.course.slug,
      progressPct:
        totalSkills > 0 ? Math.round((completedSkills / totalSkills) * 1000) / 10 : enrollment.progressPct,
      totalSkills,
      completedSkills,
    };
  });
}

export async function getSkillTree(
  userId: string,
  courseId?: string,
): Promise<SkillTreeResponse> {
  const catalog = await loadCatalog(userId);

  if (catalog.length === 0) {
    return {
      course: {
        id: '',
        title: 'No enrolled courses',
        subtitle: 'Enroll in a course to grow your skill tree.',
        slug: null,
        progressPct: 0,
        completedSkills: 0,
        totalSkills: 0,
        lockedSkills: 0,
        upcomingSkills: 0,
        inProgressSkills: 0,
        modules: [],
      },
      progress: {
        progressPct: 0,
        completedSkills: 0,
        inProgressSkills: 0,
        upcomingSkills: 0,
        lockedSkills: 0,
        totalSkills: 0,
        completedModules: 0,
        totalModules: 0,
      },
      completed: [],
      locked: [],
      upcoming: [],
      inProgress: [],
      nextSkillId: null,
      catalog: [],
    };
  }

  const selectedCourseId = courseId ?? catalog[0]!.courseId;
  if (!catalog.some((item) => item.courseId === selectedCourseId)) {
    throw new NotFoundError('Course', selectedCourseId);
  }

  const course = await prisma.course.findFirst({
    where: { id: selectedCourseId, deletedAt: null },
    include: {
      modules: {
        orderBy: { sortOrder: 'asc' },
        include: {
          chapters: {
            orderBy: { sortOrder: 'asc' },
            include: {
              lessons: {
                where: { publishStatus: 'published' },
                orderBy: { sortOrder: 'asc' },
                select: {
                  id: true,
                  title: true,
                  summary: true,
                  sortOrder: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!course) throw new NotFoundError('Course', selectedCourseId);

  const skillIds = course.modules.flatMap((m) =>
    m.chapters.flatMap((c) => c.lessons.map((l) => l.id)),
  );

  const progressRows =
    skillIds.length === 0
      ? []
      : await prisma.lessonProgress.findMany({
          where: { userId, lessonId: { in: skillIds } },
          select: { lessonId: true, status: true, completionPct: true },
        });

  const progressById = new Map(progressRows.map((row) => [row.lessonId, row]));

  const snapshot = buildSkillTree({
    id: course.id,
    title: course.title,
    subtitle: course.subtitle,
    slug: course.slug,
    modules: course.modules.map((mod) => {
      let order = 0;
      const skills = mod.chapters.flatMap((chapter) =>
        chapter.lessons.map((lesson) => {
          const progress = progressById.get(lesson.id);
          order += 1;
          return {
            id: lesson.id,
            title: lesson.title,
            description: lesson.summary,
            sortOrder: order,
            progress: {
              status: (progress?.status ?? 'not_started') as
                | 'not_started'
                | 'in_progress'
                | 'completed',
              completionPct: progress?.completionPct ?? 0,
            },
          };
        }),
      );
      return {
        id: mod.id,
        title: mod.title,
        description: mod.description,
        sortOrder: mod.sortOrder,
        skills,
      };
    }),
  });

  const modules = snapshot.course.modules.map((mod) => ({
    id: mod.id,
    title: mod.title,
    description: mod.description,
    sortOrder: mod.sortOrder,
    status: mod.status,
    progressPct: mod.progressPct,
    completedSkills: mod.completedSkills,
    totalSkills: mod.totalSkills,
    lockedSkills: mod.lockedSkills,
    upcomingSkills: mod.upcomingSkills,
    skills: mod.skills.map((skill) => toSkillDto(skill, mod.id, mod.title)),
  }));

  const flatSkills = modules.flatMap((m) => m.skills);

  return {
    course: {
      id: snapshot.course.id,
      title: snapshot.course.title,
      subtitle: snapshot.course.subtitle,
      slug: snapshot.course.slug,
      progressPct: snapshot.course.progressPct,
      completedSkills: snapshot.course.completedSkills,
      totalSkills: snapshot.course.totalSkills,
      lockedSkills: snapshot.course.lockedSkills,
      upcomingSkills: snapshot.course.upcomingSkills,
      inProgressSkills: snapshot.course.inProgressSkills,
      modules,
    },
    progress: snapshot.progress,
    completed: flatSkills.filter((s) => s.status === 'completed'),
    locked: flatSkills.filter((s) => s.status === 'locked'),
    upcoming: flatSkills.filter((s) => s.status === 'upcoming' || s.status === 'in_progress'),
    inProgress: flatSkills.filter((s) => s.status === 'in_progress'),
    nextSkillId: snapshot.nextSkillId,
    catalog,
  };
}
