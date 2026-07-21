import { Text, cn } from '@learnverse/ui';
import { motion, useReducedMotion } from 'framer-motion';

export interface StreakProgressProps {
  label: string;
  current: number;
  target: number;
  percent: number;
  className?: string;
  tone?: 'orange' | 'amber' | 'sky' | 'emerald';
}

const TONES = {
  orange: 'from-orange-400 to-red-500',
  amber: 'from-amber-400 to-orange-500',
  sky: 'from-sky-400 to-blue-500',
  emerald: 'from-emerald-400 to-teal-500',
};

/** Animated progress bar for weekly/monthly/milestone streak targets. */
export function StreakProgress({
  label,
  current,
  target,
  percent,
  className,
  tone = 'orange',
}: StreakProgressProps) {
  const reduceMotion = useReducedMotion();
  const clamped = Math.min(100, Math.max(0, percent));

  return (
    <div className={cn('w-full', className)}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <Text size="caption" className="font-semibold uppercase tracking-wide text-foreground-muted">
          {label}
        </Text>
        <Text size="caption" className="tabular-nums text-foreground-muted">
          {current}/{target}
        </Text>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-background-subtle"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label} ${current} of ${target}`}
      >
        <motion.div
          className={cn('h-full rounded-full bg-gradient-to-r', TONES[tone])}
          initial={reduceMotion ? { width: `${clamped}%` } : { width: '0%' }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: reduceMotion ? 0 : 0.85, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}
