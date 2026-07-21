import { useEffect, useState, type ReactNode } from 'react';
import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ConceptFrame } from './ConceptFrame';

export interface ConceptStep {
  id: string;
  caption: string;
  /** Frame illustration or any JSX. Optional — caption-only steps work too. */
  content?: ReactNode;
}

export interface StepAnimationCardProps {
  title?: string;
  steps: ConceptStep[];
  /** Auto-advance interval while playing. Defaults to 2600ms. */
  intervalMs?: number;
  /** Height of the frame stage in px. Defaults to 200. */
  height?: number;
  caption?: string;
  className?: string;
}

/**
 * Step animation — plays a concept frame by frame with play/pause, arrows,
 * and clickable progress dots. Playback loops and respects reduced motion.
 */
export function StepAnimationCard({
  title,
  steps,
  intervalMs = 2600,
  height = 200,
  caption,
  className,
}: StepAnimationCardProps) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const step = steps[index];

  useEffect(() => {
    if (!playing || steps.length < 2) return;
    const id = globalThis.setInterval(
      () => setIndex((prev) => (prev + 1) % steps.length),
      intervalMs,
    );
    return () => globalThis.clearInterval(id);
  }, [playing, steps.length, intervalMs]);

  if (!step) return null;

  const go = (next: number) => {
    setPlaying(false);
    setIndex((next + steps.length) % steps.length);
  };

  return (
    <ConceptFrame eyebrow="Step animation" title={title} caption={caption} className={className}>
      <div
        className="relative flex items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-background/40"
        style={{ height }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step.id}
            initial={reduceMotion ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, x: -24 }}
            transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
            className="flex h-full w-full items-center justify-center p-4"
          >
            {step.content ?? (
              <Text className="max-w-md text-center font-medium text-foreground">{step.caption}</Text>
            )}
          </motion.div>
        </AnimatePresence>
        <span className="absolute right-2 top-2 rounded-full bg-background/80 px-2 py-0.5 text-caption font-semibold tabular-nums text-foreground-muted backdrop-blur-sm">
          {index + 1} / {steps.length}
        </span>
      </div>

      <div aria-live="polite" className="mt-3 min-h-[1.5rem]">
        <Text size="sm" className="leading-relaxed text-foreground-secondary">
          <span className="font-semibold text-foreground">Step {index + 1}.</span> {step.caption}
        </Text>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Previous step"
            className="lv-focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-surface text-foreground-muted transition-colors hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause steps' : 'Play steps'}
            aria-pressed={playing}
            className={cn(
              'lv-focus-ring flex h-8 w-8 items-center justify-center rounded-full border transition-colors',
              playing
                ? 'border-primary/50 bg-primary/10 text-primary'
                : 'border-border/70 bg-surface text-foreground-muted hover:text-foreground',
            )}
          >
            {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Next step"
            className="lv-focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-surface text-foreground-muted transition-colors hover:text-foreground"
          >
            <ChevronRight className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <div className="flex items-center gap-1.5" role="group" aria-label="Steps">
          {steps.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => go(i)}
              aria-label={`Go to step ${i + 1}`}
              aria-current={i === index ? 'step' : undefined}
              className="lv-focus-ring rounded-full p-1"
            >
              <span
                className={cn(
                  'block h-1.5 rounded-full transition-all duration-300',
                  i === index ? 'w-5 bg-primary' : 'w-1.5 bg-border hover:bg-foreground-muted',
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </ConceptFrame>
  );
}
