/**
 * Daily Mission Engine — reusable mission catalog, rewards, and criteria.
 * Progress is always scoped to a UTC day period key (daily reset architecture).
 */

export type DailyMissionCriteriaType =
  | 'lessons'
  | 'quizzes'
  | 'practice'
  | 'notes_reviews'
  | 'xp';

export interface DailyMissionCriteria {
  type: DailyMissionCriteriaType;
  threshold: number;
}

export interface DailyMissionReward {
  xp: number;
  coins: number;
}

export interface DailyMissionDefinition {
  code: string;
  title: string;
  description: string;
  icon: string;
  criteria: DailyMissionCriteria;
  reward: DailyMissionReward;
  sortOrder: number;
  /** CSS-friendly accent token for UI. */
  accent?: string;
}

export interface DailyMissionConfig {
  definitions: DailyMissionDefinition[];
  /** Hours after period start when the board resets (always next UTC midnight). */
  resetHourUtc: number;
}

export const DEFAULT_DAILY_MISSION_DEFINITIONS: DailyMissionDefinition[] = [
  {
    code: 'complete_lesson',
    title: 'Complete a lesson',
    description: 'Finish at least one lesson today.',
    icon: 'book-open',
    criteria: { type: 'lessons', threshold: 1 },
    reward: { xp: 25, coins: 5 },
    sortOrder: 1,
    accent: 'sky',
  },
  {
    code: 'complete_quiz',
    title: 'Complete a quiz',
    description: 'Take any quiz and submit your score.',
    icon: 'brain',
    criteria: { type: 'quizzes', threshold: 1 },
    reward: { xp: 20, coins: 5 },
    sortOrder: 2,
    accent: 'violet',
  },
  {
    code: 'practice_coding',
    title: 'Practice coding',
    description: 'Run code in the playground or finish a practice challenge.',
    icon: 'code-2',
    criteria: { type: 'practice', threshold: 1 },
    reward: { xp: 20, coins: 5 },
    sortOrder: 3,
    accent: 'emerald',
  },
  {
    code: 'review_notes',
    title: 'Review notes',
    description: 'Review at least one flashcard or revision note.',
    icon: 'notebook-pen',
    criteria: { type: 'notes_reviews', threshold: 1 },
    reward: { xp: 15, coins: 3 },
    sortOrder: 4,
    accent: 'amber',
  },
  {
    code: 'earn_xp',
    title: 'Earn XP',
    description: 'Earn 50 XP from learning activity today.',
    icon: 'zap',
    criteria: { type: 'xp', threshold: 50 },
    reward: { xp: 15, coins: 5 },
    sortOrder: 5,
    accent: 'orange',
  },
];

export const DEFAULT_DAILY_MISSION_CONFIG: DailyMissionConfig = {
  definitions: DEFAULT_DAILY_MISSION_DEFINITIONS,
  resetHourUtc: 0,
};

export function createDailyMissionConfig(overrides?: {
  definitions?: DailyMissionDefinition[];
  resetHourUtc?: number;
}): DailyMissionConfig {
  return {
    definitions: overrides?.definitions
      ? [...overrides.definitions].sort((a, b) => a.sortOrder - b.sortOrder)
      : DEFAULT_DAILY_MISSION_DEFINITIONS.map((item) => ({
          ...item,
          criteria: { ...item.criteria },
          reward: { ...item.reward },
        })),
    resetHourUtc: overrides?.resetHourUtc ?? DEFAULT_DAILY_MISSION_CONFIG.resetHourUtc,
  };
}

let activeConfig: DailyMissionConfig = DEFAULT_DAILY_MISSION_CONFIG;

export function setDailyMissionConfig(config: DailyMissionConfig): void {
  activeConfig = config;
}

export function getDailyMissionConfig(): DailyMissionConfig {
  return activeConfig;
}

export function getDailyMissionDefinition(
  code: string,
  config: DailyMissionConfig = getDailyMissionConfig(),
): DailyMissionDefinition | undefined {
  return config.definitions.find((item) => item.code === code);
}

export function getMissionsForCriteria(
  type: DailyMissionCriteriaType,
  config: DailyMissionConfig = getDailyMissionConfig(),
): DailyMissionDefinition[] {
  return config.definitions.filter((item) => item.criteria.type === type);
}
