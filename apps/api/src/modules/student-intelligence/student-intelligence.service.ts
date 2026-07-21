import {
  calcAccuracy,
  parseRangeDays,
  startOfDay,
  toDateKey,
  weekKey,
} from '@learnverse/learning-analytics';
import type {
  AnalyticsRange,
  StudentIntelligenceDetail,
  StudentIntelligenceListQuery,
  StudentIntelligenceListResult,
  StudentIntelligenceOverview,
  StudentLearningMetrics,
  StudentStreakPoint,
  StudentTimePoint,
} from '@learnverse/types';
import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { NotFoundError } from '../../lib/errors.js';
const DAY_MS = 86_400_000;
const OVERVIEW_TTL_MS = 60_000;
/** Student-scoped relation filter reused across overview aggregates. */
const STUDENT_USER = { role: 'student' as const, deletedAt: null };
let overviewCache: { value: StudentIntelligenceOverview; expiresAt: number } | null = null;
/** Monday 00:00 UTC of the current ISO week. */
function startOfWeek(now = new Date()): Date {
  return new Date(`${weekKey(now)}T00:00:00.000Z`);
}
function latestDate(...dates: Array<Date | null | undefined>): Date | null {
  let max: Date | null = null;
  for (const d of dates) {
    if (d && (!max || d.getTime() > max.getTime())) max = d;
  }
  return max;
}
function emptyMetrics(): StudentLearningMetrics {
  return {
    totalStudyMinutes: 0,
    dailyStudyMinutes: 0,
    weeklyStudyMinutes: 0,
    currentLessonId: null,
    currentLessonTitle: null,
    completedLessons: 0,
    quizAttempts: 0,
    quizAccuracy: 0,
    playgroundSessions: 0,
    playgroundRuns: 0,
    practiceAttempts: 0,
    streakCurrent: 0,
    streakLongest: 0,
    lastActiveAt: null,
  };
}
function asCount(value: bigint | number | null | undefined): number {
  if (value == null) return 0;
  return typeof value === 'bigint' ? Number(value) : value;
}
interface MetricsBundle {
  metrics: Map<string, StudentLearningMetrics>;
}
/**
 * Latest visited lesson per user — cardinality = #users (Postgres DISTINCT ON).
 */
async function loadCurrentLessons(
  userIds: string[],
): Promise<Map<string, { id: string; title: string; visitedAt: Date }>> {
  const result = new Map<string, { id: string; title: string; visitedAt: Date }>();
  if (userIds.length === 0) return result;
  const rows = await prisma.$queryRaw<
    Array<{ userId: string; lessonId: string; title: string; lastVisitedAt: Date }>
  >`
    SELECT DISTINCT ON (lp.user_id)
      lp.user_id AS "userId",
      lp.lesson_id AS "lessonId",
      l.title AS title,
      lp.last_visited_at AS "lastVisitedAt"
    FROM lesson_progress lp
    INNER JOIN lessons l ON l.id = lp.lesson_id
    WHERE lp.user_id IN (${Prisma.join(userIds)})
      AND lp.last_visited_at IS NOT NULL
    ORDER BY lp.user_id, lp.last_visited_at DESC
  `;
  for (const row of rows) {
    result.set(row.userId, {
      id: row.lessonId,
      title: row.title,
      visitedAt: row.lastVisitedAt,
    });
  }
  return result;
}
/**
 * Batch-compute learning metrics for a set of students with a constant
 * number of grouped queries (no per-student N+1).
 */
async function computeMetricsForUsers(userIds: string[]): Promise<MetricsBundle> {
  const metrics = new Map<string, StudentLearningMetrics>();
  if (userIds.length === 0) return { metrics };
  const today = startOfDay(new Date());
  const weekStart = startOfWeek();
  const [
    profiles,
    todayRows,
    weekRows,
    completedLessons,
    quizAgg,
    playgroundSessions,
    playgroundRuns,
    assignmentCounts,
    projectCounts,
    assessmentCounts,
    currentLessonById,
    lastActivityRows,
  ] = await Promise.all([
    prisma.userProfile.findMany({
      where: { userId: { in: userIds } },
      select: {
        userId: true,
        totalStudyMinutes: true,
        streakCurrent: true,
        streakLongest: true,
        lastActiveDate: true,
      },
    }),
    prisma.userDailyActivity.findMany({
      where: { userId: { in: userIds }, activityDate: today },
      select: { userId: true, studyMinutes: true },
    }),
    prisma.userDailyActivity.groupBy({
      by: ['userId'],
      where: { userId: { in: userIds }, activityDate: { gte: weekStart } },
      _sum: { studyMinutes: true },
    }),
    prisma.lessonProgress.groupBy({
      by: ['userId'],
      where: { userId: { in: userIds }, status: 'completed' },
      _count: { userId: true },
    }),
    prisma.quizAttempt.groupBy({
      by: ['userId'],
      where: { userId: { in: userIds } },
      _count: { userId: true },
      _sum: { score: true },
    }),
    prisma.playgroundSession.groupBy({
      by: ['userId'],
      where: { userId: { in: userIds } },
      _count: { userId: true },
    }),
    prisma.codeExecutionAttempt.groupBy({
      by: ['userId'],
      where: { userId: { in: userIds } },
      _count: { userId: true },
    }),
    prisma.assignmentSubmission.groupBy({
      by: ['userId'],
      where: { userId: { in: userIds } },
      _count: { userId: true },
    }),
    prisma.projectSubmission.groupBy({
      by: ['userId'],
      where: { userId: { in: userIds } },
      _count: { userId: true },
    }),
    prisma.pythonAssessmentAttempt.groupBy({
      by: ['userId'],
      where: { userId: { in: userIds }, submittedAt: { not: null } },
      _count: { userId: true },
    }),
    loadCurrentLessons(userIds),
    prisma.userDailyActivity.groupBy({
      by: ['userId'],
      where: { userId: { in: userIds } },
      _max: { activityDate: true },
    }),
  ]);
  const profileById = new Map(profiles.map((p) => [p.userId, p]));
  const todayById = new Map(todayRows.map((r) => [r.userId, r.studyMinutes]));
  const weekById = new Map(weekRows.map((r) => [r.userId, r._sum.studyMinutes ?? 0]));
  const completedById = new Map(completedLessons.map((r) => [r.userId, r._count.userId]));
  const quizById = new Map(
    quizAgg.map((r) => [r.userId, { count: r._count.userId, scoreSum: r._sum.score ?? 0 }]),
  );
  const sessionsById = new Map(playgroundSessions.map((r) => [r.userId, r._count.userId]));
  const runsById = new Map(playgroundRuns.map((r) => [r.userId, r._count.userId]));
  const assignmentsById = new Map(assignmentCounts.map((r) => [r.userId, r._count.userId]));
  const projectsById = new Map(projectCounts.map((r) => [r.userId, r._count.userId]));
  const assessmentsById = new Map(assessmentCounts.map((r) => [r.userId, r._count.userId]));
  const lastDailyById = new Map(lastActivityRows.map((r) => [r.userId, r._max.activityDate]));
  for (const userId of userIds) {
    const profile = profileById.get(userId);
    const quiz = quizById.get(userId);
    const currentLesson = currentLessonById.get(userId);
    const lastActive = latestDate(
      profile?.lastActiveDate,
      lastDailyById.get(userId),
      currentLesson?.visitedAt,
    );
    metrics.set(userId, {
      totalStudyMinutes: profile?.totalStudyMinutes ?? 0,
      dailyStudyMinutes: todayById.get(userId) ?? 0,
      weeklyStudyMinutes: weekById.get(userId) ?? 0,
      currentLessonId: currentLesson?.id ?? null,
      currentLessonTitle: currentLesson?.title ?? null,
      completedLessons: completedById.get(userId) ?? 0,
      quizAttempts: quiz?.count ?? 0,
      quizAccuracy: calcAccuracy(quiz?.scoreSum ?? 0, quiz?.count ?? 0),
      playgroundSessions: sessionsById.get(userId) ?? 0,
      playgroundRuns: runsById.get(userId) ?? 0,
      practiceAttempts:
        (assignmentsById.get(userId) ?? 0) +
        (projectsById.get(userId) ?? 0) +
        (assessmentsById.get(userId) ?? 0),
      streakCurrent: profile?.streakCurrent ?? 0,
      streakLongest: profile?.streakLongest ?? 0,
      lastActiveAt: lastActive?.toISOString() ?? null,
    });
  }
  return { metrics };
}
async function computeOverview(): Promise<StudentIntelligenceOverview> {
  const today = startOfDay(new Date());
  const sevenDaysAgo = startOfDay(new Date(Date.now() - 7 * DAY_MS));
  const [
    totalStudents,
    activeTodayRows,
    active7dRows,
    everActiveRows,
    studySum,
    dailyAvg,
    quizAgg,
    playgroundRuns,
    assignmentCount,
    projectCount,
    assessmentCount,
    streakAvg,
  ] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null, role: 'student' } }),
    // COUNT(DISTINCT) — single scalar, not materializing every userId.
    prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT COUNT(DISTINCT uda.user_id)::bigint AS count
      FROM user_daily_activities uda
      INNER JOIN users u ON u.id = uda.user_id
      WHERE u.role = 'student'
        AND u.deleted_at IS NULL
        AND uda.activity_date >= ${today}
    `,
    prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT COUNT(DISTINCT uda.user_id)::bigint AS count
      FROM user_daily_activities uda
      INNER JOIN users u ON u.id = uda.user_id
      WHERE u.role = 'student'
        AND u.deleted_at IS NULL
        AND uda.activity_date >= ${sevenDaysAgo}
    `,
    prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT COUNT(DISTINCT uda.user_id)::bigint AS count
      FROM user_daily_activities uda
      INNER JOIN users u ON u.id = uda.user_id
      WHERE u.role = 'student'
        AND u.deleted_at IS NULL
    `,
    prisma.userDailyActivity.aggregate({
      where: { user: STUDENT_USER },
      _sum: { studyMinutes: true },
    }),
    prisma.userDailyActivity.aggregate({
      where: { studyMinutes: { gt: 0 }, user: STUDENT_USER },
      _avg: { studyMinutes: true },
    }),
    prisma.quizAttempt.aggregate({
      where: { user: STUDENT_USER },
      _count: { id: true },
      _avg: { score: true },
    }),
    prisma.codeExecutionAttempt.count({ where: { user: STUDENT_USER } }),
    prisma.assignmentSubmission.count({ where: { user: STUDENT_USER } }),
    prisma.projectSubmission.count({ where: { user: STUDENT_USER } }),
    prisma.pythonAssessmentAttempt.count({
      where: { submittedAt: { not: null }, user: STUDENT_USER },
    }),
    prisma.userProfile.aggregate({
      where: { user: STUDENT_USER },
      _avg: { streakCurrent: true },
    }),
  ]);
  const activeToday = asCount(activeTodayRows[0]?.count);
  const active7d = asCount(active7dRows[0]?.count);
  const everActive = asCount(everActiveRows[0]?.count);
  return {
    totalStudents,
    activeToday,
    active7d,
    inactive7d: Math.max(0, everActive - active7d),
    totalStudyHours: Math.round((studySum._sum.studyMinutes ?? 0) / 60),
    avgDailyMinutes: Math.round(dailyAvg._avg.studyMinutes ?? 0),
    avgQuizAccuracy: Math.round((quizAgg._avg.score ?? 0) * 10) / 10,
    totalQuizAttempts: quizAgg._count.id,
    totalPlaygroundRuns: playgroundRuns,
    totalPracticeAttempts: assignmentCount + projectCount + assessmentCount,
    avgStreak: Math.round((streakAvg._avg.streakCurrent ?? 0) * 10) / 10,
  };
}
/** Cohort KPIs for students only — cached briefly for dashboard load. */
export async function getStudentIntelligenceOverview(): Promise<StudentIntelligenceOverview> {
  if (overviewCache && overviewCache.expiresAt > Date.now()) {
    return overviewCache.value;
  }
  const value = await computeOverview();
  overviewCache = { value, expiresAt: Date.now() + OVERVIEW_TTL_MS };
  return value;
}
/** Test/helper hook — clears the overview TTL cache. */
export function clearStudentIntelligenceOverviewCache(): void {
  overviewCache = null;
}
export async function listStudentIntelligence(
  query: StudentIntelligenceListQuery,
): Promise<StudentIntelligenceListResult> {
  const page = query.page ?? 1;
  const limit = query.limit ?? 10;
  const where = {
    deletedAt: null,
    role: 'student' as const,
    ...(query.search
      ? {
          OR: [
            { email: { contains: query.search, mode: 'insensitive' as const } },
            { displayName: { contains: query.search, mode: 'insensitive' as const } },
            { username: { contains: query.search, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };
  // "recent" sorts by last learning activity, not profile row touch time.
  const orderBy =
    query.sort === 'study_time'
      ? { profile: { totalStudyMinutes: 'desc' as const } }
      : query.sort === 'streak'
        ? { profile: { streakCurrent: 'desc' as const } }
        : query.sort === 'lessons'
          ? { profile: { lessonsCompleted: 'desc' as const } }
          : {
              profile: {
                lastActiveDate: { sort: 'desc' as const, nulls: 'last' as const },
              },
            };
  const [students, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        displayName: true,
        email: true,
        avatarUrl: true,
        createdAt: true,
      },
    }),
    prisma.user.count({ where }),
  ]);
  const { metrics } = await computeMetricsForUsers(students.map((s) => s.id));
  return {
    items: students.map((student) => ({
      userId: student.id,
      displayName: student.displayName,
      email: student.email,
      avatarUrl: student.avatarUrl,
      joinedAt: student.createdAt.toISOString(),
      ...(metrics.get(student.id) ?? emptyMetrics()),
    })),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}
export async function getStudentIntelligenceDetail(
  userId: string,
  range: AnalyticsRange = '30d',
): Promise<StudentIntelligenceDetail> {
  const student = await prisma.user.findFirst({
    where: { id: userId, role: 'student', deletedAt: null },
    select: {
      id: true,
      displayName: true,
      email: true,
      avatarUrl: true,
      createdAt: true,
      lastLoginAt: true,
    },
  });
  if (!student) throw new NotFoundError('Student', userId);
  const days = parseRangeDays(range);
  const since = startOfDay(new Date(Date.now() - (days - 1) * DAY_MS));
  const [{ metrics }, dailyRows, recentQuizzes, recentRuns] = await Promise.all([
    computeMetricsForUsers([userId]),
    prisma.userDailyActivity.findMany({
      where: { userId, activityDate: { gte: since } },
      orderBy: { activityDate: 'asc' },
      select: { activityDate: true, studyMinutes: true },
    }),
    prisma.quizAttempt.findMany({
      where: { userId },
      orderBy: { attemptedAt: 'desc' },
      take: 10,
      select: {
        id: true,
        score: true,
        attemptedAt: true,
        lesson: { select: { title: true } },
      },
    }),
    prisma.codeExecutionAttempt.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        language: true,
        exitCode: true,
        durationMs: true,
        createdAt: true,
      },
    }),
  ]);
  const minutesByDate = new Map(dailyRows.map((r) => [toDateKey(r.activityDate), r.studyMinutes]));
  const dailyTime: StudentTimePoint[] = [];
  const streakHistory: StudentStreakPoint[] = [];
  const weeklyBuckets = new Map<string, number>();
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(startOfDay(new Date()).getTime() - i * DAY_MS);
    const key = toDateKey(date);
    const minutes = minutesByDate.get(key) ?? 0;
    dailyTime.push({
      date: key,
      label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      minutes,
    });
    streakHistory.push({ date: key, active: minutes > 0, studyMinutes: minutes });
    const week = weekKey(date);
    weeklyBuckets.set(week, (weeklyBuckets.get(week) ?? 0) + minutes);
  }
  const weeklyTime: StudentTimePoint[] = Array.from(weeklyBuckets.entries()).map(
    ([date, minutes]) => ({
      date,
      label: `Wk of ${new Date(`${date}T00:00:00.000Z`).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })}`,
      minutes,
    }),
  );
  return {
    student: {
      userId: student.id,
      displayName: student.displayName,
      email: student.email,
      avatarUrl: student.avatarUrl,
      joinedAt: student.createdAt.toISOString(),
      lastLoginAt: student.lastLoginAt?.toISOString() ?? null,
    },
    metrics: metrics.get(userId) ?? emptyMetrics(),
    range,
    dailyTime,
    weeklyTime,
    streakHistory,
    recentQuizAttempts: recentQuizzes.map((attempt) => ({
      id: attempt.id,
      lessonTitle: attempt.lesson.title,
      score: attempt.score,
      attemptedAt: attempt.attemptedAt.toISOString(),
    })),
    recentPlaygroundRuns: recentRuns.map((run) => ({
      id: run.id,
      language: run.language,
      exitCode: run.exitCode,
      durationMs: run.durationMs,
      createdAt: run.createdAt.toISOString(),
    })),
  };
}

