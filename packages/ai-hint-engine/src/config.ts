import type { HintDomain, HintIntensity } from '@learnverse/types';

export const HINT_DOMAINS: readonly HintDomain[] = [
  'lesson',
  'quiz',
  'coding',
  'practice',
] as const;

export const HINT_INTENSITIES: readonly HintIntensity[] = [
  'gentle',
  'moderate',
  'strong',
  'reveal',
] as const;

/** Default progressive ladder depth (reveal one level at a time). */
export const DEFAULT_HINT_LEVEL_COUNT = 4;

/** Hard cap for authored or generated ladders. */
export const MAX_HINT_LEVELS = 8;

export const STUB_HINT_PROVIDER_NAME = 'stub';

export const LEVEL_INTENSITY: Record<number, HintIntensity> = {
  1: 'gentle',
  2: 'moderate',
  3: 'strong',
  4: 'reveal',
};
