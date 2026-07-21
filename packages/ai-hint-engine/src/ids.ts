import type { HintDomain, HintIntensity } from '@learnverse/types';
import { HINT_DOMAINS, HINT_INTENSITIES } from './config.js';

export function isHintDomain(value: string): value is HintDomain {
  return (HINT_DOMAINS as readonly string[]).includes(value);
}

export function isHintIntensity(value: string): value is HintIntensity {
  return (HINT_INTENSITIES as readonly string[]).includes(value);
}

export function createHintId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const time = Date.now().toString(36);
  return `${prefix}_${time}_${rand}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
