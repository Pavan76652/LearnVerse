import type { LucideIcon } from 'lucide-react';

/** Design-system accent tones used across infographic templates. */
export type InfographicTone = 'primary' | 'sky' | 'violet' | 'emerald' | 'amber' | 'rose';

/** One labeled item: a step, feature, level, segment, or milestone. */
export interface InfographicItem {
  id: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
  tone?: InfographicTone;
}

/** A numeric stat tile. `value` animates with a subtle count-up. */
export interface InfographicStat extends InfographicItem {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}

export interface InfographicToneStyle {
  /** Tinted icon chip. */
  chip: string;
  /** Solid marker (numbers, dots) with readable foreground. */
  dot: string;
  /** Border accent. */
  border: string;
  /** Accent text. */
  text: string;
  /** Soft tinted surface. */
  soft: string;
}

export const INFOGRAPHIC_TONES: Record<InfographicTone, InfographicToneStyle> = {
  primary: {
    chip: 'bg-primary/12 text-primary',
    dot: 'bg-primary text-primary-foreground',
    border: 'border-primary/40',
    text: 'text-primary',
    soft: 'bg-primary/8',
  },
  sky: {
    chip: 'bg-sky-500/12 text-sky-500',
    dot: 'bg-sky-500 text-white',
    border: 'border-sky-500/40',
    text: 'text-sky-600 dark:text-sky-400',
    soft: 'bg-sky-500/8',
  },
  violet: {
    chip: 'bg-violet-500/12 text-violet-500',
    dot: 'bg-violet-500 text-white',
    border: 'border-violet-500/40',
    text: 'text-violet-600 dark:text-violet-400',
    soft: 'bg-violet-500/8',
  },
  emerald: {
    chip: 'bg-emerald-500/12 text-emerald-500',
    dot: 'bg-emerald-500 text-white',
    border: 'border-emerald-500/40',
    text: 'text-emerald-600 dark:text-emerald-400',
    soft: 'bg-emerald-500/8',
  },
  amber: {
    chip: 'bg-amber-500/12 text-amber-600',
    dot: 'bg-amber-500 text-white',
    border: 'border-amber-500/40',
    text: 'text-amber-600 dark:text-amber-400',
    soft: 'bg-amber-500/8',
  },
  rose: {
    chip: 'bg-rose-500/12 text-rose-500',
    dot: 'bg-rose-500 text-white',
    border: 'border-rose-500/40',
    text: 'text-rose-600 dark:text-rose-400',
    soft: 'bg-rose-500/8',
  },
};

/** Tones cycled onto items that don't pick one themselves. */
export const INFOGRAPHIC_TONE_CYCLE: readonly InfographicTone[] = [
  'sky',
  'violet',
  'emerald',
  'amber',
  'rose',
  'primary',
];

export function resolveTone(item: InfographicItem, index: number): InfographicTone {
  return item.tone ?? INFOGRAPHIC_TONE_CYCLE[index % INFOGRAPHIC_TONE_CYCLE.length]!;
}
