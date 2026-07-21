import { motion } from 'framer-motion';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Card,
  CardContent,
  Container,
  Heading,
  Skeleton,
  Text,
} from '@learnverse/ui';
import { Flame, Medal, Trophy } from 'lucide-react';
import { useLeaderboard } from '../../learning-progress/hooks/use-progress';

const rankStyles: Record<number, string> = {
  1: 'bg-warning/15 text-warning border-warning/30',
  2: 'bg-foreground-muted/10 text-foreground-secondary border-border',
  3: 'bg-primary/10 text-primary border-primary/30',
};

export function LeaderboardPage() {
  const { data, isLoading } = useLeaderboard();
  const entries = data ?? [];

  return (
    <Container className="space-y-8 py-8">
      <div>
        <Heading level={1}>Leaderboard</Heading>
        <Text className="mt-2 text-foreground-secondary">
          Top learners ranked by XP, level, and study streaks.
        </Text>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-lv" />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <Card className="border-border bg-surface">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <Trophy className="mb-4 h-12 w-12 text-foreground-muted" />
            <Text className="font-medium">Leaderboard is empty</Text>
            <Text size="sm" className="mt-1 text-foreground-muted">
              Complete lessons to earn XP and climb the ranks.
            </Text>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {entries.map((entry, index) => {
            const rankStyle = rankStyles[entry.rank];
            const initials = entry.displayName
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();

            return (
              <motion.div
                key={entry.userId}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04, duration: 0.25 }}
              >
                <Card
                  className={`border-border bg-surface ${
                    entry.rank <= 3 ? 'ring-1 ring-primary/10' : ''
                  }`}
                >
                  <CardContent className="flex items-center gap-4 p-4">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border font-bold ${
                        rankStyle ?? 'border-border bg-background text-foreground-muted'
                      }`}
                    >
                      {entry.rank <= 3 ? (
                        <Medal className="h-5 w-5" />
                      ) : (
                        `#${entry.rank}`
                      )}
                    </div>

                    <Avatar className="h-10 w-10">
                      {entry.avatarUrl ? (
                        <AvatarImage src={entry.avatarUrl} alt={entry.displayName} />
                      ) : null}
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1">
                      <Text className="truncate font-medium">{entry.displayName}</Text>
                      <div className="mt-1 flex flex-wrap gap-2">
                        <Badge variant="outline">Lv {entry.level}</Badge>
                        <Badge variant="secondary">
                          {entry.xpTotal.toLocaleString()} XP
                        </Badge>
                        {entry.streakCurrent > 0 ? (
                          <Badge variant="outline" className="gap-1">
                            <Flame className="h-3 w-3 text-warning" />
                            {entry.streakCurrent} day streak
                          </Badge>
                        ) : null}
                      </div>
                    </div>

                    {entry.rank === 1 ? (
                      <Trophy className="h-6 w-6 shrink-0 text-warning" />
                    ) : null}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </Container>
  );
}
