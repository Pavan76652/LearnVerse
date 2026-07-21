import {
  buildAiFeedback,
  buildInsights,
  buildMonthlyPlan,
  buildRecommendations,
  buildRoadmapMilestones,
  buildWeeklyPlan,
} from '@learnverse/ai-recommendations';
import { startOfDay } from '@learnverse/learning-analytics';
import type {
  AiRecommendationEngineResponse,
  AiRecommendationItem,
  LearnerAnalysisProfile,
  LearningRoadmap,
  NextBestRecommendationResponse,
  RecommendationLessonSignal,
  StudentInsightItem,
  StudyPlan,
} from '@learnverse/types';
import type { RecommendationType } from '@prisma/client';
import { dailyPeriodKey } from '@learnverse/utils';
import { prisma } from '../../config/database.js';
import { generateRecommendations } from '../../lib/ai-service-client.js';

const MANAGED_TYPES: RecommendationType[] = [
  'revision',
  'course',
  'lesson',
  'ai_insight',
  'next_lesson',
  'practice_question',
  'project',
  'interview_question',
];

function mapRecommendationType(type: string): RecommendationType {
  const allowed: RecommendationType[] = [
    'revision',
    'course',
    'lesson',
    'challenge',
    'ai_insight',
    'next_lesson',
    'practice_question',
    'project',
    'interview_question',
  ];
  return allowed.includes(type as RecommendationType) ? (type as RecommendationType) : 'ai_insight';
}

export async function buildLearnerProfile(userId: string): Promise<LearnerAnalysisProfile> {
  const since = startOfDay(new Date(Date.now() - 29 * 86400000));
  const todayKey = dailyPeriodKey();

  const [
    completedLessons,
    inProgressCourses,
    quizAgg,
    assignmentAgg,
    projectCount,
    dailyRows,
    profile,
    weakTopics,
    strongTopics,
    goals,
    incompleteRows,
    recentlyViewedRows,
    dailyGoal,
  ] = await Promise.all([
    prisma.lessonProgress.count({ where: { userId, status: 'completed' } }),
    prisma.courseEnrollment.count({ where: { userId, status: 'in_progress' } }),
    prisma.quizAttempt.aggregate({ where: { userId }, _avg: { score: true } }),
    prisma.assignmentSubmission.aggregate({
      where: { userId, status: { in: ['graded', 'returned'] } },
      _avg: { score: true },
    }),
    prisma.projectSubmission.count({
      where: { userId, status: { in: ['submitted', 'graded'] } },
    }),
    prisma.userDailyActivity.findMany({
      where: { userId, activityDate: { gte: since } },
    }),
    prisma.userProfile.findUnique({ where: { userId } }),
    prisma.topicPerformance.findMany({
      where: { userId, masteryLevel: 'weak' },
      include: { topic: { select: { title: true } }, course: { select: { title: true } } },
      orderBy: { avgScore: 'asc' },
      take: 5,
    }),
    prisma.topicPerformance.findMany({
      where: { userId, masteryLevel: 'strong' },
      include: { topic: { select: { title: true } }, course: { select: { title: true } } },
      orderBy: { avgScore: 'desc' },
      take: 5,
    }),
    prisma.userGoal.findMany({
      where: { userId, completedAt: null },
      orderBy: { updatedAt: 'desc' },
      take: 5,
    }),
    prisma.lessonProgress.findMany({
      where: { userId, status: 'in_progress' },
      orderBy: { updatedAt: 'desc' },
      take: 8,
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            chapter: {
              select: {
                module: {
                  select: { course: { select: { id: true, title: true, slug: true } } },
                },
              },
            },
          },
        },
      },
    }),
    prisma.lessonProgress.findMany({
      where: { userId, lastVisitedAt: { not: null }, status: { not: 'completed' } },
      orderBy: { lastVisitedAt: 'desc' },
      take: 8,
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            chapter: {
              select: {
                module: {
                  select: { course: { select: { id: true, title: true, slug: true } } },
                },
              },
            },
          },
        },
      },
    }),
    prisma.userGoal.findFirst({
      where: { userId, period: 'daily', periodKey: todayKey },
    }),
  ]);

  const totalStudyMinutes = dailyRows.reduce((sum, row) => sum + row.studyMinutes, 0);
  const recentActivityDays = dailyRows.filter(
    (row) => row.studyMinutes > 0 || row.lessonsCompleted > 0,
  ).length;

  const toLessonSignal = (row: (typeof incompleteRows)[number]): RecommendationLessonSignal => ({
    lessonId: row.lesson.id,
    lessonTitle: row.lesson.title,
    courseId: row.lesson.chapter.module.course.id,
    courseTitle: row.lesson.chapter.module.course.title,
    courseSlug: row.lesson.chapter.module.course.slug,
    completionPct: row.completionPct,
    lastVisitedAt: row.lastVisitedAt?.toISOString() ?? null,
  });

  return {
    completedLessons,
    inProgressCourses,
    averageQuizScore: quizAgg._avg.score ?? 0,
    averageAssignmentScore: assignmentAgg._avg.score ?? 0,
    projectsCompleted: projectCount,
    totalStudyMinutes,
    streakCurrent: profile?.streakCurrent ?? 0,
    weakTopics: weakTopics.map((row) => ({
      topicId: row.topicId,
      title: row.topic.title,
      courseTitle: row.course.title,
      avgScore: row.avgScore,
    })),
    strongTopics: strongTopics.map((row) => ({
      topicId: row.topicId,
      title: row.topic.title,
      courseTitle: row.course.title,
      avgScore: row.avgScore,
    })),
    goals: goals.map((goal) => ({
      period: goal.period,
      progressLessons: goal.progressLessons,
      targetLessons: goal.targetLessons,
      completed: goal.completedAt !== null,
    })),
    recentActivityDays,
    incompleteLessons: incompleteRows.map(toLessonSignal),
    recentlyViewedLessons: recentlyViewedRows.map(toLessonSignal),
    dailyGoal: dailyGoal
      ? {
          progressLessons: dailyGoal.progressLessons,
          targetLessons: dailyGoal.targetLessons,
          progressMinutes: dailyGoal.progressMinutes,
          targetMinutes: dailyGoal.targetMinutes,
          completed: dailyGoal.completedAt !== null,
        }
      : null,
  };
}

async function findNextLessonsForUser(
  userId: string,
): Promise<Array<{ lessonId: string; lessonTitle: string; courseTitle: string; courseId: string; courseSlug: string }>> {
  const enrollments = await prisma.courseEnrollment.findMany({
    where: { userId, status: 'in_progress' },
    include: {
      course: {
        select: {
          id: true,
          title: true,
          slug: true,
          modules: {
            orderBy: { sortOrder: 'asc' },
            select: {
              chapters: {
                orderBy: { sortOrder: 'asc' },
                select: {
                  lessons: {
                    orderBy: { sortOrder: 'asc' },
                    select: { id: true, title: true, slug: true },
                  },
                },
              },
            },
          },
        },
      },
    },
    orderBy: { updatedAt: 'desc' },
    take: 2,
  });

  const completedIds = new Set(
    (
      await prisma.lessonProgress.findMany({
        where: { userId, status: 'completed' },
        select: { lessonId: true },
      })
    ).map((row) => row.lessonId),
  );

  const results: Array<{
    lessonId: string;
    lessonTitle: string;
    courseTitle: string;
    courseId: string;
    courseSlug: string;
  }> = [];

  for (const enrollment of enrollments) {
    let found = false;
    for (const module of enrollment.course.modules) {
      for (const chapter of module.chapters) {
        for (const lesson of chapter.lessons) {
          if (!completedIds.has(lesson.id)) {
            results.push({
              lessonId: lesson.id,
              lessonTitle: lesson.title,
              courseTitle: enrollment.course.title,
              courseId: enrollment.course.id,
              courseSlug: enrollment.course.slug,
            });
            found = true;
            break;
          }
        }
        if (found) break;
      }
      if (found) break;
    }
  }

  return results.slice(0, 4);
}

/** Merge curriculum-ordered next lessons that were never started into the ranked list. */
function mergeCurriculumNextLessons(
  items: AiRecommendationItem[],
  nextLessons: Array<{
    lessonId: string;
    lessonTitle: string;
    courseTitle: string;
    courseId: string;
    courseSlug: string;
  }>,
): AiRecommendationItem[] {
  const seen = new Set(
    items
      .map((item) => item.metadata.lessonId)
      .filter((id): id is string => typeof id === 'string'),
  );
  const merged = [...items];

  for (const [index, lesson] of nextLessons.entries()) {
    if (seen.has(lesson.lessonId)) continue;
    seen.add(lesson.lessonId);
    merged.push({
      type: 'next_lesson',
      title: `Next: ${lesson.lessonTitle}`,
      description: `Continue ${lesson.courseTitle} with your next lesson.`,
      priority: 100 - index,
      metadata: {
        lessonId: lesson.lessonId,
        courseId: lesson.courseId,
        courseSlug: lesson.courseSlug,
        reason: 'current_progress',
      },
      href: `/learn/lessons/${lesson.lessonId}`,
      reason: 'current_progress',
    });
  }

  return merged.sort((a, b) => b.priority - a.priority);
}

/**
 * Heuristic Recommendation Engine — next-best learning activity.
 * Uses only reusable ranking logic. Does not call the AI service.
 */
export async function getNextBestRecommendations(
  userId: string,
): Promise<NextBestRecommendationResponse> {
  const profile = await buildLearnerProfile(userId);
  const nextLessons = await findNextLessonsForUser(userId);
  const recommendations = mergeCurriculumNextLessons(
    buildRecommendations(profile),
    nextLessons,
  ).slice(0, 12);

  return {
    nextBest: recommendations[0] ?? null,
    recommendations,
    profile,
    generatedAt: new Date().toISOString(),
  };
}

function weekBounds(): { startsAt: Date; endsAt: Date } {
  const now = new Date();
  const day = now.getUTCDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const startsAt = startOfDay(new Date(now));
  startsAt.setUTCDate(startsAt.getUTCDate() + mondayOffset);
  const endsAt = new Date(startsAt);
  endsAt.setUTCDate(endsAt.getUTCDate() + 6);
  endsAt.setUTCHours(23, 59, 59, 999);
  return { startsAt, endsAt };
}

function monthBounds(): { startsAt: Date; endsAt: Date } {
  const now = new Date();
  const startsAt = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const endsAt = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59, 999));
  return { startsAt, endsAt };
}

export async function refreshRecommendations(userId: string): Promise<void> {
  const profile = await buildLearnerProfile(userId);
  const nextLessons = await findNextLessonsForUser(userId);

  let heuristicItems = mergeCurriculumNextLessons(buildRecommendations(profile), nextLessons);
  let aiFeedback = buildAiFeedback(profile);

  const inProgressCourses = await prisma.courseEnrollment.findMany({
    where: { userId, status: 'in_progress' },
    include: { course: { select: { id: true, title: true, slug: true } } },
    orderBy: { updatedAt: 'desc' },
    take: 3,
  });

  for (const [index, enrollment] of inProgressCourses.entries()) {
    heuristicItems.push({
      type: 'course',
      title: `Continue: ${enrollment.course.title}`,
      description: `You're ${Math.round(enrollment.progressPct)}% through this course.`,
      priority: 50 - index,
      metadata: { courseId: enrollment.course.id, slug: enrollment.course.slug },
      href: `/courses/${enrollment.course.slug}`,
      reason: 'current_progress',
    });
  }

  heuristicItems = heuristicItems.sort((a, b) => b.priority - a.priority);

  try {
    const aiResult = await generateRecommendations({
      profile: profile as unknown as Record<string, unknown>,
      heuristicRecommendations: heuristicItems as unknown as Array<Record<string, unknown>>,
      heuristicFeedback: aiFeedback,
    });
    aiFeedback = aiResult.aiFeedback;
    if (aiResult.enhancedRecommendations.length > 0) {
      heuristicItems = aiResult.enhancedRecommendations as unknown as AiRecommendationItem[];
    }
  } catch {
    // Heuristic fallback when AI service is unavailable
  }

  await prisma.learningRecommendation.deleteMany({
    where: { userId, type: { in: MANAGED_TYPES } },
  });

  if (heuristicItems.length > 0) {
    await prisma.learningRecommendation.createMany({
      data: heuristicItems.slice(0, 20).map((item) => ({
        userId,
        type: mapRecommendationType(item.type),
        title: item.title,
        description: item.description,
        priority: item.priority,
        metadata: {
          ...item.metadata,
          ...(item.href ? { href: item.href } : {}),
        } as object,
      })),
    });
  }

  const milestones = buildRoadmapMilestones(profile, nextLessons);
  const weeklyItems = buildWeeklyPlan(profile);
  const monthlyItems = buildMonthlyPlan(profile);
  const insights = buildInsights(profile);

  const { startsAt: weekStart, endsAt: weekEnd } = weekBounds();
  const { startsAt: monthStart, endsAt: monthEnd } = monthBounds();

  await prisma.learningRoadmap.create({
    data: {
      userId,
      title: 'Personal Learning Roadmap',
      summary: `Roadmap based on ${profile.completedLessons} completed lessons and your current goals.`,
      milestonesJson: milestones as object,
      aiFeedback,
    },
  });

  await prisma.studyPlan.deleteMany({
    where: { userId, period: 'weekly', startsAt: { gte: weekStart } },
  });
  await prisma.studyPlan.deleteMany({
    where: { userId, period: 'monthly', startsAt: { gte: monthStart } },
  });

  await prisma.studyPlan.createMany({
    data: [
      {
        userId,
        period: 'weekly',
        title: 'Weekly Study Plan',
        itemsJson: weeklyItems as object,
        startsAt: weekStart,
        endsAt: weekEnd,
      },
      {
        userId,
        period: 'monthly',
        title: 'Monthly Study Plan',
        itemsJson: monthlyItems as object,
        startsAt: monthStart,
        endsAt: monthEnd,
      },
    ],
  });

  await prisma.studentInsight.deleteMany({
    where: { userId, createdAt: { gte: startOfDay(new Date()) } },
  });

  if (insights.length > 0) {
    await prisma.studentInsight.createMany({
      data: insights.map((insight) => ({
        userId,
        category: insight.category,
        title: insight.title,
        content: insight.content,
        metadata: insight.metadata as object,
      })),
    });
  }
}

function mapRoadmap(row: {
  id: string;
  title: string;
  summary: string | null;
  milestonesJson: unknown;
  aiFeedback: string | null;
  generatedAt: Date;
}): LearningRoadmap {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    milestones: row.milestonesJson as LearningRoadmap['milestones'],
    aiFeedback: row.aiFeedback,
    generatedAt: row.generatedAt.toISOString(),
  };
}

function mapStudyPlan(row: {
  id: string;
  period: 'weekly' | 'monthly';
  title: string;
  itemsJson: unknown;
  startsAt: Date;
  endsAt: Date;
  generatedAt: Date;
}): StudyPlan {
  return {
    id: row.id,
    period: row.period,
    title: row.title,
    items: row.itemsJson as StudyPlan['items'],
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt.toISOString(),
    generatedAt: row.generatedAt.toISOString(),
  };
}

function mapInsight(row: {
  id: string;
  category: StudentInsightItem['category'];
  title: string;
  content: string;
  metadata: unknown;
  createdAt: Date;
}): StudentInsightItem {
  return {
    id: row.id,
    category: row.category,
    title: row.title,
    content: row.content,
    metadata: (row.metadata ?? {}) as Record<string, unknown>,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function getRecommendationEngine(
  userId: string,
  refresh = true,
): Promise<AiRecommendationEngineResponse> {
  if (refresh) {
    await refreshRecommendations(userId);
  }

  const profile = await buildLearnerProfile(userId);

  const [recommendations, roadmap, weeklyPlan, monthlyPlan, insights] = await Promise.all([
    prisma.learningRecommendation.findMany({
      where: { userId, dismissed: false },
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
      take: 20,
    }),
    prisma.learningRoadmap.findFirst({
      where: { userId },
      orderBy: { generatedAt: 'desc' },
    }),
    prisma.studyPlan.findFirst({
      where: { userId, period: 'weekly' },
      orderBy: { generatedAt: 'desc' },
    }),
    prisma.studyPlan.findFirst({
      where: { userId, period: 'monthly' },
      orderBy: { generatedAt: 'desc' },
    }),
    prisma.studentInsight.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
  ]);

  return {
    profile,
    recommendations: recommendations.map((row) => ({
      type: row.type as AiRecommendationItem['type'],
      title: row.title,
      description: row.description,
      priority: row.priority,
      metadata: {
        ...(row.metadata as Record<string, unknown>),
        id: row.id,
      },
      href: (row.metadata as Record<string, unknown>).href as string | undefined,
    })),
    roadmap: roadmap ? mapRoadmap(roadmap) : null,
    weeklyPlan: weeklyPlan ? mapStudyPlan(weeklyPlan) : null,
    monthlyPlan: monthlyPlan ? mapStudyPlan(monthlyPlan) : null,
    insights: insights.map(mapInsight),
    aiFeedback: roadmap?.aiFeedback ?? buildAiFeedback(profile),
  };
}

export async function getLatestRoadmap(userId: string): Promise<LearningRoadmap | null> {
  const row = await prisma.learningRoadmap.findFirst({
    where: { userId },
    orderBy: { generatedAt: 'desc' },
  });
  return row ? mapRoadmap(row) : null;
}

export async function getStudyPlans(userId: string): Promise<{
  weekly: StudyPlan | null;
  monthly: StudyPlan | null;
}> {
  const [weekly, monthly] = await Promise.all([
    prisma.studyPlan.findFirst({
      where: { userId, period: 'weekly' },
      orderBy: { generatedAt: 'desc' },
    }),
    prisma.studyPlan.findFirst({
      where: { userId, period: 'monthly' },
      orderBy: { generatedAt: 'desc' },
    }),
  ]);
  return {
    weekly: weekly ? mapStudyPlan(weekly) : null,
    monthly: monthly ? mapStudyPlan(monthly) : null,
  };
}

export async function getStudentInsights(userId: string): Promise<StudentInsightItem[]> {
  const rows = await prisma.studentInsight.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 30,
  });
  return rows.map(mapInsight);
}

export async function dismissRecommendation(userId: string, id: string): Promise<void> {
  await prisma.learningRecommendation.updateMany({
    where: { id, userId },
    data: { dismissed: true },
  });
}
