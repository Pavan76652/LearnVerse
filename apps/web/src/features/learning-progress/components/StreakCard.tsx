import { Badge, Text } from '@learnverse/ui';

export function StreakCard({ current, longest }: { current: number; longest: number }) {
  return (
    <div className="rounded-lv border border-border p-4">
      <Text size="sm" className="text-foreground-muted">
        Learning streak
      </Text>
      <div className="mt-1 flex items-end gap-2">
        <Text className="text-3xl font-bold">{current}</Text>
        <Text size="sm" className="pb-1 text-foreground-muted">
          days
        </Text>
        <Badge variant="outline">Best: {longest}</Badge>
      </div>
    </div>
  );
}
