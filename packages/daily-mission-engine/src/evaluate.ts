import type {
  DailyMissionConfig,
  DailyMissionCriteriaType,
  DailyMissionDefinition,
  DailyMissionReward,
} from './config.js';
import { getDailyMissionConfig, getDailyMissionDefinition } from './config.js';
import {
  nextDailyMissionResetAt,
  resolveDailyMissionPeriodKey,
} from './period.js';

export interface DailyMissionProgress {
  current: number;
  target: number;
  percent: number;
  complete: boolean;
  criteriaType: DailyMissionCriteriaType;
}

export interface DailyMissionViewModel {
  code: string;
  title: string;
  description: string;
  icon: string;
  accent: string | null;
  progress: DailyMissionProgress;
  reward: DailyMissionReward;
  completed: boolean;
  completedAt: string | null;
  rewardGranted: boolean;
}

export interface DailyMissionBoardView {
  periodKey: string;
  resetsAt: string;
  missions: DailyMissionViewModel[];
  completedCount: number;
  totalCount: number;
  allComplete: boolean;
  overallPercent: number;
}

export interface DailyMissionProgressRecord {
  code: string;
  progress: number;
  target: number;
  completedAt?: string | null;
  rewardGrantedAt?: string | null;
}

export function calculateMissionProgress(
  current: number,
  target: number,
  criteriaType: DailyMissionCriteriaType,
): DailyMissionProgress {
  const safeTarget = Math.max(1, target);
  const safeCurrent = Math.max(0, current);
  const percent = Math.min(100, Math.round((safeCurrent / safeTarget) * 100));
  return {
    current: Math.min(safeCurrent, safeTarget),
    target: safeTarget,
    percent,
    complete: safeCurrent >= safeTarget,
    criteriaType,
  };
}

export function buildMissionViewModel(
  definition: DailyMissionDefinition,
  record?: Partial<DailyMissionProgressRecord> | null,
): DailyMissionViewModel {
  const current = record?.progress ?? 0;
  const target = record?.target ?? definition.criteria.threshold;
  const progress = calculateMissionProgress(current, target, definition.criteria.type);
  const completed = Boolean(record?.completedAt) || progress.complete;

  return {
    code: definition.code,
    title: definition.title,
    description: definition.description,
    icon: definition.icon,
    accent: definition.accent ?? null,
    progress,
    reward: { ...definition.reward },
    completed,
    completedAt: record?.completedAt ?? null,
    rewardGranted: Boolean(record?.rewardGrantedAt),
  };
}

export function buildDailyMissionBoard(
  records: DailyMissionProgressRecord[],
  options?: {
    periodKey?: string;
    now?: Date;
    config?: DailyMissionConfig;
  },
): DailyMissionBoardView {
  const config = options?.config ?? getDailyMissionConfig();
  const periodKey = options?.periodKey ?? resolveDailyMissionPeriodKey(options?.now);
  const byCode = new Map(records.map((item) => [item.code, item]));

  const missions = config.definitions.map((definition) =>
    buildMissionViewModel(definition, byCode.get(definition.code)),
  );

  const completedCount = missions.filter((item) => item.completed).length;
  const totalCount = missions.length;

  return {
    periodKey,
    resetsAt: nextDailyMissionResetAt(periodKey, config.resetHourUtc).toISOString(),
    missions,
    completedCount,
    totalCount,
    allComplete: totalCount > 0 && completedCount === totalCount,
    overallPercent:
      totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0,
  };
}

/** Pure apply: returns next progress + whether this delta newly completed the mission. */
export function applyMissionDelta(
  definition: DailyMissionDefinition,
  previous: { progress: number; completedAt?: string | null },
  amount: number,
): {
  progress: number;
  newlyCompleted: boolean;
  completedAt: string | null;
} {
  if (amount <= 0) {
    return {
      progress: previous.progress,
      newlyCompleted: false,
      completedAt: previous.completedAt ?? null,
    };
  }

  const next = previous.progress + amount;
  const wasComplete = Boolean(previous.completedAt) || previous.progress >= definition.criteria.threshold;
  const nowComplete = next >= definition.criteria.threshold;

  return {
    progress: next,
    newlyCompleted: !wasComplete && nowComplete,
    completedAt: wasComplete || nowComplete ? (previous.completedAt ?? new Date().toISOString()) : null,
  };
}

export function hydrateMissionDefinition(record: {
  code: string;
  title?: string;
  description?: string;
  icon?: string;
  target?: number;
}): DailyMissionDefinition {
  const fromCatalog = getDailyMissionDefinition(record.code);
  if (fromCatalog) {
    return {
      ...fromCatalog,
      criteria: {
        ...fromCatalog.criteria,
        threshold: record.target ?? fromCatalog.criteria.threshold,
      },
    };
  }

  return {
    code: record.code,
    title: record.title ?? record.code,
    description: record.description ?? '',
    icon: record.icon ?? 'zap',
    criteria: { type: 'xp', threshold: record.target ?? 1 },
    reward: { xp: 0, coins: 0 },
    sortOrder: 99,
  };
}
