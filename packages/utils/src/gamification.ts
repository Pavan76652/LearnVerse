/**
 * Gamification helpers — backed by `@learnverse/xp-engine`.
 * Prefer importing from `@learnverse/xp-engine` for new XP work.
 */
import {
  getCoinValuesSnapshot,
  getDefaultGoals,
  getXpValuesSnapshot,
} from '@learnverse/xp-engine';

export {
  calculateLevel,
  calculateLevelProgress,
  createXpConfig,
  dailyPeriodKey,
  dailyRewardAmount,
  DEFAULT_XP_CONFIG,
  getEventReward,
  getXpConfig,
  monthlyPeriodKey,
  previewXpAward,
  resolveEventAward,
  resolveQuizEvent,
  setXpConfig,
  weeklyPeriodKey,
  xpRequiredForLevel,
  xpToNextLevel,
} from '@learnverse/xp-engine';

/** @deprecated Prefer `getXpValuesSnapshot()` / `resolveEventAward` from `@learnverse/xp-engine`. */
export const XP_VALUES = getXpValuesSnapshot();

/** @deprecated Prefer `getCoinValuesSnapshot()` from `@learnverse/xp-engine`. */
export const COIN_VALUES = getCoinValuesSnapshot();

/** @deprecated Prefer `getDefaultGoals()` from `@learnverse/xp-engine`. */
export const DEFAULT_GOALS = getDefaultGoals();
