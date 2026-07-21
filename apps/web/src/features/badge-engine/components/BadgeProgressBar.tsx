import { Text, cn } from '@learnverse/ui';
import { motion, useReducedMotion } from 'framer-motion';

export interface BadgeProgressBarProps {
  current: number;
  target: number;
  percent: number;
  barClassName?: string;
  className?: string;
  showLabel?: boolean;
}

export function BadgeProgressBar({
  current,
  target,
  percent,
  barClassName,
  className,
  showLabel = true,
}: BadgeProgressBarProps) {
  const reduceMotion = useReducedMotion();
  const clamped = Math.min(100, Math.max(0, percent));

  return (
    <div className={cn('w-full', className)}>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-background-subtle/80"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Progress ${current} of ${target}`}
      >
        <motion.div
          className={cn('h-full rounded-full bg-gradient-to-r', barClassName ?? 'from-amber-400 to-amber-600')}
          initial={reduceMotion ? { width: `${clamped}%` } : { width: '0%' }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: reduceMotion ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}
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
