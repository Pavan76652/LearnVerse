import { Badge, Text, cn } from '@learnverse/ui';
import type { AchievementItem } from '@learnverse/types';
import { motion, useReducedMotion } from 'framer-motion';
import { Coins, Lock, Zap } from 'lucide-react';
import { getAchievementIcon } from '../lib/achievement-icons';
import { AchievementProgressBar } from './AchievementProgressBar';

export interface AchievementCardProps {
  item: AchievementItem;
  index?: number;
  className?: string;
}

function RewardChips({ xp, coins }: { xp: number; coins: number }) {
  if (xp <= 0 && coins <= 0) return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      {xp > 0 ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-caption font-semibold text-amber-600 dark:text-amber-400">
          <Zap className="h-3 w-3" aria-hidden /> +{xp} XP
        </span>
      ) : null}
      {coins > 0 ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500/15 px-2 py-0.5 text-caption font-semibold text-yellow-600 dark:text-yellow-400">
          <Coins className="h-3 w-3" aria-hidden /> +{coins} coins
        </span>
      ) : null}
    </div>
  );
}

/** Reusable achievement card — icon, title, description, XP, progress, lock/unlock states. */
export function AchievementCard({ item, index = 0, className }: AchievementCardProps) {
  const reduceMotion = useReducedMotion();
  const unlocked = item.unlocked;
  const Icon = getAchievementIcon(item.icon);
  const kindLabel = item.isSecret
    ? 'Secret'
    : item.isMilestone
      ? 'Milestone'
      : item.kind === 'standard'
        ? item.category
        : item.kind;

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay: (index % 6) * 0.05, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduceMotion ? undefined : { y: -5 }}
      className={cn(
        'group relative h-full overflow-hidden rounded-3xl border p-6 text-center transition-shadow duration-300',
        unlocked
          ? item.isSecret
            ? 'border-violet-500/35 bg-gradient-to-br from-violet-500/[0.1] via-surface to-surface shadow-sm hover:shadow-[0_12px_40px_-12px_rgba(139,92,246,0.4)]'
            : item.isMilestone
              ? 'border-sky-500/30 bg-gradient-to-br from-sky-500/[0.08] via-surface to-surface shadow-sm hover:shadow-[0_12px_40px_-12px_rgba(14,165,233,0.4)]'
              : 'border-amber-500/30 bg-gradient-to-br from-amber-500/[0.08] via-surface to-surface shadow-sm hover:shadow-[0_12px_40px_-12px_rgba(245,158,11,0.45)]'
          : 'border-border/60 bg-surface/60 hover:border-border hover:shadow-md',
        className,
      )}
    >
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute left-1/2 top-4 h-24 w-24 -translate-x-1/2 rounded-full blur-2xl transition-opacity duration-300',
          unlocked
            ? item.isSecret
              ? 'bg-violet-400/25 opacity-70 group-hover:opacity-100'
              : 'bg-amber-400/25 opacity-70 group-hover:opacity-100'
            : 'bg-foreground/5 opacity-40',
        )}
      />
      {unlocked && !reduceMotion ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/4 skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition-all duration-700 group-hover:left-full group-hover:opacity-100"
        />
      ) : null}

      <div className="relative flex flex-col items-center">
        <motion.div
          whileHover={reduceMotion ? undefined : { scale: 1.1, rotate: -4 }}
          transition={{ type: 'spring', stiffness: 320, damping: 16 }}
          className={cn(
            'mb-3 flex h-16 w-16 items-center justify-center rounded-2xl',
            unlocked
              ? 'bg-gradient-to-br from-amber-400/30 to-amber-600/15 text-amber-600 shadow-inner dark:text-amber-400'
              : 'bg-background-subtle text-foreground-muted',
          )}
          aria-hidden
        >
          {unlocked ? (
            <Icon className="h-8 w-8" />
          ) : (
            <span className="relative">
              <Icon className="h-8 w-8 opacity-35 grayscale" />
              <Lock className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-surface p-0.5 text-foreground-muted" />
            </span>
          )}
        </motion.div>

        <Text className={cn('font-semibold', !unlocked && 'text-foreground-secondary')}>
          {item.title}
        </Text>
        <Text size="sm" className="mt-1 text-foreground-muted">
          {item.description}
        </Text>

        <div className="mt-3 space-y-2">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <Badge variant="outline" className="capitalize">
              {kindLabel}
            </Badge>
            {unlocked ? (
              <Badge variant="success">Unlocked</Badge>
            ) : (
              <Badge variant="outline" className="gap-1">
                <Lock className="h-3 w-3" aria-hidden /> Locked
              </Badge>
            )}
          </div>
          <RewardChips xp={item.xpReward} coins={item.coinReward} />
        </div>

        {item.progress && !unlocked ? (
          <div className="mt-4 w-full max-w-[220px]">
            <AchievementProgressBar
              current={item.progress.current}
              target={item.progress.target}
              percent={item.progress.percent}
            />
          </div>
        ) : null}

        {unlocked && item.unlockedAt ? (
          <Text size="sm" className="mt-3 text-foreground-muted">
            Unlocked {new Date(item.unlockedAt).toLocaleDateString()}
          </Text>
        ) : null}
      </div>
    </motion.div>
  );
}
