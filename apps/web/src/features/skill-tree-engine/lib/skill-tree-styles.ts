import type { SkillTreeSkillStatus } from '@learnverse/types';

export const SKILL_STATUS_STYLES: Record<
  SkillTreeSkillStatus,
  { label: string; fill: string; ring: string; text: string; edge: string }
> = {
  completed: {
    label: 'Completed',
    fill: 'bg-emerald-500/20 border-emerald-500/50 dark:bg-emerald-400/15',
    ring: 'ring-emerald-400/40',
    text: 'text-emerald-800 dark:text-emerald-200',
    edge: '#10b981',
  },
  in_progress: {
    label: 'In progress',
    fill: 'bg-sky-500/20 border-sky-500/50 dark:bg-sky-400/15',
    ring: 'ring-sky-400/40',
    text: 'text-sky-800 dark:text-sky-200',
    edge: '#0ea5e9',
  },
  upcoming: {
    label: 'Upcoming',
    fill: 'bg-amber-500/15 border-amber-500/40 dark:bg-amber-400/10',
    ring: 'ring-amber-400/30',
    text: 'text-amber-900 dark:text-amber-100',
    edge: '#f59e0b',
  },
  locked: {
    label: 'Locked',
    fill: 'bg-background-subtle border-border/70 dark:bg-white/5',
    ring: 'ring-border/40',
    text: 'text-foreground-muted',
    edge: '#94a3b8',
  },
};

export const COURSE_NODE_WIDTH = 220;
export const COURSE_NODE_HEIGHT = 88;
export const MODULE_NODE_WIDTH = 180;
export const MODULE_NODE_HEIGHT = 76;
export const SKILL_NODE_WIDTH = 148;
export const SKILL_NODE_HEIGHT = 68;
