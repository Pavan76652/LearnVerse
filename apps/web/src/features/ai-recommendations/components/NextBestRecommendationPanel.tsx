import { Text } from '@learnverse/ui';
import type { AiRecommendationItem } from '@learnverse/types';
import { Sparkles } from 'lucide-react';
import { RecommendationCard, RecommendationCardList } from './RecommendationCard';

export interface NextBestRecommendationPanelProps {
  nextBest: AiRecommendationItem | null;
  recommendations: AiRecommendationItem[];
  onDismiss?: (id: string) => void;
  loading?: boolean;
}

/** Featured next-best activity plus supporting recommendation cards. */
export function NextBestRecommendationPanel({
  nextBest,
  recommendations,
  onDismiss,
}: NextBestRecommendationPanelProps) {
  const supporting = recommendations.filter((item) => {
    if (!nextBest) return true;
    if (item.metadata.id && nextBest.metadata.id) {
      return item.metadata.id !== nextBest.metadata.id;
    }
    return !(item.title === nextBest.title && item.type === nextBest.type);
  });

  return (
    <section className="space-y-4" aria-label="Recommended learning activities">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-primary" aria-hidden />
        <Text size="sm" className="font-semibold text-foreground">
          Recommended for you
        </Text>
      </div>

      {nextBest ? (
        <RecommendationCard
          item={nextBest}
          featured
          onDismiss={onDismiss}
          actionLabel="Continue learning"
        />
      ) : (
        <Text
          size="sm"
          className="rounded-2xl border border-dashed border-border p-5 text-center text-foreground-muted"
        >
          Start a lesson to unlock your next best activity.
        </Text>
      )}

      {supporting.length > 0 ? (
        <div className="space-y-2">
          <Text size="caption" className="font-semibold uppercase tracking-wide text-foreground-muted">
            More suggestions
          </Text>
          <RecommendationCardList items={supporting.slice(0, 5)} onDismiss={onDismiss} />
        </div>
      ) : null}
    </section>
  );
}
