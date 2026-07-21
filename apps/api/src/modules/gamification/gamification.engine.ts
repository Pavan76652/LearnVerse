import type { Prisma, XpSource } from '@prisma/client';
import type { AchievementUnlockPayload, XpAwardResult } from '@learnverse/types';
import { randomBytes } from 'node:crypto';
import {
  DEFAULT_ACHIEVEMENT_DEFINITIONS,
  hydrateDefinitionFromRecord,
  isCriteriaMet,
  parseCriteria,
  type AchievementProgressContext,
} from '@learnverse/achievement-engine';
import {
  DEFAULT_BADGE_DEFINITIONS,
  hydrateBadgeDefinitionFromRecord,
  isBadgeCriteriaMet,
  parseBadgeCriteria,
  type BadgeProgressContext,
} from '@learnverse/badge-engine';
import {
  calculateLevel,
  calculateLevelProgress,
  dailyPeriodKey,
  dailyRewardAmount,
  getDefaultGoals,
  getXpConfig,
  monthlyPeriodKey,
  resolveEventAward,
  resolveQuizEvent,
  weeklyPeriodKey,
  type XpEventKey,
} from '@learnverse/xp-engine';
import { prisma } from '../../config/database.js';
import {
  trackAssignmentSubmit,
  trackLessonComplete,
  trackProjectComplete,
  trackPracticeSession,
  trackQuizAttempt,
  trackStudyTime,
  updateTopicPerformance,
} from '../learning-analytics/tracker.service.js';

/** Legacy level-tier badges — deactivated once the Badge Engine catalog is seeded. */
const LEGACY_LEVEL_BADGE_CODES = [
  'bronze_learner',
  'silver_learner',
  'gold_learner',
  'platinum_scholar',
  'diamond_master',
] as const;

let catalogSeeded = false;

function emptyAward(partial?: Partial<XpAwardResult>): XpAwardResult {
  return {
    awarded: false,
    amount: 0,
    coins: 0,
    source: 'lesson_complete',
    description: null,
    xpTotal: 0,
    level: 1,
    previousLevel: 1,
    leveledUp: false,
    unlockedAchievements: [],
    completedMissions: [],
    ...partial,
  };
}

export async function ensureGamificationCatalog(): Promise<void> {
  if (catalogSeeded) return;
  for (const item of DEFAULT_ACHIEVEMENT_DEFINITIONS) {
    await prisma.achievement.upsert({
      where: { code: item.code },
      update: {
        title: item.title,
        description: item.description,
        icon: item.icon,
        category: item.category,
        kind: item.kind,
        xpReward: item.xpReward,
        coinReward: item.coinReward,
        criteria: item.criteria as unknown as Prisma.InputJsonValue,
        sortOrder: item.sortOrder,
        isActive: true,
      },
      create: {
        code: item.code,
        title: item.title,
        description: item.description,
        icon: item.icon,
        category: item.category,
        kind: item.kind,
        xpReward: item.xpReward,
        coinReward: item.coinReward,
        criteria: item.criteria as unknown as Prisma.InputJsonValue,
        sortOrder: item.sortOrder,
      },
    });
  }
  for (const item of DEFAULT_BADGE_DEFINITIONS) {
    await prisma.badge.upsert({
      where: { code: item.code },
      update: {
        title: item.title,
        description: item.description,
        icon: item.icon,
        tier: item.tier,
        category: item.category,
        criteria: item.criteria as unknown as Prisma.InputJsonValue,
        sortOrder: item.sortOrder,
        isActive: true,
      },
      create: {
        code: item.code,
        title: item.title,
        description: item.description,
        icon: item.icon,
        tier: item.tier,
        category: item.category,
        criteria: item.criteria as unknown as Prisma.InputJsonValue,
        sortOrder: item.sortOrder,
      },
    });
  }
  await prisma.badge.updateMany({
    where: { code: { in: [...LEGACY_LEVEL_BADGE_CODES] } },
    data: { isActive: false },
  });
  catalogSeeded = true;
}

async function getOrCreateProfile(userId: string) {
  return prisma.userProfile.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
}

async function countXpAwardsToday(userId: string, source: XpSource): Promise<number> {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  return prisma.xpTransaction.count({
    where: {
      userId,
      source,
      createdAt: { gte: start },
    },
  });
}

/**
 * Core XP Engine grant — all awards flow through here.
 * Amounts come from `@learnverse/xp-engine` config (or explicit overrides).
 */
export async function awardXp(
  userId: string,
  amount: number,
  source: XpSource,
  description?: string,
  metadata?: Record<string, unknown>,
  coins = 0,
  options?: { skipAchievementCheck?: boolean; skipDailyMissions?: boolean },
): Promise<XpAwardResult> {
  if (amount <= 0) {
    const profile = await getOrCreateProfile(userId);
    return emptyAward({
      skippedReason: 'zero',
      source,
      description: description ?? null,
      xpTotal: profile.xpTotal,
      level: profile.level,
      previousLevel: profile.level,
    });
  }

  const before = await getOrCreateProfile(userId);
  const previousLevel = calculateLevel(before.xpTotal);

  const profile = await prisma.$transaction(async (tx) => {
    const updated = await tx.userProfile.upsert({
      where: { userId },
      update: { xpTotal: { increment: amount } },
      create: { userId, xpTotal: amount },
    });
    const level = calculateLevel(updated.xpTotal);
    await tx.userProfile.update({ where: { userId }, data: { level } });
    await tx.xpTransaction.create({
      data: {
        userId,
        amount,
        source,
        description,
        metadata: metadata as Prisma.InputJsonValue | undefined,
      },
    });
    return { ...updated, level, xpTotal: updated.xpTotal };
  });

  if (coins > 0) {
    await awardCoins(userId, coins, source, description);
  }

  await updateGoalProgress(userId, { xp: amount });
  await updateChallengeProgress(userId, { xp: amount });
  const unlockedAchievements = options?.skipAchievementCheck
    ? []
    : await checkAchievements(userId);
  await checkBadges(userId);

  let completedMissions: XpAwardResult['completedMissions'] = [];
  if (!options?.skipDailyMissions && source !== 'daily_mission') {
    const { recordDailyMissionProgress } = await import('./daily-missions.engine.js');
    completedMissions = await recordDailyMissionProgress(userId, 'xp', amount);
  }

  const level = calculateLevel(profile.xpTotal);
  return {
    awarded: true,
    amount,
    coins,
    source,
    description: description ?? null,
    xpTotal: profile.xpTotal,
    level,
    previousLevel,
    leveledUp: level > previousLevel,
    unlockedAchievements,
    completedMissions,
  };
}

/** Resolve an XP event from config and grant it. */
export async function grantXpEvent(
  userId: string,
  event: XpEventKey,
  options?: {
    xpOverride?: number | null;
    coinsOverride?: number | null;
    description?: string;
    metadata?: Record<string, unknown>;
    /** Skip maxPerDay cap check. */
    ignoreDailyCap?: boolean;
  },
): Promise<XpAwardResult> {
  const resolved = resolveEventAward(event, {
    xpOverride: options?.xpOverride,
    coinsOverride: options?.coinsOverride,
    description: options?.description,
  });
  const source = resolved.ledgerSource as XpSource;

  if (!options?.ignoreDailyCap && resolved.maxPerDay != null) {
    const count = await countXpAwardsToday(userId, source);
    if (count >= resolved.maxPerDay) {
      const profile = await getOrCreateProfile(userId);
      return emptyAward({
        awarded: false,
        skippedReason: 'capped',
        source,
        description: resolved.description,
        xpTotal: profile.xpTotal,
        level: profile.level,
        previousLevel: profile.level,
      });
    }
  }

  return awardXp(
    userId,
    resolved.xp,
    source,
    resolved.description,
    { event, ...options?.metadata },
    resolved.coins,
  );
}

export async function awardCoins(
  userId: string,
  amount: number,
  source: XpSource,
  description?: string,
): Promise<void> {
  if (amount <= 0) return;
  await prisma.$transaction([
    prisma.userProfile.upsert({
      where: { userId },
      update: { coinsTotal: { increment: amount } },
      create: { userId, coinsTotal: amount },
    }),
    prisma.coinTransaction.create({
      data: { userId, amount, source, description },
    }),
  ]);
}

export async function updateStreak(userId: string): Promise<{
  streakCurrent: number;
  celebration: import('@learnverse/types').StreakCelebrationPayload | null;
}> {
  const { tickDailyStreak } = await import('./streak.engine.js');
  const { resolveMilestone } = await import('@learnverse/streak-engine');
  const tick = await tickDailyStreak(userId);

  if (tick.changed && tick.streakCurrent > 1) {
    await grantXpEvent(userId, 'streak_bonus', {
      description: `Day ${tick.streakCurrent} streak bonus`,
      metadata: { streakDay: tick.streakCurrent },
    });
  }
  if (tick.changed) {
    await checkAchievements(userId);
  }

  const celebration =
    tick.changed && (tick.increased || tick.continued)
      ? {
          previous: tick.previousCurrent,
          current: tick.streakCurrent,
          longest: tick.streakLongest,
          milestone: resolveMilestone(tick.streakCurrent, tick.previousCurrent).justReached,
        }
      : null;

  return { streakCurrent: tick.streakCurrent, celebration };
}

async function ensureUserGoal(userId: string, period: 'daily' | 'weekly' | 'monthly', periodKey: string) {
  const targets = getDefaultGoals()[period];
  return prisma.userGoal.upsert({
    where: { userId_period_periodKey: { userId, period, periodKey } },
    update: {},
    create: {
      userId,
      period,
      periodKey,
      targetLessons: targets.lessons,
      targetMinutes: targets.minutes,
      targetXp: targets.xp,
    },
  });
}

export async function updateGoalProgress(
  userId: string,
  delta: { lessons?: number; minutes?: number; xp?: number },
): Promise<XpAwardResult | null> {
  const now = new Date();
  const goals = await Promise.all([
    ensureUserGoal(userId, 'daily', dailyPeriodKey(now)),
    ensureUserGoal(userId, 'weekly', weeklyPeriodKey(now)),
    ensureUserGoal(userId, 'monthly', monthlyPeriodKey(now)),
  ]);

  let missionAward: XpAwardResult | null = null;
  const goalComplete = getXpConfig().goalComplete;

  for (const goal of goals) {
    const progressLessons = goal.progressLessons + (delta.lessons ?? 0);
    const progressMinutes = goal.progressMinutes + (delta.minutes ?? 0);
    const progressXp = goal.progressXp + (delta.xp ?? 0);
    const completed =
      !goal.completedAt &&
      progressLessons >= goal.targetLessons &&
      progressMinutes >= goal.targetMinutes &&
      progressXp >= goal.targetXp;

    await prisma.userGoal.update({
      where: { id: goal.id },
      data: {
        progressLessons,
        progressMinutes,
        progressXp,
        completedAt: completed ? new Date() : goal.completedAt,
      },
    });

    if (completed) {
      missionAward = await grantXpEvent(userId, 'daily_mission', {
        xpOverride: goalComplete.xp,
        coinsOverride: goalComplete.coins,
        description: `${goal.period} mission completed`,
        metadata: { goalId: goal.id, period: goal.period },
        ignoreDailyCap: true,
      });
    }
  }

  return missionAward;
}

async function ensureChallenges(): Promise<void> {
  const weekKey = weeklyPeriodKey();
  const monthKey = monthlyPeriodKey();
  const challengeXp = resolveEventAward('challenge_complete').xp;
  const challengeCoins = resolveEventAward('challenge_complete').coins;

  await prisma.challenge.upsert({
    where: { period_periodKey_title: { period: 'weekly', periodKey: weekKey, title: 'Weekly Explorer' } },
    update: {},
    create: {
      period: 'weekly',
      periodKey: weekKey,
      title: 'Weekly Explorer',
      description: 'Complete 3 lessons this week',
      targetJson: { lessons: 3 },
      xpReward: challengeXp,
      coinReward: challengeCoins,
    },
  });
  await prisma.challenge.upsert({
    where: { period_periodKey_title: { period: 'monthly', periodKey: monthKey, title: 'Monthly Champion' } },
    update: {},
    create: {
      period: 'monthly',
      periodKey: monthKey,
      title: 'Monthly Champion',
      description: 'Earn 500 XP this month',
      targetJson: { xp: 500 },
      xpReward: challengeXp * 2 + 50,
      coinReward: challengeCoins * 2 + 10,
    },
  });
}

export async function updateChallengeProgress(
  userId: string,
  delta: { lessons?: number; xp?: number },
): Promise<void> {
  await ensureChallenges();
  const challenges = await prisma.challenge.findMany({
    where: {
      isActive: true,
      OR: [
        { period: 'weekly', periodKey: weeklyPeriodKey() },
        { period: 'monthly', periodKey: monthlyPeriodKey() },
      ],
    },
  });

  for (const challenge of challenges) {
    const target = challenge.targetJson as Record<string, number>;
    const existing = await prisma.userChallenge.upsert({
      where: { userId_challengeId: { userId, challengeId: challenge.id } },
      update: {},
      create: { userId, challengeId: challenge.id, progressJson: {} },
    });
    if (existing.completedAt) continue;

    const progress = (existing.progressJson as Record<string, number>) ?? {};
    if (delta.lessons) progress.lessons = (progress.lessons ?? 0) + delta.lessons;
    if (delta.xp) progress.xp = (progress.xp ?? 0) + delta.xp;

    const completed = Object.entries(target).every(([key, value]) => (progress[key] ?? 0) >= value);

    await prisma.userChallenge.update({
      where: { id: existing.id },
      data: {
        progressJson: progress as Prisma.InputJsonValue,
        completedAt: completed ? new Date() : null,
      },
    });

    if (completed && !existing.completedAt) {
      await awardXp(
        userId,
        challenge.xpReward,
        'challenge_complete',
        challenge.title,
        { challengeId: challenge.id },
        challenge.coinReward,
      );
    }
  }
}

async function getBestQuizScore(userId: string): Promise<number> {
  const [quizMax, assessmentMax] = await Promise.all([
    prisma.quizAttempt.aggregate({ where: { userId }, _max: { score: true } }),
    prisma.pythonAssessmentAttempt.aggregate({
      where: { userId, submittedAt: { not: null } },
      _max: { score: true },
    }),
  ]);
  return Math.max(quizMax._max.score ?? 0, assessmentMax._max.score ?? 0);
}

export async function buildAchievementProgressContext(
  userId: string,
  overrides?: { bestQuizScore?: number },
): Promise<AchievementProgressContext> {
  const profile = await getOrCreateProfile(userId);
  const bestQuizScore = Math.max(
    await getBestQuizScore(userId),
    overrides?.bestQuizScore ?? 0,
  );
  return {
    lessonsCompleted: profile.lessonsCompleted,
    coursesCompleted: profile.coursesCompleted,
    streakCurrent: profile.streakCurrent,
    xpTotal: profile.xpTotal,
    level: profile.level,
    bestQuizScore,
  };
}

async function checkAchievements(
  userId: string,
  overrides?: { bestQuizScore?: number },
): Promise<AchievementUnlockPayload[]> {
  await ensureGamificationCatalog();
  const [context, achievements, earned] = await Promise.all([
    buildAchievementProgressContext(userId, overrides),
    prisma.achievement.findMany({ where: { isActive: true } }),
    prisma.userAchievement.findMany({ where: { userId }, select: { achievementId: true } }),
  ]);
  const earnedSet = new Set(earned.map((item) => item.achievementId));
  const unlocked: AchievementUnlockPayload[] = [];
  let grantedXp = false;

  for (const achievement of achievements) {
    if (earnedSet.has(achievement.id)) continue;
    const definition = hydrateDefinitionFromRecord(achievement);
    const criteria = parseCriteria(achievement.criteria) ?? definition.criteria;
    if (!isCriteriaMet(criteria, context)) continue;

    await prisma.userAchievement.create({ data: { userId, achievementId: achievement.id } });
    earnedSet.add(achievement.id);

    unlocked.push({
      code: definition.code,
      title: definition.title,
      description: definition.description,
      icon: definition.icon,
      kind: definition.kind,
      xpReward: definition.xpReward,
    });

    if (achievement.xpReward > 0) {
      await awardXp(
        userId,
        achievement.xpReward,
        'achievement_unlock',
        achievement.title,
        undefined,
        0,
        { skipAchievementCheck: true },
      );
      grantedXp = true;
    }
    if (achievement.coinReward > 0) {
      await awardCoins(userId, achievement.coinReward, 'achievement_unlock', achievement.title);
    }
  }

  // XP/level milestones may become completable after reward grants.
  if (grantedXp) {
    unlocked.push(...(await checkAchievements(userId, overrides)));
  }

  return unlocked;
}

async function checkBadges(userId: string): Promise<void> {
  await ensureGamificationCatalog();
  const [context, badges, earned] = await Promise.all([
    buildBadgeProgressContext(userId),
    prisma.badge.findMany({ where: { isActive: true } }),
    prisma.userBadge.findMany({ where: { userId }, select: { badgeId: true } }),
  ]);
  const earnedSet = new Set(earned.map((item) => item.badgeId));

  for (const badge of badges) {
    if (earnedSet.has(badge.id)) continue;
    const definition = hydrateBadgeDefinitionFromRecord(badge);
    const criteria = parseBadgeCriteria(badge.criteria) ?? definition.criteria;
    if (!isBadgeCriteriaMet(criteria, context)) continue;
    await prisma.userBadge.create({ data: { userId, badgeId: badge.id } });
    earnedSet.add(badge.id);
  }
}

export async function buildBadgeProgressContext(userId: string): Promise<BadgeProgressContext> {
  const profile = await getOrCreateProfile(userId);
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000);

  const [
    quizMax,
    assessmentMax,
    codeRuns,
    pythonRuns,
    pythonAssessments,
    lessonsLast7Days,
  ] = await Promise.all([
    prisma.quizAttempt.aggregate({ where: { userId }, _max: { score: true } }),
    prisma.pythonAssessmentAttempt.aggregate({
      where: { userId, submittedAt: { not: null } },
      _max: { score: true },
    }),
    prisma.codeExecutionAttempt.count({ where: { userId } }),
    prisma.codeExecutionAttempt.count({ where: { userId, language: 'python' } }),
    prisma.pythonAssessmentAttempt.count({
      where: { userId, submittedAt: { not: null } },
    }),
    prisma.lessonProgress.count({
      where: {
        userId,
        status: 'completed',
        completedAt: { gte: sevenDaysAgo },
      },
    }),
  ]);

  return {
    lessonsCompleted: profile.lessonsCompleted,
    bestQuizScore: Math.max(quizMax._max.score ?? 0, assessmentMax._max.score ?? 0),
    streakDays: Math.max(profile.streakCurrent, profile.streakLongest),
    codeRuns,
    pythonActivity: pythonRuns + pythonAssessments,
    lessonsLast7Days,
  };
}

export async function syncProfileCounters(userId: string): Promise<void> {
  const [lessonsCompleted, coursesCompleted, studySeconds] = await Promise.all([
    prisma.lessonProgress.count({ where: { userId, status: 'completed' } }),
    prisma.courseEnrollment.count({ where: { userId, status: 'completed' } }),
    prisma.lessonProgress.aggregate({ where: { userId }, _sum: { timeSpentSeconds: true } }),
  ]);

  await prisma.userProfile.upsert({
    where: { userId },
    update: {
      lessonsCompleted,
      coursesCompleted,
      totalStudyMinutes: Math.floor((studySeconds._sum.timeSpentSeconds ?? 0) / 60),
    },
    create: {
      userId,
      lessonsCompleted,
      coursesCompleted,
      totalStudyMinutes: Math.floor((studySeconds._sum.timeSpentSeconds ?? 0) / 60),
    },
  });
}

export async function onLessonProgress(
  userId: string,
  input: { lessonId: string; status?: string; timeSpentSeconds: number; wasCompleted: boolean },
): Promise<XpAwardResult | null> {
  const streak = await updateStreak(userId);
  const minutes = Math.floor(input.timeSpentSeconds / 60);
  if (minutes > 0) {
    await updateGoalProgress(userId, { minutes });
  }

  if (input.wasCompleted) {
    await syncProfileCounters(userId);
    const award = await grantXpEvent(userId, 'lesson_complete', {
      metadata: { lessonId: input.lessonId },
    });
    // XP already counted via awardXp → updateGoalProgress; only bump lesson count here.
    await updateGoalProgress(userId, { lessons: 1 });
    await updateChallengeProgress(userId, { lessons: 1 });
    const { recordDailyMissionProgress } = await import('./daily-missions.engine.js');
    const lessonMissions = await recordDailyMissionProgress(userId, 'lessons', 1);
    void trackLessonComplete(userId, minutes, award.amount).catch(() => undefined);
    return {
      ...award,
      completedMissions: [...(award.completedMissions ?? []), ...lessonMissions],
      streakCelebration: streak.celebration ?? undefined,
    };
  }

  if (minutes > 0) {
    await syncProfileCounters(userId);
    void trackStudyTime(userId, minutes).catch(() => undefined);
  }
  return null;
}

export async function onQuizAttempt(
  userId: string,
  score: number,
  lessonId?: string,
  xpOverride?: number | null,
): Promise<XpAwardResult> {
  const streak = await updateStreak(userId);
  const event = resolveQuizEvent(score);
  const award = await grantXpEvent(userId, event, {
    xpOverride,
    description: `Quiz score: ${score}%`,
    metadata: { score, lessonId },
  });

  const quizUnlocks = await checkAchievements(userId, { bestQuizScore: score });
  const unlockedAchievements = [
    ...(award.unlockedAchievements ?? []),
    ...quizUnlocks,
  ];

  const { recordDailyMissionProgress } = await import('./daily-missions.engine.js');
  const quizMissions = await recordDailyMissionProgress(userId, 'quizzes', 1);

  void trackQuizAttempt(userId, score, award.amount).catch(() => undefined);
  if (lessonId) {
    void updateTopicPerformance(userId, lessonId, score).catch(() => undefined);
  }
  return {
    ...award,
    unlockedAchievements,
    completedMissions: [...(award.completedMissions ?? []), ...quizMissions],
    streakCelebration: streak.celebration ?? undefined,
  };
}

export async function onPracticeChallengeComplete(
  userId: string,
  input?: { challengeId?: string; xpOverride?: number | null },
): Promise<XpAwardResult> {
  const streak = await updateStreak(userId);
  const award = await grantXpEvent(userId, 'practice_challenge', {
    xpOverride: input?.xpOverride,
    metadata: { challengeId: input?.challengeId },
  });
  const { recordDailyMissionProgress } = await import('./daily-missions.engine.js');
  const practiceMissions = await recordDailyMissionProgress(userId, 'practice', 1);
  void trackPracticeSession(userId, award.amount).catch(() => undefined);
  return {
    ...award,
    completedMissions: [...(award.completedMissions ?? []), ...practiceMissions],
    streakCelebration: streak.celebration ?? undefined,
  };
}

export async function onPlaygroundUsage(
  userId: string,
  input?: { sessionId?: string; success?: boolean },
): Promise<XpAwardResult> {
  if (input?.success === false) {
    const profile = await getOrCreateProfile(userId);
    return emptyAward({
      skippedReason: 'zero',
      source: 'playground_usage',
      xpTotal: profile.xpTotal,
      level: profile.level,
      previousLevel: profile.level,
    });
  }
  await updateStreak(userId);
  const award = await grantXpEvent(userId, 'playground_usage', {
    metadata: { sessionId: input?.sessionId },
  });
  const { recordDailyMissionProgress } = await import('./daily-missions.engine.js');
  const practiceMissions = await recordDailyMissionProgress(userId, 'practice', 1);
  void trackPracticeSession(userId, award.amount).catch(() => undefined);
  return {
    ...award,
    completedMissions: [...(award.completedMissions ?? []), ...practiceMissions],
  };
}

export async function onAssignmentSubmit(userId: string, score: number | null = null): Promise<XpAwardResult> {
  await updateStreak(userId);
  const award = await grantXpEvent(userId, 'assignment_submit');
  void trackAssignmentSubmit(userId, score, award.amount).catch(() => undefined);
  return award;
}

export async function onProjectSubmit(userId: string): Promise<XpAwardResult> {
  await updateStreak(userId);
  const award = await grantXpEvent(userId, 'project_complete');
  void trackProjectComplete(userId, award.amount).catch(() => undefined);
  return award;
}

export async function onCourseComplete(userId: string, courseId: string): Promise<XpAwardResult> {
  await syncProfileCounters(userId);
  const award = await grantXpEvent(userId, 'course_complete', {
    metadata: { courseId },
  });
  await checkAchievements(userId);
  await issueCourseCertificate(userId, courseId);
  return award;
}

async function issueCourseCertificate(userId: string, courseId: string): Promise<void> {
  const existing = await prisma.userCertificate.findFirst({ where: { userId, courseId } });
  if (existing) return;

  const [course, template] = await Promise.all([
    prisma.course.findUnique({ where: { id: courseId }, select: { title: true } }),
    prisma.certificateTemplate.findFirst({ where: { courseId, isActive: true } }),
  ]);
  if (!course) return;

  const verificationCode = randomBytes(8).toString('hex');
  await prisma.userCertificate.create({
    data: {
      userId,
      courseId,
      templateId: template?.id ?? null,
      title: template?.title ?? `${course.title} Certificate`,
      verificationCode,
    },
  });
  await grantXpEvent(userId, 'certificate_earned', {
    metadata: { courseId },
  });
}

export async function claimDailyReward(userId: string) {
  const streak = await updateStreak(userId);
  const profile = await getOrCreateProfile(userId);
  const today = dailyPeriodKey();
  const claimDate = new Date(`${today}T00:00:00.000Z`);

  const existing = await prisma.dailyRewardClaim.findUnique({
    where: { userId_claimDate: { userId, claimDate } },
  });
  if (existing) {
    return { alreadyClaimed: true as const, claim: existing, xpAward: null as XpAwardResult | null };
  }

  const reward = dailyRewardAmount(profile.streakCurrent || 1);
  const claim = await prisma.dailyRewardClaim.create({
    data: {
      userId,
      claimDate,
      xpAwarded: reward.xp,
      coinsAwarded: reward.coins,
      streakDay: profile.streakCurrent || 1,
    },
  });
  const xpAward = await grantXpEvent(userId, 'daily_reward', {
    xpOverride: reward.xp,
    coinsOverride: reward.coins,
    ignoreDailyCap: true,
  });
  return {
    alreadyClaimed: false as const,
    claim,
    xpAward: {
      ...xpAward,
      streakCelebration: streak.celebration ?? undefined,
    },
  };
}

export function buildGamificationProfile(profile: {
  xpTotal: number;
  coinsTotal: number;
  level: number;
  streakCurrent: number;
  streakLongest: number;
  lessonsCompleted: number;
  coursesCompleted: number;
  totalStudyMinutes: number;
  leaderboardOptIn: boolean;
}) {
  const progress = calculateLevelProgress(profile.xpTotal);
  return {
    ...profile,
    level: progress.level,
    xpToNextLevel: {
      current: progress.current,
      required: progress.required,
      progress: progress.progress,
    },
  };
}
