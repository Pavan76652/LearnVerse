import { Badge, Button, Text, cn } from '@learnverse/ui';
import type { StreakSnapshot } from '@learnverse/types';
import { Snowflake } from 'lucide-react';
import { StreakCalendar } from './StreakCalendar';
import { StreakFlame } from './StreakFlame';
import { StreakProgress } from './StreakProgress';

export interface StreakEngineCardProps {
  streak: StreakSnapshot;
  onRecover?: () => void;
  recoverPending?: boolean;
  className?: string;
}

/**
 * Reusable streak board — daily/weekly/monthly, calendar, freeze/recovery hooks.
 * Not mounted on the dashboard by default (import where needed).
 */
export function StreakEngineCard({
  streak,
  onRecover,
  recoverPending,
  className,
}: StreakEngineCardProps) {
  return (
    <section
      className={cn(
        'relative overflow-hidden rounded-3xl border border-border/60 bg-surface/80 p-5 shadow-sm',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <StreakFlame active={streak.daily.current > 0 || streak.daily.activeToday} size="lg" />
          <div>
            <Text size="label" className="text-foreground-muted">
              Learning streak
            </Text>
            <div className="mt-0.5 flex items-end gap-2">
              <Text className="text-3xl font-bold tabular-nums tracking-tight">
                {streak.daily.current}
              </Text>
              <Text size="sm" className="pb-1 text-foreground-muted">
                days
              </Text>
            </div>
          </div>
        </div>
        <Badge variant="outline">Best {streak.longest}</Badge>
      </div>

      <div className="mt-5 space-y-3">
        <StreakProgress
          label="Weekly"
          current={streak.weekly.activeDays}
          target={streak.weekly.target}
          percent={streak.weekly.percent}
          tone="amber"
        />
        <StreakProgress
          label="Monthly"
          current={streak.monthly.activeDays}
          target={streak.monthly.target}
          percent={streak.monthly.percent}
          tone="sky"
        />
        <StreakProgress
          label="Next milestone"
          current={streak.milestone.current}
          target={streak.milestone.target}
          percent={streak.milestone.percent}
          tone="orange"
        />
      </div>

      <div className="mt-5">
        <Text size="caption" className="mb-2 font-semibold uppercase tracking-wide text-foreground-muted">
          Streak calendar
        </Text>
        <StreakCalendar days={streak.calendar} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {streak.freeze.enabled ? (
          <Badge variant="secondary" className="gap-1">
            <Snowflake className="h-3 w-3" aria-hidden />
            {streak.freeze.available} freezes
          </Badge>
        ) : (
          <Badge variant="outline" className="gap-1">
            <Snowflake className="h-3 w-3" aria-hidden /> Freeze soon
          </Badge>
        )}
        {streak.recovery.enabled && streak.recovery.eligible && onRecover ? (
          <Button size="sm" variant="secondary" onClick={onRecover} disabled={recoverPending}>
            Recover streak
          </Button>
        ) : null}
      </div>
    </section>
  );
}
