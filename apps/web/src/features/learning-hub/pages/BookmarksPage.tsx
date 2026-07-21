import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Heading,
  Text,
} from '@learnverse/ui';
import { Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BookmarksPanel } from '../../notes-revision/components/BookmarksPanel';
import { useRevisionHub } from '../../notes-revision/hooks/use-notes-revision';
import { PageErrorState, PageLoadingState } from '../../app-shell/PageStates';

export function BookmarksPage() {
  const { data, isLoading, isError, refetch } = useRevisionHub();

  if (isLoading) {
    return <PageLoadingState label="Loading bookmarks…" />;
  }

  if (isError) {
    return (
      <PageErrorState
        title="Could not load bookmarks"
        message="We could not load your bookmarks. Check your connection and try again."
        onRetry={() => void refetch()}
      />
    );
  }

  const bookmarks = data?.bookmarks ?? [];

  return (
    <Container className="space-y-8 py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Heading level={1}>Bookmarks</Heading>
          <Text className="mt-2 text-foreground-secondary">
            Saved topics and highlights from your lessons — jump back anytime.
          </Text>
        </div>
        <Link to="/learn/revision" className="lv-focus-ring rounded-lv text-body-sm text-primary hover:underline">
          Open revision hub →
        </Link>
      </div>

      <Card className="border-border bg-surface">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-primary" aria-hidden />
            Your bookmarks ({bookmarks.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <BookmarksPanel bookmarks={bookmarks} />
        </CardContent>
      </Card>
    </Container>
  );
}
