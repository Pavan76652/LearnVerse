import type { ReactNode } from 'react';
import { cn } from '../lib/cn.js';
import { motion, useEntrance, type MotionDivProps } from './motion-utils.js';

export type StoryCardTone = 'primary' | 'secondary' | 'accent' | 'success' | 'warning';

export interface StoryCardProps extends MotionDivProps {
  /** Step number or short label shown in the corner badge. */
  step?: ReactNode;
  /** Emoji or icon that sets the scene. */
  icon?: ReactNode;
  title: ReactNode;
  tone?: StoryCardTone;
  animated?: boolean;
  /** Stagger offset in seconds when rendering a sequence of cards. */
  delay?: number;
}

const accents: Record<StoryCardTone, string> = {
  primary: 'border-l-primary',
  secondary: 'border-l-secondary',
  accent: 'border-l-accent',
  success: 'border-l-success',
  warning: 'border-l-warning',
};

/** Narrative beat card for story-driven explanations. */
export function StoryCard({
  step,
  icon,
  title,
  tone = 'primary',
  animated = true,
  delay = 0,
  className,
  children,
  ...props
}: StoryCardProps) {
  const entrance = useEntrance(animated, delay);
  return (
    <motion.div
      {...entrance}
      className={cn(
        'relative rounded-lv-xl border border-border border-l-4 bg-surface p-5 shadow-lv',
        accents[tone],
        className,
      )}
      {...props}
    >
      <div className="flex items-start gap-3">
        {icon ? (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-background-subtle text-xl" aria-hidden>
            {icon}
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="text-body font-semibold text-foreground">{title}</p>
          {children ? <div className="mt-1.5 text-body-sm leading-relaxed text-foreground-secondary">{children}</div> : null}
        </div>
        {step != null ? (
          <span className="shrink-0 rounded-full bg-background-subtle px-2.5 py-0.5 text-caption font-semibold text-foreground-muted">
            {step}
          </span>
        ) : null}
      </div>
    </motion.div>
  );
}
