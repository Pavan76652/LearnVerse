import { Button, Input, Text, cn } from '@learnverse/ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Lightbulb, RotateCcw, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { InteractionShell } from './InteractionShell';
import { ActivityConfigEmpty } from './InteractionStates';
import {
  answersMatch,
  choiceSelectionCorrect,
  ratioProgress,
  shuffleStable,
} from './interaction-utils';
import type { MatchItemsBlock, PracticeWidgetBlock } from './types';

export function MatchItems({
  block,
  onProgress,
}: {
  block: MatchItemsBlock;
  onProgress?: (progress: number, completed: boolean) => void;
}) {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [mismatch, setMismatch] = useState(false);
  const progress = ratioProgress(matched.size, block.pairs.length);
  const rightItems = useMemo(
    () => shuffleStable(block.pairs, `match:${block.id}`),
    [block.id, block.pairs],
  );

  const chooseRight = (id: string) => {
    if (!selectedLeft) return;
    if (id === selectedLeft) {
      setMismatch(false);
      setMatched((current) => {
        const next = new Set(current).add(id);
        onProgress?.(ratioProgress(next.size, block.pairs.length), next.size === block.pairs.length);
        return next;
      });
    } else {
      setMismatch(true);
    }
    setSelectedLeft(null);
  };

  if (block.pairs.length === 0) {
    return (
      <InteractionShell title={block.title} instructions={block.instructions}>
        <ActivityConfigEmpty message="No match pairs configured for this activity." />
      </InteractionShell>
    );
  }

  return (
    <InteractionShell
      title={block.title}
      instructions={block.instructions}
      progress={progress}
      completed={matched.size === block.pairs.length}
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {block.pairs.map((pair) => (
            <button
              key={pair.id}
              type="button"
              disabled={matched.has(pair.id)}
              aria-pressed={selectedLeft === pair.id}
              onClick={() => {
                setMismatch(false);
                setSelectedLeft(pair.id);
              }}
              className={cn(
                'lv-focus-ring min-h-11 w-full rounded-xl border px-3 py-2 text-left text-body-sm',
                matched.has(pair.id)
                  ? 'border-success/40 bg-success/5 text-success'
                  : selectedLeft === pair.id
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-surface hover:border-primary/30',
              )}
            >
              {pair.left}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {rightItems.map((pair) => (
            <button
              key={pair.id}
              type="button"
              disabled={matched.has(pair.id)}
              onClick={() => chooseRight(pair.id)}
              className={cn(
                'lv-focus-ring min-h-11 w-full rounded-xl border px-3 py-2 text-left text-body-sm',
                matched.has(pair.id)
                  ? 'border-success/40 bg-success/5 text-success'
                  : 'border-border bg-surface hover:border-primary/30',
              )}
            >
              {pair.right}
            </button>
          ))}
        </div>
      </div>
      <Text
        size="caption"
        className={cn('mt-3', mismatch ? 'text-error' : 'text-foreground-muted')}
        role="status"
        aria-live="polite"
      >
        {mismatch
          ? 'Not a match — try another pair.'
          : selectedLeft
            ? 'Now choose the matching item on the right.'
            : 'Choose an item on the left.'}
      </Text>
    </InteractionShell>
  );
}

export function PracticeWidget({
  block,
  onProgress,
}: {
  block: PracticeWidgetBlock;
  onProgress?: (progress: number, completed: boolean) => void;
}) {
  const reduceMotion = useReducedMotion();
  const [textAnswer, setTextAnswer] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [hintVisible, setHintVisible] = useState(false);

  const submit = () => {
    const isCorrect =
      block.input === 'text'
        ? answersMatch(textAnswer, block.acceptedAnswers ?? [], block.caseSensitive)
        : choiceSelectionCorrect(selected, block.options ?? []);
    setCorrect(isCorrect);
    setSubmitted(true);
    onProgress?.(isCorrect ? 100 : 0, isCorrect);
  };

  const reset = () => {
    setSubmitted(false);
    setCorrect(false);
    setTextAnswer('');
    setSelected(new Set());
    setHintVisible(false);
    onProgress?.(0, false);
  };

  if (block.input !== 'text' && (block.options?.length ?? 0) === 0) {
    return (
      <InteractionShell title={block.title} instructions={block.instructions}>
        <ActivityConfigEmpty message="No practice options configured for this activity." />
      </InteractionShell>
    );
  }

  return (
    <InteractionShell
      title={block.title}
      instructions={block.instructions}
      progress={correct ? 100 : 0}
      completed={correct}
    >
      <Text className="font-medium">{block.prompt}</Text>
      {block.input === 'text' ? (
        <Input
          className="mt-3"
          value={textAnswer}
          disabled={submitted}
          aria-label="Practice answer"
          onChange={(event) => setTextAnswer(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && textAnswer.trim() && submit()}
        />
      ) : (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {(block.options ?? []).map((option) => {
            const active = selected.has(option.id);
            return (
              <button
                key={option.id}
                type="button"
                disabled={submitted}
                aria-pressed={active}
                onClick={() =>
                  setSelected((current) => {
                    if (block.input === 'single_choice') return new Set([option.id]);
                    const next = new Set(current);
                    if (next.has(option.id)) next.delete(option.id);
                    else next.add(option.id);
                    return next;
                  })
                }
                className={cn(
                  'lv-focus-ring rounded-xl border px-3 py-2.5 text-left text-body-sm transition-colors',
                  active
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-surface hover:border-primary/30',
                  submitted && option.isCorrect && 'border-success/50 bg-success/5 text-success',
                  submitted && active && !option.isCorrect && 'border-error/40 bg-error/5 text-error',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      )}

      {block.hint ? (
        <div className="mt-3">
          <Button size="sm" variant="ghost" onClick={() => setHintVisible((value) => !value)}>
            <Lightbulb className="h-4 w-4" aria-hidden />
            {hintVisible ? 'Hide hint' : 'Show hint'}
          </Button>
          <AnimatePresence initial={false}>
            {hintVisible ? (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <Text size="sm" className="mt-2 rounded-xl border border-border/70 bg-background-subtle/50 p-3 text-foreground-secondary">
                  {block.hint}
                </Text>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!submitted ? (
          <Button
            size="sm"
            onClick={submit}
            disabled={block.input === 'text' ? !textAnswer.trim() : selected.size === 0}
          >
            Check answer
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={reset}>
            <RotateCcw className="h-4 w-4" aria-hidden />
            Try again
          </Button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {submitted ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              'mt-4 flex items-start gap-2 rounded-2xl border p-4',
              correct ? 'border-success/30 bg-success/5' : 'border-error/30 bg-error/5',
            )}
            role="status"
          >
            {correct ? (
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
            ) : (
              <X className="mt-0.5 h-4 w-4 shrink-0 text-error" aria-hidden />
            )}
            <div>
              <Text size="sm" className="font-semibold">
                {correct ? 'Correct' : 'Not quite'}
              </Text>
              {block.explanation ? (
                <Text size="sm" className="mt-1 leading-relaxed text-foreground-secondary">
                  {block.explanation}
                </Text>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </InteractionShell>
  );
}
