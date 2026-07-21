import type { ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { cn } from '../lib/cn.js';
import { motion, useEntrance, useReducedMotion, type MotionDivProps } from './motion-utils.js';

export interface AchievementCardProps extends MotionDivProps {
  title: ReactNode;
  description?: ReactNode;
  /** Medal/badge visual (icon, emoji, or illustration). */
  icon: ReactNode;
  earned?: boolean;
  /** Shown under the description when earned, e.g. a date. */
  earnedLabel?: ReactNode;
  /** XP or points chip. */
  reward?: ReactNode;
  animated?: boolean;
  delay?: number;
}

/** Achievement/badge card with earned and locked states. */
export function AchievementCard({
  title,
  description,
  icon,
  earned = false,
  earnedLabel,
  reward,
  animated = true,
  delay = 0,
  className,
  ...props
}: AchievementCardProps) {
  const entrance = useEntrance(animated, delay);
  const reduce = useReducedMotion();
  return (
    <motion.div
      {...entrance}
      className={cn(
        'relative flex flex-col items-center rounded-lv-xl border p-5 text-center',
        earned
          ? 'border-primary/30 bg-surface shadow-lv'
          : 'border-dashed border-border bg-background-subtle/50',
        className,
      )}
      {...props}
    >
      <motion.div
        className={cn(
          'mb-3 flex h-14 w-14 items-center justify-center rounded-full text-2xl',
          earned ? 'bg-gradient-brand text-primary-foreground shadow-glow-primary' : 'bg-background-subtle grayscale',
        )}
        whileHover={earned && !reduce ? { rotate: [0, -8, 8, 0], transition: { duration: 0.5 } } : undefined}
        aria-hidden
      >
        {earned ? icon : <Lock className="h-5 w-5 text-foreground-muted" />}
      </motion.div>
      <p className={cn('text-body-sm font-semibold', earned ? 'text-foreground' : 'text-foreground-muted')}>
        {title}
      </p>
      {description ? <p className="mt-1 text-caption text-foreground-muted">{description}</p> : null}
      {earned && earnedLabel ? <p className="mt-2 text-caption font-medium text-success">{earnedLabel}</p> : null}
      {reward ? (
        <span
          className={cn(
            'mt-3 rounded-full px-2.5 py-0.5 text-caption font-semibold',
            earned ? 'bg-primary-subtle text-primary' : 'bg-background-subtle text-foreground-muted',
          )}
        >
          {reward}
        </span>
      ) : null}
      {!earned ? <span className="sr-only">Locked</span> : null}
    </motion.div>
  );
}
