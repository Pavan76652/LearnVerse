import type { MentorContext, MentorIntent, MentorSurface } from '@learnverse/types';
import { MENTOR_INTENTS } from './config.js';

const SURFACE_DEFAULT_INTENT: Record<MentorSurface, MentorIntent> = {
  global: 'answer_question',
  lesson: 'explain_concept',
  quiz: 'explain_quiz_mistake',
  playground: 'review_code',
  profile: 'motivate',
  calendar: 'encourage_practice',
  skill_tree: 'recommend_lesson',
};

/**
 * Resolves the active mentor intent from an explicit request, surface defaults,
 * and contextual signals. Pure — no I/O.
 */
export function resolveMentorIntent(input: {
  intent?: MentorIntent | null;
  surface?: MentorSurface | null;
  context?: MentorContext | null;
}): MentorIntent {
  if (input.intent && MENTOR_INTENTS.includes(input.intent)) {
    return input.intent;
  }

  const ctx = input.context;
  if (ctx?.quizQuestion || ctx?.quizQuestionId || ctx?.selectedAnswer) {
    return 'explain_quiz_mistake';
  }
  if (ctx?.code || ctx?.playgroundSessionId) {
    return 'review_code';
  }
  if (ctx?.concept || ctx?.blockContent) {
    return 'explain_concept';
  }
  if (ctx?.weakTopics?.length || ctx?.completedLessons?.length) {
    return 'recommend_lesson';
  }

  const surface = input.surface ?? ctx?.surface ?? 'global';
  return SURFACE_DEFAULT_INTENT[surface] ?? 'answer_question';
}

export function isMentorIntent(value: string): value is MentorIntent {
  return (MENTOR_INTENTS as readonly string[]).includes(value);
}

export function isMentorSurface(value: string): value is MentorSurface {
  return (
    value === 'global' ||
    value === 'lesson' ||
    value === 'quiz' ||
    value === 'playground' ||
    value === 'profile' ||
    value === 'calendar' ||
    value === 'skill_tree'
  );
}
