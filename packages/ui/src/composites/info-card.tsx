import type { ReactNode } from 'react';
import { cn } from '../lib/cn.js';
import { motion, useEntrance, type MotionDivProps } from './motion-utils.js';

export type InfoCardTone = 'neutral' | 'info' | 'success' | 'warning' | 'error';

export interface InfoCardProps extends MotionDivProps {
  title: ReactNode;
  icon?: ReactNode;
  tone?: InfoCardTone;
  /** Optional action (link or button) aligned to the end. */
  action?: ReactNode;
  animated?: boolean;
}

const tones: Record<InfoCardTone, { wrap: string; icon: string }> = {
  neutral: { wrap: 'border-border bg-surface', icon: 'bg-background-subtle text-foreground-secondary' },
  info: { wrap: 'border-info/30 bg-info-subtle', icon: 'bg-info/15 text-info' },
  success: { wrap: 'border-success/30 bg-success-subtle', icon: 'bg-success/15 text-success' },
  warning: { wrap: 'border-warning/30 bg-warning-subtle', icon: 'bg-warning/15 text-warning' },
  error: { wrap: 'border-error/30 bg-error-subtle', icon: 'bg-error/15 text-error' },
};

/** Callout-style card for tips, notices, and statuses. */
export function InfoCard({
  title,
  icon,
  tone = 'neutral',
  action,
  animated = true,
  className,
  children,
  ...props
}: InfoCardProps) {
  const entrance = useEntrance(animated);
  const t = tones[tone];
  return (
    <motion.div
      {...entrance}
      role="note"
      className={cn('flex gap-3 rounded-lv-xl border p-4 sm:p-5', t.wrap, className)}
      {...props}
    >
      {icon ? (
        <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lv', t.icon)} aria-hidden>
          {icon}
        </div>
      ) : null}
      <div className="min-w-0 flex-1">
        <p className="text-body-sm font-semibold text-foreground">{title}</p>
        {children ? <div className="mt-1 text-body-sm text-foreground-secondary">{children}</div> : null}
      </div>
      {action ? <div className="shrink-0 self-center">{action}</div> : null}
    </motion.div>
  );
}
