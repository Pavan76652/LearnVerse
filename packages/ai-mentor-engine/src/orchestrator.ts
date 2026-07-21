import type {
  MentorCapabilitiesResponse,
  MentorContext,
  MentorIntent,
  MentorMessageItem,
  MentorSuggestion,
  MentorSurface,
} from '@learnverse/types';
import { MENTOR_INTENTS, MENTOR_SURFACES, STUB_PROVIDER_NAME } from './config.js';
import { mergeMentorContext, selectPromptWindow } from './conversation.js';
import { resolveMentorIntent } from './intents.js';
import type { MentorProvider, MentorProviderResult } from './provider.js';
import { createStubMentorProvider } from './stub-provider.js';
import { buildMentorSuggestions } from './suggestions.js';

export interface MentorOrchestratorOptions {
  provider?: MentorProvider;
}

export interface MentorCompleteTurnInput {
  conversationId: string;
  userId: string;
  userMessage: string;
  intent?: MentorIntent | null;
  surface?: MentorSurface | null;
  context?: MentorContext | null;
  /** Full or recent history (oldest → newest). */
  history: MentorMessageItem[];
}

export interface MentorCompleteTurnResult {
  intent: MentorIntent;
  context: MentorContext | null;
  result: MentorProviderResult;
  promptHistory: MentorMessageItem[];
}

/**
 * Reusable mentor service: intent resolution → prompt window → provider → suggestions.
 * API layers persist; this package stays free of Prisma / HTTP / LLM SDKs.
 */
export class MentorOrchestrator {
  private readonly provider: MentorProvider;

  constructor(options: MentorOrchestratorOptions = {}) {
    this.provider = options.provider ?? createStubMentorProvider();
  }

  getCapabilities(): MentorCapabilitiesResponse {
    return {
      intents: [...MENTOR_INTENTS],
      surfaces: [...MENTOR_SURFACES],
      providerReady: this.provider.ready,
      providerName: this.provider.name || STUB_PROVIDER_NAME,
    };
  }

  suggest(input: {
    surface?: MentorSurface | null;
    intent?: MentorIntent | null;
    context?: MentorContext | null;
    limit?: number;
  }): MentorSuggestion[] {
    return buildMentorSuggestions(input);
  }

  async completeTurn(input: MentorCompleteTurnInput): Promise<MentorCompleteTurnResult> {
    const context = mergeMentorContext(null, input.context);
    const intent = resolveMentorIntent({
      intent: input.intent,
      surface: input.surface ?? context?.surface,
      context,
    });
    const promptHistory = selectPromptWindow(input.history);
    const result = await this.provider.complete({
      conversationId: input.conversationId,
      userId: input.userId,
      intent,
      userMessage: input.userMessage,
      context,
      history: promptHistory.map((m) => ({
        role: m.role,
        content: m.content,
        intent: m.intent,
      })),
    });

    const suggestions =
      result.suggestions.length > 0
        ? result.suggestions
        : buildMentorSuggestions({ intent, surface: context?.surface, context });

    return {
      intent,
      context,
      result: { ...result, suggestions },
      promptHistory,
    };
  }
}

export function createMentorOrchestrator(options?: MentorOrchestratorOptions): MentorOrchestrator {
  return new MentorOrchestrator(options);
}
