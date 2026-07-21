import type { LevelBadgeDefinition, LevelBadgeTier } from '@learnverse/level-engine';
import { Text, cn } from '@learnverse/ui';
import { Award, Gem, Sparkles, Trophy } from 'lucide-react';

const TIER_STYLES: Record<LevelBadgeTier, string> = {
  starter: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  bronze: 'bg-amber-700/15 text-amber-800 dark:text-amber-300',
  silver: 'bg-slate-400/20 text-slate-700 dark:text-slate-200',
  gold: 'bg-amber-400/20 text-amber-700 dark:text-amber-200',
  platinum: 'bg-cyan-400/15 text-cyan-800 dark:text-cyan-200',
  diamond: 'bg-violet-500/15 text-violet-700 dark:text-violet-200',
};

function BadgeIcon({ tier, className }: { tier: LevelBadgeTier; className?: string }) {
  if (tier === 'diamond') return <Gem className={className} aria-hidden />;
  if (tier === 'gold' || tier === 'platinum') return <Trophy className={className} aria-hidden />;
  if (tier === 'starter') return <Sparkles className={className} aria-hidden />;
  return <Award className={className} aria-hidden />;
}

export interface LevelBadgeProps {
  badge: LevelBadgeDefinition;
  unlocked?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showDescription?: boolean;
}

/** Visual level badge chip / card. */
export function LevelBadge({
  badge,
  unlocked = true,
  size = 'md',
  className,
  showDescription,
}: LevelBadgeProps) {
  const iconSize = size === 'lg' ? 'h-6 w-6' : size === 'sm' ? 'h-3.5 w-3.5' : 'h-4.5 w-4.5 h-[1.125rem] w-[1.125rem]';
  const pad = size === 'lg' ? 'p-4' : size === 'sm' ? 'p-2' : 'p-3';

  return (
    <article
      className={cn(
        'rounded-lv-xl border border-border/70 bg-surface shadow-lv-sm transition-opacity duration-fast',
        pad,
        !unlocked && 'opacity-45 grayscale',
        className,
      )}
      aria-label={`${badge.title}${unlocked ? ', unlocked' : ', locked'} at level ${badge.minLevel}`}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            'flex shrink-0 items-center justify-center rounded-lv',
            size === 'lg' ? 'h-12 w-12' : size === 'sm' ? 'h-8 w-8' : 'h-10 w-10',
            TIER_STYLES[badge.tier],
          )}
        >
          <BadgeIcon tier={badge.tier} className={iconSize} />
        </span>
        <div className="min-w-0 flex-1">
          <Text
            size={size === 'sm' ? 'caption' : 'sm'}
            className="font-semibold leading-snug text-foreground"
          >
            {badge.title}
          </Text>
          <Text size="caption" className="mt-0.5 capitalize text-foreground-muted">
            {badge.tier} · Level {badge.minLevel}
            {!unlocked ? ' · Locked' : null}
          </Text>
          {showDescription ? (
            <Text size="caption" className="mt-1.5 text-foreground-secondary">
              {badge.description}
            </Text>
          ) : null}
        </div>
      </div>
    </article>
  );
}
