import { Text } from '@learnverse/ui';
import type { StudentStreakPoint, StudentTimePoint } from '@learnverse/types';

/** Visually hidden data table so chart series remain available to AT. */
export function ChartDataTable({
  caption,
  points,
  valueLabel = 'Minutes',
}: {
  caption: string;
  points: StudentTimePoint[];
  valueLabel?: string;
}) {
  if (points.length === 0) return null;
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Period</th>
          <th scope="col">{valueLabel}</th>
        </tr>
      </thead>
      <tbody>
        {points.map((point) => (
          <tr key={point.date}>
            <td>{point.label}</td>
            <td>{point.minutes}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function intensityLabel(day: StudentStreakPoint): string {
  if (!day.active) return 'inactive';
  if (day.studyMinutes >= 30) return `high activity, ${day.studyMinutes} minutes`;
  return `low activity, ${day.studyMinutes} minutes`;
}

/** Keyboard-accessible streak history with text alternatives (not color-only). */
export function StreakHeatline({ history }: { history: StudentStreakPoint[] }) {
  const activeDays = history.filter((day) => day.active).length;
  return (
    <div className="space-y-2">
      <div
        className="flex flex-wrap gap-1"
        role="list"
        aria-label={`Streak history: ${activeDays} active of ${history.length} days`}
      >
        {history.map((day) => {
          const intensity = !day.active
            ? 'inactive'
            : day.studyMinutes >= 30
              ? 'high'
              : 'low';
          return (
            <button
              key={day.date}
              type="button"
              role="listitem"
              title={`${day.date} — ${intensityLabel(day)}`}
              aria-label={`${day.date}: ${intensityLabel(day)}`}
              className={
                intensity === 'high'
                  ? 'h-3.5 w-3.5 rounded-sm bg-primary lv-focus-ring'
                  : intensity === 'low'
                    ? 'h-3.5 w-3.5 rounded-sm bg-primary/45 lv-focus-ring'
                    : 'h-3.5 w-3.5 rounded-sm bg-border/60 lv-focus-ring'
              }
            />
          );
        })}
      </div>
      <Text size="caption" className="text-foreground-muted">
        {activeDays} active · {history.length - activeDays} inactive · darker = 30+ min
      </Text>
    </div>
  );
}
