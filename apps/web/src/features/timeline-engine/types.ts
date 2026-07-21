import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

/** Design-system accent tones a milestone can use. */
export type TimelineTone = 'primary' | 'sky' | 'violet' | 'emerald' | 'amber' | 'rose';

/**
 * One milestone on a learning timeline. Content is fully data-driven so the
 * same engine renders lesson steps, course roadmaps, or project phases.
 */
export interface TimelineMilestone {
  id: string;
  title: string;
  /** Short summary revealed when the milestone is expanded. */
  description?: string;
  /** Rich content (any JSX) revealed when the milestone is expanded. */
  detail?: ReactNode;
  /** Small label such as "10 min" or "+50 XP". */
  meta?: string;
  icon?: LucideIcon;
  tone?: TimelineTone;
}

export type TimelineOrientation = 'vertical' | 'horizontal' | 'auto';

export type MilestoneStatus = 'completed' | 'current' | 'upcoming';

export interface TimelineToneStyle {
  /** Solid node fill for completed milestones. */
  dot: string;
  /** Tinted chip for current/upcoming icons. */
  chip: string;
  /** Accent ring around the current node. */
  ring: string;
}

export const TIMELINE_TONES: Record<TimelineTone, TimelineToneStyle> = {
  primary: {
    dot: 'bg-primary text-primary-foreground',
    chip: 'bg-primary/12 text-primary',
    ring: 'border-primary/60',
  },
  sky: {
    dot: 'bg-sky-500 text-white',
    chip: 'bg-sky-500/12 text-sky-500',
    ring: 'border-sky-500/60',
  },
  violet: {
    dot: 'bg-violet-500 text-white',
    chip: 'bg-violet-500/12 text-violet-500',
    ring: 'border-violet-500/60',
  },
  emerald: {
    dot: 'bg-emerald-500 text-white',
    chip: 'bg-emerald-500/12 text-emerald-500',
    ring: 'border-emerald-500/60',
  },
  amber: {
    dot: 'bg-amber-500 text-white',
    chip: 'bg-amber-500/12 text-amber-600',
    ring: 'border-amber-500/60',
  },
  rose: {
    dot: 'bg-rose-500 text-white',
    chip: 'bg-rose-500/12 text-rose-500',
    ring: 'border-rose-500/60',
  },
};

/** Resolve every milestone's status from `currentId` and/or `completedIds`. */
export function resolveMilestoneStatuses(
  milestones: readonly TimelineMilestone[],
  currentId?: string,
  completedIds?: readonly string[],
): MilestoneStatus[] {
  const completedSet = new Set(completedIds ?? []);
  const currentIndex = currentId ? milestones.findIndex((m) => m.id === currentId) : -1;
  return milestones.map((milestone, index) => {
    if (milestone.id === currentId) return 'current';
    if (completedSet.has(milestone.id)) return 'completed';
    if (currentIndex >= 0 && index < currentIndex) return 'completed';
    return 'upcoming';
  });
}
