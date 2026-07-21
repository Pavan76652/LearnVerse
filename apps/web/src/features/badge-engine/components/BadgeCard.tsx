import { Badge, Text, cn } from '@learnverse/ui';
import type { BadgeItem } from '@learnverse/types';
import { motion, useReducedMotion } from 'framer-motion';
import { Lock, Sparkles } from 'lucide-react';
import { getBadgeIcon, resolveBadgeAccentStyle } from '../lib/badge-styles';
import { BadgeProgressBar } from './BadgeProgressBar';

export interface BadgeCardProps {
  item: BadgeItem;
  index?: number;
  className?: string;
}

/** Premium badge card — medallion, tier, progress, locked/earned states. */
export function BadgeCard({ item, index = 0, className }: BadgeCardProps) {
  const reduceMotion = useReducedMotion();
  const earned = item.earned;
  const Icon = getBadgeIcon(item.icon);
  const accent = resolveBadgeAccentStyle(item.accent, item.tier);

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-36px' }}
      transition={{ delay: (index % 8) * 0.045, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduceMotion ? undefined : { y: -6 }}
      className={cn(
        'group relative h-full overflow-hidden rounded-[1.75rem] border p-5 text-center transition-shadow duration-300',
        earned
          ? `${accent.border} bg-gradient-to-b from-surface via-surface to-background-subtle/40 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.45)] hover:shadow-[0_22px_56px_-20px_rgba(0,0,0,0.5)]`
          : 'border-border/50 bg-surface/50 hover:border-border',
        className,
      )}
    >
      {/* Layered atmosphere */}
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 opacity-60',
          earned
            ? 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent dark:from-white/5'
            : 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-foreground/[0.03] via-transparent to-transparent',
        )}
      />
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute left-1/2 top-2 h-28 w-28 -translate-x-1/2 rounded-full blur-3xl transition-opacity duration-500',
          accent.glow,
          earned ? 'opacity-80 group-hover:opacity-100' : 'opacity-20',
        )}
      />

      {earned && !reduceMotion ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent opacity-0 transition-all duration-700 group-hover:left-full group-hover:opacity-100"
        />
      ) : null}

      <div className="relative flex flex-col items-center">
        {/* Premium medallion */}
        <motion.div
          whileHover={reduceMotion || !earned ? undefined : { scale: 1.08, rotate: -3 }}
          transition={{ type: 'spring', stiffness: 340, damping: 16 }}
          className={cn(
            'relative mb-4 flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full',
            earned ? `bg-gradient-to-br ${accent.medallion} p-[2px] shadow-lg ring-2 ${accent.ring}` : 'bg-background-subtle p-[2px]',
          )}
        >
          <div
            className={cn(
              'flex h-full w-full items-center justify-center rounded-full',
              earned ? 'bg-surface/90 backdrop-blur-sm' : 'bg-background-subtle',
            )}
          >
            {earned ? (
              <Icon className={cn('h-8 w-8', accent.text)} aria-hidden />
            ) : (
              <span className="relative">
                <Icon className="h-8 w-8 opacity-25 grayscale" aria-hidden />
                <Lock className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-surface p-0.5 text-foreground-muted" />
              </span>
            )}
          </div>
          {earned ? (
            <span
              aria-hidden
              className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-surface shadow-sm"
            >
              <Sparkles className={cn('h-3 w-3', accent.text)} />
            </span>
          ) : null}
        </motion.div>

        <Text className={cn('text-h4 font-semibold tracking-tight', !earned && 'text-foreground-secondary')}>
          {item.title}
        </Text>
        <Text size="sm" className="mt-1.5 line-clamp-2 text-foreground-muted">
          {item.description}
        </Text>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
          <Badge
            variant="outline"
            className={cn('capitalize tracking-wide', earned && accent.text)}
          >
            {item.tier}
          </Badge>
          {item.category ? (
            <Badge variant="outline" className="capitalize">
              {item.category}
            </Badge>
          ) : null}
          {earned ? (
            <Badge variant="success">Earned</Badge>
          ) : (
            <Badge variant="outline" className="gap-1">
              <Lock className="h-3 w-3" aria-hidden /> Locked
            </Badge>
          )}
        </div>

        {!earned && item.progress ? (
          <div className="mt-4 w-full max-w-[200px]">
            <BadgeProgressBar
              current={item.progress.current}
              target={item.progress.target}
              percent={item.progress.percent}
              barClassName={accent.bar}
            />
          </div>
        ) : null}

        {earned && item.earnedAt ? (
          <Text size="caption" className="mt-3 text-foreground-muted">
            Earned {new Date(item.earnedAt).toLocaleDateString()}
          </Text>
        ) : null}
      </div>
    </motion.article>
  );
}
