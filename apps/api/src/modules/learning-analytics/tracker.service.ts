import { startOfDay } from '@learnverse/learning-analytics';
import { prisma } from '../../config/database.js';

function today(): Date {
  return startOfDay(new Date());
}

async function upsertDaily(
  userId: string,
  patch: {
    studyMinutes?: number;
    lessonsCompleted?: number;
    xpEarned?: number;
    quizzesTaken?: number;
    quizScoreSum?: number;
    assignmentsSubmitted?: number;
    assignmentScoreSum?: number;
    projectsCompleted?: number;
    practiceSessions?: number;
  },
): Promise<void> {
  const activityDate = today();

  await prisma.userDailyActivity.upsert({
    where: { userId_activityDate: { userId, activityDate } },
    create: {
      userId,
      activityDate,
      studyMinutes: patch.studyMinutes ?? 0,
      lessonsCompleted: patch.lessonsCompleted ?? 0,
      xpEarned: patch.xpEarned ?? 0,
      quizzesTaken: patch.quizzesTaken ?? 0,
      quizScoreSum: patch.quizScoreSum ?? 0,
      assignmentsSubmitted: patch.assignmentsSubmitted ?? 0,
      assignmentScoreSum: patch.assignmentScoreSum ?? 0,
      projectsCompleted: patch.projectsCompleted ?? 0,
      practiceSessions: patch.practiceSessions ?? 0,
    },
    update: {
      studyMinutes: patch.studyMinutes ? { increment: patch.studyMinutes } : undefined,
      lessonsCompleted: patch.lessonsCompleted ? { increment: patch.lessonsCompleted } : undefined,
      xpEarned: patch.xpEarned ? { increment: patch.xpEarned } : undefined,
      quizzesTaken: patch.quizzesTaken ? { increment: patch.quizzesTaken } : undefined,
      quizScoreSum: patch.quizScoreSum ? { increment: patch.quizScoreSum } : undefined,
      assignmentsSubmitted: patch.assignmentsSubmitted
        ? { increment: patch.assignmentsSubmitted }
        : undefined,
      assignmentScoreSum: patch.assignmentScoreSum
        ? { increment: patch.assignmentScoreSum }
        : undefined,
      projectsCompleted: patch.projectsCompleted ? { increment: patch.projectsCompleted } : undefined,
      practiceSessions: patch.practiceSessions ? { increment: patch.practiceSessions } : undefined,
    },
  });
}

export async function trackStudyTime(userId: string, minutes: number): Promise<void> {
  if (minutes <= 0) return;
  await upsertDaily(userId, { studyMinutes: minutes });
}

export async function trackLessonComplete(userId: string, minutes: number, xp: number): Promise<void> {
  await upsertDaily(userId, {
    studyMinutes: minutes,
    lessonsCompleted: 1,
    xpEarned: xp,
  });
}

export async function trackQuizAttempt(userId: string, score: number, xp: number): Promise<void> {
  await upsertDaily(userId, {
    quizzesTaken: 1,
    quizScoreSum: score,
    xpEarned: xp,
  });
}

export async function trackAssignmentSubmit(userId: string, score: number | null, xp: number): Promise<void> {
  await upsertDaily(userId, {
    assignmentsSubmitted: 1,
    assignmentScoreSum: score ?? 0,
    xpEarned: xp,
  });
}

export async function trackProjectComplete(userId: string, xp: number): Promise<void> {
  await upsertDaily(userId, {
    projectsCompleted: 1,
    xpEarned: xp,
  });
}

export async function trackPracticeSession(userId: string, xp = 0): Promise<void> {
  await upsertDaily(userId, {
    practiceSessions: 1,
    xpEarned: xp > 0 ? xp : undefined,
  });
}

export async function trackXpEarned(userId: string, xp: number): Promise<void> {
  if (xp <= 0) return;
  await upsertDaily(userId, { xpEarned: xp });
}

export async function updateTopicPerformance(
  userId: string,
  lessonId: string,
  score: number,
): Promise<void> {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: {
      chapter: { select: { module: { select: { courseId: true } } } },
      topics: { select: { id: true }, orderBy: { sortOrder: 'asc' }, take: 1 },
    },
  });
  if (!lesson?.topics[0]) return;

  const topicId = lesson.topics[0].id;
  const courseId = lesson.chapter.module.courseId;

  const existing = await prisma.topicPerformance.findUnique({
    where: { userId_topicId: { userId, topicId } },
  });

  const attempts = (existing?.attempts ?? 0) + 1;
  const avgScore = existing
    ? (existing.avgScore * existing.attempts + score) / attempts
    : score;

  const masteryLevel = avgScore < 60 ? 'weak' : avgScore >= 85 ? 'strong' : 'learning';

  await prisma.topicPerformance.upsert({
    where: { userId_topicId: { userId, topicId } },
    create: {
      userId,
      topicId,
      courseId,
      attempts,
      avgScore,
      masteryLevel,
      lastAttemptAt: new Date(),
    },
    update: {
      attempts,
      avgScore,
      masteryLevel,
      lastAttemptAt: new Date(),
    },
  });
}

export async function refreshRecommendations(userId: string): Promise<void> {
  const { refreshRecommendations: refreshAi } = await import(
    '../ai-recommendations/ai-recommendations.service.js'
  );
  await refreshAi(userId);
}
