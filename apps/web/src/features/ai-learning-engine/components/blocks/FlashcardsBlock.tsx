import { useState } from 'react';
import { Button, Card, CardContent, CardHeader, CardTitle, Text } from '@learnverse/ui';
import type { FlashcardSetItem } from '@learnverse/types';
import { getApiErrorMessage } from '../../../../lib/api-client';
import { useReviewFlashcard } from '../../../notes-revision/hooks/use-notes-revision';

export function FlashcardsBlock({ sets }: { sets: FlashcardSetItem[] }) {
  const cards = sets.flatMap((set) =>
    set.flashcards.map((card) => ({ ...card, setTitle: set.title })),
  );
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const review = useReviewFlashcard();

  if (cards.length === 0) {
    return <Text size="sm">No flashcards configured for this lesson.</Text>;
  }

  const current = cards[index % cards.length]!;

  const handleReview = async (knewAnswer: boolean) => {
    try {
      await review.mutateAsync({ flashcardId: current.id, knewAnswer });
      setFlipped(false);
      setIndex((prev) => prev + 1);
    } catch (error) {
      console.error(getApiErrorMessage(error));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Flashcards</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <button
          type="button"
          className="min-h-40 w-full rounded-lv-lg border border-border bg-background-subtle p-6 text-left lv-focus-ring"
          onClick={() => setFlipped((value) => !value)}
          aria-label={flipped ? 'Show question' : 'Reveal answer'}
        >
          <Text size="label" className="mb-2 block text-foreground-muted">
            {flipped ? 'Answer' : 'Question'} ({(index % cards.length) + 1}/{cards.length})
          </Text>
          <Text size="body">{flipped ? current.back : current.front}</Text>
        </button>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void handleReview(false)} disabled={review.isPending}>
            Need practice
          </Button>
          <Button onClick={() => void handleReview(true)} disabled={review.isPending}>
            Got it
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
