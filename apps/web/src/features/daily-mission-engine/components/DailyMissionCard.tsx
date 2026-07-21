import { Text, cn } from '@learnverse/ui';
import type { DailyMissionItem } from '@learnverse/types';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Gift } from 'lucide-react';
import { getMissionIcon, resolveMissionBar, resolveMissionTone } from '../lib/mission-styles';

export interface DailyMissionCardProps {
  mission: DailyMissionItem;
  index?: number;
  className?: string;
}

function MissionStatus({ done, pct }: { done: boolean; pct: number }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {done ? (
        <motion.span
          key="done"
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 18 }}
          className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm shadow-emerald-500/40"
          role="img"
          aria-label="Mission complete"
        >
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        </motion.span>
      ) : (
        <motion.span
          key="pct"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="text-caption font-semibold text-foreground-muted"
        >
          {pct}%
        </motion.span>
      )}
    </AnimatePresence>
  );
}

/** Reusable daily mission row — progress, rewards, completion sheen. */
export function DailyMissionCard({ mission, index = 0, className }: DailyMissionCardProps) {
  const reduceMotion = useReducedMotion();
  const Icon = getMissionIcon(mission.icon);
  const done = mission.completed;
  const pct = mission.progress.percent;
  const rewardLabel =
    mission.reward.xp > 0 || mission.reward.coins > 0
      ? `+${mission.reward.xp} XP${mission.reward.coins > 0 ? ` · +${mission.reward.coins} coins` : ''}`
      : 'Reward';

  return (
    <motion.li
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.12 + index * 0.07, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduceMotion ? undefined : { x: 3 }}
      className={cn(
        'relative overflow-hidden rounded-2xl border p-3 transition-colors duration-300',
        done
          ? 'border-emerald-500/30 bg-emerald-500/[0.07]'
          : 'border-border/60 bg-background/40 hover:border-border',
        className,
      )}
    >
      {done && !reduceMotion ? (
        <motion.div
          aria-hidden
          initial={{ x: '-120%' }}
          animate={{ x: '130%' }}
          transition={{ duration: 0.9, delay: 0.15 + index * 0.07, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-y-0 w-1/3 skew-x-12 bg-gradient-to-r from-transparent via-emerald-400/20 to-transparent"
        />
      ) : null}

      <div className="flex items-center gap-3">
        <span
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
            resolveMissionTone(mission.accent),
          )}
          aria-hidden
        >
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <Text
              size="sm"
              className={cn(
                'truncate font-medium',
                done && 'text-emerald-600 dark:text-emerald-400',
              )}
            >
              <span className="mr-1.5 text-caption font-semibold uppercase tracking-wide text-foreground-muted">
                M{index + 1}
              </span>
              {mission.title}
            </Text>
            <MissionStatus done={done} pct={pct} />
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-background-subtle">
            <motion.div
              className={cn('h-full rounded-full', resolveMissionBar(mission.accent, done))}
              initial={reduceMotion ? { width: `${pct}%` } : { width: '0%' }}
              animate={{ width: `${pct}%` }}
              transition={{
                duration: reduceMotion ? 0 : 0.8,
                delay: 0.25 + index * 0.07,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          </div>
          <div className="mt-1 flex items-center justify-between gap-2">
            <Text size="sm" className="truncate text-foreground-muted">
              {mission.progress.current}/{mission.progress.target}
            </Text>
            <Text size="sm" className="flex shrink-0 items-center gap-1 text-foreground-muted">
              <Gift className="h-3 w-3 text-violet-500" aria-hidden /> {rewardLabel}
            </Text>
          </div>
        </div>
      </div>
    </motion.li>
  );
}
