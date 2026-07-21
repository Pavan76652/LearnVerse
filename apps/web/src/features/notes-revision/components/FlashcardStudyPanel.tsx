import { useState } from 'react';
import { Button, Card, CardContent, CardHeader, CardTitle, Text } from '@learnverse/ui';
import type { FlashcardDueItem } from '@learnverse/types';
import { useReviewFlashcard } from '../hooks/use-notes-revision';

export function FlashcardStudyPanel({ cards }: { cards: FlashcardDueItem[] }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const review = useReviewFlashcard();

  if (cards.length === 0) {
    return (
      <Text size="sm" className="text-foreground-muted">
        No flashcards due for review. Great job!
      </Text>
    );
  }

  const current = cards[index % cards.length]!;

  const handleReview = async (knewAnswer: boolean) => {
    await review.mutateAsync({ flashcardId: current.flashcardId, knewAnswer });
    setFlipped(false);
    setIndex((i) => i + 1);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Spaced repetition · {Math.min(index + 1, cards.length)}/{cards.length} due
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Text size="sm" className="text-foreground-muted">
          {current.setTitle}
          {current.lessonTitle ? ` · ${current.lessonTitle}` : ''}
        </Text>
        <button
          type="button"
          className="min-h-40 w-full rounded-lv-lg border border-border bg-background-subtle p-6 text-left lv-focus-ring"
          onClick={() => setFlipped((v) => !v)}
        >
          <Text size="label" className="mb-2 block text-foreground-muted">
            {flipped ? 'Answer' : 'Question'}
          </Text>
          <Text>{flipped ? current.back : current.front}</Text>
        </button>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void handleReview(false)} disabled={review.isPending}>
            Need practice
          </Button>
          <Button onClick={() => void handleReview(true)} disabled={review.isPending}>
            Got it
          </Button>
        </div>
        <Text size="sm" className="text-foreground-muted">
          Next review in ~{current.intervalDays} day(s) · EF {current.easeFactor.toFixed(1)}
        </Text>
      </CardContent>
    </Card>
  );
}
