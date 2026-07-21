export {
  DEFAULT_STREAK_CONFIG,
  createStreakConfig,
  getStreakConfig,
  setStreakConfig,
  type StreakConfig,
  type StreakFreezeConfig,
  type StreakRecoveryConfig,
} from './config.js';

export {
  addUtcDays,
  diffUtcDays,
  enumerateUtcDays,
  resolveStreakDayKey,
  startOfUtcMonth,
  startOfUtcWeek,
  toUtcDayDate,
} from './period.js';

export {
  applyDailyStreakTick,
  applyStreakRecovery,
  buildStreakCalendar,
  buildStreakSnapshot,
  calculateMonthlyStreak,
  calculateWeeklyStreak,
  countActiveDaysInRange,
  evaluateRecovery,
  resolveMilestone,
  type DailyStreakState,
  type DailyStreakTickInput,
  type DailyStreakTickResult,
  type PeriodStreakState,
  type StreakCalendarDay,
  type StreakDayStatus,
  type StreakFreezeState,
  type StreakMilestoneState,
  type StreakRecoveryState,
  type StreakSnapshot,
} from './calculate.js';
