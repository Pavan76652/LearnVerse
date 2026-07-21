import type { AnalyticsRange } from './learning-analytics.js';

/** Sort options supported by the admin student list. */
export type StudentIntelligenceSort = 'recent' | 'study_time' | 'streak' | 'lessons';

/** Query contract for `GET /student-intelligence/students`. */
export interface StudentIntelligenceListQuery {
  page?: number;
  limit?: number;
  search?: string;
  sort?: StudentIntelligenceSort;
}

/** Core per-student learning metrics, reused by list rows and the detail view. */
export interface StudentLearningMetrics {
  /** Lifetime study minutes across all lessons. */
  totalStudyMinutes: number;
  /** Study minutes recorded today (UTC). */
  dailyStudyMinutes: number;
  /** Study minutes recorded in the current ISO week (Mon–Sun, UTC). */
  weeklyStudyMinutes: number;
  currentLessonId: string | null;
  currentLessonTitle: string | null;
  completedLessons: number;
  quizAttempts: number;
  /** Average quiz score (0–100) across all attempts. */
  quizAccuracy: number;
  /** Saved playground sessions. */
  playgroundSessions: number;
  /** Code executions across playground and lesson runners. */
  playgroundRuns: number;
  /** Assignment + project + assessment submissions. */
  practiceAttempts: number;
  streakCurrent: number;
  streakLongest: number;
  lastActiveAt: string | null;
}

/** One row in the admin student intelligence table. */
export interface StudentIntelligenceListItem extends StudentLearningMetrics {
  userId: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  joinedAt: string;
}

export interface StudentIntelligenceListResult {
  items: StudentIntelligenceListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** A single point in a study-time trend series. */
export interface StudentTimePoint {
  date: string;
  label: string;
  minutes: number;
}

/** One day in a student's streak history. */
export interface StudentStreakPoint {
  date: string;
  active: boolean;
  studyMinutes: number;
}

/** Full per-student intelligence payload for the admin detail view. */
export interface StudentIntelligenceDetail {
  student: {
    userId: string;
    displayName: string;
    email: string;
    avatarUrl: string | null;
    joinedAt: string;
    lastLoginAt: string | null;
  };
  metrics: StudentLearningMetrics;
  range: AnalyticsRange;
  dailyTime: StudentTimePoint[];
  weeklyTime: StudentTimePoint[];
  streakHistory: StudentStreakPoint[];
  recentQuizAttempts: Array<{
    id: string;
    lessonTitle: string;
    score: number;
    attemptedAt: string;
  }>;
  recentPlaygroundRuns: Array<{
    id: string;
    language: string;
    exitCode: number | null;
    durationMs: number;
    createdAt: string;
  }>;
}

/** Cohort-level KPIs for the admin intelligence overview. */
export interface StudentIntelligenceOverview {
  totalStudents: number;
  activeToday: number;
  active7d: number;
  /** Students with prior activity but none in the last 7 days. */
  inactive7d: number;
  totalStudyHours: number;
  avgDailyMinutes: number;
  avgQuizAccuracy: number;
  totalQuizAttempts: number;
  totalPlaygroundRuns: number;
  totalPracticeAttempts: number;
  avgStreak: number;
}

export type LearningConfidenceLevel =
  | 'insufficient_data'
  | 'developing'
  | 'confident'
  | 'high';

export interface LearningConfidence {
  /** Evidence-weighted score from 0–100. */
  score: number;
  level: LearningConfidenceLevel;
  sampleSize: number;
  /** Raw success/accuracy rate before evidence weighting. */
  successRate: number;
}

export type PreferredLearningStyle =
  | 'hands_on'
  | 'assessment_driven'
  | 'guided'
  | 'balanced'
  | 'insufficient_data';

export interface LearningStyleProfile {
  style: PreferredLearningStyle;
  /** Confidence in the behavioral inference, from 0–100. */
  confidence: number;
  source: 'behavioral_inference';
  evidence: {
    guidedLessons: number;
    codingAndPracticeAttempts: number;
    quizAttempts: number;
  };
}

export interface LearningProfileTopic {
  topicId: string;
  title: string;
  courseId: string;
  courseTitle: string;
  attempts: number;
  accuracy: number;
  lastAttemptAt: string | null;
}

export interface LearningAccuracyPoint {
  date: string;
  label: string;
  attempts: number;
  accuracy: number;
}

export type ImprovementDirection =
  | 'improving'
  | 'stable'
  | 'declining'
  | 'insufficient_data';

export interface LearningImprovementTrend {
  direction: ImprovementDirection;
  /** Recent accuracy minus previous accuracy, in percentage points. */
  delta: number;
  previousAccuracy: number | null;
  recentAccuracy: number | null;
  sampleSize: number;
}

/**
 * Versioned, recommendation-ready feature vector. Future recommendation
 * engines can consume this without depending on Prisma or UI models.
 */
export interface LearningProfileAiContext {
  schemaVersion: 1;
  generatedAt: string;
  userId: string;
  signals: {
    strongTopicIds: string[];
    weakTopicIds: string[];
    averageLessonCompletionMinutes: number;
    codingConfidence: number;
    quizConfidence: number;
    preferredLearningStyle: PreferredLearningStyle;
    accuracyTrend: number[];
    improvementDirection: ImprovementDirection;
    improvementDelta: number;
  };
}

/** Dynamic learning profile computed from observable learning behavior. */
export interface StudentLearningProfile {
  userId: string;
  /**
   * Trend window for `accuracyTrend` only.
   * Topic mastery, confidence scores, preferred style, and improvement
   * samples are lifetime signals (not limited to this window).
   */
  range: AnalyticsRange;
  generatedAt: string;
  strongTopics: LearningProfileTopic[];
  weakTopics: LearningProfileTopic[];
  averageLessonCompletionMinutes: number;
  completedLessonSampleSize: number;
  codingConfidence: LearningConfidence;
  quizConfidence: LearningConfidence;
  preferredLearningStyle: LearningStyleProfile;
  accuracyTrend: LearningAccuracyPoint[];
  improvementTrend: LearningImprovementTrend;
  aiContext: LearningProfileAiContext;
}
