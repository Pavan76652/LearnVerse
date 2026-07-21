import type { LearningCalendarDay } from '@learnverse/types';

export function shiftAnchor(anchor: string, view: 'month' | 'week', direction: -1 | 1): string {
  const date = new Date(`${anchor}T00:00:00.000Z`);
  if (view === 'week') {
    date.setUTCDate(date.getUTCDate() + direction * 7);
  } else {
    date.setUTCMonth(date.getUTCMonth() + direction);
  }
  return date.toISOString().slice(0, 10);
}

export function formatMonthLabel(from: string, to: string): string {
  const start = new Date(`${from}T00:00:00.000Z`);
  const end = new Date(`${to}T00:00:00.000Z`);
  const sameMonth =
    start.getUTCFullYear() === end.getUTCFullYear() && start.getUTCMonth() === end.getUTCMonth();
  if (sameMonth) {
    return start.toLocaleString(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  }
  return `${start.toLocaleString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' })} – ${end.toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}`;
}

export function weekdayLabels(): string[] {
  const base = new Date(Date.UTC(2024, 0, 1)); // Monday
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base);
    d.setUTCDate(base.getUTCDate() + i);
    return d.toLocaleString(undefined, { weekday: 'short', timeZone: 'UTC' });
  });
}

export function padMonthGrid(days: LearningCalendarDay[]): Array<LearningCalendarDay | null> {
  if (days.length === 0) return [];
  const first = new Date(`${days[0]!.date}T00:00:00.000Z`);
  const dow = first.getUTCDay();
  const leading = dow === 0 ? 6 : dow - 1;
  const cells: Array<LearningCalendarDay | null> = Array.from({ length: leading }, () => null);
  cells.push(...days);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function intensityClass(intensity: number, active: boolean): string {
  if (!active || intensity <= 0) {
    return 'bg-background-subtle text-foreground-muted dark:bg-white/5';
  }
  if (intensity === 1) return 'bg-sky-500/20 text-sky-700 dark:text-sky-300';
  if (intensity === 2) return 'bg-sky-500/35 text-sky-800 dark:text-sky-200';
  if (intensity === 3) return 'bg-emerald-500/40 text-emerald-900 dark:text-emerald-100';
  return 'bg-emerald-500/70 text-white dark:bg-emerald-400/60 dark:text-emerald-950';
}
