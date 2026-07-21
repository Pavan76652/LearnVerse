/**
 * Learning Streak Engine — configurable daily / weekly / monthly streaks,
 * freeze + recovery architecture (freeze is opt-in for future use).
 */

export interface StreakFreezeConfig {
  /** When false, freeze APIs no-op but remain available for future enablement. */
  enabled: boolean;
  maxStoredFreezes: number;
  /** Days a single freeze covers (typically 1). */
  freezeCoversDays: number;
}

export interface StreakRecoveryConfig {
  /** Allow recovering a broken streak within this many missed days. */
  enabled: boolean;
  windowDays: number;
}

export interface StreakConfig {
  /** UTC calendar days for all math (matches gamification period keys). */
  calendarDays: number;
  weeklyActiveDaysTarget: number;
  monthlyActiveDaysTarget: number;
  milestones: number[];
  freeze: StreakFreezeConfig;
  recovery: StreakRecoveryConfig;
}

export const DEFAULT_STREAK_CONFIG: StreakConfig = {
  calendarDays: 28,
  weeklyActiveDaysTarget: 5,
  monthlyActiveDaysTarget: 20,
  milestones: [3, 7, 14, 30, 60, 100],
  freeze: {
    enabled: false,
    maxStoredFreezes: 2,
    freezeCoversDays: 1,
  },
  recovery: {
    enabled: true,
    windowDays: 1,
  },
};

export function createStreakConfig(overrides?: Partial<{
  calendarDays: number;
  weeklyActiveDaysTarget: number;
  monthlyActiveDaysTarget: number;
  milestones: number[];
  freeze: Partial<StreakFreezeConfig>;
  recovery: Partial<StreakRecoveryConfig>;
}>): StreakConfig {
  return {
    calendarDays: overrides?.calendarDays ?? DEFAULT_STREAK_CONFIG.calendarDays,
    weeklyActiveDaysTarget:
      overrides?.weeklyActiveDaysTarget ?? DEFAULT_STREAK_CONFIG.weeklyActiveDaysTarget,
    monthlyActiveDaysTarget:
      overrides?.monthlyActiveDaysTarget ?? DEFAULT_STREAK_CONFIG.monthlyActiveDaysTarget,
    milestones: overrides?.milestones
      ? [...overrides.milestones].sort((a, b) => a - b)
      : [...DEFAULT_STREAK_CONFIG.milestones],
    freeze: { ...DEFAULT_STREAK_CONFIG.freeze, ...overrides?.freeze },
    recovery: { ...DEFAULT_STREAK_CONFIG.recovery, ...overrides?.recovery },
  };
}

let activeConfig: StreakConfig = DEFAULT_STREAK_CONFIG;

export function setStreakConfig(config: StreakConfig): void {
  activeConfig = config;
}

export function getStreakConfig(): StreakConfig {
  return activeConfig;
}
