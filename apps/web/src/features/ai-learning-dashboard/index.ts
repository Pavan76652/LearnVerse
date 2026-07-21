export type {
  AiAdviceItem,
  AiLearningDashboardData,
  LearningInsightStat,
  RecommendedLessonStub,
  RecommendedRevisionStub,
  TopicStrengthItem,
  TrendPoint,
  TrendSeries,
} from './types';
export { getStubAiLearningDashboard } from './data/stub-dashboard';
export { AiLearningDashboardBoard } from './components/AiLearningDashboardBoard';
export { DashboardShellCard } from './components/DashboardShellCard';
export { LearningInsightsCard } from './components/LearningInsightsCard';
export { WeakTopicsCard, StrongTopicsCard } from './components/TopicStrengthCards';
export { RecommendedNextLessonCard } from './components/RecommendedNextLessonCard';
export { RecommendedRevisionCard } from './components/RecommendedRevisionCard';
export { QuizTrendsCard, CodingTrendsCard } from './components/TrendCards';
export { AiAdviceCard } from './components/AiAdviceCard';
export { AiLearningDashboardPage } from './pages/AiLearningDashboardPage';
