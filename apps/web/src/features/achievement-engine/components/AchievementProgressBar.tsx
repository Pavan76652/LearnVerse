import { Text, cn } from '@learnverse/ui';
import { motion, useReducedMotion } from 'framer-motion';

export interface AchievementProgressBarProps {
  current: number;
  target: number;
  percent: number;
  className?: string;
  /** Show numeric current/target under the bar. */
  showLabel?: boolean;
}

/** Reusable progress bar for milestone / standard achievement progress. */
export function AchievementProgressBar({
  current,
  target,
  percent,
  className,
  showLabel = true,
}: AchievementProgressBarProps) {
  const reduceMotion = useReducedMotion();
  const clamped = Math.min(100, Math.max(0, percent));

  return (
    <div className={cn('w-full', className)}>
      <div
        className="h-2 overflow-hidden rounded-full bg-background-subtle"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Progress ${current} of ${target}`}
      >
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-600"
          initial={reduceMotion ? { width: `${clamped}%` } : { width: '0%' }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: reduceMotion ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      {showLabel ? (
        <Text size="caption" className="mt-1.5 tabular-nums text-foreground-muted">
          {current}/{target}
        </Text>
      ) : null}
    </div>
  );
}
