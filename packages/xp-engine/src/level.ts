import type { XpConfig, XpEventKey } from './config.js';
import { getEventReward, getXpConfig, resolveLedgerSource } from './config.js';

export interface LevelProgress {
  level: number;
  xpTotal: number;
  /** XP earned within the current level band. */
  current: number;
  /** XP required to finish the current level band. */
  required: number;
  /** 0–100 progress through the current level. */
  progress: number;
  /** Absolute XP threshold for the current level. */
  levelFloor: number;
  /** Absolute XP threshold for the next level. */
  levelCeiling: number;
}

/** Total XP required to reach a given level (level 1 = 0). */
export function xpRequiredForLevel(level: number, config: XpConfig = getXpConfig()): number {
  if (level <= 1) return 0;
  const { baseXp, growth } = config.level;
  let total = 0;
  for (let current = 1; current < level; current += 1) {
    total += Math.floor(baseXp * growth ** (current - 1));
  }
  return total;
}

export function calculateLevel(xpTotal: number, config: XpConfig = getXpConfig()): number {
  let level = 1;
  while (xpRequiredForLevel(level + 1, config) <= xpTotal) {
    level += 1;
  }
  return level;
}

/** Full level progress snapshot for UI bars and animations. */
export function calculateLevelProgress(
  xpTotal: number,
  config: XpConfig = getXpConfig(),
): LevelProgress {
  const level = calculateLevel(xpTotal, config);
  const levelFloor = xpRequiredForLevel(level, config);
  const levelCeiling = xpRequiredForLevel(level + 1, config);
  const required = levelCeiling - levelFloor;
  const current = xpTotal - levelFloor;
  const progress = required > 0 ? Math.min(100, Math.round((current / required) * 100)) : 100;
  return {
    level,
    xpTotal,
    current,
    required,
    progress,
    levelFloor,
    levelCeiling,
  };
}

/** @deprecated Prefer `calculateLevelProgress` — kept for existing call sites. */
export function xpToNextLevel(
  xpTotal: number,
  config: XpConfig = getXpConfig(),
): { current: number; required: number; progress: number } {
  const progress = calculateLevelProgress(xpTotal, config);
  return {
    current: progress.current,
    required: progress.required,
    progress: progress.progress,
  };
}

export interface ResolvedXpAward {
  event: XpEventKey;
  xp: number;
  coins: number;
  description: string;
  ledgerSource: ReturnType<typeof resolveLedgerSource>;
  maxPerDay?: number;
}

/** Resolve XP/coins for an event from config (optional amount override from CMS). */
export function resolveEventAward(
  event: XpEventKey,
  options?: {
    config?: XpConfig;
    /** CMS / content override for XP only. */
    xpOverride?: number | null;
    /** CMS / content override for coins. */
    coinsOverride?: number | null;
    description?: string;
  },
): ResolvedXpAward {
  const config = options?.config ?? getXpConfig();
  const reward = getEventReward(event, config);
  const xp =
    options?.xpOverride != null && options.xpOverride > 0 ? options.xpOverride : reward.xp;
  const coins =
    options?.coinsOverride != null && options.coinsOverride >= 0
      ? options.coinsOverride
      : reward.coins;
  return {
    event,
    xp,
    coins,
    description: options?.description ?? reward.description,
    ledgerSource: resolveLedgerSource(event, config),
    maxPerDay: reward.maxPerDay,
  };
}

/** Pick quiz event key from score using configurable thresholds. */
export function resolveQuizEvent(
  score: number,
  config: XpConfig = getXpConfig(),
): Extract<XpEventKey, 'quiz_perfect' | 'quiz_pass' | 'quiz_attempt'> {
  if (score >= config.quiz.perfectScore) return 'quiz_perfect';
  if (score >= config.quiz.passScore) return 'quiz_pass';
  return 'quiz_attempt';
}

export function dailyRewardAmount(
  streakDay: number,
  config: XpConfig = getXpConfig(),
): { xp: number; coins: number } {
  const { baseXp, baseCoins, streakBonusXp, streakBonusCoins, streakBonusCapDays } =
    config.dailyReward;
  const capped = Math.min(Math.max(streakDay - 1, 0), streakBonusCapDays);
  return {
    xp: baseXp + capped * streakBonusXp,
    coins: baseCoins + capped * streakBonusCoins,
  };
}

export function dailyPeriodKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function weeklyPeriodKey(date = new Date()): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export function monthlyPeriodKey(date = new Date()): string {
  return date.toISOString().slice(0, 7);
}
