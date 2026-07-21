/** UTC day helpers for streak math. */

export function resolveStreakDayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function toUtcDayDate(date: Date | string): Date {
  if (typeof date === 'string') {
    return new Date(`${date.slice(0, 10)}T00:00:00.000Z`);
  }
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function diffUtcDays(later: Date | string, earlier: Date | string): number {
  const a = toUtcDayDate(later).getTime();
  const b = toUtcDayDate(earlier).getTime();
  return Math.floor((a - b) / 86400000);
}

export function addUtcDays(dayKey: string, days: number): string {
  const d = toUtcDayDate(dayKey);
  d.setUTCDate(d.getUTCDate() + days);
  return resolveStreakDayKey(d);
}

export function startOfUtcWeek(dayKey: string): string {
  const d = toUtcDayDate(dayKey);
  const dow = d.getUTCDay(); // 0 Sun … 6 Sat — use Monday-start ISO-ish
  const mondayOffset = dow === 0 ? -6 : 1 - dow;
  d.setUTCDate(d.getUTCDate() + mondayOffset);
  return resolveStreakDayKey(d);
}

export function startOfUtcMonth(dayKey: string): string {
  return `${dayKey.slice(0, 7)}-01`;
}

export function enumerateUtcDays(fromKey: string, toKeyInclusive: string): string[] {
  const out: string[] = [];
  let cursor = fromKey;
  while (cursor <= toKeyInclusive) {
    out.push(cursor);
    cursor = addUtcDays(cursor, 1);
  }
  return out;
}
