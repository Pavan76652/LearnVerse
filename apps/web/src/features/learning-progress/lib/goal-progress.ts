import type { UserGoalItem } from '@learnverse/types';

/** Shared daily/weekly goal progress % — single source for hero + gamification panels. */
export function missionPct(goal: UserGoalItem): number {
  const lessons = goal.targetLessons > 0 ? goal.progressLessons / goal.targetLessons : 0;
  const minutes = goal.targetMinutes > 0 ? goal.progressMinutes / goal.targetMinutes : 0;
  const xp = goal.targetXp > 0 ? goal.progressXp / goal.targetXp : 0;
  return Math.min(100, Math.round(((lessons + minutes + xp) / 3) * 100));
}
