import type { StreakSnapshot } from '@learnverse/types';
import {
  applyDailyStreakTick,
  applyStreakRecovery,
  buildStreakSnapshot,
  evaluateRecovery,
  getStreakConfig,
  resolveStreakDayKey,
} from '@learnverse/streak-engine';
import { prisma } from '../../config/database.js';

function toDayKey(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  if (typeof value === 'string') return value.slice(0, 10);
  return resolveStreakDayKey(value);
}

export async function getStreakSnapshot(userId: string): Promise<StreakSnapshot> {
  const config = getStreakConfig();
  const profile = await prisma.userProfile.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });

  const since = new Date();
  since.setUTCDate(since.getUTCDate() - (config.calendarDays + 40));
  since.setUTCHours(0, 0, 0, 0);

  const activities = await prisma.userDailyActivity.findMany({
    where: { userId, activityDate: { gte: since } },
    select: { activityDate: true },
    orderBy: { activityDate: 'asc' },
  });

  const activeDates = activities.map((row) => toDayKey(row.activityDate)!).filter(Boolean);
  const lastActive = toDayKey(profile.lastActiveDate);
  if (lastActive && !activeDates.includes(lastActive)) {
    activeDates.push(lastActive);
  }

  return buildStreakSnapshot({
    streakCurrent: profile.streakCurrent,
    streakLongest: profile.streakLongest,
    lastActiveDate: lastActive,
    activeDates,
    freezeAvailable: profile.streakFreezes,
  });
}

/**
 * Persist a daily streak tick using the Streak Engine (freeze-aware architecture).
 * Returns the new current streak and whether it increased.
 */
export async function tickDailyStreak(userId: string): Promise<{
  streakCurrent: number;
  streakLongest: number;
  previousCurrent: number;
  increased: boolean;
  continued: boolean;
  reset: boolean;
  changed: boolean;
}> {
  const profile = await prisma.userProfile.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });

  const previousCurrent = profile.streakCurrent;
  const result = applyDailyStreakTick({
    streakCurrent: profile.streakCurrent,
    streakLongest: profile.streakLongest,
    lastActiveDate: toDayKey(profile.lastActiveDate),
  });

  if (!result.changed) {
    return {
      streakCurrent: result.streakCurrent,
      streakLongest: result.streakLongest,
      previousCurrent,
      increased: false,
      continued: false,
      reset: false,
      changed: false,
    };
  }

  await prisma.userProfile.update({
    where: { userId },
    data: {
      streakCurrent: result.streakCurrent,
      streakLongest: result.streakLongest,
      lastActiveDate: new Date(`${result.lastActiveDate}T00:00:00.000Z`),
    },
  });

  return {
    streakCurrent: result.streakCurrent,
    streakLongest: result.streakLongest,
    previousCurrent,
    increased: result.increased,
    continued: result.continued,
    reset: result.reset,
    changed: true,
  };
}

/**
 * Recovery architecture — restores a streak when eligible (config-gated).
 * No-op when recovery is disabled or not eligible.
 */
export async function recoverStreak(
  userId: string,
  restoredCurrent?: number,
): Promise<{ recovered: boolean; snapshot: StreakSnapshot }> {
  const config = getStreakConfig();
  const profile = await prisma.userProfile.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
  const lastActive = toDayKey(profile.lastActiveDate);
  const recovery = evaluateRecovery(lastActive);

  if (!config.recovery.enabled || !recovery.eligible || !recovery.missedDate) {
    return { recovered: false, snapshot: await getStreakSnapshot(userId) };
  }

  const result = applyStreakRecovery({
    restoredCurrent: restoredCurrent ?? Math.max(1, profile.streakCurrent),
    streakLongest: profile.streakLongest,
    missedDate: recovery.missedDate,
  });

  await prisma.userProfile.update({
    where: { userId },
    data: {
      streakCurrent: result.streakCurrent,
      streakLongest: result.streakLongest,
      lastActiveDate: new Date(`${result.lastActiveDate}T00:00:00.000Z`),
    },
  });

  return { recovered: true, snapshot: await getStreakSnapshot(userId) };
}
