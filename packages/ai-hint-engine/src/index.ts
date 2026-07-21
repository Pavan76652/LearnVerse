export {
  DEFAULT_HINT_LEVEL_COUNT,
  HINT_DOMAINS,
  HINT_INTENSITIES,
  LEVEL_INTENSITY,
  MAX_HINT_LEVELS,
  STUB_HINT_PROVIDER_NAME,
} from './config.js';
export {
  createHintEngine,
  HintEngine,
  buildHintLadder,
  canRevealMore,
  createHintSessionState,
  getNextStep,
  getVisibleSteps,
  reopenHintSession,
  resetHintSession,
  revealNextHintLevel,
  type HintEngineOptions,
} from './engine.js';
export { createHintId, isHintDomain, isHintIntensity, nowIso } from './ids.js';
export { buildHintSteps, ladderTitle } from './ladders.js';
export type {
  HintEngineCreateInput,
  HintEngineCreateResult,
  HintProvider,
  HintRevealResult,
} from './provider.js';
export { createStubHintProvider, StubHintProvider } from './stub-provider.js';
