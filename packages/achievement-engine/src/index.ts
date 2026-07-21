export {
  DEFAULT_ACHIEVEMENT_CONFIG,
  DEFAULT_ACHIEVEMENT_DEFINITIONS,
  createAchievementConfig,
  getAchievementConfig,
  getAchievementDefinition,
  setAchievementConfig,
  type AchievementConfig,
  type AchievementCriteria,
  type AchievementCriteriaType,
  type AchievementDefinition,
  type AchievementKind,
} from './config.js';

export {
  buildAchievementCatalogView,
  buildAchievementViewModel,
  calculateAchievementProgress,
  findNewlyCompletableCodes,
  hydrateDefinitionFromRecord,
  isCriteriaMet,
  parseCriteria,
  readMetric,
  type AchievementProgress,
  type AchievementProgressContext,
  type AchievementViewModel,
} from './evaluate.js';
