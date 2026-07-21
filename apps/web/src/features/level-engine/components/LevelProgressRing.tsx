import { calculateLevelSnapshot } from '@learnverse/level-engine';
import { Text, cn } from '@learnverse/ui';
import { motion, useReducedMotion } from 'framer-motion';
import { useId } from 'react';

export interface LevelProgressRingProps {
  xpTotal: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  /** Show level number in the center (default true). */
  showLabel?: boolean;
}

/** Animated circular progress for current → next level. */
export function LevelProgressRing({
  xpTotal,
  size = 112,
  strokeWidth = 10,
  className,
  showLabel = true,
}: LevelProgressRingProps) {
  const reduceMotion = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const snapshot = calculateLevelSnapshot(xpTotal);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - snapshot.progress / 100);
  const gradientId = `level-ring-${uid}`;

  return (
    <div
      className={cn('relative inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={snapshot.progress}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Level ${snapshot.level}, ${snapshot.progress}% to next level`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--lv-primary, #2563eb)" />
            <stop offset="100%" stopColor="var(--lv-secondary, #0d9488)" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-border/60"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={false}
          animate={{ strokeDashoffset: offset }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { type: 'spring', stiffness: 90, damping: 22 }
          }
        />
      </svg>
      {showLabel ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <Text size="caption" className="text-foreground-muted">
            Level
          </Text>
          <span className="font-sans text-h3 font-bold tabular-nums tracking-tight text-foreground">
            {snapshot.level}
          </span>
        </div>
      ) : null}
    </div>
  );
}
