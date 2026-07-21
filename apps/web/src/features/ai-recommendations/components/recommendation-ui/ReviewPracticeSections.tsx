import type { AiRecommendationItem } from '@learnverse/types';
import { Brain, Dumbbell } from 'lucide-react';
import { RecommendationSection } from './RecommendationSection';
import { SuggestionCardGrid } from './SuggestionCard';

export function ReviewSuggestionsSection({
  items,
  onDismiss,
  className,
}: {
  items: AiRecommendationItem[];
  onDismiss?: (id: string) => void;
  className?: string;
}) {
  return (
    <RecommendationSection
      id="rec-review"
      title="Review suggestions"
      description="Revisit topics before they fade"
      icon={Brain}
      className={className}
    >
      <SuggestionCardGrid
        items={items}
        onDismiss={onDismiss}
        emptyMessage="No review suggestions right now."
        actionLabel="Review"
        columns={1}
      />
    </RecommendationSection>
  );
}

export function PracticeSuggestionsSection({
  items,
  onDismiss,
  className,
}: {
  items: AiRecommendationItem[];
  onDismiss?: (id: string) => void;
  className?: string;
}) {
  return (
    <RecommendationSection
      id="rec-practice"
      title="Practice suggestions"
      description="Short drills to build confidence"
      icon={Dumbbell}
      className={className}
    >
      <SuggestionCardGrid
        items={items}
        onDismiss={onDismiss}
        emptyMessage="No practice suggestions yet — finish a quiz or challenge first."
        actionLabel="Practice"
        columns={1}
      />
    </RecommendationSection>
  );
}
