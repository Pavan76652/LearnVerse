import { getNextLevelPreview } from '@learnverse/level-engine';
import { Badge, Text, cn } from '@learnverse/ui';
import { ArrowRight, Target } from 'lucide-react';
import { LevelBadge } from './LevelBadge';

export interface NextLevelPreviewProps {
  xpTotal: number;
  className?: string;
}

/** Shows XP remaining and the next badge on the path. */
export function NextLevelPreview({ xpTotal, className }: NextLevelPreviewProps) {
  const preview = getNextLevelPreview(xpTotal);

  return (
    <section
      className={cn(
        'rounded-lv-xl border border-border/70 bg-surface p-4 shadow-lv-sm',
        className,
      )}
      aria-label="Next level preview"
    >
      <div className="mb-3 flex items-center gap-2">
        <Target className="h-4 w-4 text-primary" aria-hidden />
        <Text className="font-semibold text-foreground">Next level</Text>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline" className="tabular-nums">
          Lv {preview.currentLevel}
        </Badge>
        <ArrowRight className="h-3.5 w-3.5 text-foreground-muted" aria-hidden />
        <Badge variant="secondary" className="tabular-nums">
          Lv {preview.nextLevel}
        </Badge>
      </div>

      <div className="mt-3">
        <div
          className="h-2 overflow-hidden rounded-full bg-background-subtle"
          role="progressbar"
          aria-valuenow={preview.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progress to next level"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-fast"
            style={{ width: `${preview.progress}%` }}
          />
        </div>
        <Text size="caption" className="mt-2 tabular-nums text-foreground-muted">
          {preview.xpIntoLevel.toLocaleString()} / {preview.xpNeededForNext.toLocaleString()} XP
          {' · '}
          {preview.xpRemaining.toLocaleString()} XP remaining
        </Text>
      </div>

      {preview.nextBadge ? (
        <div className="mt-4">
          <Text size="caption" className="mb-2 font-semibold uppercase tracking-wide text-foreground-muted">
            Upcoming badge
          </Text>
          <LevelBadge badge={preview.nextBadge} unlocked={false} showDescription size="sm" />
        </div>
      ) : (
        <Text size="sm" className="mt-4 text-foreground-secondary">
          You hold every configured level badge — keep climbing for higher dynamic levels.
        </Text>
      )}
    </section>
  );
}
