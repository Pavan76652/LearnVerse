export interface LearningInsightStat {
  id: string;
  label: string;
  value: number;
  suffix?: string;
  delta?: number;
  hint: string;
}

export interface TopicStrengthItem {
  id: string;
  title: string;
  courseTitle: string;
  score: number;
}

export interface RecommendedLessonStub {
  id: string;
  title: string;
  courseTitle: string;
  reason: string;
  completionPct: number;
  href: string;
  estimatedMinutes: number;
}

export interface RecommendedRevisionStub {
  id: string;
  title: string;
  description: string;
  topic: string;
  urgency: 'low' | 'medium' | 'high';
  href: string;
}

export interface TrendPoint {
  label: string;
  value: number;
}

export interface TrendSeries {
  id: string;
  title: string;
  description: string;
  unit: string;
  points: TrendPoint[];
  latestLabel: string;
}

export interface AiAdviceItem {
  id: string;
  title: string;
  body: string;
  tone: 'encourage' | 'focus' | 'practice' | 'revise';
}

export interface AiLearningDashboardData {
  generatedAt: string;
  insights: LearningInsightStat[];
  weakTopics: TopicStrengthItem[];
  strongTopics: TopicStrengthItem[];
  nextLesson: RecommendedLessonStub;
  revision: RecommendedRevisionStub[];
  quizTrends: TrendSeries;
  codingTrends: TrendSeries;
  advice: AiAdviceItem[];
}
