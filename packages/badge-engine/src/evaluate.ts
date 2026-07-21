import type {
  BadgeConfig,
  BadgeCriteria,
  BadgeCriteriaType,
  BadgeDefinition,
  BadgeTier,
} from './config.js';
import { getBadgeConfig, getBadgeDefinition } from './config.js';

/** Aggregate learner metrics — never lesson IDs or lesson content. */
export interface BadgeProgressContext {
  lessonsCompleted: number;
  bestQuizScore: number;
  /** Prefer longest streak so badges stay earned after a break. */
  streakDays: number;
  /** Playground + practice code executions. */
  codeRuns: number;
  /** Python language runs and/or Python assessment submissions. */
  pythonActivity: number;
  /** Lessons completed in the rolling last 7 days. */
  lessonsLast7Days: number;
}

export interface BadgeProgress {
  current: number;
  target: number;
  percent: number;
  complete: boolean;
  criteriaType: BadgeCriteriaType;
}

export interface BadgeViewModel {
  code: string;
  title: string;
  description: string;
  icon: string;
  tier: BadgeTier;
  category: string;
  accent: string | null;
  earned: boolean;
  earnedAt: string | null;
  locked: boolean;
  progress: BadgeProgress;
}

export function readBadgeMetric(
  type: BadgeCriteriaType,
  context: BadgeProgressContext,
): number {
  switch (type) {
    case 'lessons_completed':
      return context.lessonsCompleted;
    case 'best_quiz_score':
      return context.bestQuizScore;
    case 'streak_days':
      return context.streakDays;
    case 'code_runs':
      return context.codeRuns;
    case 'python_activity':
      return context.pythonActivity;
    case 'lessons_last_7_days':
      return context.lessonsLast7Days;
    default:
      return 0;
  }
}

export function calculateBadgeProgress(
  criteria: BadgeCriteria,
  context: BadgeProgressContext,
): BadgeProgress {
  const current = Math.max(0, readBadgeMetric(criteria.type, context));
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

export function isBadgeCriteriaMet(
  criteria: BadgeCriteria,
  context: BadgeProgressContext,
): boolean {
  return calculateBadgeProgress(criteria, context).complete;
}

export function buildBadgeViewModel(
  definition: BadgeDefinition,
  options: {
    earned: boolean;
    earnedAt?: string | null;
    context: BadgeProgressContext;
  },
): BadgeViewModel {
  const progress = calculateBadgeProgress(definition.criteria, options.context);
  return {
    code: definition.code,
    title: definition.title,
    description: definition.description,
    icon: definition.icon,
    tier: definition.tier,
    category: definition.category,
    accent: definition.accent ?? null,
    earned: options.earned,
    earnedAt: options.earnedAt ?? null,
    locked: !options.earned,
    progress,
  };
}

export function buildBadgeCatalogView(
  earnedCodes: Set<string> | string[],
  earnedAtByCode: Record<string, string | null>,
  context: BadgeProgressContext,
  config: BadgeConfig = getBadgeConfig(),
): BadgeViewModel[] {
  const earned = earnedCodes instanceof Set ? earnedCodes : new Set(earnedCodes);
  return config.definitions.map((definition) =>
    buildBadgeViewModel(definition, {
      earned: earned.has(definition.code),
      earnedAt: earnedAtByCode[definition.code] ?? null,
      context,
    }),
  );
}

export function findNewlyEarnableBadgeCodes(
  earnedCodes: Set<string>,
  context: BadgeProgressContext,
  config: BadgeConfig = getBadgeConfig(),
): string[] {
  return config.definitions
    .filter((definition) => !earnedCodes.has(definition.code))
    .filter((definition) => isBadgeCriteriaMet(definition.criteria, context))
    .map((definition) => definition.code);
}

export function parseBadgeCriteria(raw: unknown): BadgeCriteria | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;
  const type = record.type;
  const threshold = record.threshold;
  if (typeof type !== 'string' || typeof threshold !== 'number') return null;
  return { type: type as BadgeCriteriaType, threshold };
}

export function hydrateBadgeDefinitionFromRecord(record: {
  code: string;
  title: string;
  description: string;
  icon: string;
  tier: string;
  category?: string | null;
  criteria?: unknown;
  sortOrder: number;
}): BadgeDefinition {
  const fromCatalog = getBadgeDefinition(record.code);
  const criteria =
    parseBadgeCriteria(record.criteria) ??
    fromCatalog?.criteria ?? { type: 'lessons_completed' as const, threshold: 1 };
  const tier = (fromCatalog?.tier ?? record.tier ?? 'bronze') as BadgeDefinition['tier'];

  return {
    code: record.code,
    title: fromCatalog?.title ?? record.title,
    description: fromCatalog?.description ?? record.description,
    icon: fromCatalog?.icon ?? record.icon,
    tier,
    category: fromCatalog?.category ?? record.category ?? 'general',
    criteria,
    sortOrder: fromCatalog?.sortOrder ?? record.sortOrder,
    accent: fromCatalog?.accent,
  };
}
