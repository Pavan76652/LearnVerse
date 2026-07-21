import { Button, Text, cn } from '@learnverse/ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Eye, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { InteractionShell } from './InteractionShell';
import type {
  BeforeAfterBlock,
  RevealAnswerBlock,
} from './types';

export function RevealAnswer({
  block,
  onProgress,
}: {
  block: RevealAnswerBlock;
  onProgress?: (progress: number, completed: boolean) => void;
}) {
  const reduceMotion = useReducedMotion();
  const [revealed, setRevealed] = useState(false);
  return (
    <InteractionShell
      title={block.title}
      instructions={block.instructions}
      progress={revealed ? 100 : 0}
      completed={revealed}
    >
      <Text className="font-medium">{block.prompt}</Text>
      {block.hint && !revealed ? (
        <Text size="sm" className="mt-2 text-foreground-muted">
          Hint: {block.hint}
        </Text>
      ) : null}
      <AnimatePresence initial={false}>
        {revealed ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 rounded-2xl border border-success/30 bg-success/5 p-4"
            role="status"
          >
            <Text size="sm" className="leading-relaxed text-foreground-secondary">
              {block.answer}
            </Text>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <Button
        className="mt-4"
        size="sm"
        variant={revealed ? 'outline' : 'primary'}
        onClick={() => {
          setRevealed((value) => {
            onProgress?.(value ? 0 : 100, !value);
            return !value;
          });
        }}
      >
        {revealed ? <RotateCcw className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
        {revealed ? 'Hide answer' : 'Reveal answer'}
      </Button>
    </InteractionShell>
  );
}

export function BeforeAfter({
  block,
  onProgress,
}: {
  block: BeforeAfterBlock;
  onProgress?: (progress: number, completed: boolean) => void;
}) {
  const reduceMotion = useReducedMotion();
  const [side, setSide] = useState<'before' | 'after'>('before');
  const active = block[side];
  return (
    <InteractionShell
      title={block.title}
      instructions={block.instructions}
      progress={side === 'after' ? 100 : 50}
      completed={side === 'after'}
    >
      <div className="grid grid-cols-2 rounded-xl border border-border/70 bg-background-subtle p-1" role="tablist">
        {(['before', 'after'] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={side === value}
            onClick={() => {
              setSide(value);
              onProgress?.(value === 'after' ? 100 : 50, value === 'after');
            }}
            className={cn(
              'lv-focus-ring rounded-lg px-3 py-2 text-body-sm font-semibold capitalize transition-colors',
              side === value ? 'bg-surface text-primary shadow-sm' : 'text-foreground-muted',
            )}
          >
            {block[value].label ?? value}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.article
          key={side}
          initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0, scale: 0.98 }}
          className="mt-4 min-h-36 rounded-2xl border border-border/70 bg-surface p-5"
        >
          <Text className="font-semibold">{active.title}</Text>
          <Text size="sm" className="mt-2 leading-relaxed text-foreground-secondary">
            {active.content}
          </Text>
        </motion.article>
      </AnimatePresence>
    </InteractionShell>
  );
}
