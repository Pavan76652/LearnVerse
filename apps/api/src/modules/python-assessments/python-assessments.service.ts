import { randomBytes } from 'node:crypto';
import type { AssessmentQuestionType, Prisma } from '@prisma/client';
import { stripCorrectAnswers, type QuestionPayload } from '@learnverse/python-assessments';
import { prisma } from '../../config/database.js';
import { NotFoundError, ValidationError } from '../../lib/errors.js';
import { onQuizAttempt } from '../gamification/gamification.engine.js';
import { trackQuizAttempt } from '../learning-analytics/tracker.service.js';
import { gradeQuestion } from './python-assessments.grader.js';

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

export async function listAssessments() {
  return prisma.pythonAssessment.findMany({
    where: { isPublished: true },
    orderBy: [{ difficulty: 'asc' }, { title: 'asc' }],
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      difficulty: true,
      timeLimitSeconds: true,
      passingScore: true,
      questionCount: true,
      topics: true,
      _count: { select: { questions: true } },
    },
  });
}

export async function getAssessmentBySlug(slug: string) {
  const assessment = await prisma.pythonAssessment.findFirst({
    where: { slug, isPublished: true },
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      difficulty: true,
      timeLimitSeconds: true,
      passingScore: true,
      questionCount: true,
      randomizeQuestions: true,
      topics: true,
      certificateTitle: true,
      _count: { select: { questions: true } },
    },
  });
  if (!assessment) throw new NotFoundError('PythonAssessment', slug);
  return assessment;
}

export async function startAssessment(userId: string, slug: string) {
  const assessment = await prisma.pythonAssessment.findFirst({
    where: { slug, isPublished: true },
    include: { questions: { orderBy: { sortOrder: 'asc' } } },
  });
  if (!assessment) throw new NotFoundError('PythonAssessment', slug);
  if (!assessment.questions.length) throw new ValidationError('Assessment has no questions');

  const pool = assessment.randomizeQuestions
    ? shuffle(assessment.questions)
    : assessment.questions;
  const selected = pool.slice(0, Math.min(assessment.questionCount, pool.length));

  const attempt = await prisma.pythonAssessmentAttempt.create({
    data: {
      userId,
      assessmentId: assessment.id,
      questionIdsJson: selected.map((q) => q.id),
    },
  });

  return {
    attemptId: attempt.id,
    assessment: {
      id: assessment.id,
      slug: assessment.slug,
      title: assessment.title,
      timeLimitSeconds: assessment.timeLimitSeconds,
      passingScore: assessment.passingScore,
      questionCount: selected.length,
    },
    startedAt: attempt.startedAt.toISOString(),
    questions: selected.map((q) => ({
      id: q.id,
      type: q.type,
      prompt: q.prompt,
      difficulty: q.difficulty,
      topic: q.topic,
      points: q.points,
      payload: stripCorrectAnswers(q.type, q.payloadJson as unknown as QuestionPayload),
    })),
  };
}

export async function submitAssessment(
  userId: string,
  attemptId: string,
  input: { answers: Record<string, unknown>; timeSpentSeconds: number },
) {
  const attempt = await prisma.pythonAssessmentAttempt.findFirst({
    where: { id: attemptId, userId },
    include: {
      assessment: true,
    },
  });
  if (!attempt) throw new NotFoundError('PythonAssessmentAttempt', attemptId);
  if (attempt.submittedAt) throw new ValidationError('Attempt already submitted');

  const questionIds = attempt.questionIdsJson as string[];
  const questions = await prisma.pythonAssessmentQuestion.findMany({
    where: { id: { in: questionIds } },
  });
  const questionMap = new Map(questions.map((q) => [q.id, q]));

  const orderedQuestions = questionIds
    .map((id) => questionMap.get(id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));

  const results = [];
  let pointsEarned = 0;
  let pointsPossible = 0;

  for (const question of orderedQuestions) {
    const result = await gradeQuestion(
      question.type,
      question.payloadJson as unknown as QuestionPayload,
      question.points,
      question.explanation,
      question.id,
      input.answers[question.id],
    );
    results.push(result);
    pointsEarned += result.pointsEarned;
    pointsPossible += result.pointsPossible;
  }

  const score = pointsPossible > 0 ? Math.round((pointsEarned / pointsPossible) * 100) : 0;
  const passed = score >= attempt.assessment.passingScore;
  const timeLimitExceeded = input.timeSpentSeconds > attempt.assessment.timeLimitSeconds;

  let certificateCode: string | null = null;
  if (passed) {
    certificateCode = randomBytes(8).toString('hex');
    const existingCert = await prisma.userCertificate.findFirst({
      where: {
        userId,
        courseId: attempt.assessment.courseId,
        metadataJson: { path: ['assessmentSlug'], equals: attempt.assessment.slug },
      },
    });
    if (!existingCert) {
      await prisma.userCertificate.create({
        data: {
          userId,
          courseId: attempt.assessment.courseId,
          title:
            attempt.assessment.certificateTitle ??
            `${attempt.assessment.title} Certificate`,
          verificationCode: certificateCode,
          metadataJson: {
            assessmentId: attempt.assessment.id,
            assessmentSlug: attempt.assessment.slug,
            score,
            issuedFor: 'python_assessment',
          } as Prisma.InputJsonValue,
        },
      });
    } else {
      certificateCode = existingCert.verificationCode;
    }
  }

  const updated = await prisma.pythonAssessmentAttempt.update({
    where: { id: attemptId },
    data: {
      score,
      passed: passed && !timeLimitExceeded,
      timeSpentSeconds: input.timeSpentSeconds,
      answersJson: input.answers as Prisma.InputJsonValue,
      resultsJson: results as unknown as Prisma.InputJsonValue,
      submittedAt: new Date(),
      certificateCode: passed ? certificateCode : null,
    },
  });

  void onQuizAttempt(userId, score).catch(() => undefined);
  const xp = score >= 100 ? 50 : score >= 70 ? 25 : 10;
  void trackQuizAttempt(userId, score, xp).catch(() => undefined);

  return {
    attemptId: updated.id,
    score,
    passed: updated.passed,
    timeSpentSeconds: updated.timeSpentSeconds,
    timeLimitExceeded,
    passingScore: attempt.assessment.passingScore,
    certificateCode: updated.certificateCode,
    results,
    breakdown: summarizeByType(results, orderedQuestions),
  };
}

function summarizeByType(
  results: Awaited<ReturnType<typeof gradeQuestion>>[],
  questions: Array<{ id: string; type: AssessmentQuestionType; difficulty: string }>,
) {
  const byType: Record<string, { correct: number; total: number }> = {};
  for (const question of questions) {
    byType[question.type] ??= { correct: 0, total: 0 };
    byType[question.type]!.total += 1;
    const result = results.find((r) => r.questionId === question.id);
    if (result?.correct) byType[question.type]!.correct += 1;
  }
  return byType;
}

export async function getUserAnalytics(userId: string) {
  const attempts = await prisma.pythonAssessmentAttempt.findMany({
    where: { userId, submittedAt: { not: null } },
    include: {
      assessment: { select: { slug: true, title: true, difficulty: true } },
    },
    orderBy: { submittedAt: 'desc' },
    take: 50,
  });

  const passed = attempts.filter((a) => a.passed).length;
  const avgScore =
    attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length)
      : 0;

  const byDifficulty: Record<string, { attempts: number; passed: number; avgScore: number }> = {};
  for (const attempt of attempts) {
    const key = attempt.assessment.difficulty;
    byDifficulty[key] ??= { attempts: 0, passed: 0, avgScore: 0 };
    byDifficulty[key]!.attempts += 1;
    if (attempt.passed) byDifficulty[key]!.passed += 1;
    byDifficulty[key]!.avgScore += attempt.score;
  }
  for (const key of Object.keys(byDifficulty)) {
    const entry = byDifficulty[key]!;
    entry.avgScore = Math.round(entry.avgScore / entry.attempts);
  }

  return {
    totalAttempts: attempts.length,
    passedCount: passed,
    averageScore: avgScore,
    passRate: attempts.length ? Math.round((passed / attempts.length) * 100) : 0,
    byDifficulty,
    recentAttempts: attempts.slice(0, 10).map((a) => ({
      id: a.id,
      assessmentTitle: a.assessment.title,
      assessmentSlug: a.assessment.slug,
      score: a.score,
      passed: a.passed,
      submittedAt: a.submittedAt?.toISOString(),
      certificateCode: a.certificateCode,
    })),
  };
}

export async function getLeaderboard(assessmentId?: string, limit = 20) {
  const attempts = await prisma.pythonAssessmentAttempt.findMany({
    where: {
      submittedAt: { not: null },
      passed: true,
      ...(assessmentId ? { assessmentId } : {}),
    },
    orderBy: [{ score: 'desc' }, { timeSpentSeconds: 'asc' }],
    take: limit,
    include: {
      user: { select: { id: true, displayName: true, username: true } },
      assessment: { select: { title: true, slug: true } },
    },
  });

  return attempts.map((attempt, index) => ({
    rank: index + 1,
    userId: attempt.user.id,
    displayName: attempt.user.displayName,
    username: attempt.user.username,
    score: attempt.score,
    timeSpentSeconds: attempt.timeSpentSeconds,
    assessmentTitle: attempt.assessment.title,
    assessmentSlug: attempt.assessment.slug,
    submittedAt: attempt.submittedAt?.toISOString(),
  }));
}

export async function getAttemptResults(userId: string, attemptId: string) {
  const attempt = await prisma.pythonAssessmentAttempt.findFirst({
    where: { id: attemptId, userId, submittedAt: { not: null } },
    include: { assessment: true },
  });
  if (!attempt) throw new NotFoundError('PythonAssessmentAttempt', attemptId);
  return {
    attemptId: attempt.id,
    score: attempt.score,
    passed: attempt.passed,
    timeSpentSeconds: attempt.timeSpentSeconds,
    certificateCode: attempt.certificateCode,
    assessment: {
      title: attempt.assessment.title,
      slug: attempt.assessment.slug,
      passingScore: attempt.assessment.passingScore,
    },
    results: attempt.resultsJson,
  };
}
