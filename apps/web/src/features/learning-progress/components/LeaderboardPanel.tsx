import type { LeaderboardEntry } from '@learnverse/types';
import { Card, CardContent, CardHeader, CardTitle, Text } from '@learnverse/ui';

export function LeaderboardPanel({ entries }: { entries: LeaderboardEntry[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Leaderboard</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {entries.map((entry) => (
          <div key={entry.userId} className="flex items-center justify-between rounded-lv border px-3 py-2">
            <div className="flex items-center gap-3">
              <Text className="w-6 font-semibold text-foreground-muted">#{entry.rank}</Text>
              <Text>{entry.displayName}</Text>
            </div>
            <Text size="sm" className="text-foreground-muted">
              Lv {entry.level} · {entry.xpTotal.toLocaleString()} XP
            </Text>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
