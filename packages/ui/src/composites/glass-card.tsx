import type { ReactNode } from 'react';
import { cn } from '../lib/cn.js';
import { motion, useEntrance, useHoverLift, type MotionDivProps } from './motion-utils.js';

export interface GlassCardProps extends MotionDivProps {
  title?: ReactNode;
  description?: ReactNode;
  /** Icon or small visual shown before the title. */
  icon?: ReactNode;
  /** Lifts on hover — use for clickable cards. */
  interactive?: boolean;
  animated?: boolean;
  padding?: 'sm' | 'md' | 'lg';
}

const paddings = { sm: 'p-4', md: 'p-6', lg: 'p-8' } as const;

/** Frosted glass card built on the `.lv-glass` token surface. */
export function GlassCard({
  title,
  description,
  icon,
  interactive = false,
  animated = true,
  padding = 'md',
  className,
  children,
  ...props
}: GlassCardProps) {
  const entrance = useEntrance(animated);
  const hover = useHoverLift(interactive);
  return (
    <motion.div
      {...entrance}
      {...hover}
      className={cn('lv-glass rounded-lv-xl text-foreground', paddings[padding], className)}
      {...props}
    >
      {icon || title || description ? (
        <div className="mb-4">
          {icon ? (
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lv bg-primary-subtle text-primary" aria-hidden>
              {icon}
            </div>
          ) : null}
          {title ? <h3 className="text-h4 text-foreground">{title}</h3> : null}
          {description ? <p className="mt-1 text-body-sm text-foreground-muted">{description}</p> : null}
        </div>
      ) : null}
      {children}
    </motion.div>
  );
}
