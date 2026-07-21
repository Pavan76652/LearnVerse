import type { HintContext, HintStepDefinition } from '@learnverse/types';
import { STUB_HINT_PROVIDER_NAME } from './config.js';
import { buildHintSteps } from './ladders.js';
import type { HintProvider } from './provider.js';

/**
 * Deterministic progressive hints — no external AI calls.
 */
export class StubHintProvider implements HintProvider {
  readonly name = STUB_HINT_PROVIDER_NAME;
  readonly ready = false;

  buildSteps(context: HintContext): HintStepDefinition[] {
    return buildHintSteps(context);
  }
}

export function createStubHintProvider(): HintProvider {
  return new StubHintProvider();
}
