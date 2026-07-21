import { Button, Container, Heading, Text, toast } from '@learnverse/ui';
import { RefreshCw } from 'lucide-react';
import { getApiErrorMessage } from '../../../lib/api-client';
import { PageErrorState, PageLoadingState } from '../../app-shell/PageStates';
import {
  RecommendationBoard,
  RecommendationBoardSkeleton,
} from '../components/recommendation-ui';
import {
  useDismissAiRecommendation,
  useNextBestRecommendations,
  useRecommendationEngine,
  useRefreshRecommendations,
} from '../hooks/use-ai-recommendations';

/**
 * Recommendations hub — focused V1 board.
 */
export function RecommendationsHubPage() {
  const { data, isLoading, isError, refetch } = useRecommendationEngine(true);
  const nextBestQuery = useNextBestRecommendations();
  const refresh = useRefreshRecommendations();
  const dismiss = useDismissAiRecommendation();

  const handleRefresh = async () => {
    try {
      await refresh.mutateAsync();
      await nextBestQuery.refetch();
      toast.success('Recommendations refreshed');
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const handleDismiss = async (id: string) => {
    try {
      await dismiss.mutateAsync(id);
      toast.success('Recommendation dismissed');
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  if (isLoading) {
    return <PageLoadingState label="Loading recommendations…" />;
  }

  if (isError || !data) {
    return (
      <PageErrorState
        title="Recommendations unavailable"
        message="We could not load recommendations. Check the API and try again."
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <Container className="space-y-8 py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-xl space-y-2">
          <Heading level={1} className="tracking-tight">
            For you
          </Heading>
          <Text className="text-foreground-muted">
            Continue learning, strengthen weak topics, and hit today’s goal.
          </Text>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => void handleRefresh()}
          disabled={refresh.isPending}
          className="gap-2"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden />
          Refresh
        </Button>
      </header>

      {nextBestQuery.isLoading && !nextBestQuery.data ? (
        <RecommendationBoardSkeleton />
      ) : (
        <RecommendationBoard
          profile={nextBestQuery.data?.profile ?? data.profile}
          recommendations={
            nextBestQuery.data?.recommendations?.length
              ? nextBestQuery.data.recommendations
              : data.recommendations
          }
          nextBest={nextBestQuery.data?.nextBest ?? null}
          onDismiss={(id) => void handleDismiss(id)}
        />
      )}
    </Container>
  );
}
