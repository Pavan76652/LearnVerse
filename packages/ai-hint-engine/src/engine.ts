import type {
  HintCapabilitiesResponse,
  HintContext,
  HintLadder,
  HintRevealResult,
  HintSession,
  HintSessionSnapshot,
  HintStepDefinition,
} from '@learnverse/types';
import {
  DEFAULT_HINT_LEVEL_COUNT,
  HINT_DOMAINS,
  STUB_HINT_PROVIDER_NAME,
} from './config.js';
import { createHintId } from './ids.js';
import { ladderTitle } from './ladders.js';
import {
  buildHintLadder,
  canRevealMore,
  createHintSessionState,
  getNextStep,
  getVisibleSteps,
  reopenHintSession,
  resetHintSession,
  revealNextHintLevel,
} from './progressive.js';
import type { HintEngineCreateInput, HintEngineCreateResult, HintProvider } from './provider.js';
import { createStubHintProvider } from './stub-provider.js';

export interface HintEngineOptions {
  provider?: HintProvider;
}

/**
 * Reusable AI Hint Engine.
 * Progressive reveal (one level at a time) across lesson / quiz / coding / practice.
 * Provider is stubbed — no AI API integration.
 */
export class HintEngine {
  private readonly provider: HintProvider;
  private readonly ladders = new Map<string, HintLadder>();
  private readonly sessions = new Map<string, HintSession>();

  constructor(options: HintEngineOptions = {}) {
    this.provider = options.provider ?? createStubHintProvider();
  }

  getCapabilities(): HintCapabilitiesResponse {
    return {
      domains: [...HINT_DOMAINS],
      maxLevels: DEFAULT_HINT_LEVEL_COUNT,
      progressive: true,
      providerReady: this.provider.ready,
      providerName: this.provider.name || STUB_HINT_PROVIDER_NAME,
    };
  }

  async createSession(input: HintEngineCreateInput): Promise<HintEngineCreateResult> {
    const steps = await Promise.resolve(this.provider.buildSteps(input.context));
    const ladder = this.composeLadder(input.context, steps);
    this.ladders.set(ladder.id, ladder);

    let session = createHintSessionState(ladder);
    if (input.revealFirst && ladder.totalLevels > 0) {
      const revealed = revealNextHintLevel(session, ladder);
      session = revealed.session;
    }

    this.sessions.set(session.id, session);

    return {
      ladder,
      session,
      visibleSteps: getVisibleSteps(ladder, session.revealedLevel),
      nextStep: getNextStep(ladder, session.revealedLevel),
      canRevealMore: canRevealMore(session),
    };
  }

  /**
   * Pure helper: build a ladder without storing a session (for previews / CMS).
   */
  async previewLadder(context: HintContext): Promise<HintLadder> {
    const steps = await Promise.resolve(this.provider.buildSteps(context));
    return this.composeLadder(context, steps);
  }

  getSnapshot(sessionId: string): HintSessionSnapshot | null {
    const session = this.sessions.get(sessionId);
    if (!session) return null;
    const ladder = this.ladders.get(session.ladderId);
    if (!ladder) return null;

    return {
      session,
      ladder,
      visibleSteps: getVisibleSteps(ladder, session.revealedLevel),
      nextStep: getNextStep(ladder, session.revealedLevel),
      canRevealMore: canRevealMore(session),
    };
  }

  revealNext(sessionId: string): HintRevealResult {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Hint session not found: ${sessionId}`);
    }
    const ladder = this.ladders.get(session.ladderId);
    if (!ladder) {
      throw new Error(`Hint ladder not found: ${session.ladderId}`);
    }

    const result = revealNextHintLevel(session, ladder);
    this.sessions.set(session.id, result.session);

    return {
      session: result.session,
      revealedStep: result.revealedStep,
      visibleSteps: result.visibleSteps,
      canRevealMore: result.canRevealMore,
      alreadyComplete: result.alreadyComplete,
    };
  }

  reset(sessionId: string): HintSessionSnapshot {
    const session = this.sessions.get(sessionId);
    if (!session) throw new Error(`Hint session not found: ${sessionId}`);
    const ladder = this.ladders.get(session.ladderId);
    if (!ladder) throw new Error(`Hint ladder not found: ${session.ladderId}`);

    const next = reopenHintSession(resetHintSession(session));
    this.sessions.set(sessionId, next);

    return {
      session: next,
      ladder,
      visibleSteps: [],
      nextStep: getNextStep(ladder, 0),
      canRevealMore: canRevealMore(next),
    };
  }

  /** Attach an externally persisted session + ladder (API / DB adapters). */
  hydrate(ladder: HintLadder, session: HintSession): void {
    this.ladders.set(ladder.id, ladder);
    this.sessions.set(session.id, session);
  }

  private composeLadder(context: HintContext, steps: HintStepDefinition[]): HintLadder {
    const normalized = steps
      .slice()
      .sort((a, b) => a.level - b.level)
      .map((step, index) => ({ ...step, level: index + 1 }));

    return {
      id: createHintId('ladder'),
      domain: context.domain,
      title: ladderTitle(context),
      context,
      steps: normalized,
      totalLevels: normalized.length,
    };
  }
}

export function createHintEngine(options?: HintEngineOptions): HintEngine {
  return new HintEngine(options);
}

// Re-export pure helpers for adapters that manage their own storage
export {
  buildHintLadder,
  canRevealMore,
  createHintSessionState,
  getNextStep,
  getVisibleSteps,
  reopenHintSession,
  resetHintSession,
  revealNextHintLevel,
};
