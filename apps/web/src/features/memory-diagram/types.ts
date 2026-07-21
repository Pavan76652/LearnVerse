/** Design-system accent tones for memory values and structures. */
export type MemoryTone = 'primary' | 'sky' | 'violet' | 'emerald' | 'amber' | 'rose';

export interface MemoryToneStyle {
  /** Value chip tint. */
  chip: string;
  /** Border accent. */
  border: string;
  /** Accent text. */
  text: string;
}

export const MEMORY_TONES: Record<MemoryTone, MemoryToneStyle> = {
  primary: { chip: 'bg-primary/12 text-primary', border: 'border-primary/40', text: 'text-primary' },
  sky: { chip: 'bg-sky-500/12 text-sky-600 dark:text-sky-400', border: 'border-sky-500/40', text: 'text-sky-600 dark:text-sky-400' },
  violet: { chip: 'bg-violet-500/12 text-violet-600 dark:text-violet-400', border: 'border-violet-500/40', text: 'text-violet-600 dark:text-violet-400' },
  emerald: { chip: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400', border: 'border-emerald-500/40', text: 'text-emerald-600 dark:text-emerald-400' },
  amber: { chip: 'bg-amber-500/12 text-amber-600 dark:text-amber-400', border: 'border-amber-500/40', text: 'text-amber-600 dark:text-amber-400' },
  rose: { chip: 'bg-rose-500/12 text-rose-600 dark:text-rose-400', border: 'border-rose-500/40', text: 'text-rose-600 dark:text-rose-400' },
};

/**
 * One value living somewhere in memory. The `id` is the value's identity:
 * reuse the same id in the next step (in a different location) and the chip
 * visibly travels there; use a fresh id to represent a copy.
 *
 * `label` is plain display text, so any language's notation works:
 * `42`, `"hi"`, `'c'`, `true`, `None`, `null`, `0x7f3a`, `→ node`.
 */
export interface MemoryValue {
  id: string;
  label: string;
  tone?: MemoryTone;
}

export interface MemoryTreeNode {
  id: string;
  value: MemoryValue;
  children?: MemoryTreeNode[];
}

export interface MemoryGraphNode {
  id: string;
  value: MemoryValue;
}

export interface MemoryGraphEdge {
  from: string;
  to: string;
  directed?: boolean;
}

interface MemoryEntityBase {
  id: string;
  /** Display label, e.g. a variable name, `numbers[]`, `call stack`. */
  label: string;
  /** Small caption under the label, e.g. a type or address range. */
  note?: string;
  tone?: MemoryTone;
}

/** Every memory structure the engine can draw. All fully data-driven. */
export type MemoryEntity =
  | (MemoryEntityBase & { kind: 'variable'; value: MemoryValue | null })
  | (MemoryEntityBase & { kind: 'box'; address?: string; value: MemoryValue | null })
  | (MemoryEntityBase & { kind: 'array'; items: Array<MemoryValue | null> })
  | (MemoryEntityBase & { kind: 'object'; fields: Array<{ key: string; value: MemoryValue | null }> })
  | (MemoryEntityBase & { kind: 'stack'; items: MemoryValue[] })
  | (MemoryEntityBase & { kind: 'queue'; items: MemoryValue[] })
  | (MemoryEntityBase & { kind: 'tree'; root: MemoryTreeNode })
  | (MemoryEntityBase & { kind: 'graph'; nodes: MemoryGraphNode[]; edges: MemoryGraphEdge[] })
  | (MemoryEntityBase & {
      kind: 'pointer';
      /** Optional display chip, e.g. `0x7f3a` or `→ head`. */
      value?: MemoryValue | null;
      /** Id of the entity this pointer references; null renders as unset. */
      targetId: string | null;
    });

/** One snapshot of memory plus the sentence describing what just happened. */
export interface MemoryStep {
  id: string;
  caption: string;
  entities: MemoryEntity[];
  /** Value or entity ids changed in this step — they flash and get a ring. */
  highlights?: string[];
}

export interface MemoryDiagramData {
  title?: string;
  /** Display-only badge, e.g. "Python", "Java", "JavaScript". */
  language?: string;
  steps: MemoryStep[];
}
