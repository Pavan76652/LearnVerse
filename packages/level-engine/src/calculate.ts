import type { LevelBadgeDefinition, LevelConfig, LevelCurveConfig } from './config.js';
import { getLevelConfig } from './config.js';

export interface LevelBand {
  level: number;
  /** Absolute XP required to reach this level. */
  xpRequired: number;
  /** XP needed within this band to reach the next level. */
  xpForNext: number;
}

export interface LevelSnapshot {
  level: number;
  xpTotal: number;
  /** XP earned inside the current band. */
  current: number;
  /** XP needed to finish the current band. */
  required: number;
  /** 0–100 progress through the current band. */
  progress: number;
  levelFloor: number;
  levelCeiling: number;
}

export interface NextLevelPreview {
  currentLevel: number;
  nextLevel: number;
  xpIntoLevel: number;
  xpNeededForNext: number;
  xpRemaining: number;
  progress: number;
  nextBadge: LevelBadgeDefinition | null;
  /** Absolute XP total required to reach next level. */
  nextLevelXpTotal: number;
}

export interface LevelUpDetection {
  leveledUp: boolean;
  previousLevel: number;
  newLevel: number;
  levelsGained: number;
  unlockedBadges: LevelBadgeDefinition[];
}

/** XP cost of a single level step (level → level+1), not cumulative. */
export function xpCostForStep(level: number, curve: LevelCurveConfig): number {
  if (level < 1) return curve.baseXp;
  return Math.floor(curve.baseXp * curve.growth ** (level - 1));
}

/** Cumulative XP required to *reach* a level (level 1 = 0). Dynamic — no fixed max level. */
export function xpRequiredForLevel(level: number, config: LevelConfig = getLevelConfig()): number {
  if (level <= 1) return 0;
  const { baseXp, growth } = config.curve;
  let total = 0;
  for (let current = 1; current < level; current += 1) {
    total += Math.floor(baseXp * growth ** (current - 1));
  }
  return total;
}

/** Derive level from total XP using the active curve (unbounded). */
export function calculateLevel(xpTotal: number, config: LevelConfig = getLevelConfig()): number {
  const safeXp = Math.max(0, Math.floor(xpTotal));
  let level = 1;
  while (xpRequiredForLevel(level + 1, config) <= safeXp) {
    level += 1;
  }
  return level;
}

/** Full progress snapshot for rings and bars. */
export function calculateLevelSnapshot(
  xpTotal: number,
  config: LevelConfig = getLevelConfig(),
): LevelSnapshot {
  const safeXp = Math.max(0, Math.floor(xpTotal));
  const level = calculateLevel(safeXp, config);
  const levelFloor = xpRequiredForLevel(level, config);
  const levelCeiling = xpRequiredForLevel(level + 1, config);
  const required = Math.max(1, levelCeiling - levelFloor);
  const current = safeXp - levelFloor;
  const progress = Math.min(100, Math.round((current / required) * 100));
  return {
    level,
    xpTotal: safeXp,
    current,
    required,
    progress,
    levelFloor,
    levelCeiling,
  };
}

/** Generate a dynamic level table (for admin/preview UIs). */
export function buildLevelTable(
  upToLevel?: number,
  config: LevelConfig = getLevelConfig(),
): LevelBand[] {
  const horizon = Math.max(2, upToLevel ?? config.curve.previewHorizon);
  const rows: LevelBand[] = [];
  for (let level = 1; level <= horizon; level += 1) {
    const xpRequired = xpRequiredForLevel(level, config);
    const next = xpRequiredForLevel(level + 1, config);
    rows.push({
      level,
      xpRequired,
      xpForNext: next - xpRequired,
    });
  }
  return rows;
}

export function getBadgesUnlockedAtOrBelow(
  level: number,
  config: LevelConfig = getLevelConfig(),
): LevelBadgeDefinition[] {
  return config.badges.filter((badge) => badge.minLevel <= level);
}

export function getHighestBadgeForLevel(
  level: number,
  config: LevelConfig = getLevelConfig(),
): LevelBadgeDefinition | null {
  const unlocked = getBadgesUnlockedAtOrBelow(level, config);
  if (unlocked.length === 0) return null;
  return unlocked.reduce((best, badge) => (badge.minLevel >= best.minLevel ? badge : best));
}

export function getNextBadgeAfterLevel(
  level: number,
  config: LevelConfig = getLevelConfig(),
): LevelBadgeDefinition | null {
  const upcoming = config.badges
    .filter((badge) => badge.minLevel > level)
    .sort((a, b) => a.minLevel - b.minLevel);
  return upcoming[0] ?? null;
}

/** Preview everything needed for the “next level” panel. */
export function getNextLevelPreview(
  xpTotal: number,
  config: LevelConfig = getLevelConfig(),
): NextLevelPreview {
  const snapshot = calculateLevelSnapshot(xpTotal, config);
  const xpRemaining = Math.max(0, snapshot.required - snapshot.current);
  return {
    currentLevel: snapshot.level,
    nextLevel: snapshot.level + 1,
    xpIntoLevel: snapshot.current,
    xpNeededForNext: snapshot.required,
    xpRemaining,
    progress: snapshot.progress,
    nextBadge: getNextBadgeAfterLevel(snapshot.level, config),
    nextLevelXpTotal: snapshot.levelCeiling,
  };
}

/** Detect level-ups between two XP totals (for animations). */
export function detectLevelUp(
  previousXpTotal: number,
  nextXpTotal: number,
  config: LevelConfig = getLevelConfig(),
): LevelUpDetection {
  const previousLevel = calculateLevel(previousXpTotal, config);
  const newLevel = calculateLevel(nextXpTotal, config);
  const leveledUp = newLevel > previousLevel;
  const unlockedBadges = leveledUp
    ? config.badges.filter(
        (badge) => badge.minLevel > previousLevel && badge.minLevel <= newLevel,
      )
    : [];
  return {
    leveledUp,
    previousLevel,
    newLevel,
    levelsGained: Math.max(0, newLevel - previousLevel),
    unlockedBadges,
  };
}

/** Badges the player should hold at the given level (for syncing with gamification). */
export function getLevelBadgeRules(config: LevelConfig = getLevelConfig()): Array<{
  code: string;
  minLevel: number;
  tier: string;
  title: string;
}> {
  return config.badges
    .filter((badge) => badge.minLevel > 1)
    .map((badge) => ({
      code: badge.code,
      minLevel: badge.minLevel,
      tier: badge.tier,
      title: badge.title,
    }));
}
