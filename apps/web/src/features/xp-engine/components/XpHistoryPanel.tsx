import type { XpSource, XpTransactionItem } from '@learnverse/types';
import { Badge, EmptyState, Skeleton, Text, cn } from '@learnverse/ui';
import { History, Sparkles } from 'lucide-react';

const SOURCE_LABEL: Record<XpSource, string> = {
  lesson_complete: 'Lesson',
  quiz_pass: 'Quiz',
  practice_challenge: 'Practice',
  daily_mission: 'Mission',
  assignment_submit: 'Assignment',
  project_complete: 'Project',
  course_complete: 'Course',
  streak_bonus: 'Streak',
  daily_reward: 'Daily reward',
  challenge_complete: 'Challenge',
  certificate_earned: 'Certificate',
  achievement_unlock: 'Achievement',
  playground_usage: 'Playground',
};

function formatWhen(iso: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

export interface XpHistoryPanelProps {
  items: XpTransactionItem[];
  loading?: boolean;
  className?: string;
  title?: string;
  limit?: number;
}

/** Scrollable XP ledger history. */
export function XpHistoryPanel({
  items,
  loading,
  className,
  title = 'XP History',
  limit = 12,
}: XpHistoryPanelProps) {
  const rows = items.slice(0, limit);

  return (
    <section
      className={cn(
        'rounded-lv-xl border border-border/70 bg-surface p-4 shadow-lv-sm',
        className,
      )}
      aria-label={title}
    >
      <div className="mb-3 flex items-center gap-2">
        <History className="h-4 w-4 text-foreground-muted" aria-hidden />
        <Text className="font-semibold text-foreground">{title}</Text>
      </div>

      {loading ? (
        <div className="space-y-2" aria-busy aria-label="Loading XP history">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} variant="rectangular" height={48} className="rounded-lv" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-5 w-5" aria-hidden />}
          title="No XP yet"
          description="Complete lessons, quizzes, missions, or playground runs to earn XP."
          className="min-h-32 border-0 bg-transparent py-6"
        />
      ) : (
        <ul className="space-y-2">
          {rows.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-3 rounded-lv border border-border/50 bg-background-subtle/40 px-3 py-2.5"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{SOURCE_LABEL[item.source] ?? item.source}</Badge>
                  <Text size="caption" className="text-foreground-muted">
                    <time dateTime={item.createdAt}>{formatWhen(item.createdAt)}</time>
                  </Text>
                </div>
                {item.description ? (
                  <Text size="sm" className="mt-1 text-foreground-secondary">
                    {item.description}
                  </Text>
                ) : null}
              </div>
              <Text className="shrink-0 font-semibold tabular-nums text-primary">
                +{item.amount}
              </Text>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
