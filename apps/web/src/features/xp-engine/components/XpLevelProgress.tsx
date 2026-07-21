import type { GamificationProfile } from '@learnverse/types';
import { Badge, ProgressBar, Text, cn } from '@learnverse/ui';
import { motion, useReducedMotion } from 'framer-motion';

export interface XpLevelProgressProps {
  profile: Pick<GamificationProfile, 'xpTotal' | 'level' | 'xpToNextLevel'>;
  /** Animate fill when XP changes. */
  animated?: boolean;
  className?: string;
  compact?: boolean;
}

/** Reusable level progress bar — prefers server `xpToNextLevel` (no duplicate math). */
export function XpLevelProgress({
  profile,
  animated = true,
  className,
  compact,
}: XpLevelProgressProps) {
  const reduceMotion = useReducedMotion();
  const pct = profile.xpToNextLevel.progress;
  const level = profile.level;
  const current = profile.xpToNextLevel.current;
  const required = profile.xpToNextLevel.required;

  return (
    <div
      className={cn('rounded-lv-xl border border-border/70 bg-surface p-4 shadow-lv-sm', className)}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <Text className="font-semibold text-foreground">Level {level}</Text>
        <Badge variant="secondary" className="tabular-nums">
          {profile.xpTotal.toLocaleString()} XP
        </Badge>
      </div>

      {animated && !reduceMotion ? (
        <div
          className="relative h-2.5 overflow-hidden rounded-full bg-background-subtle"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progress to next level"
        >
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary to-primary/70"
            initial={false}
            animate={{ width: `${pct}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 24 }}
          />
        </div>
      ) : (
        <ProgressBar label="Progress to next level" value={pct} showValue={!compact} />
      )}

      {!compact ? (
        <Text size="sm" className="mt-2 tabular-nums text-foreground-muted">
          {current} / {required} XP to level {level + 1}
        </Text>
      ) : null}
    </div>
  );
}
