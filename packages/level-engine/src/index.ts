export {
  DEFAULT_LEVEL_CONFIG,
  createLevelConfig,
  getLevelConfig,
  setLevelConfig,
  type LevelBadgeDefinition,
  type LevelBadgeTier,
  type LevelConfig,
  type LevelCurveConfig,
} from './config.js';

export {
  buildLevelTable,
  calculateLevel,
  calculateLevelSnapshot,
  detectLevelUp,
  getBadgesUnlockedAtOrBelow,
  getHighestBadgeForLevel,
  getLevelBadgeRules,
  getNextBadgeAfterLevel,
  getNextLevelPreview,
  xpCostForStep,
  xpRequiredForLevel,
  type LevelBand,
  type LevelSnapshot,
  type LevelUpDetection,
  type NextLevelPreview,
} from './calculate.js';
