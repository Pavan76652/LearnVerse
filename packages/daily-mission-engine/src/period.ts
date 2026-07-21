/**
 * Daily reset architecture — UTC day period keys and reset timers.
 * Progress rows are always keyed by `periodKey`; a new day = a new board.
 */

import { getDailyMissionConfig } from './config.js';

/** UTC calendar day key: `YYYY-MM-DD`. */
export function resolveDailyMissionPeriodKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

/** Start of the UTC day for a period key. */
export function periodStartUtc(periodKey: string): Date {
  return new Date(`${periodKey}T00:00:00.000Z`);
}

/** Instant when the next board resets (next UTC midnight after this period). */
export function nextDailyMissionResetAt(
  periodKey: string = resolveDailyMissionPeriodKey(),
  resetHourUtc: number = getDailyMissionConfig().resetHourUtc,
): Date {
  const start = periodStartUtc(periodKey);
  const next = new Date(start);
  next.setUTCDate(next.getUTCDate() + 1);
  next.setUTCHours(resetHourUtc, 0, 0, 0);
  return next;
}

export function msUntilDailyMissionReset(
  now = new Date(),
  periodKey: string = resolveDailyMissionPeriodKey(now),
): number {
  return Math.max(0, nextDailyMissionResetAt(periodKey).getTime() - now.getTime());
}

export function isCurrentDailyMissionPeriod(
  periodKey: string,
  now = new Date(),
): boolean {
  return periodKey === resolveDailyMissionPeriodKey(now);
}
