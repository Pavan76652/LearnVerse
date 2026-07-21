import { Skeleton, cn } from '@learnverse/ui';
import type {
  AiRecommendationItem,
  LearnerAnalysisProfile,
} from '@learnverse/types';
import { buildRecommendationUiModel } from '../../lib/recommendation-ui-model';
import { ContinueLearningSection } from './ContinueLearningSection';
import { RecommendedLessonSection } from './RecommendedLessonSection';
import {
  PracticeSuggestionsSection,
  ReviewSuggestionsSection,
} from './ReviewPracticeSections';
import { TodayGoalSection } from './TodayGoalSection';
import { WeakTopicsSection } from './WeakTopicsSection';

export interface RecommendationBoardProps {
  profile: LearnerAnalysisProfile;
  recommendations: AiRecommendationItem[];
  nextBest?: AiRecommendationItem | null;
  onDismiss?: (id: string) => void;
  className?: string;
}

/**
 * Reusable Recommendation UI board.
 * Sections: continue learning, weak topics, review, practice, today's goal, recommended lesson.
 */
export function RecommendationBoard({
  profile,
  recommendations,
  nextBest = null,
  onDismiss,
  className,
}: RecommendationBoardProps) {
  const model = buildRecommendationUiModel({ profile, recommendations, nextBest });

  return (
    <div className={cn('space-y-6', className)}>
      <div className="grid gap-6 xl:grid-cols-5">
        <RecommendedLessonSection
          item={model.recommendedLesson}
          onDismiss={onDismiss}
          className="xl:col-span-3"
        />
        <TodayGoalSection goal={model.todayGoal} className="xl:col-span-2" />
      </div>

      <ContinueLearningSection lessons={model.continueLearning} />

      <div className="grid gap-6 lg:grid-cols-2">
        <WeakTopicsSection topics={model.weakTopics} />
        <ReviewSuggestionsSection items={model.reviewSuggestions} onDismiss={onDismiss} />
      </div>

      <PracticeSuggestionsSection items={model.practiceSuggestions} onDismiss={onDismiss} />
    </div>
  );
}

export function RecommendationBoardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('space-y-5', className)} aria-busy aria-label="Loading recommendations">
      <div className="grid gap-5 xl:grid-cols-5">
        <Skeleton variant="rectangular" height={168} className="rounded-3xl xl:col-span-3" />
        <Skeleton variant="rectangular" height={168} className="rounded-3xl xl:col-span-2" />
      </div>
      <Skeleton variant="rectangular" height={180} className="rounded-3xl" />
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton variant="rectangular" height={200} className="rounded-3xl" />
        <Skeleton variant="rectangular" height={200} className="rounded-3xl" />
      </div>
      <Skeleton variant="rectangular" height={160} className="rounded-3xl" />
    </div>
  );
}
