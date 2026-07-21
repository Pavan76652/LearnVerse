import {
  calculateConfidence,
  calculateImprovement,
  dateRangeFromDays,
  inferLearningStyle,
  parseRangeDays,
  startOfDay,
  toDateKey,
} from '@learnverse/learning-analytics';
import type {
  AnalyticsRange,
  LearningAccuracyPoint,
  LearningProfileTopic,
  StudentLearningProfile,
} from '@learnverse/types';
import { prisma } from '../../config/database.js';
import { NotFoundError } from '../../lib/errors.js';

const MAX_TOPIC_RESULTS = 10;
const IMPROVEMENT_SAMPLE_SIZE = 20;
const DAY_MS = 86_400_000;

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Dynamic, recommendation-ready learning profile.
 *
 * `range` scopes the accuracy trend series only. Topic mastery, confidence,
 * style inference, and improvement samples remain lifetime so recommenders
 * always see the full evidence base.
 *
 * This service is deliberately independent from HTTP and the recommendation
 * engine. Admin APIs can expose it now, while future AI pipelines can import
 * the same function directly without duplicating feature engineering.
 */
export async function buildStudentLearningProfile(
  userId: string,
  range: AnalyticsRange = '30d',
): Promise<StudentLearningProfile> {
  const student = await prisma.user.findFirst({
    where: { id: userId, role: 'student', deletedAt: null },
    select: { id: true },
  });
  if (!student) throw new NotFoundError('Student', userId);

  const days = parseRangeDays(range);
  const since = startOfDay(new Date(Date.now() - (days - 1) * DAY_MS));

  const [
    strongRows,
    weakRows,
    lessonCompletion,
    codeCount,
    codeSuccessCount,
    quizAggregate,
    improvementRows,
    trendRows,
    assignmentCount,
    projectCount,
    assessmentCount,
  ] = await Promise.all([
    prisma.topicPerformance.findMany({
      where: { userId, masteryLevel: 'strong' },
      orderBy: [{ avgScore: 'desc' }, { attempts: 'desc' }],
      take: MAX_TOPIC_RESULTS,
      include: {
        topic: { select: { title: true } },
        course: { select: { title: true } },
      },
    }),
    prisma.topicPerformance.findMany({
      where: { userId, masteryLevel: 'weak' },
      orderBy: [{ avgScore: 'asc' }, { attempts: 'desc' }],
      take: MAX_TOPIC_RESULTS,
      include: {
        topic: { select: { title: true } },
        course: { select: { title: true } },
      },
    }),
    prisma.lessonProgress.aggregate({
      where: { userId, status: 'completed' },
      _avg: { timeSpentSeconds: true },
      _count: { id: true },
    }),
    prisma.codeExecutionAttempt.count({ where: { userId } }),
    prisma.codeExecutionAttempt.count({ where: { userId, exitCode: 0 } }),
    prisma.quizAttempt.aggregate({
      where: { userId },
      _avg: { score: true },
      _count: { id: true },
    }),
    prisma.quizAttempt.findMany({
      where: { userId },
      orderBy: { attemptedAt: 'desc' },
      take: IMPROVEMENT_SAMPLE_SIZE,
      select: { score: true },
    }),
    prisma.quizAttempt.findMany({
      where: { userId, attemptedAt: { gte: since } },
      orderBy: { attemptedAt: 'asc' },
      select: { score: true, attemptedAt: true },
    }),
    prisma.assignmentSubmission.count({ where: { userId } }),
    prisma.projectSubmission.count({ where: { userId } }),
    prisma.pythonAssessmentAttempt.count({
      where: { userId, submittedAt: { not: null } },
    }),
  ]);

  const mapTopic = (
    row: (typeof strongRows)[number] | (typeof weakRows)[number],
  ): LearningProfileTopic => ({
    topicId: row.topicId,
    title: row.topic.title,
    courseId: row.courseId,
    courseTitle: row.course.title,
    attempts: row.attempts,
    accuracy: round1(row.avgScore),
    lastAttemptAt: row.lastAttemptAt?.toISOString() ?? null,
  });

  const strongTopics = strongRows.map(mapTopic);
  const weakTopics = weakRows.map(mapTopic);
  const quizAttempts = quizAggregate._count.id;
  const quizAccuracy = quizAggregate._avg.score ?? 0;
  const practiceAttempts = assignmentCount + projectCount + assessmentCount;
  const completedLessons = lessonCompletion._count.id;

  const codingConfidence = calculateConfidence(
    codeCount > 0 ? (codeSuccessCount / codeCount) * 100 : 0,
    codeCount,
  );
  const quizConfidence = calculateConfidence(quizAccuracy, quizAttempts);
  const styleResult = inferLearningStyle({
    guidedLessons: completedLessons,
    codingAndPracticeAttempts: codeCount + practiceAttempts,
    quizAttempts,
  });

  // findMany is newest-first; reverse before comparing older and newer halves.
  const improvementTrend = calculateImprovement(
    improvementRows.map((row) => row.score).reverse(),
  );

  const trendBuckets = new Map<string, { count: number; sum: number }>();
  for (const attempt of trendRows) {
    const key = toDateKey(attempt.attemptedAt);
    const current = trendBuckets.get(key) ?? { count: 0, sum: 0 };
    current.count += 1;
    current.sum += attempt.score;
    trendBuckets.set(key, current);
  }

  const accuracyTrend: LearningAccuracyPoint[] = dateRangeFromDays(days).map((date) => {
    const dateKey = toDateKey(date);
    const bucket = trendBuckets.get(dateKey);
    return {
      date: dateKey,
      label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      attempts: bucket?.count ?? 0,
      accuracy: bucket ? round1(bucket.sum / bucket.count) : 0,
    };
  });

  const generatedAt = new Date().toISOString();
  const averageLessonCompletionMinutes = round1(
    (lessonCompletion._avg.timeSpentSeconds ?? 0) / 60,
  );

  return {
    userId,
    range,
    generatedAt,
    strongTopics,
    weakTopics,
    averageLessonCompletionMinutes,
    completedLessonSampleSize: completedLessons,
    codingConfidence,
    quizConfidence,
    preferredLearningStyle: {
      style: styleResult.style,
      confidence: styleResult.confidence,
      source: 'behavioral_inference',
      evidence: {
        guidedLessons: completedLessons,
        codingAndPracticeAttempts: codeCount + practiceAttempts,
        quizAttempts,
      },
    },
    accuracyTrend,
    improvementTrend,
    aiContext: {
      schemaVersion: 1,
      generatedAt,
      userId,
      signals: {
        strongTopicIds: strongTopics.map((topic) => topic.topicId),
        weakTopicIds: weakTopics.map((topic) => topic.topicId),
        averageLessonCompletionMinutes,
        codingConfidence: codingConfidence.score,
        quizConfidence: quizConfidence.score,
        preferredLearningStyle: styleResult.style,
        accuracyTrend: accuracyTrend
          .filter((point) => point.attempts > 0)
          .map((point) => point.accuracy),
        improvementDirection: improvementTrend.direction,
        improvementDelta: improvementTrend.delta,
      },
    },
  };
}
