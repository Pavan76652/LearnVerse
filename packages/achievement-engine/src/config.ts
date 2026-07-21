/**
 * Achievement Engine — catalog, kinds (standard / secret / milestone), progress math.
 * Configure via `createAchievementConfig` / `setAchievementConfig`.
 */

export type AchievementKind = 'standard' | 'secret' | 'milestone';

export type AchievementCriteriaType =
  | 'lessons_completed'
  | 'courses_completed'
  | 'streak_days'
  | 'quiz_score'
  | 'xp_total'
  | 'level';

export interface AchievementCriteria {
  type: AchievementCriteriaType;
  threshold: number;
}

export interface AchievementDefinition {
  code: string;
  title: string;
  description: string;
  icon: string;
  kind: AchievementKind;
  category: string;
  xpReward: number;
  coinReward: number;
  criteria: AchievementCriteria;
  sortOrder: number;
  /** Shown while a secret achievement is still locked. */
  secretTitle?: string;
  secretDescription?: string;
}

export interface AchievementConfig {
  definitions: AchievementDefinition[];
  secretLockedTitle: string;
  secretLockedDescription: string;
}

export const DEFAULT_ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  {
    code: 'first_lesson',
    title: 'First Steps',
    description: 'Complete your first lesson',
    icon: 'book',
    kind: 'standard',
    category: 'learning',
    xpReward: 25,
    coinReward: 10,
    criteria: { type: 'lessons_completed', threshold: 1 },
    sortOrder: 1,
  },
  {
    code: 'lessons_10',
    title: 'Dedicated Learner',
    description: 'Complete 10 lessons',
    icon: 'star',
    kind: 'milestone',
    category: 'milestone',
    xpReward: 100,
    coinReward: 25,
    criteria: { type: 'lessons_completed', threshold: 10 },
    sortOrder: 2,
  },
  {
    code: 'lessons_25',
    title: 'Lesson Marathon',
    description: 'Complete 25 lessons',
    icon: 'flame',
    kind: 'milestone',
    category: 'milestone',
    xpReward: 200,
    coinReward: 40,
    criteria: { type: 'lessons_completed', threshold: 25 },
    sortOrder: 3,
  },
  {
    code: 'lesson_streak_3',
    title: 'On a Roll',
    description: 'Maintain a 3-day learning streak',
    icon: 'flame',
    kind: 'standard',
    category: 'streak',
    xpReward: 50,
    coinReward: 15,
    criteria: { type: 'streak_days', threshold: 3 },
    sortOrder: 4,
  },
  {
    code: 'lesson_streak_7',
    title: 'Week Warrior',
    description: 'Maintain a 7-day learning streak',
    icon: 'flame',
    kind: 'milestone',
    category: 'streak',
    xpReward: 100,
    coinReward: 30,
    criteria: { type: 'streak_days', threshold: 7 },
    sortOrder: 5,
  },
  {
    code: 'courses_1',
    title: 'Course Graduate',
    description: 'Complete your first course',
    icon: 'graduation-cap',
    kind: 'milestone',
    category: 'milestone',
    xpReward: 150,
    coinReward: 50,
    criteria: { type: 'courses_completed', threshold: 1 },
    sortOrder: 6,
  },
  {
    code: 'quiz_master',
    title: 'Quiz Master',
    description: 'Score 90% or higher on a quiz',
    icon: 'brain',
    kind: 'standard',
    category: 'assessment',
    xpReward: 75,
    coinReward: 20,
    criteria: { type: 'quiz_score', threshold: 90 },
    sortOrder: 7,
  },
  {
    code: 'xp_500',
    title: 'XP Hunter',
    description: 'Earn 500 total XP',
    icon: 'zap',
    kind: 'milestone',
    category: 'milestone',
    xpReward: 50,
    coinReward: 15,
    criteria: { type: 'xp_total', threshold: 500 },
    sortOrder: 8,
  },
  {
    code: 'level_5',
    title: 'Rising Star',
    description: 'Reach level 5',
    icon: 'trophy',
    kind: 'milestone',
    category: 'milestone',
    xpReward: 80,
    coinReward: 20,
    criteria: { type: 'level', threshold: 5 },
    sortOrder: 9,
  },
  {
    code: 'midnight_scholar',
    title: 'Midnight Scholar',
    description: 'Reach a 14-day learning streak',
    icon: 'moon',
    kind: 'secret',
    category: 'secret',
    xpReward: 175,
    coinReward: 45,
    criteria: { type: 'streak_days', threshold: 14 },
    sortOrder: 10,
    secretTitle: 'Secret Achievement',
    secretDescription: 'Keep learning consistently to reveal this mystery.',
  },
  {
    code: 'centurion',
    title: 'Centurion',
    description: 'Complete 100 lessons',
    icon: 'crown',
    kind: 'secret',
    category: 'secret',
    xpReward: 400,
    coinReward: 100,
    criteria: { type: 'lessons_completed', threshold: 100 },
    sortOrder: 11,
    secretTitle: '???',
    secretDescription: 'A legendary milestone awaits the most dedicated learners.',
  },
];

export const DEFAULT_ACHIEVEMENT_CONFIG: AchievementConfig = {
  definitions: DEFAULT_ACHIEVEMENT_DEFINITIONS,
  secretLockedTitle: 'Secret Achievement',
  secretLockedDescription: 'Keep exploring to uncover this reward.',
};

export function createAchievementConfig(overrides?: {
  definitions?: AchievementDefinition[];
  secretLockedTitle?: string;
  secretLockedDescription?: string;
}): AchievementConfig {
  return {
    definitions: overrides?.definitions
      ? [...overrides.definitions].sort((a, b) => a.sortOrder - b.sortOrder)
      : DEFAULT_ACHIEVEMENT_DEFINITIONS.map((item) => ({
          ...item,
          criteria: { ...item.criteria },
        })),
    secretLockedTitle:
      overrides?.secretLockedTitle ?? DEFAULT_ACHIEVEMENT_CONFIG.secretLockedTitle,
    secretLockedDescription:
      overrides?.secretLockedDescription ?? DEFAULT_ACHIEVEMENT_CONFIG.secretLockedDescription,
  };
}

let activeConfig: AchievementConfig = DEFAULT_ACHIEVEMENT_CONFIG;

export function setAchievementConfig(config: AchievementConfig): void {
  activeConfig = config;
}

export function getAchievementConfig(): AchievementConfig {
  return activeConfig;
}

export function getAchievementDefinition(
  code: string,
  config: AchievementConfig = getAchievementConfig(),
): AchievementDefinition | undefined {
  return config.definitions.find((item) => item.code === code);
}
