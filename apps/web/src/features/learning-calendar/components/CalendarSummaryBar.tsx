import { Badge, Text, cn } from '@learnverse/ui';
import type { LearningCalendarTotals } from '@learnverse/types';
import { BookOpen, Brain, Code2, Flame, Zap } from 'lucide-react';

export interface CalendarSummaryBarProps {
  totals: LearningCalendarTotals;
  streakCurrent: number;
  streakLongest: number;
  className?: string;
}

export function CalendarSummaryBar({
  totals,
  streakCurrent,
  streakLongest,
  className,
}: CalendarSummaryBarProps) {
  const items = [
    { icon: Flame, label: 'Streak', value: `${streakCurrent}d`, hint: `Best ${streakLongest}` },
    { icon: BookOpen, label: 'Lessons', value: String(totals.lessonsCompleted) },
    { icon: Zap, label: 'XP', value: String(totals.xpEarned) },
    { icon: Brain, label: 'Quizzes', value: String(totals.quizzesTaken) },
    { icon: Code2, label: 'Practice', value: String(totals.practiceSessions) },
  ];

  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {items.map((item) => (
        <Badge
          key={item.label}
          variant="secondary"
          className="gap-1.5 px-3 py-1.5 text-caption font-semibold"
        >
          <item.icon className="h-3.5 w-3.5" aria-hidden />
          {item.label}: {item.value}
          {'hint' in item && item.hint ? (
            <Text size="caption" className="font-normal text-foreground-muted">
              · {item.hint}
            </Text>
          ) : null}
        </Badge>
      ))}
      <Badge variant="outline" className="px-3 py-1.5">
        {totals.activeDays} active days
      </Badge>
    </div>
  );
}
