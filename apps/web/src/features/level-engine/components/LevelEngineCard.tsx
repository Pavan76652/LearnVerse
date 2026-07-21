import {
  calculateLevelSnapshot,
  getBadgesUnlockedAtOrBelow,
  getHighestBadgeForLevel,
  getLevelConfig,
} from '@learnverse/level-engine';
import { Text, cn } from '@learnverse/ui';
import { LevelBadge } from './LevelBadge';
import { LevelProgressRing } from './LevelProgressRing';
import { NextLevelPreview } from './NextLevelPreview';

export interface LevelEngineCardProps {
  xpTotal: number;
  className?: string;
  /** Show badge strip under the ring. */
  showBadges?: boolean;
  /** Show next-level preview panel. */
  showPreview?: boolean;
}

/** Composite Level Engine surface: ring + badges + next-level preview. */
export function LevelEngineCard({
  xpTotal,
  className,
  showBadges = true,
  showPreview = true,
}: LevelEngineCardProps) {
  const snapshot = calculateLevelSnapshot(xpTotal);
  const currentBadge = getHighestBadgeForLevel(snapshot.level);
  const unlocked = getBadgesUnlockedAtOrBelow(snapshot.level);
  const allBadges = getLevelConfig().badges;

  return (
    <section
      className={cn(
        'rounded-lv-xl border border-border/70 bg-surface p-5 shadow-lv-sm',
        className,
      )}
      aria-label="Level progress"
    >
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <LevelProgressRing xpTotal={xpTotal} size={120} strokeWidth={11} />
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <Text className="font-semibold text-foreground">Level {snapshot.level}</Text>
          <Text size="sm" className="mt-1 tabular-nums text-foreground-secondary">
            {snapshot.xpTotal.toLocaleString()} XP total
          </Text>
          <Text size="caption" className="mt-1 tabular-nums text-foreground-muted">
            {snapshot.current.toLocaleString()} / {snapshot.required.toLocaleString()} XP in this level
          </Text>
          {currentBadge ? (
            <div className="mt-3">
              <LevelBadge badge={currentBadge} unlocked size="sm" />
            </div>
          ) : null}
        </div>
      </div>

      {showBadges ? (
        <div className="mt-5">
          <Text
            size="caption"
            className="mb-2 font-semibold uppercase tracking-wide text-foreground-muted"
          >
            Level badges
          </Text>
          <div className="grid gap-2 sm:grid-cols-2">
            {allBadges.map((badge) => (
              <LevelBadge
                key={badge.code}
                badge={badge}
                unlocked={unlocked.some((item) => item.code === badge.code)}
                size="sm"
              />
            ))}
          </div>
        </div>
      ) : null}

      {showPreview ? <NextLevelPreview xpTotal={xpTotal} className="mt-5 border-0 p-0 shadow-none" /> : null}
    </section>
  );
}
