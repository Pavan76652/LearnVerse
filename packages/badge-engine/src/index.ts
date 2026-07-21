export {
  DEFAULT_BADGE_CONFIG,
  DEFAULT_BADGE_DEFINITIONS,
  createBadgeConfig,
  getBadgeConfig,
  getBadgeDefinition,
  setBadgeConfig,
  type BadgeConfig,
  type BadgeCriteria,
  type BadgeCriteriaType,
  type BadgeDefinition,
  type BadgeTier,
} from './config.js';

export {
  buildBadgeCatalogView,
  buildBadgeViewModel,
  calculateBadgeProgress,
  findNewlyEarnableBadgeCodes,
  hydrateBadgeDefinitionFromRecord,
  isBadgeCriteriaMet,
  parseBadgeCriteria,
  readBadgeMetric,
  type BadgeProgress,
  type BadgeProgressContext,
  type BadgeViewModel,
} from './evaluate.js';
