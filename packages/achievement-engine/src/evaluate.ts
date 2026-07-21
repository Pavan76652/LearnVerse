import type {
  AchievementConfig,
  AchievementCriteria,
  AchievementCriteriaType,
  AchievementDefinition,
  AchievementKind,
} from './config.js';
import { getAchievementConfig, getAchievementDefinition } from './config.js';

export interface AchievementProgressContext {
  lessonsCompleted: number;
  coursesCompleted: number;
  streakCurrent: number;
  xpTotal: number;
  level: number;
  /** Best quiz score observed for this learner (0–100). */
  bestQuizScore?: number;
}

export interface AchievementProgress {
  current: number;
  target: number;
  percent: number;
  complete: boolean;
  criteriaType: AchievementCriteriaType;
}

export interface AchievementViewModel {
  code: string;
  title: string;
  description: string;
  icon: string;
  kind: AchievementKind;
  category: string;
  xpReward: number;
  coinReward: number;
  unlocked: boolean;
  unlockedAt: string | null;
  locked: boolean;
  isSecret: boolean;
  isMilestone: boolean;
  /** Null when secret + locked (progress hidden). */
  progress: AchievementProgress | null;
}

export function readMetric(
  type: AchievementCriteriaType,
  context: AchievementProgressContext,
): number {
  switch (type) {
    case 'lessons_completed':
      return context.lessonsCompleted;
    case 'courses_completed':
      return context.coursesCompleted;
    case 'streak_days':
      return context.streakCurrent;
    case 'quiz_score':
      return context.bestQuizScore ?? 0;
    case 'xp_total':
      return context.xpTotal;
    case 'level':
      return context.level;
    default:
      return 0;
  }
}

export function calculateAchievementProgress(
  criteria: AchievementCriteria,
  context: AchievementProgressContext,
): AchievementProgress {
  const current = Math.max(0, readMetric(criteria.type, context));
  const target = Math.max(1, criteria.threshold);
  const percent = Math.min(100, Math.round((current / target) * 100));
  return {
    current: Math.min(current, target),
    target,
    percent,
    complete: current >= target,
    criteriaType: criteria.type,
  };
}

export function isCriteriaMet(
  criteria: AchievementCriteria,
  context: AchievementProgressContext,
): boolean {
  return calculateAchievementProgress(criteria, context).complete;
}

function resolveKind(definition: AchievementDefinition): AchievementKind {
  if (definition.kind) return definition.kind;
  if (definition.category === 'secret') return 'secret';
  if (definition.category === 'milestone') return 'milestone';
  return 'standard';
}

/** Build a client-safe view model (masks secret locked achievements). */
export function buildAchievementViewModel(
  definition: AchievementDefinition,
  options: {
    unlocked: boolean;
    unlockedAt?: string | null;
    context: AchievementProgressContext;
    config?: AchievementConfig;
  },
): AchievementViewModel {
  const config = options.config ?? getAchievementConfig();
  const kind = resolveKind(definition);
  const isSecret = kind === 'secret';
  const unlocked = options.unlocked;
  const progress = calculateAchievementProgress(definition.criteria, options.context);

  const hideSecret = isSecret && !unlocked;

  return {
    code: definition.code,
    title: hideSecret
      ? (definition.secretTitle ?? config.secretLockedTitle)
      : definition.title,
    description: hideSecret
      ? (definition.secretDescription ?? config.secretLockedDescription)
      : definition.description,
    icon: hideSecret ? 'lock' : definition.icon,
    kind,
    category: definition.category,
    xpReward: hideSecret ? 0 : definition.xpReward,
    coinReward: hideSecret ? 0 : definition.coinReward,
    unlocked,
    unlockedAt: options.unlockedAt ?? null,
    locked: !unlocked,
    isSecret,
    isMilestone: kind === 'milestone',
    progress: hideSecret ? null : progress,
  };
}

export function buildAchievementCatalogView(
  unlockedCodes: Set<string> | string[],
  unlockedAtByCode: Record<string, string | null>,
  context: AchievementProgressContext,
  config: AchievementConfig = getAchievementConfig(),
): AchievementViewModel[] {
  const unlocked = unlockedCodes instanceof Set ? unlockedCodes : new Set(unlockedCodes);
  return config.definitions.map((definition) =>
    buildAchievementViewModel(definition, {
      unlocked: unlocked.has(definition.code),
      unlockedAt: unlockedAtByCode[definition.code] ?? null,
      context,
      config,
    }),
  );
}

/** Which catalog codes should unlock given current context (and are not already unlocked). */
export function findNewlyCompletableCodes(
  unlockedCodes: Set<string>,
  context: AchievementProgressContext,
  config: AchievementConfig = getAchievementConfig(),
): string[] {
  return config.definitions
    .filter((definition) => !unlockedCodes.has(definition.code))
    .filter((definition) => isCriteriaMet(definition.criteria, context))
    .map((definition) => definition.code);
}

export function parseCriteria(raw: unknown): AchievementCriteria | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;
  const type = record.type;
  const threshold = record.threshold;
  if (typeof type !== 'string' || typeof threshold !== 'number') return null;
  return { type: type as AchievementCriteriaType, threshold };
}

/** Merge DB row + engine definition (definition wins for kind/secret copy). */
export function hydrateDefinitionFromRecord(record: {
  code: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  xpReward: number;
  coinReward: number;
  criteria: unknown;
  sortOrder: number;
  kind?: string | null;
}): AchievementDefinition {
  const fromCatalog = getAchievementDefinition(record.code);
  const criteria = parseCriteria(record.criteria) ??
    fromCatalog?.criteria ?? { type: 'lessons_completed' as const, threshold: 1 };
  const kind =
    (record.kind as AchievementDefinition['kind'] | undefined) ??
    fromCatalog?.kind ??
    (record.category === 'secret'
      ? 'secret'
      : record.category === 'milestone'
        ? 'milestone'
        : 'standard');

  return {
    code: record.code,
    title: fromCatalog?.title ?? record.title,
    description: fromCatalog?.description ?? record.description,
    icon: fromCatalog?.icon ?? record.icon,
    kind,
    category: fromCatalog?.category ?? record.category,
    xpReward: fromCatalog?.xpReward ?? record.xpReward,
    coinReward: fromCatalog?.coinReward ?? record.coinReward,
    criteria,
    sortOrder: fromCatalog?.sortOrder ?? record.sortOrder,
    secretTitle: fromCatalog?.secretTitle,
    secretDescription: fromCatalog?.secretDescription,
  };
}
