export type AnalyticsPeriod = 'daily' | 'weekly' | 'monthly';
export type AnalyticsRange = '7d' | '30d' | '90d' | '365d';
export type MasteryLevel = 'weak' | 'learning' | 'strong';
export type RecommendationType =
  | 'revision'
  | 'course'
  | 'lesson'
  | 'challenge'
  | 'ai_insight'
  | 'next_lesson'
  | 'practice_question'
  | 'project'
  | 'interview_question';

export interface ActivityTrendPoint {
  date: string;
  label: string;
  studyMinutes: number;
  lessonsCompleted: number;
  xpEarned: number;
  quizzesTaken: number;
  quizAccuracy: number;
  assignmentsSubmitted: number;
  assignmentAccuracy: number;
  projectsCompleted: number;
  active: boolean;
}

export interface CourseProgressItem {
  courseId: string;
  courseTitle: string;
  progressPct: number;
  status: string;
  lessonsCompleted: number;
  totalLessons: number;
  timeSpentMinutes: number;
  completedAt: string | null;
}

export interface LessonProgressItem {
  lessonId: string;
  lessonTitle: string;
  courseId: string;
  courseTitle: string;
  status: string;
  completionPct: number;
  timeSpentMinutes: number;
  completedAt: string | null;
}

export interface TopicSkillItem {
  topicId: string;
  topicTitle: string;
  courseId: string;
  courseTitle: string;
  attempts: number;
  avgScore: number;
  masteryLevel: MasteryLevel;
  lastAttemptAt: string | null;
}

export interface LearningRecommendationItem {
  id: string;
  type: RecommendationType;
  title: string;
  description: string;
  priority: number;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface StudentAnalytics {
  overview: {
    lessonProgressPct: number;
    courseProgressPct: number;
    totalStudyMinutes: number;
    streakCurrent: number;
    streakLongest: number;
    xpTotal: number;
    level: number;
    badgesEarned: number;
    achievementsUnlocked: number;
    quizAccuracy: number;
    assignmentAccuracy: number;
    projectsCompleted: number;
  };
  activity: {
    daily: ActivityTrendPoint[];
    weekly: ActivityTrendPoint[];
    monthly: ActivityTrendPoint[];
  };
  courseProgress: CourseProgressItem[];
  lessonProgress: LessonProgressItem[];
  weakTopics: TopicSkillItem[];
  strongTopics: TopicSkillItem[];
  revisionSuggestions: LearningRecommendationItem[];
  aiRecommendations: LearningRecommendationItem[];
  recentBadges: Array<{ id: string; title: string; tier: string; earnedAt: string }>;
  recentAchievements: Array<{ id: string; title: string; unlockedAt: string }>;
  xpTrend: Array<{ date: string; label: string; xp: number }>;
}

export interface AdminAnalyticsTrendPoint {
  date: string;
  label: string;
  activeUsers: number;
  studyMinutes: number;
  lessonsCompleted: number;
  xpAwarded: number;
  enrollments: number;
  quizAccuracy: number;
}

export interface AdminCourseAnalytics {
  courseId: string;
  courseTitle: string;
  enrollments: number;
  completions: number;
  completionRate: number;
  avgProgressPct: number;
  avgQuizScore: number;
}

export interface AdminLessonAnalytics {
  lessonId: string;
  lessonTitle: string;
  courseTitle: string | null;
  completions: number;
  avgCompletionPct: number;
  totalTimeMinutes: number;
}

export interface AdminLearningAnalytics {
  totals: {
    users: number;
    /** Distinct learners active today. */
    activeUsersToday: number;
    activeUsers7d: number;
    activeUsers30d: number;
    /** Accounts created within the selected range. */
    newRegistrations: number;
    /** Total (non-deleted) courses on the platform. */
    courses: number;
    /** Total lessons across all courses. */
    lessons: number;
    enrollments: number;
    completedCourses: number;
    completedLessons: number;
    /** Course completions as a percentage of enrollments. */
    completionRate: number;
    /** Average study minutes per active learner over the last 30 days. */
    avgStudyMinutesPerLearner: number;
    certificatesIssued: number;
    totalXpAwarded: number;
    averageQuizScore: number;
    averageAssignmentScore: number;
    totalStudyHours: number;
    avgStreak: number;
  };
  trends: {
    daily: AdminAnalyticsTrendPoint[];
    weekly: AdminAnalyticsTrendPoint[];
    monthly: AdminAnalyticsTrendPoint[];
  };
  topCourses: AdminCourseAnalytics[];
  topLessons: AdminLessonAnalytics[];
  topLearners: Array<{
    rank: number;
    userId: string;
    displayName: string;
    avatarUrl: string | null;
    xpTotal: number;
    level: number;
    streakCurrent: number;
    lessonsCompleted: number;
  }>;
  recentActivity: Array<{
    type: string;
    userId: string;
    displayName: string;
    description: string;
    createdAt: string;
  }>;
}

export type LearningCalendarView = 'month' | 'week';

export interface LearningCalendarDay {
  date: string;
  studyMinutes: number;
  lessonsCompleted: number;
  xpEarned: number;
  quizzesTaken: number;
  practiceSessions: number;
  active: boolean;
  /** Part of the learner's current daily streak window. */
  streakDay: boolean;
  intensity: number;
}

export interface LearningCalendarTotals {
  studyMinutes: number;
  lessonsCompleted: number;
  xpEarned: number;
  quizzesTaken: number;
  practiceSessions: number;
  activeDays: number;
}

export interface LearningCalendarResponse {
  view: LearningCalendarView;
  from: string;
  to: string;
  anchor: string;
  streakCurrent: number;
  streakLongest: number;
  days: LearningCalendarDay[];
  totals: LearningCalendarTotals;
}
