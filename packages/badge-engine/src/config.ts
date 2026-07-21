/**
 * Badge Engine — reusable badge definitions, tiers, and criteria.
 * Aggregate metrics only (no lesson-specific IDs or content checks).
 */

export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export type BadgeCriteriaType =
  | 'lessons_completed'
  | 'best_quiz_score'
  | 'streak_days'
  | 'code_runs'
  | 'python_activity'
  | 'lessons_last_7_days';

export interface BadgeCriteria {
  type: BadgeCriteriaType;
  threshold: number;
}

export interface BadgeDefinition {
  code: string;
  title: string;
  description: string;
  icon: string;
  tier: BadgeTier;
  category: string;
  criteria: BadgeCriteria;
  sortOrder: number;
  /** Optional accent token for premium UI (css-friendly). */
  accent?: string;
}

export interface BadgeConfig {
  definitions: BadgeDefinition[];
}

export const DEFAULT_BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    code: 'first_lesson',
    title: 'First Lesson',
    description: 'Complete your first lesson and begin the journey.',
    icon: 'book-open',
    tier: 'bronze',
    category: 'learning',
    criteria: { type: 'lessons_completed', threshold: 1 },
    sortOrder: 1,
    accent: 'amber',
  },
  {
    code: 'quiz_master',
    title: 'Quiz Master',
    description: 'Score 90% or higher on any quiz.',
    icon: 'brain',
    tier: 'gold',
    category: 'assessment',
    criteria: { type: 'best_quiz_score', threshold: 90 },
    sortOrder: 2,
    accent: 'violet',
  },
  {
    code: 'coding_champion',
    title: 'Coding Champion',
    description: 'Run code 10 times in the playground or practice challenges.',
    icon: 'code-2',
    tier: 'gold',
    category: 'coding',
    criteria: { type: 'code_runs', threshold: 10 },
    sortOrder: 3,
    accent: 'sky',
  },
  {
    code: 'streak_7',
    title: '7-Day Streak',
    description: 'Keep a learning streak for 7 days.',
    icon: 'flame',
    tier: 'silver',
    category: 'streak',
    criteria: { type: 'streak_days', threshold: 7 },
    sortOrder: 4,
    accent: 'orange',
  },
  {
    code: 'streak_30',
    title: '30-Day Streak',
    description: 'Maintain a legendary 30-day learning streak.',
    icon: 'flame',
    tier: 'platinum',
    category: 'streak',
    criteria: { type: 'streak_days', threshold: 30 },
    sortOrder: 5,
    accent: 'rose',
  },
  {
    code: 'python_explorer',
    title: 'Python Explorer',
    description: 'Complete Python practice activity five times.',
    icon: 'terminal',
    tier: 'silver',
    category: 'python',
    criteria: { type: 'python_activity', threshold: 5 },
    sortOrder: 6,
    accent: 'emerald',
  },
  {
    code: 'fast_learner',
    title: 'Fast Learner',
    description: 'Complete 5 lessons within a 7-day window.',
    icon: 'zap',
    tier: 'diamond',
    category: 'pace',
    criteria: { type: 'lessons_last_7_days', threshold: 5 },
    sortOrder: 7,
    accent: 'cyan',
  },
];

export const DEFAULT_BADGE_CONFIG: BadgeConfig = {
  definitions: DEFAULT_BADGE_DEFINITIONS,
};

export function createBadgeConfig(overrides?: {
  definitions?: BadgeDefinition[];
}): BadgeConfig {
  return {
    definitions: overrides?.definitions
      ? [...overrides.definitions].sort((a, b) => a.sortOrder - b.sortOrder)
      : DEFAULT_BADGE_DEFINITIONS.map((item) => ({
          ...item,
          criteria: { ...item.criteria },
        })),
  };
}

let activeConfig: BadgeConfig = DEFAULT_BADGE_CONFIG;

export function setBadgeConfig(config: BadgeConfig): void {
  activeConfig = config;
}

export function getBadgeConfig(): BadgeConfig {
  return activeConfig;
}

export function getBadgeDefinition(
  code: string,
  config: BadgeConfig = getBadgeConfig(),
): BadgeDefinition | undefined {
  return config.definitions.find((item) => item.code === code);
}
