import type { ReactNode } from 'react';
import { cn } from '../lib/cn.js';
import { ProgressBar, type ProgressBarProps } from '../components/progress.js';
import { motion, useEntrance, type MotionDivProps } from './motion-utils.js';

export interface ProgressCardProps extends MotionDivProps {
  title: ReactNode;
  /** Current progress, 0–`max`. */
  value: number;
  max?: number;
  icon?: ReactNode;
  /** Secondary line, e.g. "12 of 30 lessons". */
  hint?: ReactNode;
  variant?: ProgressBarProps['variant'];
  animated?: boolean;
}

/** Card summarising a single progress metric with an animated bar. */
export function ProgressCard({
  title,
  value,
  max = 100,
  icon,
  hint,
  variant = 'primary',
  animated = true,
  className,
  children,
  ...props
}: ProgressCardProps) {
  const entrance = useEntrance(animated);
  const percent = Math.round(Math.max(0, Math.min(100, (value / max) * 100)));
  return (
    <motion.div
      {...entrance}
      className={cn('rounded-lv-xl border border-border bg-surface p-5 shadow-lv', className)}
      {...props}
    >
      <div className="mb-3 flex items-center gap-3">
        {icon ? (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lv bg-primary-subtle text-primary" aria-hidden>
            {icon}
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="truncate text-body-sm font-semibold text-foreground">{title}</p>
          {hint ? <p className="truncate text-caption text-foreground-muted">{hint}</p> : null}
        </div>
        <span className="shrink-0 text-body-sm font-semibold tabular-nums text-foreground">{percent}%</span>
      </div>
      <ProgressBar value={percent} variant={variant} aria-label={typeof title === 'string' ? title : 'Progress'} />
      {children}
    </motion.div>
  );
}
