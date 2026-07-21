import type {
  HintContext,
  HintLadder,
  HintRevealResult,
  HintSession,
  HintStepDefinition,
} from '@learnverse/types';

/** Pluggable hint content provider — stub today, LLM later. */
export interface HintProvider {
  readonly name: string;
  readonly ready: boolean;
  /**
   * Optionally enrich or replace ladder steps for a context.
   * Must remain progressive (ordered levels). No network required for stubs.
   */
  buildSteps(context: HintContext): Promise<HintStepDefinition[]> | HintStepDefinition[];
}

export interface HintEngineCreateInput {
  context: HintContext;
  revealFirst?: boolean;
}

export interface HintEngineCreateResult {
  ladder: HintLadder;
  session: HintSession;
  visibleSteps: HintStepDefinition[];
  nextStep: HintStepDefinition | null;
  canRevealMore: boolean;
}

export type { HintRevealResult };
