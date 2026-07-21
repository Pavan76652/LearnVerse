import { dailyPeriodKey, dailyRewardAmount } from '@learnverse/utils';
import { buildAchievementViewModel, hydrateDefinitionFromRecord } from '@learnverse/achievement-engine';
import {
  buildBadgeViewModel,
  hydrateBadgeDefinitionFromRecord,
} from '@learnverse/badge-engine';
import { prisma } from '../../config/database.js';
import {
  buildAchievementProgressContext,
  buildBadgeProgressContext,
  buildGamificationProfile,
  claimDailyReward,
  ensureGamificationCatalog,
  syncProfileCounters,
} from './gamification.engine.js';
import { getDailyMissionBoard } from './daily-missions.engine.js';
import { getStreakSnapshot, recoverStreak } from './streak.engine.js';

export { getDailyMissionBoard, getStreakSnapshot, recoverStreak };

export async function getGamificationProfile(userId: string) {
  await ensureGamificationCatalog();
  await syncProfileCounters(userId);
  const profile = await prisma.userProfile.findUnique({ where: { userId } });
  if (!profile) {
    return buildGamificationProfile({
      xpTotal: 0,
      coinsTotal: 0,
      level: 1,
      streakCurrent: 0,
      streakLongest: 0,
      lessonsCompleted: 0,
      coursesCompleted: 0,
      totalStudyMinutes: 0,
      leaderboardOptIn: true,
    });
  }
  return buildGamificationProfile(profile);
}

export async function getXpHistory(userId: string, limit = 20) {
  const rows = await prisma.xpTransaction.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: Math.min(Math.max(limit, 1), 100),
  });
  return rows.map((item) => ({
    id: item.id,
    amount: item.amount,
    source: item.source,
    description: item.description,
    createdAt: item.createdAt.toISOString(),
  }));
}

export async function getAchievements(userId: string) {
  await ensureGamificationCatalog();
  const [catalog, earned, context] = await Promise.all([
    prisma.achievement.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.userAchievement.findMany({ where: { userId } }),
    buildAchievementProgressContext(userId),
  ]);
  const earnedMap = new Map(earned.map((item) => [item.achievementId, item.unlockedAt]));

  return catalog.map((item) => {
    const unlockedAt = earnedMap.get(item.id);
    const unlocked = Boolean(unlockedAt);
    const definition = hydrateDefinitionFromRecord(item);
    const view = buildAchievementViewModel(definition, {
      unlocked,
      unlockedAt: unlockedAt?.toISOString() ?? null,
      context,
    });
    return {
      id: item.id,
      code: view.code,
      title: view.title,
      description: view.description,
      icon: view.icon,
      category: view.category,
      kind: view.kind,
      xpReward: view.xpReward,
      coinReward: view.coinReward,
      unlocked: view.unlocked,
      unlockedAt: view.unlockedAt,
      locked: view.locked,
      isSecret: view.isSecret,
      isMilestone: view.isMilestone,
      progress: view.progress,
    };
  });
}

export async function getBadges(userId: string) {
  await ensureGamificationCatalog();
  const [catalog, earned, context] = await Promise.all([
    prisma.badge.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.userBadge.findMany({ where: { userId } }),
    buildBadgeProgressContext(userId),
  ]);
  const earnedMap = new Map(earned.map((item) => [item.badgeId, item.earnedAt]));

  return catalog.map((item) => {
    const earnedAt = earnedMap.get(item.id);
    const definition = hydrateBadgeDefinitionFromRecord(item);
    const view = buildBadgeViewModel(definition, {
      earned: Boolean(earnedAt),
      earnedAt: earnedAt?.toISOString() ?? null,
      context,
    });
    return {
      id: item.id,
      code: view.code,
      title: view.title,
      description: view.description,
      icon: view.icon,
      tier: view.tier,
      category: view.category,
      accent: view.accent,
      earned: view.earned,
      earnedAt: view.earnedAt,
      locked: view.locked,
      progress: view.progress,
    };
  });
}

export async function getUserGoals(userId: string) {
  const goals = await prisma.userGoal.findMany({
    where: { userId },
    orderBy: [{ period: 'asc' }, { periodKey: 'desc' }],
    take: 6,
  });
  return goals.map((goal) => ({
    id: goal.id,
    period: goal.period,
    periodKey: goal.periodKey,
    targetLessons: goal.targetLessons,
    targetMinutes: goal.targetMinutes,
    targetXp: goal.targetXp,
    progressLessons: goal.progressLessons,
    progressMinutes: goal.progressMinutes,
    progressXp: goal.progressXp,
    completed: Boolean(goal.completedAt),
    completedAt: goal.completedAt?.toISOString() ?? null,
  }));
}

export async function getUserChallenges(userId: string) {
  const records = await prisma.userChallenge.findMany({
    where: { userId },
    include: { challenge: true },
    orderBy: { updatedAt: 'desc' },
    take: 10,
  });
  return records.map((record) => ({
    id: record.challenge.id,
    period: record.challenge.period,
    periodKey: record.challenge.periodKey,
    title: record.challenge.title,
    description: record.challenge.description,
    target: record.challenge.targetJson as Record<string, number>,
    progress: (record.progressJson as Record<string, number>) ?? {},
    xpReward: record.challenge.xpReward,
    coinReward: record.challenge.coinReward,
    completed: Boolean(record.completedAt),
    completedAt: record.completedAt?.toISOString() ?? null,
  }));
}

export async function getLeaderboard(limit = 20) {
  const profiles = await prisma.userProfile.findMany({
    where: { leaderboardOptIn: true },
    orderBy: { xpTotal: 'desc' },
    take: limit,
    include: { user: { select: { displayName: true, avatarUrl: true } } },
  });
  return profiles.map((profile, index) => ({
    rank: index + 1,
    userId: profile.userId,
    displayName: profile.user.displayName,
    avatarUrl: profile.user.avatarUrl,
    xpTotal: profile.xpTotal,
    level: profile.level,
    streakCurrent: profile.streakCurrent,
  }));
}

export async function getDailyRewardStatus(userId: string) {
  const profile = await prisma.userProfile.findUnique({ where: { userId } });
  const today = dailyPeriodKey();
  const claimDate = new Date(`${today}T00:00:00.000Z`);
  const claim = await prisma.dailyRewardClaim.findUnique({
    where: { userId_claimDate: { userId, claimDate } },
  });
  const streakDay = profile?.streakCurrent ?? 1;
  return {
    claimedToday: Boolean(claim),
    streakDay,
    nextReward: dailyRewardAmount(streakDay),
    lastClaimDate: claim?.claimDate.toISOString().slice(0, 10) ?? null,
  };
}

export { claimDailyReward };

export async function getUserCertificates(userId: string) {
  const certs = await prisma.userCertificate.findMany({
    where: { userId },
    include: { course: { select: { title: true } } },
    orderBy: { issuedAt: 'desc' },
  });
  return certs.map((cert) => ({
    id: cert.id,
    courseId: cert.courseId,
    courseTitle: cert.course.title,
    title: cert.title,
    verificationCode: cert.verificationCode,
    issuedAt: cert.issuedAt.toISOString(),
  }));
}
