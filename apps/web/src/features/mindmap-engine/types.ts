import type { LucideIcon } from 'lucide-react';

/** Design-system accent tones available to branches. */
export type MindMapTone = 'primary' | 'sky' | 'violet' | 'emerald' | 'amber' | 'rose' | 'teal';

/**
 * One mind map node. The map is a tree around a central topic; branches
 * inherit their tone from the nearest ancestor that sets one (top-level
 * branches auto-cycle through the palette when unset).
 */
export interface MindMapNode {
  id: string;
  label: string;
  /** Shown in the detail panel when the node is selected. */
  description?: string;
  icon?: LucideIcon;
  tone?: MindMapTone;
  children?: MindMapNode[];
}

export interface MindMapData {
  /** The central topic. */
  root: MindMapNode;
}

export interface MindMapToneStyle {
  /** Icon chip tint + icon color. */
  chip: string;
  /** Node border accent. */
  border: string;
  /** Label accent (branch headers). */
  text: string;
  /** Concrete connector colors per app theme (SVG strokes need real values). */
  edge: { light: string; dark: string };
}

export const MINDMAP_TONES: Record<MindMapTone, MindMapToneStyle> = {
  primary: {
    chip: 'bg-primary/12 text-primary',
    border: 'border-primary/40',
    text: 'text-primary',
    edge: { light: '#6366f1', dark: '#818cf8' },
  },
  sky: {
    chip: 'bg-sky-500/12 text-sky-500',
    border: 'border-sky-500/40',
    text: 'text-sky-600 dark:text-sky-400',
    edge: { light: '#0ea5e9', dark: '#38bdf8' },
  },
  violet: {
    chip: 'bg-violet-500/12 text-violet-500',
    border: 'border-violet-500/40',
    text: 'text-violet-600 dark:text-violet-400',
    edge: { light: '#8b5cf6', dark: '#a78bfa' },
  },
  emerald: {
    chip: 'bg-emerald-500/12 text-emerald-500',
    border: 'border-emerald-500/40',
    text: 'text-emerald-600 dark:text-emerald-400',
    edge: { light: '#10b981', dark: '#34d399' },
  },
  amber: {
    chip: 'bg-amber-500/12 text-amber-500',
    border: 'border-amber-500/40',
    text: 'text-amber-600 dark:text-amber-400',
    edge: { light: '#f59e0b', dark: '#fbbf24' },
  },
  rose: {
    chip: 'bg-rose-500/12 text-rose-500',
    border: 'border-rose-500/40',
    text: 'text-rose-600 dark:text-rose-400',
    edge: { light: '#f43f5e', dark: '#fb7185' },
  },
  teal: {
    chip: 'bg-teal-500/12 text-teal-500',
    border: 'border-teal-500/40',
    text: 'text-teal-600 dark:text-teal-400',
    edge: { light: '#14b8a6', dark: '#2dd4bf' },
  },
};

/** Tones assigned to top-level branches that don't pick one themselves. */
export const BRANCH_TONE_CYCLE: readonly MindMapTone[] = [
  'sky',
  'violet',
  'emerald',
  'amber',
  'rose',
  'teal',
];
