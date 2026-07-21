/**
 * Level Engine — configurable level curve + badge catalog.
 * Override with `createLevelConfig` / `setLevelConfig`. Never hardcode thresholds in UI.
 */

export type LevelBadgeTier = 'starter' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export interface LevelCurveConfig {
  /** XP required to go from level 1 → 2. */
  baseXp: number;
  /** Growth multiplier applied each level. */
  growth: number;
  /** Soft cap used when generating preview tables (dynamic levels continue beyond). */
  previewHorizon: number;
}

export interface LevelBadgeDefinition {
  code: string;
  title: string;
  description: string;
  /** Minimum level required to unlock. */
  minLevel: number;
  tier: LevelBadgeTier;
  icon: string;
  sortOrder: number;
}

export interface LevelConfig {
  curve: LevelCurveConfig;
  badges: LevelBadgeDefinition[];
}

export const DEFAULT_LEVEL_CONFIG: LevelConfig = {
  curve: {
    baseXp: 100,
    growth: 1.25,
    previewHorizon: 20,
  },
  badges: [
    {
      code: 'starter_spark',
      title: 'Starter Spark',
      description: 'Begin your learning journey at level 1',
      minLevel: 1,
      tier: 'starter',
      icon: 'sparkles',
      sortOrder: 0,
    },
    {
      code: 'bronze_learner',
      title: 'Bronze Learner',
      description: 'Reach level 2',
      minLevel: 2,
      tier: 'bronze',
      icon: 'badge',
      sortOrder: 1,
    },
    {
      code: 'silver_learner',
      title: 'Silver Learner',
      description: 'Reach level 5',
      minLevel: 5,
      tier: 'silver',
      icon: 'badge',
      sortOrder: 2,
    },
    {
      code: 'gold_learner',
      title: 'Gold Learner',
      description: 'Reach level 10',
      minLevel: 10,
      tier: 'gold',
      icon: 'badge',
      sortOrder: 3,
    },
    {
      code: 'platinum_scholar',
      title: 'Platinum Scholar',
      description: 'Reach level 15',
      minLevel: 15,
      tier: 'platinum',
      icon: 'trophy',
      sortOrder: 4,
    },
    {
      code: 'diamond_master',
      title: 'Diamond Master',
      description: 'Reach level 25',
      minLevel: 25,
      tier: 'diamond',
      icon: 'gem',
      sortOrder: 5,
    },
  ],
};

export function createLevelConfig(overrides?: {
  curve?: Partial<LevelCurveConfig>;
  badges?: LevelBadgeDefinition[];
}): LevelConfig {
  return {
    curve: { ...DEFAULT_LEVEL_CONFIG.curve, ...overrides?.curve },
    badges: overrides?.badges
      ? [...overrides.badges].sort((a, b) => a.sortOrder - b.sortOrder)
      : DEFAULT_LEVEL_CONFIG.badges.map((badge) => ({ ...badge })),
  };
}

let activeConfig: LevelConfig = DEFAULT_LEVEL_CONFIG;

export function setLevelConfig(config: LevelConfig): void {
  activeConfig = config;
}

export function getLevelConfig(): LevelConfig {
  return activeConfig;
}
