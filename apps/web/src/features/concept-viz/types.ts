import type { LucideIcon } from 'lucide-react';

/** Design-system accent tones used across concept visualizations. */
export type ConceptTone = 'primary' | 'sky' | 'violet' | 'emerald' | 'amber' | 'rose';

/**
 * One labeled item inside a visualization: a flow stage, a cause, an effect,
 * a layer, or a comparison side. Fully data-driven — courses supply their own.
 */
export interface ConceptItem {
  id: string;
  label: string;
  /** Shown inline or as a hover explanation depending on the card. */
  description?: string;
  icon?: LucideIcon;
  tone?: ConceptTone;
}

export interface ConceptToneStyle {
  /** Tinted icon chip. */
  chip: string;
  /** Card/border accent. */
  border: string;
  /** Accent text. */
  text: string;
  /** Solid marker/dot fill. */
  dot: string;
  /** Soft tinted background. */
  soft: string;
}

export const CONCEPT_TONES: Record<ConceptTone, ConceptToneStyle> = {
  primary: {
    chip: 'bg-primary/12 text-primary',
    border: 'border-primary/40',
    text: 'text-primary',
    dot: 'bg-primary',
    soft: 'bg-primary/8',
  },
  sky: {
    chip: 'bg-sky-500/12 text-sky-500',
    border: 'border-sky-500/40',
    text: 'text-sky-600 dark:text-sky-400',
    dot: 'bg-sky-500',
    soft: 'bg-sky-500/8',
  },
  violet: {
    chip: 'bg-violet-500/12 text-violet-500',
    border: 'border-violet-500/40',
    text: 'text-violet-600 dark:text-violet-400',
    dot: 'bg-violet-500',
    soft: 'bg-violet-500/8',
  },
  emerald: {
    chip: 'bg-emerald-500/12 text-emerald-500',
    border: 'border-emerald-500/40',
    text: 'text-emerald-600 dark:text-emerald-400',
    dot: 'bg-emerald-500',
    soft: 'bg-emerald-500/8',
  },
  amber: {
    chip: 'bg-amber-500/12 text-amber-600',
    border: 'border-amber-500/40',
    text: 'text-amber-600 dark:text-amber-400',
    dot: 'bg-amber-500',
    soft: 'bg-amber-500/8',
  },
  rose: {
    chip: 'bg-rose-500/12 text-rose-500',
    border: 'border-rose-500/40',
    text: 'text-rose-600 dark:text-rose-400',
    dot: 'bg-rose-500',
    soft: 'bg-rose-500/8',
  },
};
