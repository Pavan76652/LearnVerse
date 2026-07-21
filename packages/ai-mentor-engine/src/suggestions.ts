import type {
  MentorContext,
  MentorIntent,
  MentorSuggestion,
  MentorSuggestionType,
  MentorSurface,
} from '@learnverse/types';
import { resolveMentorIntent } from './intents.js';

type SuggestionSeed = {
  type: MentorSuggestionType;
  intent: MentorIntent;
  title: string;
  description?: string;
  prompt: string;
  priority: MentorSuggestion['priority'];
  action?: MentorSuggestion['action'];
};

function seedId(prefix: string, index: number): string {
  return `mentor-sug-${prefix}-${index}`;
}

function baseSuggestions(intent: MentorIntent, context?: MentorContext | null): SuggestionSeed[] {
  const topic = context?.concept ?? context?.topic ?? context?.lessonTitle ?? 'this topic';

  switch (intent) {
    case 'explain_concept':
      return [
        {
          type: 'starter_prompt',
          intent,
          title: 'Explain simply',
          description: `Break down ${topic} in plain language`,
          prompt: `Explain ${topic} like I'm a beginner. Use a short analogy.`,
          priority: 'high',
        },
        {
          type: 'follow_up',
          intent,
          title: 'Go deeper',
          prompt: `What are the key parts of ${topic} I should remember?`,
          priority: 'medium',
        },
      ];
    case 'give_hint':
      return [
        {
          type: 'hint',
          intent,
          title: 'Gentle hint',
          description: 'Point me in the right direction without spoiling the answer',
          prompt: `Give me a small hint about ${topic} without revealing the full solution.`,
          priority: 'high',
        },
        {
          type: 'follow_up',
          intent,
          title: 'Another nudge',
          prompt: `What should I try next for ${topic}?`,
          priority: 'medium',
        },
      ];
    case 'answer_question':
      return [
        {
          type: 'starter_prompt',
          intent,
          title: 'Ask anything',
          prompt: `I have a question about ${topic}: `,
          priority: 'high',
        },
        {
          type: 'follow_up',
          intent,
          title: 'Check my understanding',
          prompt: `Can you quiz me with one question on ${topic}?`,
          priority: 'medium',
        },
      ];
    case 'recommend_lesson':
      return [
        {
          type: 'lesson_recommendation',
          intent,
          title: 'What should I learn next?',
          description: 'Get a lesson recommendation based on your progress',
          prompt: 'Based on my progress, which lesson should I study next and why?',
          priority: 'high',
          action: { type: 'open_lesson', label: 'Browse lessons', payload: {} },
        },
        {
          type: 'follow_up',
          intent,
          title: 'Fill a gap',
          prompt: 'Which topic am I weakest on, and which lesson covers it?',
          priority: 'medium',
        },
      ];
    case 'motivate':
      return [
        {
          type: 'motivation',
          intent,
          title: 'Encourage me',
          prompt: 'Give me a short motivational boost for studying today.',
          priority: 'high',
        },
        {
          type: 'motivation',
          intent,
          title: 'Celebrate progress',
          prompt:
            'Remind me what I have already accomplished and what one small win looks like next.',
          priority: 'medium',
        },
      ];
    case 'encourage_practice':
      return [
        {
          type: 'practice_nudge',
          intent,
          title: 'Practice now',
          description: 'A short practice prompt to keep momentum',
          prompt: `Suggest one short practice exercise for ${topic}.`,
          priority: 'high',
          action: { type: 'start_practice', label: 'Start practice', payload: {} },
        },
        {
          type: 'follow_up',
          intent,
          title: 'Daily habit',
          prompt: 'Help me plan a 15-minute practice session for today.',
          priority: 'medium',
        },
      ];
    case 'explain_quiz_mistake':
      return [
        {
          type: 'quiz_review',
          intent,
          title: 'Why was I wrong?',
          description: 'Walk through the mistake and the correct reasoning',
          prompt: 'Explain my quiz mistake step by step and how to avoid it next time.',
          priority: 'high',
          action: { type: 'open_quiz_review', label: 'Review quiz', payload: {} },
        },
        {
          type: 'follow_up',
          intent,
          title: 'Similar question',
          prompt: 'Give me a similar practice question so I can try again.',
          priority: 'medium',
        },
      ];
    case 'review_code':
      return [
        {
          type: 'code_review',
          intent,
          title: 'Review my code',
          description: 'Future playground integration — architecture ready',
          prompt: 'Review my code for correctness, clarity, and one improvement tip.',
          priority: 'high',
          action: { type: 'open_playground', label: 'Open playground', payload: {} },
        },
        {
          type: 'follow_up',
          intent,
          title: 'Explain a line',
          prompt: 'Explain the most important line in my code and why it matters.',
          priority: 'medium',
        },
      ];
    default:
      return [
        {
          type: 'starter_prompt',
          intent: 'answer_question',
          title: 'Ask the mentor',
          prompt: 'I need help with…',
          priority: 'medium',
        },
      ];
  }
}

/**
 * Builds contextual suggestion chips for a surface/intent.
 * Deterministic and provider-free — safe for architecture-only usage.
 */
export function buildMentorSuggestions(input: {
  surface?: MentorSurface | null;
  intent?: MentorIntent | null;
  context?: MentorContext | null;
  limit?: number;
}): MentorSuggestion[] {
  const intent = resolveMentorIntent({
    intent: input.intent,
    surface: input.surface,
    context: input.context,
  });
  const limit = Math.min(Math.max(input.limit ?? 4, 1), 8);
  const seeds = baseSuggestions(intent, input.context);
  const prefix = `${intent}-${input.surface ?? input.context?.surface ?? 'global'}`;

  return seeds.slice(0, limit).map((seed, index) => ({
    id: seedId(prefix, index),
    type: seed.type,
    intent: seed.intent,
    title: seed.title,
    description: seed.description,
    prompt: seed.prompt,
    priority: seed.priority,
    action: seed.action,
  }));
}
