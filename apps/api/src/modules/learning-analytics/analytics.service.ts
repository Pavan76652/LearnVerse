import {
  bucketDailyActivity,
  parseRangeDays,
  startOfDay,
  toDateKey,
} from '@learnverse/learning-analytics';
import type {
  AdminLearningAnalytics,
  AnalyticsRange,
  StudentAnalytics,
} from '@learnverse/types';
import { prisma } from '../../config/database.js';
import {
  getAchievements,
  getBadges,
  getGamificationProfile,
  getLeaderboard,
} from '../gamification/gamification.service.js';
import { refreshRecommendations } from './tracker.service.js';

export async function getStudentAnalytics(
  userId: string,
  range: AnalyticsRange = '30d',
): Promise<StudentAnalytics> {
  const days = parseRangeDays(range);
  const since = startOfDay(new Date(Date.now() - (days - 1) * 86400000));

  await refreshRecommendations(userId);

  const [
    profile,
    dailyRows,
    enrollments,
    lessonProgress,
    topicPerformances,
    recommendations,
    badges,
    achievements,
    xpRows,
    projectCount,
    quizAgg,
    assignmentAgg,
    totalLessons,
    completedLessons,
  ] = await Promise.all([
    getGamificationProfile(userId),
    prisma.userDailyActivity.findMany({
      where: { userId, activityDate: { gte: since } },
      orderBy: { activityDate: 'asc' },
    }),
    prisma.courseEnrollment.findMany({
      where: { userId },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            modules: { select: { chapters: { select: { lessons: { select: { id: true } } } } } },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    }),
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
      take: 20,
    }),
    prisma.topicPerformance.findMany({
      where: { userId },
      include: {
        topic: { select: { title: true } },
        course: { select: { title: true } },
      },
      orderBy: { avgScore: 'asc' },
    }),
    prisma.learningRecommendation.findMany({
      where: { userId, dismissed: false },
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
      take: 20,
    }),
    getBadges(userId),
    getAchievements(userId),
    prisma.xpTransaction.findMany({
      where: { userId, createdAt: { gte: since } },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.projectSubmission.count({
      where: { userId, status: { in: ['submitted', 'graded'] } },
    }),
    prisma.quizAttempt.aggregate({ where: { userId }, _avg: { score: true } }),
    prisma.assignmentSubmission.aggregate({
      where: { userId, status: { in: ['graded', 'returned'] } },
      _avg: { score: true },
    }),
    prisma.lessonProgress.count({ where: { userId } }),
    prisma.lessonProgress.count({ where: { userId, status: 'completed' } }),
  ]);

  const daily = bucketDailyActivity(dailyRows, 'daily', days);
  const weekly = bucketDailyActivity(dailyRows, 'weekly', days);
  const monthly = bucketDailyActivity(dailyRows, 'monthly', Math.min(days, 365));

  const xpByDay = new Map<string, number>();
  for (const row of xpRows) {
    const key = toDateKey(row.createdAt);
    xpByDay.set(key, (xpByDay.get(key) ?? 0) + row.amount);
  }
  const xpTrend = daily.map((point) => ({
    date: point.date,
    label: point.label,
    xp: xpByDay.get(point.date) ?? 0,
  }));

  const courseProgress = await Promise.all(
    enrollments.map(async (enrollment) => {
      const courseLessonIds = enrollment.course.modules.flatMap((m) =>
        m.chapters.flatMap((ch) => ch.lessons.map((l) => l.id)),
      );
      const total = courseLessonIds.length;
      const completed = total
        ? await prisma.lessonProgress.count({
            where: { userId, lessonId: { in: courseLessonIds }, status: 'completed' },
          })
        : 0;
      const timeSpent = total
        ? await prisma.lessonProgress.aggregate({
            where: { userId, lessonId: { in: courseLessonIds } },
            _sum: { timeSpentSeconds: true },
          })
        : { _sum: { timeSpentSeconds: 0 } };

      return {
        courseId: enrollment.courseId,
        courseTitle: enrollment.course.title,
        progressPct: enrollment.progressPct,
        status: enrollment.status,
        lessonsCompleted: completed,
        totalLessons: total,
        timeSpentMinutes: Math.floor((timeSpent._sum.timeSpentSeconds ?? 0) / 60),
        completedAt: enrollment.completedAt?.toISOString() ?? null,
      };
    }),
  );

  const weakTopics = topicPerformances
    .filter((t) => t.masteryLevel === 'weak')
    .slice(0, 5)
    .map((t) => ({
      topicId: t.topicId,
      topicTitle: t.topic.title,
      courseId: t.courseId,
      courseTitle: t.course.title,
      attempts: t.attempts,
      avgScore: t.avgScore,
      masteryLevel: t.masteryLevel as 'weak',
      lastAttemptAt: t.lastAttemptAt?.toISOString() ?? null,
    }));

  const strongTopics = [...topicPerformances]
    .filter((t) => t.masteryLevel === 'strong')
    .sort((a, b) => b.avgScore - a.avgScore)
    .slice(0, 5)
    .map((t) => ({
      topicId: t.topicId,
      topicTitle: t.topic.title,
      courseId: t.courseId,
      courseTitle: t.course.title,
      attempts: t.attempts,
      avgScore: t.avgScore,
      masteryLevel: t.masteryLevel as 'strong',
      lastAttemptAt: t.lastAttemptAt?.toISOString() ?? null,
    }));

  const earnedBadges = badges.filter((b) => b.earned);
  const unlockedAchievements = achievements.filter((a) => a.unlocked);

  const lessonProgressPct = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;
  const courseProgressPct =
    enrollments.length > 0
      ? enrollments.reduce((sum, e) => sum + e.progressPct, 0) / enrollments.length
      : 0;

  const quizAccuracy = quizAgg._avg.score ?? 0;
  const assignmentAccuracy = assignmentAgg._avg.score ?? 0;

  const revisionSuggestions = recommendations
    .filter((r) => r.type === 'revision' || r.type === 'practice_question')
    .map((r) => ({
      id: r.id,
      type: r.type,
      title: r.title,
      description: r.description,
      priority: r.priority,
      metadata: r.metadata as Record<string, unknown>,
      createdAt: r.createdAt.toISOString(),
    }));

  const aiRecommendations = recommendations
    .filter(
      (r) =>
        r.type === 'ai_insight' ||
        r.type === 'course' ||
        r.type === 'lesson' ||
        r.type === 'next_lesson' ||
        r.type === 'project' ||
        r.type === 'interview_question' ||
        r.type === 'challenge',
    )
    .map((r) => ({
      id: r.id,
      type: r.type,
      title: r.title,
      description: r.description,
      priority: r.priority,
      metadata: r.metadata as Record<string, unknown>,
      createdAt: r.createdAt.toISOString(),
    }));

  return {
    overview: {
      lessonProgressPct: Math.round(lessonProgressPct * 10) / 10,
      courseProgressPct: Math.round(courseProgressPct * 10) / 10,
      totalStudyMinutes: profile.totalStudyMinutes,
      streakCurrent: profile.streakCurrent,
      streakLongest: profile.streakLongest,
      xpTotal: profile.xpTotal,
      level: profile.level,
      badgesEarned: earnedBadges.length,
      achievementsUnlocked: unlockedAchievements.length,
      quizAccuracy: Math.round(quizAccuracy * 10) / 10,
      assignmentAccuracy: Math.round(assignmentAccuracy * 10) / 10,
      projectsCompleted: projectCount,
    },
    activity: { daily, weekly, monthly },
    courseProgress,
    lessonProgress: lessonProgress.map((item) => ({
      lessonId: item.lessonId,
      lessonTitle: item.lesson.title,
      courseId: item.lesson.chapter.module.course.id,
      courseTitle: item.lesson.chapter.module.course.title,
      status: item.status,
      completionPct: item.completionPct,
      timeSpentMinutes: Math.floor(item.timeSpentSeconds / 60),
      completedAt: item.completedAt?.toISOString() ?? null,
    })),
    weakTopics,
    strongTopics,
    revisionSuggestions,
    aiRecommendations,
    recentBadges: earnedBadges
      .filter((b) => b.earnedAt)
      .slice(0, 5)
      .map((b) => ({
        id: b.id,
        title: b.title,
        tier: b.tier,
        earnedAt: b.earnedAt!,
      })),
    recentAchievements: unlockedAchievements
      .filter((a) => a.unlockedAt)
      .slice(0, 5)
      .map((a) => ({
        id: a.id,
        title: a.title,
        unlockedAt: a.unlockedAt!,
      })),
    xpTrend,
  };
}

export async function getAdminLearningAnalytics(
  range: AnalyticsRange = '30d',
): Promise<AdminLearningAnalytics> {
  const days = parseRangeDays(range);
  const since = startOfDay(new Date(Date.now() - (days - 1) * 86400000));
  const today = startOfDay(new Date());
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);

  const [
    users,
    activeToday,
    active7d,
    active30d,
    newRegistrations,
    totalCourses,
    totalLessons,
    enrollments,
    completedCourses,
    completedLessons,
    certificatesIssued,
    xpSum,
    quizAvg,
    assignmentAvg,
    studyMinutesSum,
    studyMinutes30d,
    avgStreak,
    dailyRows,
    topLearners,
    recentXp,
    topEnrollmentGroups,
    topLessonGroups,
  ] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.userDailyActivity.groupBy({
      by: ['userId'],
      where: { activityDate: { gte: today } },
    }),
    prisma.userDailyActivity.groupBy({
      by: ['userId'],
      where: { activityDate: { gte: sevenDaysAgo } },
    }),
    prisma.userDailyActivity.groupBy({
      by: ['userId'],
      where: { activityDate: { gte: thirtyDaysAgo } },
    }),
    prisma.user.count({ where: { deletedAt: null, createdAt: { gte: since } } }),
    prisma.course.count({ where: { deletedAt: null } }),
    prisma.lesson.count(),
    prisma.courseEnrollment.count(),
    prisma.courseEnrollment.count({ where: { status: 'completed' } }),
    prisma.lessonProgress.count({ where: { status: 'completed' } }),
    prisma.userCertificate.count(),
    prisma.xpTransaction.aggregate({ _sum: { amount: true } }),
    prisma.quizAttempt.aggregate({ _avg: { score: true } }),
    prisma.assignmentSubmission.aggregate({ _avg: { score: true } }),
    prisma.userDailyActivity.aggregate({ _sum: { studyMinutes: true } }),
    prisma.userDailyActivity.aggregate({
      _sum: { studyMinutes: true },
      where: { activityDate: { gte: thirtyDaysAgo } },
    }),
    prisma.userProfile.aggregate({ _avg: { streakCurrent: true } }),
    prisma.userDailyActivity.findMany({
      where: { activityDate: { gte: since } },
      orderBy: { activityDate: 'asc' },
    }),
    getLeaderboard(10),
    prisma.xpTransaction.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: { user: { select: { displayName: true } } },
    }),
    // Actual platform-wide top courses by enrollment volume.
    prisma.courseEnrollment.groupBy({
      by: ['courseId'],
      _count: { courseId: true },
      orderBy: { _count: { courseId: 'desc' } },
      take: 8,
    }),
    // Most-completed lessons across the platform.
    prisma.lessonProgress.groupBy({
      by: ['lessonId'],
      where: { status: 'completed' },
      _count: { lessonId: true },
      _avg: { completionPct: true },
      _sum: { timeSpentSeconds: true },
      orderBy: { _count: { lessonId: 'desc' } },
      take: 8,
    }),
  ]);

  const adminDaily = bucketDailyActivity(dailyRows, 'daily', days).map((point) => ({
    date: point.date,
    label: point.label,
    activeUsers: dailyRows.filter((r) => toDateKey(r.activityDate) === point.date).length,
    studyMinutes: point.studyMinutes,
    lessonsCompleted: point.lessonsCompleted,
    xpAwarded: point.xpEarned,
    enrollments: 0,
    quizAccuracy: point.quizAccuracy,
  }));

  const adminWeekly = bucketDailyActivity(dailyRows, 'weekly', days).map((point) => ({
    date: point.date,
    label: point.label,
    activeUsers: 0,
    studyMinutes: point.studyMinutes,
    lessonsCompleted: point.lessonsCompleted,
    xpAwarded: point.xpEarned,
    enrollments: 0,
    quizAccuracy: point.quizAccuracy,
  }));

  const adminMonthly = bucketDailyActivity(dailyRows, 'monthly', Math.min(days, 365)).map((point) => ({
    date: point.date,
    label: point.label,
    activeUsers: 0,
    studyMinutes: point.studyMinutes,
    lessonsCompleted: point.lessonsCompleted,
    xpAwarded: point.xpEarned,
    enrollments: 0,
    quizAccuracy: point.quizAccuracy,
  }));

  const topCourseIds = topEnrollmentGroups.map((group) => group.courseId);
  const topCourseRecords = topCourseIds.length
    ? await prisma.course.findMany({
        where: { id: { in: topCourseIds }, deletedAt: null },
        select: { id: true, title: true },
      })
    : [];
  const courseTitleById = new Map(topCourseRecords.map((c) => [c.id, c.title]));

  const topCourses = await Promise.all(
    topEnrollmentGroups
      .filter((group) => courseTitleById.has(group.courseId))
      .map(async (group) => {
        const [completionCount, progressAvg, quizAvgCourse] = await Promise.all([
          prisma.courseEnrollment.count({
            where: { courseId: group.courseId, status: 'completed' },
          }),
          prisma.courseEnrollment.aggregate({
            where: { courseId: group.courseId },
            _avg: { progressPct: true },
          }),
          prisma.quizAttempt.aggregate({
            where: { lesson: { chapter: { module: { courseId: group.courseId } } } },
            _avg: { score: true },
          }),
        ]);

        const enrollmentCount = group._count.courseId;
        return {
          courseId: group.courseId,
          courseTitle: courseTitleById.get(group.courseId) ?? 'Untitled course',
          enrollments: enrollmentCount,
          completions: completionCount,
          completionRate: enrollmentCount > 0 ? (completionCount / enrollmentCount) * 100 : 0,
          avgProgressPct: progressAvg._avg.progressPct ?? 0,
          avgQuizScore: quizAvgCourse._avg.score ?? 0,
        };
      }),
  );

  const topLessonIds = topLessonGroups.map((group) => group.lessonId);
  const topLessonRecords = topLessonIds.length
    ? await prisma.lesson.findMany({
        where: { id: { in: topLessonIds } },
        select: {
          id: true,
          title: true,
          chapter: {
            select: { module: { select: { course: { select: { title: true } } } } },
          },
        },
      })
    : [];
  const lessonById = new Map(topLessonRecords.map((lesson) => [lesson.id, lesson]));

  const topLessons = topLessonGroups
    .filter((group) => lessonById.has(group.lessonId))
    .map((group) => {
      const lesson = lessonById.get(group.lessonId)!;
      return {
        lessonId: group.lessonId,
        lessonTitle: lesson.title,
        courseTitle: lesson.chapter.module.course.title ?? null,
        completions: group._count.lessonId,
        avgCompletionPct: Math.round(group._avg.completionPct ?? 0),
        totalTimeMinutes: Math.round((group._sum.timeSpentSeconds ?? 0) / 60),
      };
    });

  return {
    totals: {
      users,
      activeUsersToday: activeToday.length,
      activeUsers7d: active7d.length,
      activeUsers30d: active30d.length,
      newRegistrations,
      courses: totalCourses,
      lessons: totalLessons,
      enrollments,
      completedCourses,
      completedLessons,
      completionRate: enrollments > 0 ? Math.round((completedCourses / enrollments) * 1000) / 10 : 0,
      avgStudyMinutesPerLearner:
        active30d.length > 0
          ? Math.round((studyMinutes30d._sum.studyMinutes ?? 0) / active30d.length)
          : 0,
      certificatesIssued,
      totalXpAwarded: xpSum._sum.amount ?? 0,
      averageQuizScore: quizAvg._avg.score ?? 0,
      averageAssignmentScore: assignmentAvg._avg.score ?? 0,
      totalStudyHours: Math.round((studyMinutesSum._sum.studyMinutes ?? 0) / 60),
      avgStreak: Math.round((avgStreak._avg.streakCurrent ?? 0) * 10) / 10,
    },
    trends: {
      daily: adminDaily,
      weekly: adminWeekly,
      monthly: adminMonthly,
    },
    topCourses: topCourses.sort((a, b) => b.enrollments - a.enrollments),
    topLessons,
    topLearners: topLearners.map((entry) => ({
      rank: entry.rank,
      userId: entry.userId,
      displayName: entry.displayName,
      avatarUrl: entry.avatarUrl,
      xpTotal: entry.xpTotal,
      level: entry.level,
      streakCurrent: entry.streakCurrent,
      lessonsCompleted: 0,
    })),
    recentActivity: recentXp.map((item) => ({
      type: 'xp',
      userId: item.userId,
      displayName: item.user.displayName,
      description: item.description ?? `+${item.amount} XP`,
      createdAt: item.createdAt.toISOString(),
    })),
  };
}

export async function dismissRecommendation(userId: string, recommendationId: string): Promise<void> {
  await prisma.learningRecommendation.updateMany({
    where: { id: recommendationId, userId },
    data: { dismissed: true },
  });
}

function resolveCalendarRange(
  view: 'month' | 'week',
  anchor: string,
): { from: Date; to: Date; fromKey: string; toKey: string } {
  const anchorDate = startOfDay(new Date(`${anchor}T00:00:00.000Z`));
  if (view === 'week') {
    const dow = anchorDate.getUTCDay();
    const mondayOffset = dow === 0 ? -6 : 1 - dow;
    const from = new Date(anchorDate);
    from.setUTCDate(from.getUTCDate() + mondayOffset);
    const to = new Date(from);
    to.setUTCDate(to.getUTCDate() + 6);
    return { from, to, fromKey: toDateKey(from), toKey: toDateKey(to) };
  }

  const year = anchorDate.getUTCFullYear();
  const month = anchorDate.getUTCMonth();
  const from = new Date(Date.UTC(year, month, 1));
  const to = new Date(Date.UTC(year, month + 1, 0));
  return { from, to, fromKey: toDateKey(from), toKey: toDateKey(to) };
}

function intensityForDay(input: {
  lessonsCompleted: number;
  xpEarned: number;
  quizzesTaken: number;
  practiceSessions: number;
  studyMinutes: number;
}): number {
  const score =
    input.lessonsCompleted * 3 +
    input.quizzesTaken * 2 +
    input.practiceSessions * 2 +
    Math.min(5, Math.floor(input.xpEarned / 25)) +
    Math.min(3, Math.floor(input.studyMinutes / 20));
  return Math.min(4, score);
}

export async function getLearningCalendar(
  userId: string,
  input: { view?: 'month' | 'week'; anchor?: string } = {},
): Promise<import('@learnverse/types').LearningCalendarResponse> {
  const view = input.view ?? 'month';
  const anchor = (input.anchor ?? toDateKey(new Date())).slice(0, 10);
  const { from, to, fromKey, toKey } = resolveCalendarRange(view, anchor);

  const [profile, rows] = await Promise.all([
    prisma.userProfile.findUnique({ where: { userId } }),
    prisma.userDailyActivity.findMany({
      where: {
        userId,
        activityDate: { gte: from, lte: to },
      },
      orderBy: { activityDate: 'asc' },
    }),
  ]);

  const byDate = new Map(
    rows.map((row) => [
      toDateKey(row.activityDate),
      {
        studyMinutes: row.studyMinutes,
        lessonsCompleted: row.lessonsCompleted,
        xpEarned: row.xpEarned,
        quizzesTaken: row.quizzesTaken,
        practiceSessions: row.practiceSessions,
      },
    ]),
  );

  const streakCurrent = profile?.streakCurrent ?? 0;
  const lastActive = profile?.lastActiveDate ? toDateKey(profile.lastActiveDate) : null;
  const todayKey = toDateKey(new Date());

  const days: import('@learnverse/types').LearningCalendarDay[] = [];
  const cursor = new Date(from);
  while (cursor.getTime() <= to.getTime()) {
    const key = toDateKey(cursor);
    const metrics = byDate.get(key) ?? {
      studyMinutes: 0,
      lessonsCompleted: 0,
      xpEarned: 0,
      quizzesTaken: 0,
      practiceSessions: 0,
    };
    const active =
      metrics.studyMinutes > 0 ||
      metrics.lessonsCompleted > 0 ||
      metrics.xpEarned > 0 ||
      metrics.quizzesTaken > 0 ||
      metrics.practiceSessions > 0 ||
      (lastActive === key);

    let streakDay = false;
    if (streakCurrent > 0 && lastActive) {
      const last = startOfDay(new Date(`${lastActive}T00:00:00.000Z`));
      const day = startOfDay(new Date(`${key}T00:00:00.000Z`));
      const diff = Math.floor((last.getTime() - day.getTime()) / 86400000);
      streakDay = diff >= 0 && diff < streakCurrent;
    }

    days.push({
      date: key,
      ...metrics,
      active,
      streakDay,
      intensity: intensityForDay(metrics),
    });

    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  const totals = days.reduce(
    (acc, day) => {
      acc.studyMinutes += day.studyMinutes;
      acc.lessonsCompleted += day.lessonsCompleted;
      acc.xpEarned += day.xpEarned;
      acc.quizzesTaken += day.quizzesTaken;
      acc.practiceSessions += day.practiceSessions;
      if (day.active) acc.activeDays += 1;
      return acc;
    },
    {
      studyMinutes: 0,
      lessonsCompleted: 0,
      xpEarned: 0,
      quizzesTaken: 0,
      practiceSessions: 0,
      activeDays: 0,
    },
  );

  return {
    view,
    from: fromKey,
    to: toKey,
    anchor: todayKey < toKey && todayKey > fromKey ? todayKey : anchor,
    streakCurrent,
    streakLongest: profile?.streakLongest ?? 0,
    days,
    totals,
  };
}

