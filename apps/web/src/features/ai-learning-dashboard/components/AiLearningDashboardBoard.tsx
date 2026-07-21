import { cn } from '@learnverse/ui';
import type { AiLearningDashboardData } from '../types';
import { AiAdviceCard } from './AiAdviceCard';
import { LearningInsightsCard } from './LearningInsightsCard';
import { RecommendedNextLessonCard } from './RecommendedNextLessonCard';
import { RecommendedRevisionCard } from './RecommendedRevisionCard';
import { StrongTopicsCard, WeakTopicsCard } from './TopicStrengthCards';
import { CodingTrendsCard, QuizTrendsCard } from './TrendCards';

export interface AiLearningDashboardBoardProps {
  data: AiLearningDashboardData;
  className?: string;
}

/**
 * Reusable AI Learning Dashboard board.
 * Presentational — pass stub or future live data through `data`.
 */
export function AiLearningDashboardBoard({ data, className }: AiLearningDashboardBoardProps) {
  return (
    <div className={cn('space-y-6', className)}>
      <LearningInsightsCard insights={data.insights} />

      <div className="grid gap-6 xl:grid-cols-5">
        <RecommendedNextLessonCard lesson={data.nextLesson} className="xl:col-span-3" />
        <RecommendedRevisionCard items={data.revision} className="xl:col-span-2" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <WeakTopicsCard topics={data.weakTopics} />
        <StrongTopicsCard topics={data.strongTopics} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <QuizTrendsCard series={data.quizTrends} />
        <CodingTrendsCard series={data.codingTrends} />
      </div>

      <AiAdviceCard advice={data.advice} />
    </div>
  );
}
