import type { ReactNode } from 'react';
import { cn } from '../lib/cn.js';
import { motion, useEntrance, useHoverLift, type MotionDivProps } from './motion-utils.js';

export type FeatureCardTone = 'primary' | 'secondary' | 'accent' | 'success';

export interface FeatureCardProps extends MotionDivProps {
  icon: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Link or button rendered at the bottom. */
  action?: ReactNode;
  tone?: FeatureCardTone;
  animated?: boolean;
  delay?: number;
}

const tiles: Record<FeatureCardTone, string> = {
  primary: 'bg-gradient-brand shadow-glow-primary',
  secondary: 'bg-secondary shadow-glow-secondary',
  accent: 'bg-gradient-accent shadow-glow-accent',
  success: 'bg-gradient-success',
};

/** Feature highlight: gradient icon tile, title, description, optional action. */
export function FeatureCard({
  icon,
  title,
  description,
  action,
  tone = 'primary',
  animated = true,
  delay = 0,
  className,
  children,
  ...props
}: FeatureCardProps) {
  const entrance = useEntrance(animated, delay);
  const hover = useHoverLift(true);
  return (
    <motion.div
      {...entrance}
      {...hover}
      className={cn(
        'flex flex-col rounded-lv-xl border border-border bg-surface p-6 shadow-lv transition-shadow duration-normal hover:shadow-lv-lg',
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          'mb-4 flex h-11 w-11 items-center justify-center rounded-lv text-primary-foreground',
          tiles[tone],
        )}
        aria-hidden
      >
        {icon}
      </div>
      <h3 className="text-h4 text-foreground">{title}</h3>
      {description ? <p className="mt-1.5 text-body-sm text-foreground-muted">{description}</p> : null}
      {children}
      {action ? <div className="mt-auto pt-4">{action}</div> : null}
    </motion.div>
  );
}
