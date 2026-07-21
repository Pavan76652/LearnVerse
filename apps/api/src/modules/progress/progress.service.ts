import { prisma } from '../../config/database.js';
import { getLearnerStats } from '../courses/courses.service.js';
import {
  getAchievements,
  getDailyRewardStatus,
  getGamificationProfile,
  getLeaderboard,
  getUserCertificates,
  getUserChallenges,
  getUserGoals,
  getXpHistory,
} from '../gamification/gamification.service.js';

export async function getStudentDashboard(userId: string) {
  const [
    profile,
    stats,
    goals,
    challenges,
    achievements,
    recentXp,
    dailyReward,
    certificates,
    projectsCompleted,
  ] = await Promise.all([
    getGamificationProfile(userId),
    getLearnerStats(userId),
    getUserGoals(userId),
    getUserChallenges(userId),
    getAchievements(userId),
    getXpHistory(userId, 10),
    getDailyRewardStatus(userId),
    getUserCertificates(userId),
    prisma.projectSubmission.count({ where: { userId, status: { in: ['submitted', 'graded'] } } }),
  ]);

  return {
    profile,
    stats: {
      ...stats,
      projectsCompleted,
      certificatesEarned: certificates.length,
    },
    goals,
    challenges,
    recentAchievements: achievements.filter((item) => item.unlocked).slice(0, 5),
    recentXp,
    dailyReward,
    certificates,
  };
}

export async function getProgressSummary(userId: string) {
  const [lessonProgress, enrollments, quizScores, assignmentScores, projectCompletions] =
    await Promise.all([
      prisma.lessonProgress.findMany({
        where: { userId },
        include: {
          lesson: {
            select: {
              title: true,
              chapter: { select: { module: { select: { course: { select: { id: true, title: true } } } } } },
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
        take: 50,
      }),
      prisma.courseEnrollment.findMany({
        where: { userId },
        include: { course: { select: { title: true } } },
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.quizAttempt.findMany({
        where: { userId },
        orderBy: { attemptedAt: 'desc' },
        take: 30,
        select: { quizId: true, lessonId: true, score: true, attemptedAt: true },
      }),
      prisma.assignmentSubmission.findMany({
        where: { userId },
        orderBy: { submittedAt: 'desc' },
        take: 30,
        select: { assignmentId: true, score: true, submittedAt: true },
      }),
      prisma.projectSubmission.findMany({
        where: { userId },
        orderBy: { submittedAt: 'desc' },
        take: 30,
        select: {
          miniProjectId: true,
          capstoneProjectId: true,
          score: true,
          submittedAt: true,
        },
      }),
    ]);

  return {
    lessonProgress: lessonProgress.map((item) => ({
      lessonId: item.lessonId,
      lessonTitle: item.lesson.title,
      courseId: item.lesson.chapter.module.course.id,
      courseTitle: item.lesson.chapter.module.course.title,
      status: item.status,
      completionPct: item.completionPct,
      timeSpentSeconds: item.timeSpentSeconds,
      completedAt: item.completedAt?.toISOString() ?? null,
    })),
    enrollments: enrollments.map((item) => ({
      courseId: item.courseId,
      courseTitle: item.course.title,
      progressPct: item.progressPct,
      status: item.status,
      completedAt: item.completedAt?.toISOString() ?? null,
    })),
    quizScores: quizScores.map((item) => ({
      quizId: item.quizId,
      lessonId: item.lessonId,
      score: item.score,
      attemptedAt: item.attemptedAt.toISOString(),
    })),
    assignmentScores: assignmentScores.map((item) => ({
      assignmentId: item.assignmentId,
      score: item.score,
      submittedAt: item.submittedAt.toISOString(),
    })),
    projectCompletions: projectCompletions.map((item) => ({
      projectId: item.miniProjectId ?? item.capstoneProjectId ?? '',
      score: item.score,
      submittedAt: item.submittedAt.toISOString(),
    })),
  };
}

export async function getAdminAnalytics() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000);

  const [
    users,
    activeUserGroups,
    enrollments,
    completedCourses,
    completedLessons,
    certificatesIssued,
    xpSum,
    quizAvg,
    assignmentAvg,
    topLearners,
    recentXp,
  ] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.lessonProgress.groupBy({
      by: ['userId'],
      where: { lastVisitedAt: { gte: sevenDaysAgo } },
    }),
    prisma.courseEnrollment.count(),
    prisma.courseEnrollment.count({ where: { status: 'completed' } }),
    prisma.lessonProgress.count({ where: { status: 'completed' } }),
    prisma.userCertificate.count(),
    prisma.xpTransaction.aggregate({ _sum: { amount: true } }),
    prisma.quizAttempt.aggregate({ _avg: { score: true } }),
    prisma.assignmentSubmission.aggregate({ _avg: { score: true } }),
    getLeaderboard(10),
    prisma.xpTransaction.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: { user: { select: { displayName: true } } },
    }),
  ]);

  return {
    totals: {
      users,
      activeUsers7d: activeUserGroups.length,
      enrollments,
      completedCourses,
      completedLessons,
      certificatesIssued,
      totalXpAwarded: xpSum._sum.amount ?? 0,
      averageQuizScore: quizAvg._avg.score ?? 0,
      averageAssignmentScore: assignmentAvg._avg.score ?? 0,
    },
    topLearners,
    recentActivity: recentXp.map((item) => ({
      type: 'xp',
      userId: item.userId,
      displayName: item.user.displayName,
      description: item.description ?? `+${item.amount} XP`,
      createdAt: item.createdAt.toISOString(),
    })),
  };
}
