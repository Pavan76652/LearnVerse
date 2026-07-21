import type { ReactNode } from 'react';

export type DiagramTone = 'primary' | 'sky' | 'violet' | 'emerald' | 'amber' | 'rose';
export type DiagramMode = 'explore' | 'highlight' | 'step';

export type DiagramShape =
  | { kind: 'rect'; x: number; y: number; width: number; height: number; rx?: number }
  | { kind: 'circle'; cx: number; cy: number; r: number }
  | { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | { kind: 'path'; d: string }
  | { kind: 'polygon'; points: string };

/** One clickable SVG region. Coordinates use the diagram's viewBox. */
export interface DiagramPart {
  id: string;
  label: string;
  description?: string;
  shape: DiagramShape;
  tone?: DiagramTone;
  /** Optional hover-label anchor; shape center is used when omitted. */
  labelPosition?: { x: number; y: number };
}

/** SVG path connecting diagram parts. */
export interface DiagramArrow {
  id: string;
  d: string;
  label?: string;
  tone?: DiagramTone;
  /** Draw an arrowhead at the end. Defaults to true. */
  directed?: boolean;
}

/** A guided diagram state used by step mode. */
export interface DiagramStep {
  id: string;
  title: string;
  description?: string;
  activePartIds: string[];
  activeArrowIds?: string[];
}

export interface InteractiveDiagramData {
  title?: string;
  description?: string;
  /** SVG viewBox: [minX, minY, width, height]. */
  viewBox: [number, number, number, number];
  /** Optional non-interactive SVG artwork rendered behind all parts. */
  background?: ReactNode;
  parts: DiagramPart[];
  arrows?: DiagramArrow[];
  steps?: DiagramStep[];
}

export interface DiagramToneStyle {
  part: string;
  selected: string;
  marker: string;
  text: string;
  stroke: string;
}

export const DIAGRAM_TONES: Record<DiagramTone, DiagramToneStyle> = {
  primary: {
    part: 'fill-primary/10 stroke-primary/60',
    selected: 'fill-primary/20 stroke-primary',
    marker: 'fill-primary',
    text: 'text-primary',
    stroke: '#6366f1',
  },
  sky: {
    part: 'fill-sky-500/10 stroke-sky-500/60',
    selected: 'fill-sky-500/20 stroke-sky-500',
    marker: 'fill-sky-500',
    text: 'text-sky-600 dark:text-sky-400',
    stroke: '#0ea5e9',
  },
  violet: {
    part: 'fill-violet-500/10 stroke-violet-500/60',
    selected: 'fill-violet-500/20 stroke-violet-500',
    marker: 'fill-violet-500',
    text: 'text-violet-600 dark:text-violet-400',
    stroke: '#8b5cf6',
  },
  emerald: {
    part: 'fill-emerald-500/10 stroke-emerald-500/60',
    selected: 'fill-emerald-500/20 stroke-emerald-500',
    marker: 'fill-emerald-500',
    text: 'text-emerald-600 dark:text-emerald-400',
    stroke: '#10b981',
  },
  amber: {
    part: 'fill-amber-500/10 stroke-amber-500/60',
    selected: 'fill-amber-500/20 stroke-amber-500',
    marker: 'fill-amber-500',
    text: 'text-amber-600 dark:text-amber-400',
    stroke: '#f59e0b',
  },
  rose: {
    part: 'fill-rose-500/10 stroke-rose-500/60',
    selected: 'fill-rose-500/20 stroke-rose-500',
    marker: 'fill-rose-500',
    text: 'text-rose-600 dark:text-rose-400',
    stroke: '#f43f5e',
  },
};
