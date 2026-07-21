import type { MentorIntent } from '@learnverse/types';
import { STUB_PROVIDER_NAME } from './config.js';
import type { MentorProvider, MentorProviderRequest, MentorProviderResult } from './provider.js';
import { buildMentorSuggestions } from './suggestions.js';

function stubReply(intent: MentorIntent, userMessage: string): string {
  const trimmed = userMessage.trim();
  const preview = trimmed.length > 120 ? `${trimmed.slice(0, 117)}…` : trimmed;

  switch (intent) {
    case 'explain_concept':
      return [
        'I’m your AI Mentor (architecture mode — no live model connected yet).',
        `Here’s a structured way to think about your question: “${preview}”`,
        '1) Start with the core idea in one sentence.',
        '2) Add a simple analogy.',
        '3) List 2–3 key details to remember.',
        '4) Try a tiny practice example next.',
        'When a provider is wired up, I’ll expand this with lesson-aware explanations.',
      ].join('\n');
    case 'give_hint':
      return [
        'Hint mode (stub): I won’t spoil the full answer yet.',
        `Focus on the first step related to: “${preview}”`,
        'Ask yourself what input or rule changes the outcome, then try one small change.',
      ].join('\n');
    case 'recommend_lesson':
      return [
        'Lesson recommendation (stub): based on your learning context, keep going with your current course path.',
        'Prefer the next unfinished lesson, then reinforce with a short practice block.',
        'A live provider will use your weak topics and skill tree to personalize this.',
      ].join('\n');
    case 'motivate':
      return [
        'You’ve already shown up — that counts.',
        'Pick one small win for the next 15 minutes and celebrate finishing it.',
        'I’m here whenever you need a nudge or a clearer next step.',
      ].join('\n');
    case 'encourage_practice':
      return [
        'Practice nudge (stub): do one focused exercise before jumping to new content.',
        'Aim for progress, not perfection — short reps build lasting skill.',
      ].join('\n');
    case 'explain_quiz_mistake':
      return [
        'Quiz review (stub): mistakes are useful data.',
        '1) Restate what the question asked.',
        '2) Compare your choice to the correct reasoning.',
        '3) Note the trap (wording, concept mix-up, or rushed skip).',
        '4) Try a similar question to lock it in.',
      ].join('\n');
    case 'review_code':
      return [
        'Code review (stub — playground integration coming later).',
        'When connected, I’ll check correctness, clarity, and one improvement tip.',
        `For now, paste a focused snippet and ask about a specific line or behavior: “${preview}”`,
      ].join('\n');
    case 'answer_question':
    default:
      return [
        'AI Mentor is ready architecturally, but no AI provider is connected yet.',
        `I received: “${preview}”`,
        'Your conversation, history, and suggestions are already persisted so a future provider can plug in without UI changes.',
      ].join('\n');
  }
}

/**
 * No-op / deterministic provider used until a real LLM is integrated.
 * Does not call any external AI service.
 */
export class StubMentorProvider implements MentorProvider {
  readonly name = STUB_PROVIDER_NAME;
  readonly ready = false;

  async complete(request: MentorProviderRequest): Promise<MentorProviderResult> {
    const started = Date.now();
    const content = stubReply(request.intent, request.userMessage);
    const suggestions = buildMentorSuggestions({
      intent: request.intent,
      surface: request.context?.surface,
      context: request.context,
      limit: 4,
    });

    return {
      content,
      suggestions,
      metadata: {
        provider: this.name,
        model: 'architecture-stub',
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
        latencyMs: Date.now() - started,
        stub: true,
      },
    };
  }
}

export function createStubMentorProvider(): MentorProvider {
  return new StubMentorProvider();
}
