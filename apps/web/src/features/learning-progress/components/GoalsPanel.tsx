import type { UserGoalItem } from '@learnverse/types';
import { Card, CardContent, CardHeader, CardTitle, ProgressBar, Text } from '@learnverse/ui';

export function GoalsPanel({ goals }: { goals: UserGoalItem[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Goals</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {goals.length === 0 ? (
          <Text size="sm" className="text-foreground-muted">
            No active goals yet.
          </Text>
        ) : (
          goals.map((goal) => (
            <div key={goal.id} className="space-y-2 rounded-lv border p-3">
              <div className="flex items-center justify-between">
                <Text className="font-medium capitalize">
                  {goal.period} · {goal.periodKey}
                </Text>
                {goal.completed ? (
                  <Text size="sm" className="text-success">
                    Completed
                  </Text>
                ) : null}
              </div>
              <ProgressBar
                label="Lessons"
                value={Math.min(100, (goal.progressLessons / goal.targetLessons) * 100)}
                showValue
              />
              <ProgressBar
                label="Study minutes"
                value={Math.min(100, (goal.progressMinutes / goal.targetMinutes) * 100)}
                showValue
              />
              <ProgressBar
                label="XP"
                value={Math.min(100, (goal.progressXp / goal.targetXp) * 100)}
                showValue
              />
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
