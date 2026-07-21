import type { DailyMissionCompletionPayload, DailyMissionBoard } from '@learnverse/types';
import {
  DEFAULT_DAILY_MISSION_DEFINITIONS,
  applyMissionDelta,
  buildDailyMissionBoard,
  getMissionsForCriteria,
  resolveDailyMissionPeriodKey,
  type DailyMissionCriteriaType,
} from '@learnverse/daily-mission-engine';
import { prisma } from '../../config/database.js';

export async function ensureDailyMissionsForToday(userId: string, periodKey = resolveDailyMissionPeriodKey()) {
  for (const definition of DEFAULT_DAILY_MISSION_DEFINITIONS) {
    await prisma.userDailyMission.upsert({
      where: {
        userId_periodKey_missionCode: {
          userId,
          periodKey,
          missionCode: definition.code,
        },
      },
      update: {
        target: definition.criteria.threshold,
      },
      create: {
        userId,
        periodKey,
        missionCode: definition.code,
        progress: 0,
        target: definition.criteria.threshold,
      },
    });
  }
}

export async function getDailyMissionBoard(userId: string): Promise<DailyMissionBoard> {
  const periodKey = resolveDailyMissionPeriodKey();
  await ensureDailyMissionsForToday(userId, periodKey);

  const rows = await prisma.userDailyMission.findMany({
    where: { userId, periodKey },
  });

  return buildDailyMissionBoard(
    rows.map((row) => ({
      code: row.missionCode,
      progress: row.progress,
      target: row.target,
      completedAt: row.completedAt?.toISOString() ?? null,
      rewardGrantedAt: row.rewardGrantedAt?.toISOString() ?? null,
    })),
    { periodKey },
  );
}

/**
 * Advance all missions matching a criteria type for today's period.
 * Grants mission rewards on first completion (does not recurse into XP missions).
 */
export async function recordDailyMissionProgress(
  userId: string,
  criteriaType: DailyMissionCriteriaType,
  amount = 1,
): Promise<DailyMissionCompletionPayload[]> {
  if (amount <= 0) return [];

  const periodKey = resolveDailyMissionPeriodKey();
  await ensureDailyMissionsForToday(userId, periodKey);

  const definitions = getMissionsForCriteria(criteriaType);
  const completed: DailyMissionCompletionPayload[] = [];

  for (const definition of definitions) {
    const row = await prisma.userDailyMission.findUnique({
      where: {
        userId_periodKey_missionCode: {
          userId,
          periodKey,
          missionCode: definition.code,
        },
      },
    });
    if (!row) continue;

    const result = applyMissionDelta(
      definition,
      {
        progress: row.progress,
        completedAt: row.completedAt?.toISOString() ?? null,
      },
      amount,
    );

    const completedAtDate = result.completedAt ? new Date(result.completedAt) : null;

    await prisma.userDailyMission.update({
      where: { id: row.id },
      data: {
        progress: result.progress,
        completedAt: completedAtDate,
      },
    });

    if (!result.newlyCompleted) continue;

    completed.push({
      code: definition.code,
      title: definition.title,
      description: definition.description,
      icon: definition.icon,
      xpReward: definition.reward.xp,
      coinReward: definition.reward.coins,
    });

    if (row.rewardGrantedAt) continue;

    if (definition.reward.xp > 0 || definition.reward.coins > 0) {
      const { awardXp } = await import('./gamification.engine.js');
      await awardXp(
        userId,
        definition.reward.xp,
        'daily_mission',
        `Daily mission: ${definition.title}`,
        { missionCode: definition.code, periodKey },
        definition.reward.coins,
        { skipAchievementCheck: false, skipDailyMissions: true },
      );
    }

    await prisma.userDailyMission.update({
      where: { id: row.id },
      data: { rewardGrantedAt: new Date() },
    });
  }

  return completed;
}
