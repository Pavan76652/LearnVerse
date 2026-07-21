import type { XpConfig, XpEventKey } from './config.js';
import { DEFAULT_XP_CONFIG, getXpConfig } from './config.js';
import {
  calculateLevel,
  calculateLevelProgress,
  resolveEventAward,
  resolveQuizEvent,
  type LevelProgress,
  type ResolvedXpAward,
} from './level.js';

export interface XpAwardPreview {
  award: ResolvedXpAward;
  before: LevelProgress;
  after: LevelProgress;
  leveledUp: boolean;
}

/** Preview an award against a current XP total (UI animations / tooltips). */
export function previewXpAward(
  xpTotal: number,
  event: XpEventKey,
  options?: {
    config?: XpConfig;
    xpOverride?: number | null;
    coinsOverride?: number | null;
    description?: string;
  },
): XpAwardPreview {
  const config = options?.config ?? getXpConfig();
  const award = resolveEventAward(event, { ...options, config });
  const before = calculateLevelProgress(xpTotal, config);
  const after = calculateLevelProgress(xpTotal + award.xp, config);
  return {
    award,
    before,
    after,
    leveledUp: after.level > before.level,
  };
}

/** Preview quiz award from score. */
export function previewQuizAward(
  xpTotal: number,
  score: number,
  config: XpConfig = getXpConfig(),
): XpAwardPreview {
  return previewXpAward(xpTotal, resolveQuizEvent(score, config), { config });
}

/**
 * Backward-compatible flat XP map (reads from active config).
 * Prefer `resolveEventAward` / `getEventReward` in new code.
 */
export function getXpValuesSnapshot(config: XpConfig = getXpConfig()) {
  return {
    lessonComplete: config.events.lesson_complete.xp,
    quizPass: config.events.quiz_pass.xp,
    quizPerfect: config.events.quiz_perfect.xp,
    quizAttempt: config.events.quiz_attempt.xp,
    practiceChallenge: config.events.practice_challenge.xp,
    dailyMission: config.events.daily_mission.xp,
    assignmentSubmit: config.events.assignment_submit.xp,
    projectComplete: config.events.project_complete.xp,
    courseComplete: config.events.course_complete.xp,
    streakBonusPerDay: config.events.streak_bonus.xp,
    dailyRewardBase: config.dailyReward.baseXp,
    challengeComplete: config.events.challenge_complete.xp,
    certificateEarned: config.events.certificate_earned.xp,
    playgroundUsage: config.events.playground_usage.xp,
  } as const;
}

export function getCoinValuesSnapshot(config: XpConfig = getXpConfig()) {
  return {
    lessonComplete: config.events.lesson_complete.coins,
    quizPass: config.events.quiz_pass.coins,
    courseComplete: config.events.course_complete.coins,
    dailyRewardBase: config.dailyReward.baseCoins,
    challengeComplete: config.events.challenge_complete.coins,
    achievementUnlock: config.events.achievement_unlock.coins,
    practiceChallenge: config.events.practice_challenge.coins,
    dailyMission: config.events.daily_mission.coins,
    playgroundUsage: config.events.playground_usage.coins,
    projectComplete: config.events.project_complete.coins,
    certificateEarned: config.events.certificate_earned.coins,
  } as const;
}

/** Default goals from config (replaces hardcoded DEFAULT_GOALS). */
export function getDefaultGoals(config: XpConfig = getXpConfig()) {
  return config.goals;
}

/** Level helper used by older call sites that only need the integer level. */
export { calculateLevel };

/** Expose defaults for documentation / admin UIs. */
export { DEFAULT_XP_CONFIG };
