import type { MentorIntent, MentorSurface } from '@learnverse/types';

export const MENTOR_INTENTS: readonly MentorIntent[] = [
  'explain_concept',
  'give_hint',
  'answer_question',
  'recommend_lesson',
  'motivate',
  'encourage_practice',
  'explain_quiz_mistake',
  'review_code',
] as const;

export const MENTOR_SURFACES: readonly MentorSurface[] = [
  'global',
  'lesson',
  'quiz',
  'playground',
  'profile',
  'calendar',
  'skill_tree',
] as const;

/** Default page size for conversation history pagination. */
export const DEFAULT_HISTORY_PAGE_SIZE = 40;

/** Hard cap so clients cannot request unbounded history windows. */
export const MAX_HISTORY_PAGE_SIZE = 100;

/** Soft cap for messages included in a future provider prompt window. */
export const DEFAULT_PROMPT_WINDOW_SIZE = 24;

/** Max messages retained in active conversation context before archival trimming. */
export const DEFAULT_RETENTION_MESSAGE_CAP = 500;

export const STUB_PROVIDER_NAME = 'stub';
