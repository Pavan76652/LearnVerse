import { Button, Card, CardContent, CardHeader, CardTitle, Text } from '@learnverse/ui';
import type { RevisionReminderItem } from '@learnverse/types';
import { Bell, BellOff } from 'lucide-react';
import { useDismissReminder, useDeleteReminder } from '../hooks/use-notes-revision';

const PERIOD_LABELS = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' } as const;

export function RemindersPanel({ reminders }: { reminders: RevisionReminderItem[] }) {
  const dismiss = useDismissReminder();
  const remove = useDeleteReminder();

  if (reminders.length === 0) {
    return (
      <Text size="sm" className="text-foreground-muted">
        No active reminders. Set daily, weekly, or monthly revision reminders.
      </Text>
    );
  }

  return (
    <div className="space-y-2">
      {reminders.map((item) => (
        <Card key={item.id} className={item.isDue ? 'border-warning' : ''}>
          <CardContent className="flex items-start justify-between gap-3 pt-4">
            <div>
              <div className="flex items-center gap-2">
                <Bell className={`h-4 w-4 ${item.isDue ? 'text-warning' : 'text-foreground-muted'}`} />
                <Text className="font-medium">{item.title}</Text>
                <span className="rounded-full bg-background-subtle px-2 py-0.5 text-caption">
                  {PERIOD_LABELS[item.period]}
                </span>
              </div>
              {item.message ? <Text size="sm" className="mt-1 text-foreground-muted">{item.message}</Text> : null}
              <Text size="sm" className="mt-1 text-foreground-muted">
                {item.lessonTitle ?? item.courseTitle ?? 'General revision'}
              </Text>
            </div>
            <div className="flex gap-1">
              {item.isDue ? (
                <Button size="sm" variant="outline" onClick={() => void dismiss.mutateAsync(item.id)}>
                  Done
                </Button>
              ) : null}
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => void remove.mutateAsync(item.id)}
                aria-label="Delete reminder"
              >
                <BellOff className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function RevisionHubStats({
  stats,
}: {
  stats: {
    totalNotes: number;
    totalBookmarks: number;
    totalHighlights: number;
    cardsDueToday: number;
    revisionStreak: number;
  };
}) {
  const items = [
    { label: 'Notes', value: stats.totalNotes },
    { label: 'Bookmarks', value: stats.totalBookmarks },
    { label: 'Highlights', value: stats.totalHighlights },
    { label: 'Cards due', value: stats.cardsDueToday },
    { label: 'Revision streak', value: stats.revisionStreak },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="pt-4">
            <Text size="sm" className="text-foreground-muted">
              {item.label}
            </Text>
            <Text className="text-2xl font-bold">{item.value}</Text>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
