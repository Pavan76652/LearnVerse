import type { StreakConfig } from './config.js';
import { getStreakConfig } from './config.js';
import {
  addUtcDays,
  diffUtcDays,
  enumerateUtcDays,
  resolveStreakDayKey,
  startOfUtcMonth,
  startOfUtcWeek,
  toUtcDayDate,
} from './period.js';

export type StreakDayStatus = 'active' | 'missed' | 'frozen' | 'today' | 'future' | 'empty';

export interface StreakCalendarDay {
  date: string;
  status: StreakDayStatus;
  inCurrentStreak: boolean;
  missed: boolean;
}

export interface DailyStreakState {
  current: number;
  longest: number;
  lastActiveDate: string | null;
  activeToday: boolean;
}

export interface PeriodStreakState {
  current: number;
  activeDays: number;
  target: number;
  percent: number;
}

export interface StreakFreezeState {
  enabled: boolean;
  available: number;
  activeUntil: string | null;
}

export interface StreakRecoveryState {
  eligible: boolean;
  missedDate: string | null;
  windowDays: number;
  enabled: boolean;
}

export interface StreakMilestoneState {
  next: number | null;
  current: number;
  target: number;
  percent: number;
  justReached: number | null;
}

export interface StreakSnapshot {
  daily: DailyStreakState;
  weekly: PeriodStreakState;
  monthly: PeriodStreakState;
  longest: number;
  freeze: StreakFreezeState;
  recovery: StreakRecoveryState;
  calendar: StreakCalendarDay[];
  milestone: StreakMilestoneState;
}

export interface DailyStreakTickInput {
  streakCurrent: number;
  streakLongest: number;
  lastActiveDate: string | null;
  /** ISO date or Date for "today" */
  today?: Date | string;
  /** Frozen day keys that bridge gaps (future). */
  frozenDays?: string[];
}

export interface DailyStreakTickResult {
  streakCurrent: number;
  streakLongest: number;
  lastActiveDate: string;
  changed: boolean;
  continued: boolean;
  reset: boolean;
  increased: boolean;
}

/** Pure daily streak tick — same-day no-op, +1 continue, gap reset (freeze-aware). */
export function applyDailyStreakTick(
  input: DailyStreakTickInput,
  config: StreakConfig = getStreakConfig(),
): DailyStreakTickResult {
  const todayKey = resolveStreakDayKey(
    typeof input.today === 'string' ? toUtcDayDate(input.today) : (input.today ?? new Date()),
  );
  const last = input.lastActiveDate?.slice(0, 10) ?? null;

  if (!last) {
    return {
      streakCurrent: 1,
      streakLongest: Math.max(input.streakLongest, 1),
      lastActiveDate: todayKey,
      changed: true,
      continued: false,
      reset: false,
      increased: true,
    };
  }

  const diff = diffUtcDays(todayKey, last);
  if (diff === 0) {
    return {
      streakCurrent: input.streakCurrent,
      streakLongest: input.streakLongest,
      lastActiveDate: last,
      changed: false,
      continued: false,
      reset: false,
      increased: false,
    };
  }

  if (diff === 1) {
    const next = input.streakCurrent + 1;
    return {
      streakCurrent: next,
      streakLongest: Math.max(input.streakLongest, next),
      lastActiveDate: todayKey,
      changed: true,
      continued: true,
      reset: false,
      increased: true,
    };
  }

  // Gap: check if freezes bridge every missed day (future architecture).
  const frozen = new Set(input.frozenDays ?? []);
  if (config.freeze.enabled && diff > 1) {
    let bridged = true;
    for (let i = 1; i < diff; i += 1) {
      const gapDay = addUtcDays(last, i);
      if (!frozen.has(gapDay)) {
        bridged = false;
        break;
      }
    }
    if (bridged) {
      const next = input.streakCurrent + 1;
      return {
        streakCurrent: next,
        streakLongest: Math.max(input.streakLongest, next),
        lastActiveDate: todayKey,
        changed: true,
        continued: true,
        reset: false,
        increased: true,
      };
    }
  }

  return {
    streakCurrent: 1,
    streakLongest: Math.max(input.streakLongest, 1),
    lastActiveDate: todayKey,
    changed: true,
    continued: false,
    reset: true,
    increased: false,
  };
}

export function evaluateRecovery(
  lastActiveDate: string | null,
  now: Date | string = new Date(),
  config: StreakConfig = getStreakConfig(),
): StreakRecoveryState {
  const todayKey = resolveStreakDayKey(typeof now === 'string' ? toUtcDayDate(now) : now);
  if (!config.recovery.enabled || !lastActiveDate) {
    return {
      eligible: false,
      missedDate: null,
      windowDays: config.recovery.windowDays,
      enabled: config.recovery.enabled,
    };
  }

  const last = lastActiveDate.slice(0, 10);
  const diff = diffUtcDays(todayKey, last);
  const missedDate = diff > 1 ? addUtcDays(last, 1) : null;
  const eligible = diff > 1 && diff <= config.recovery.windowDays + 1;

  return {
    eligible,
    missedDate,
    windowDays: config.recovery.windowDays,
    enabled: config.recovery.enabled,
  };
}

/** Apply a recovery: set last active to yesterday and restore streak count. */
export function applyStreakRecovery(input: {
  restoredCurrent: number;
  streakLongest: number;
  missedDate: string;
  today?: Date | string;
}): DailyStreakTickResult {
  const todayKey = resolveStreakDayKey(
    typeof input.today === 'string' ? toUtcDayDate(input.today) : (input.today ?? new Date()),
  );
  const restored = Math.max(1, input.restoredCurrent);
  return {
    streakCurrent: restored + 1,
    streakLongest: Math.max(input.streakLongest, restored + 1),
    lastActiveDate: todayKey,
    changed: true,
    continued: true,
    reset: false,
    increased: true,
  };
}

export function countActiveDaysInRange(
  activeDates: Set<string> | string[],
  fromKey: string,
  toKey: string,
): number {
  const set = activeDates instanceof Set ? activeDates : new Set(activeDates);
  return enumerateUtcDays(fromKey, toKey).filter((d) => set.has(d)).length;
}

export function calculateWeeklyStreak(
  activeDates: Set<string> | string[],
  now: Date | string = new Date(),
  config: StreakConfig = getStreakConfig(),
): PeriodStreakState {
  const set = activeDates instanceof Set ? activeDates : new Set(activeDates);
  const todayKey = resolveStreakDayKey(typeof now === 'string' ? toUtcDayDate(now) : now);
  const thisWeekStart = startOfUtcWeek(todayKey);
  const thisWeekEnd = todayKey;
  const activeDays = countActiveDaysInRange(set, thisWeekStart, thisWeekEnd);
  const target = Math.max(1, config.weeklyActiveDaysTarget);

  let current = 0;
  let weekStart = thisWeekStart;
  for (let i = 0; i < 52; i += 1) {
    const weekEnd = addUtcDays(weekStart, 6);
    const end = weekEnd < todayKey ? weekEnd : todayKey;
    const days = countActiveDaysInRange(set, weekStart, end);
    if (days >= target) {
      current += 1;
    } else {
      break;
    }
    weekStart = addUtcDays(weekStart, -7);
  }

  return {
    current,
    activeDays,
    target,
    percent: Math.min(100, Math.round((activeDays / target) * 100)),
  };
}

export function calculateMonthlyStreak(
  activeDates: Set<string> | string[],
  now: Date | string = new Date(),
  config: StreakConfig = getStreakConfig(),
): PeriodStreakState {
  const set = activeDates instanceof Set ? activeDates : new Set(activeDates);
  const todayKey = resolveStreakDayKey(typeof now === 'string' ? toUtcDayDate(now) : now);
  const monthStart = startOfUtcMonth(todayKey);
  const activeDays = countActiveDaysInRange(set, monthStart, todayKey);
  const target = Math.max(1, config.monthlyActiveDaysTarget);

  let current = 0;
  let cursor = monthStart;
  for (let i = 0; i < 24; i += 1) {
    const year = Number(cursor.slice(0, 4));
    const month = Number(cursor.slice(5, 7));
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;
    const monthEnd = addUtcDays(
      `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`,
      -1,
    );
    const end = cursor === monthStart ? todayKey : monthEnd;
    const days = countActiveDaysInRange(set, cursor, end);
    if (cursor === monthStart) {
      if (days >= target) current += 1;
      else break;
    } else if (days >= target) {
      current += 1;
    } else {
      break;
    }
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    cursor = `${prevYear}-${String(prevMonth).padStart(2, '0')}-01`;
  }

  return {
    current,
    activeDays,
    target,
    percent: Math.min(100, Math.round((activeDays / target) * 100)),
  };
}

export function buildStreakCalendar(
  activeDates: Set<string> | string[],
  options?: {
    days?: number;
    now?: Date | string;
    dailyCurrent?: number;
    frozenDays?: string[];
    config?: StreakConfig;
  },
): StreakCalendarDay[] {
  const config = options?.config ?? getStreakConfig();
  const set = activeDates instanceof Set ? activeDates : new Set(activeDates);
  const frozen = new Set(options?.frozenDays ?? []);
  const todayKey = resolveStreakDayKey(
    typeof options?.now === 'string' ? toUtcDayDate(options.now) : (options?.now ?? new Date()),
  );
  const length = options?.days ?? config.calendarDays;
  const startKey = addUtcDays(todayKey, -(length - 1));
  const dailyCurrent = options?.dailyCurrent ?? 0;

  return enumerateUtcDays(startKey, todayKey).map((date) => {
    const isToday = date === todayKey;
    const isActive = set.has(date);
    const isFrozen = frozen.has(date);
    const daysFromEnd = diffUtcDays(todayKey, date);
    const inCurrentStreak = dailyCurrent > 0 && daysFromEnd < dailyCurrent && (isActive || isFrozen);

    let status: StreakDayStatus;
    if (date > todayKey) status = 'future';
    else if (isFrozen) status = 'frozen';
    else if (isActive) status = isToday ? 'today' : 'active';
    else if (isToday) status = 'today';
    else if (daysFromEnd < dailyCurrent + 3) status = 'missed';
    else status = 'empty';

    return {
      date,
      status,
      inCurrentStreak,
      missed: status === 'missed',
    };
  });
}

export function resolveMilestone(
  currentDaily: number,
  previousDaily?: number,
  config: StreakConfig = getStreakConfig(),
): StreakMilestoneState {
  const next = config.milestones.find((m) => m > currentDaily) ?? null;
  const justReached =
    previousDaily != null
      ? (config.milestones.find((m) => m > previousDaily && m <= currentDaily) ?? null)
      : null;
  const target = next ?? config.milestones[config.milestones.length - 1] ?? currentDaily;
  const percent = Math.min(100, Math.round((currentDaily / Math.max(1, target)) * 100));
  return {
    next,
    current: currentDaily,
    target,
    percent,
    justReached,
  };
}

export function buildStreakSnapshot(input: {
  streakCurrent: number;
  streakLongest: number;
  lastActiveDate: string | null;
  activeDates: string[];
  freezeAvailable?: number;
  freezeActiveUntil?: string | null;
  frozenDays?: string[];
  now?: Date | string;
  config?: StreakConfig;
}): StreakSnapshot {
  const config = input.config ?? getStreakConfig();
  const now = input.now ?? new Date();
  const todayKey = resolveStreakDayKey(typeof now === 'string' ? toUtcDayDate(now) : now);
  const activeSet = new Set(input.activeDates.map((d) => d.slice(0, 10)));
  const activeToday = activeSet.has(todayKey) || input.lastActiveDate?.slice(0, 10) === todayKey;

  return {
    daily: {
      current: input.streakCurrent,
      longest: input.streakLongest,
      lastActiveDate: input.lastActiveDate,
      activeToday,
    },
    weekly: calculateWeeklyStreak(activeSet, now, config),
    monthly: calculateMonthlyStreak(activeSet, now, config),
    longest: input.streakLongest,
    freeze: {
      enabled: config.freeze.enabled,
      available: input.freezeAvailable ?? 0,
      activeUntil: input.freezeActiveUntil ?? null,
    },
    recovery: evaluateRecovery(input.lastActiveDate, now, config),
    calendar: buildStreakCalendar(activeSet, {
      days: config.calendarDays,
      now,
      dailyCurrent: input.streakCurrent,
      frozenDays: input.frozenDays,
      config,
    }),
    milestone: resolveMilestone(input.streakCurrent, undefined, config),
  };
}
