import { Button, DURATION, EASE_OUT_EXPO, Text, cn } from '@learnverse/ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { EXPLORE_ICONS } from './ClickToExploreEngine';
import { InteractionShell } from './InteractionShell';
import { ActivityConfigEmpty } from './InteractionStates';
import { ratioProgress } from './interaction-utils';
import type { LearningStep, StepNavigationBlock } from './types';

const DEFAULT_INTERVAL_MS = 2800;

export interface StepSimulatorEngineProps {
  block: StepNavigationBlock;
  onProgress?: (progress: number, completed: boolean) => void;
  onStepChange?: (step: LearningStep, index: number) => void;
  onComplete?: () => void;
  onRestart?: () => void;
  className?: string;
}

/**
 * Reusable step-by-step simulator for algorithms, workflows, and concepts.
 * Data-driven only — no lesson-specific content.
 */
export function StepSimulatorEngine({
  block,
  onProgress,
  onStepChange,
  onComplete,
  onRestart,
  className,
}: StepSimulatorEngineProps) {
  const reduceMotion = useReducedMotion();
  const steps = block.steps;
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [playing, setPlaying] = useState(Boolean(block.autoPlayOnMount));
  const [visitedMax, setVisitedMax] = useState(0);
  const completionReported = useRef(false);
  const progressRailRef = useRef<HTMLDivElement>(null);

  const step = steps[index];
  const lastIndex = Math.max(0, steps.length - 1);
  const progress = ratioProgress(index + 1, steps.length);
  const completed = steps.length > 0 && index === lastIndex;
  const intervalMs =
    step?.durationMs ?? block.autoPlayIntervalMs ?? DEFAULT_INTERVAL_MS;
  const allowJump = block.allowJump !== false;

  const report = useCallback(
    (nextIndex: number) => {
      const nextProgress = ratioProgress(nextIndex + 1, steps.length);
      const isComplete = steps.length > 0 && nextIndex === lastIndex;
      onProgress?.(nextProgress, isComplete);
      const nextStep = steps[nextIndex];
      if (nextStep) onStepChange?.(nextStep, nextIndex);
      if (isComplete && !completionReported.current) {
        completionReported.current = true;
        onComplete?.();
      }
    },
    [lastIndex, onComplete, onProgress, onStepChange, steps],
  );

  const goTo = useCallback(
    (next: number, dir?: number) => {
      if (steps.length === 0) return;
      const safe = Math.max(0, Math.min(lastIndex, next));
      setDirection(dir ?? (safe >= index ? 1 : -1));
      setIndex(safe);
      setVisitedMax((current) => Math.max(current, safe));
      report(safe);
      if (safe === lastIndex) setPlaying(false);
    },
    [index, lastIndex, report, steps.length],
  );

  const next = useCallback(() => goTo(index + 1, 1), [goTo, index]);
  const previous = useCallback(() => goTo(index - 1, -1), [goTo, index]);

  const restart = useCallback(() => {
    completionReported.current = false;
    setPlaying(false);
    setVisitedMax(0);
    setDirection(-1);
    setIndex(0);
    onProgress?.(ratioProgress(1, steps.length), false);
    const first = steps[0];
    if (first) onStepChange?.(first, 0);
    onRestart?.();
  }, [onProgress, onRestart, onStepChange, steps]);

  useEffect(() => {
    if (!playing || reduceMotion || steps.length <= 1) return;
    if (index >= lastIndex) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      goTo(index + 1, 1);
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [goTo, index, intervalMs, lastIndex, playing, reduceMotion, steps.length]);

  useEffect(() => {
    const rail = progressRailRef.current;
    if (!rail) return;
    const active = rail.querySelector<HTMLElement>('[data-active="true"]');
    active?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
  }, [index, reduceMotion]);

  if (!step || steps.length === 0) {
    return (
      <InteractionShell title={block.title} instructions={block.instructions} className={className}>
        <ActivityConfigEmpty message="No simulation steps configured for this activity." />
      </InteractionShell>
    );
  }

  const Icon = step.icon ? EXPLORE_ICONS[step.icon] : Sparkles;
  const variants = {
    enter: (dir: number) =>
      reduceMotion
        ? { opacity: 0 }
        : { opacity: 0, x: dir > 0 ? 36 : -36, scale: 0.98 },
    center: { opacity: 1, x: 0, scale: 1 },
    exit: (dir: number) =>
      reduceMotion
        ? { opacity: 0 }
        : { opacity: 0, x: dir > 0 ? -36 : 36, scale: 0.98 },
  };

  return (
    <InteractionShell
      title={block.title}
      instructions={block.instructions}
      progress={progress}
      completed={completed}
      className={className}
    >
      {/* Timeline */}
      <div
        ref={progressRailRef}
        className="flex gap-1.5 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Simulation steps"
      >
        {steps.map((item, stepIndex) => {
          const active = stepIndex === index;
          const seen = stepIndex <= visitedMax;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              data-active={active ? 'true' : 'false'}
              aria-selected={active}
              disabled={!allowJump && stepIndex > visitedMax + 1}
              onClick={() => allowJump && goTo(stepIndex)}
              className={cn(
                'lv-focus-ring relative min-w-fit shrink-0 rounded-full border px-3 py-1.5 text-caption font-semibold transition-colors',
                active
                  ? 'border-primary bg-primary/10 text-primary'
                  : seen
                    ? 'border-border text-foreground hover:border-primary/40'
                    : 'border-border/60 text-foreground-muted',
              )}
            >
              {item.label ?? `Step ${stepIndex + 1}`}
              {active && !reduceMotion ? (
                <motion.span
                  layoutId={`step-sim-pill-${block.id}`}
                  className="absolute inset-0 -z-10 rounded-full bg-primary/5"
                  transition={{ duration: DURATION.normal, ease: EASE_OUT_EXPO }}
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Segmented progress track */}
      <div
        className="mt-3 flex gap-1"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-valuenow={index + 1}
        aria-label="Step progress"
      >
        {steps.map((item, stepIndex) => {
          const filled = stepIndex < index || (stepIndex === index && !playing);
          const isActivePlaying = stepIndex === index && playing && !reduceMotion;
          return (
            <div
              key={item.id}
              className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-border/70"
            >
              {filled ? (
                <div className="absolute inset-0 rounded-full bg-primary" />
              ) : isActivePlaying ? (
                <motion.div
                  key={`${item.id}-play-${index}`}
                  className="absolute inset-y-0 left-0 rounded-full bg-primary"
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: intervalMs / 1000, ease: 'linear' }}
                />
              ) : stepIndex === index ? (
                <div className="absolute inset-0 rounded-full bg-primary" />
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Step stage */}
      <div className="relative mt-4 min-h-44 overflow-hidden rounded-2xl border border-border/70 bg-background-subtle/40">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={step.id}
            role="tabpanel"
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              duration: reduceMotion ? 0 : DURATION.normal,
              ease: EASE_OUT_EXPO,
            }}
            className="p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-start gap-4">
              <motion.span
                initial={reduceMotion ? false : { scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: reduceMotion ? 0 : DURATION.normal, ease: EASE_OUT_EXPO }}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary"
              >
                <Icon className="h-5 w-5" aria-hidden />
              </motion.span>
              <div className="min-w-0 flex-1">
                {step.eyebrow ? (
                  <Text size="caption" className="font-semibold uppercase tracking-wide text-primary">
                    {step.eyebrow}
                  </Text>
                ) : null}
                <Text className="text-h4 font-semibold tracking-tight">{step.title}</Text>
                <Text size="sm" className="mt-2 max-w-3xl leading-relaxed text-foreground-secondary">
                  {step.content}
                </Text>
                {step.highlight ? (
                  <motion.div
                    initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: reduceMotion ? 0 : 0.08,
                      duration: reduceMotion ? 0 : DURATION.normal,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="mt-4 rounded-xl border border-primary/25 bg-primary/5 px-3 py-2.5"
                  >
                    <Text size="sm" className="font-medium text-foreground">
                      {step.highlight}
                    </Text>
                  </motion.div>
                ) : null}
              </div>
            </div>
            {step.image ? (
              <motion.figure
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: reduceMotion ? 0 : 0.06,
                  duration: reduceMotion ? 0 : DURATION.normal,
                  ease: EASE_OUT_EXPO,
                }}
                className="mt-5 overflow-hidden rounded-xl border border-border/60 bg-surface"
              >
                <img
                  src={step.image.src}
                  alt={step.image.alt}
                  className="aspect-video w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
                {step.image.caption ? (
                  <figcaption className="px-3 py-2 text-caption text-foreground-muted">
                    {step.image.caption}
                  </figcaption>
                ) : null}
              </motion.figure>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={index === 0}
            onClick={() => {
              setPlaying(false);
              previous();
            }}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
            Previous
          </Button>
          <Button
            size="sm"
            disabled={index >= lastIndex}
            onClick={() => {
              setPlaying(false);
              next();
            }}
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden />
          </Button>
          {playing ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setPlaying(false)}
              aria-pressed
            >
              <Pause className="h-4 w-4" aria-hidden />
              Pause
            </Button>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              disabled={steps.length <= 1 || (index >= lastIndex && !playing)}
              onClick={() => {
                if (index >= lastIndex) {
                  completionReported.current = false;
                  setVisitedMax(0);
                  setIndex(0);
                  setDirection(1);
                  onProgress?.(ratioProgress(1, steps.length), false);
                  const first = steps[0];
                  if (first) onStepChange?.(first, 0);
                }
                setPlaying(true);
              }}
            >
              <Play className="h-4 w-4" aria-hidden />
              Auto Play
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={restart}>
            <RotateCcw className="h-4 w-4" aria-hidden />
            {block.restartLabel ?? 'Restart'}
          </Button>
        </div>
        <Text size="caption" className="tabular-nums text-foreground-muted" role="status" aria-live="polite">
          {index + 1} / {steps.length}
          {playing ? ' · Playing' : completed ? ' · Complete' : ''}
        </Text>
      </div>
    </InteractionShell>
  );
}

/** Backward-compatible alias used by the interactive learning renderer. */
export const StepNavigation = StepSimulatorEngine;
