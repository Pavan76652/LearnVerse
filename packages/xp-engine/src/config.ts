/**
 * XP Engine — configurable event registry and level curve.
 * Override via `createXpConfig({ ... })` — never hardcode awards at call sites.
 */

export type XpEventKey =
  | 'lesson_complete'
  | 'quiz_pass'
  | 'quiz_perfect'
  | 'quiz_attempt'
  | 'practice_challenge'
  | 'daily_mission'
  | 'streak_bonus'
  | 'playground_usage'
  | 'assignment_submit'
  | 'project_complete'
  | 'course_complete'
  | 'daily_reward'
  | 'challenge_complete'
  | 'certificate_earned'
  | 'achievement_unlock';

/** Ledger / Prisma source keys (quiz variants share `quiz_pass`). */
export type XpLedgerSource =
  | 'lesson_complete'
  | 'quiz_pass'
  | 'practice_challenge'
  | 'daily_mission'
  | 'assignment_submit'
  | 'project_complete'
  | 'course_complete'
  | 'streak_bonus'
  | 'daily_reward'
  | 'challenge_complete'
  | 'certificate_earned'
  | 'achievement_unlock'
  | 'playground_usage';

export interface XpEventReward {
  /** XP granted for this event. */
  xp: number;
  /** Optional coins granted alongside XP. */
  coins: number;
  /** Default human-readable description. */
  description: string;
  /** Maps to ledger `XpSource` (defaults to event key when compatible). */
  ledgerSource?: XpLedgerSource;
  /** Cap awards for this event per UTC day (e.g. playground). */
  maxPerDay?: number;
}

export interface XpLevelConfig {
  /** XP needed to go from level 1 → 2. */
  baseXp: number;
  /** Multiplier applied per level for the curve. */
  growth: number;
}

export interface XpDailyRewardConfig {
  baseXp: number;
  baseCoins: number;
  /** Extra XP per consecutive streak day (capped). */
  streakBonusXp: number;
  streakBonusCoins: number;
  /** Max streak days that contribute bonus. */
  streakBonusCapDays: number;
}

export interface XpGoalTargets {
  lessons: number;
  minutes: number;
  xp: number;
}

export interface XpConfig {
  level: XpLevelConfig;
  dailyReward: XpDailyRewardConfig;
  goals: {
    daily: XpGoalTargets;
    weekly: XpGoalTargets;
    monthly: XpGoalTargets;
  };
  /** XP/coins awarded when a period goal completes. */
  goalComplete: { xp: number; coins: number };
  /** Quiz score thresholds for perfect / pass / attempt. */
  quiz: {
    perfectScore: number;
    passScore: number;
  };
  events: Record<XpEventKey, XpEventReward>;
}

export const DEFAULT_XP_CONFIG: XpConfig = {
  level: {
    baseXp: 100,
    growth: 1.25,
  },
  dailyReward: {
    baseXp: 20,
    baseCoins: 10,
    streakBonusXp: 5,
    streakBonusCoins: 2,
    streakBonusCapDays: 6,
  },
  goals: {
    daily: { lessons: 1, minutes: 15, xp: 50 },
    weekly: { lessons: 5, minutes: 120, xp: 300 },
    monthly: { lessons: 20, minutes: 600, xp: 1500 },
  },
  goalComplete: {
    xp: 25,
    coins: 5,
  },
  quiz: {
    perfectScore: 100,
    passScore: 70,
  },
  events: {
    lesson_complete: {
      xp: 25,
      coins: 5,
      description: 'Lesson completed',
      ledgerSource: 'lesson_complete',
    },
    quiz_perfect: {
      xp: 60,
      coins: 8,
      description: 'Perfect quiz score',
      ledgerSource: 'quiz_pass',
    },
    quiz_pass: {
      xp: 40,
      coins: 8,
      description: 'Quiz passed',
      ledgerSource: 'quiz_pass',
    },
    quiz_attempt: {
      xp: 10,
      coins: 0,
      description: 'Quiz attempt',
      ledgerSource: 'quiz_pass',
    },
    practice_challenge: {
      xp: 20,
      coins: 3,
      description: 'Practice challenge completed',
      ledgerSource: 'practice_challenge',
    },
    daily_mission: {
      xp: 25,
      coins: 5,
      description: 'Daily mission completed',
      ledgerSource: 'daily_mission',
    },
    streak_bonus: {
      xp: 5,
      coins: 0,
      description: 'Streak bonus',
      ledgerSource: 'streak_bonus',
    },
    playground_usage: {
      xp: 15,
      coins: 2,
      description: 'Playground practice',
      ledgerSource: 'playground_usage',
      maxPerDay: 3,
    },
    assignment_submit: {
      xp: 30,
      coins: 0,
      description: 'Assignment submitted',
      ledgerSource: 'assignment_submit',
    },
    project_complete: {
      xp: 75,
      coins: 10,
      description: 'Project submitted',
      ledgerSource: 'project_complete',
    },
    course_complete: {
      xp: 200,
      coins: 25,
      description: 'Course completed',
      ledgerSource: 'course_complete',
    },
    daily_reward: {
      xp: 20,
      coins: 10,
      description: 'Daily login reward',
      ledgerSource: 'daily_reward',
    },
    challenge_complete: {
      xp: 100,
      coins: 15,
      description: 'Challenge completed',
      ledgerSource: 'challenge_complete',
    },
    certificate_earned: {
      xp: 150,
      coins: 20,
      description: 'Certificate earned',
      ledgerSource: 'certificate_earned',
    },
    achievement_unlock: {
      xp: 0,
      coins: 0,
      description: 'Achievement unlocked',
      ledgerSource: 'achievement_unlock',
    },
  },
};

function deepMergeEvents(
  base: XpConfig['events'],
  override?: Partial<Record<XpEventKey, Partial<XpEventReward>>>,
): XpConfig['events'] {
  if (!override) return { ...base };
  const next = { ...base };
  for (const key of Object.keys(override) as XpEventKey[]) {
    const patch = override[key];
    if (patch) next[key] = { ...base[key], ...patch };
  }
  return next;
}

/** Create a config with optional overrides (env/admin/theme packs). */
export function createXpConfig(overrides?: {
  level?: Partial<XpLevelConfig>;
  dailyReward?: Partial<XpDailyRewardConfig>;
  goals?: Partial<XpConfig['goals']>;
  goalComplete?: Partial<XpConfig['goalComplete']>;
  quiz?: Partial<XpConfig['quiz']>;
  events?: Partial<Record<XpEventKey, Partial<XpEventReward>>>;
}): XpConfig {
  if (!overrides) {
    return {
      level: { ...DEFAULT_XP_CONFIG.level },
      dailyReward: { ...DEFAULT_XP_CONFIG.dailyReward },
      goals: {
        daily: { ...DEFAULT_XP_CONFIG.goals.daily },
        weekly: { ...DEFAULT_XP_CONFIG.goals.weekly },
        monthly: { ...DEFAULT_XP_CONFIG.goals.monthly },
      },
      goalComplete: { ...DEFAULT_XP_CONFIG.goalComplete },
      quiz: { ...DEFAULT_XP_CONFIG.quiz },
      events: deepMergeEvents(DEFAULT_XP_CONFIG.events),
    };
  }
  return {
    level: { ...DEFAULT_XP_CONFIG.level, ...overrides.level },
    dailyReward: { ...DEFAULT_XP_CONFIG.dailyReward, ...overrides.dailyReward },
    goals: {
      daily: { ...DEFAULT_XP_CONFIG.goals.daily, ...overrides.goals?.daily },
      weekly: { ...DEFAULT_XP_CONFIG.goals.weekly, ...overrides.goals?.weekly },
      monthly: { ...DEFAULT_XP_CONFIG.goals.monthly, ...overrides.goals?.monthly },
    },
    goalComplete: { ...DEFAULT_XP_CONFIG.goalComplete, ...overrides.goalComplete },
    quiz: { ...DEFAULT_XP_CONFIG.quiz, ...overrides.quiz },
    events: deepMergeEvents(DEFAULT_XP_CONFIG.events, overrides.events),
  };
}

let activeConfig: XpConfig = DEFAULT_XP_CONFIG;

/** Replace the process-wide XP config (API bootstrap / tests). */
export function setXpConfig(config: XpConfig): void {
  activeConfig = config;
}

export function getXpConfig(): XpConfig {
  return activeConfig;
}

export function getEventReward(event: XpEventKey, config: XpConfig = getXpConfig()): XpEventReward {
  return config.events[event];
}

export function resolveLedgerSource(
  event: XpEventKey,
  config: XpConfig = getXpConfig(),
): XpLedgerSource {
  return config.events[event].ledgerSource ?? (event as XpLedgerSource);
}
