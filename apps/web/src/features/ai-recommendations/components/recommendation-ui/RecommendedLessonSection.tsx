import type { AiRecommendationItem } from '@learnverse/types';
import { BookMarked } from 'lucide-react';
import { RecommendationEmpty, RecommendationSection } from './RecommendationSection';
import { SuggestionCard } from './SuggestionCard';

export function RecommendedLessonSection({
  item,
  onDismiss,
  className,
}: {
  item: AiRecommendationItem | null;
  onDismiss?: (id: string) => void;
  className?: string;
}) {
  return (
    <RecommendationSection
      id="rec-recommended-lesson"
      title="Recommended lesson"
      description="The best next lesson for your progress"
      icon={BookMarked}
      className={className}
    >
      {item ? (
        <SuggestionCard
          item={item}
          variant="featured"
          onDismiss={onDismiss}
          actionLabel="Start lesson"
        />
      ) : (
        <RecommendationEmpty message="Complete a bit more learning to unlock a recommended lesson." />
      )}
    </RecommendationSection>
  );
}
