export type RecommendationCategory =
  | 'next_lesson'
  | 'revision'
  | 'practice_question'
  | 'project'
  | 'interview_question'
  | 'course'
  | 'lesson'
  | 'challenge'
  | 'ai_insight'
  | 'daily_goal';

/** Why a recommendation was produced — used by UI badges and future ranking. */
export type RecommendationReason =
  | 'weak_topic'
  | 'current_progress'
  | 'quiz_performance'
  | 'daily_goal'
  | 'incomplete_lesson'
  | 'recently_viewed';

/** Incomplete or recently visited lesson signal for the recommendation engine. */
export interface RecommendationLessonSignal {
  lessonId: string;
  lessonTitle: string;
  courseId: string;
  courseTitle: string;
  courseSlug: string;
  completionPct: number;
  lastVisitedAt: string | null;
}

export interface RecommendationDailyGoalSignal {
  progressLessons: number;
  targetLessons: number;
  progressMinutes: number;
  targetMinutes: number;
  completed: boolean;
}

export interface LearnerAnalysisProfile {
  completedLessons: number;
  inProgressCourses: number;
  averageQuizScore: number;
  averageAssignmentScore: number;
  projectsCompleted: number;
  totalStudyMinutes: number;
  streakCurrent: number;
  weakTopics: Array<{ topicId: string; title: string; courseTitle: string; avgScore: number }>;
  strongTopics: Array<{ topicId: string; title: string; courseTitle: string; avgScore: number }>;
  goals: Array<{ period: string; progressLessons: number; targetLessons: number; completed: boolean }>;
  recentActivityDays: number;
  /** Lessons started but not completed. */
  incompleteLessons: RecommendationLessonSignal[];
  /** Lessons ordered by lastVisitedAt (most recent first). */
  recentlyViewedLessons: RecommendationLessonSignal[];
  /** Today's daily goal, when one exists. */
  dailyGoal: RecommendationDailyGoalSignal | null;
}

export interface AiRecommendationItem {
  type: RecommendationCategory;
  title: string;
  description: string;
  priority: number;
  metadata: Record<string, unknown>;
  href?: string;
  /** Primary reason this recommendation was ranked. */
  reason?: RecommendationReason;
}

/** Heuristic next-best payload — no AI involved. */
export interface NextBestRecommendationResponse {
  nextBest: AiRecommendationItem | null;
  recommendations: AiRecommendationItem[];
  profile: LearnerAnalysisProfile;
  generatedAt: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  description: string;
  targetDate: string | null;
  status: 'pending' | 'in_progress' | 'completed';
  lessonId?: string | null;
  courseId?: string | null;
}

export interface LearningRoadmap {
  id: string;
  title: string;
  summary: string | null;
  milestones: RoadmapMilestone[];
  aiFeedback: string | null;
  generatedAt: string;
}

export interface StudyPlanItem {
  day: string;
  label: string;
  tasks: Array<{
    title: string;
    description: string;
    type: string;
    durationMinutes: number;
    lessonId?: string | null;
    courseId?: string | null;
  }>;
}

export interface StudyPlan {
  id: string;
  period: 'weekly' | 'monthly';
  title: string;
  items: StudyPlanItem[];
  startsAt: string;
  endsAt: string;
  generatedAt: string;
}

export interface StudentInsightItem {
  id: string;
  category: 'strength' | 'weakness' | 'habit' | 'goal' | 'feedback' | 'milestone';
  title: string;
  content: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface AiRecommendationEngineResponse {
  profile: LearnerAnalysisProfile;
  recommendations: AiRecommendationItem[];
  roadmap: LearningRoadmap | null;
  weeklyPlan: StudyPlan | null;
  monthlyPlan: StudyPlan | null;
  insights: StudentInsightItem[];
  aiFeedback: string;
}
