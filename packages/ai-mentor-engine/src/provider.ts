import type {
  MentorContext,
  MentorIntent,
  MentorMessageItem,
  MentorSuggestion,
} from '@learnverse/types';

/** Normalized turn passed to any future LLM / rule provider. */
export interface MentorProviderRequest {
  conversationId: string;
  userId: string;
  intent: MentorIntent;
  userMessage: string;
  context: MentorContext | null;
  /** Recent history already ordered oldest → newest. */
  history: Array<Pick<MentorMessageItem, 'role' | 'content' | 'intent'>>;
}

export interface MentorProviderResult {
  content: string;
  suggestions: MentorSuggestion[];
  metadata: {
    provider: string;
    model: string;
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    latencyMs: number;
    stub: boolean;
  };
}

/**
 * Pluggable AI mentor provider contract.
 * Implementations may call an LLM, a rules engine, or a stub — callers stay the same.
 */
export interface MentorProvider {
  readonly name: string;
  readonly ready: boolean;
  complete(request: MentorProviderRequest): Promise<MentorProviderResult>;
}
