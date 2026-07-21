export type ConfidenceLevel =
  | 'insufficient_data'
  | 'developing'
  | 'confident'
  | 'high';

export interface ConfidenceResult {
  score: number;
  level: ConfidenceLevel;
  sampleSize: number;
  successRate: number;
}

export type InferredLearningStyle =
  | 'hands_on'
  | 'assessment_driven'
  | 'guided'
  | 'balanced'
  | 'insufficient_data';

export interface LearningStyleResult {
  style: InferredLearningStyle;
  confidence: number;
}

export type TrendDirection =
  | 'improving'
  | 'stable'
  | 'declining'
  | 'insufficient_data';

export interface ImprovementResult {
  direction: TrendDirection;
  delta: number;
  previousAccuracy: number | null;
  recentAccuracy: number | null;
  sampleSize: number;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, value));
}

/**
 * Confidence uses a neutral Bayesian prior so one successful attempt cannot
 * produce a misleading 100. The raw rate and sample size remain available.
 */
export function calculateConfidence(successRate: number, sampleSize: number): ConfidenceResult {
  if (sampleSize <= 0) {
    return { score: 0, level: 'insufficient_data', sampleSize: 0, successRate: 0 };
  }

  const safeRate = clampPercent(successRate);
  const priorStrength = 5;
  const score = round1((safeRate * sampleSize + 50 * priorStrength) / (sampleSize + priorStrength));
  const level: ConfidenceLevel =
    score >= 80 ? 'high' : score >= 60 ? 'confident' : 'developing';

  return { score, level, sampleSize, successRate: round1(safeRate) };
}

/**
 * Infer preference from behavior only. It deliberately returns
 * `insufficient_data` until there are enough signals instead of guessing.
 */
export function inferLearningStyle(input: {
  guidedLessons: number;
  codingAndPracticeAttempts: number;
  quizAttempts: number;
}): LearningStyleResult {
  const entries = [
    ['guided', Math.max(0, input.guidedLessons)],
    ['hands_on', Math.max(0, input.codingAndPracticeAttempts)],
    ['assessment_driven', Math.max(0, input.quizAttempts)],
  ] as const;
  const total = entries.reduce((sum, [, count]) => sum + count, 0);

  if (total < 5) return { style: 'insufficient_data', confidence: 0 };

  const sorted = [...entries].sort((a, b) => b[1] - a[1]);
  const first = sorted[0]!;
  const second = sorted[1]!;
  const share = first[1] / total;
  const dominant = share >= 0.5 && first[1] >= second[1] * 1.25;

  return {
    style: dominant ? first[0] : 'balanced',
    confidence: round1((dominant ? share : 1 - share) * 100),
  };
}

/**
 * Compare older and newer halves of a chronological accuracy sequence.
 * Four samples are required to avoid presenting noise as improvement.
 */
export function calculateImprovement(scores: number[]): ImprovementResult {
  const safeScores = scores.filter(Number.isFinite).map(clampPercent);
  if (safeScores.length < 4) {
    return {
      direction: 'insufficient_data',
      delta: 0,
      previousAccuracy: null,
      recentAccuracy: null,
      sampleSize: safeScores.length,
    };
  }

  const midpoint = Math.floor(safeScores.length / 2);
  const previous = safeScores.slice(0, midpoint);
  const recent = safeScores.slice(midpoint);
  const average = (values: number[]) =>
    values.reduce((sum, value) => sum + value, 0) / values.length;
  const previousAccuracy = round1(average(previous));
  const recentAccuracy = round1(average(recent));
  const delta = round1(recentAccuracy - previousAccuracy);
  const direction: TrendDirection =
    delta >= 5 ? 'improving' : delta <= -5 ? 'declining' : 'stable';

  return {
    direction,
    delta,
    previousAccuracy,
    recentAccuracy,
    sampleSize: safeScores.length,
  };
}
