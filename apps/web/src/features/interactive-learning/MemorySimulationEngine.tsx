import { Button, DURATION, EASE_OUT_EXPO, Text, cn } from '@learnverse/ui';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  MemoryEntityRenderer,
  type RenderContext,
} from '../memory-diagram';
import type { MemoryStep } from '../memory-diagram';
import { InteractionShell } from './InteractionShell';
import { ActivityConfigEmpty } from './InteractionStates';
import { ratioProgress } from './interaction-utils';
import type { MemorySimulationBlock } from './types';

const DEFAULT_INTERVAL_MS = 2200;
const ZOOM_LEVELS = [0.6, 0.75, 0.9, 1, 1.15, 1.3, 1.5] as const;
const DEFAULT_ZOOM_INDEX = 3;

export interface MemorySimulationEngineProps {
  block: MemorySimulationBlock;
  onProgress?: (progress: number, completed: boolean) => void;
  onStepChange?: (step: MemoryStep, index: number) => void;
  onComplete?: () => void;
  onRestart?: () => void;
  className?: string;
}

/**
 * Memory Simulation Engine — plays back data-driven memory snapshots with
 * full transport controls. Values with stable ids physically travel between
 * variables, boxes, arrays, objects, stacks, queues, pointers, trees, and
 * graphs across steps. Language-agnostic and lesson-agnostic.
 */
export function MemorySimulationEngine({
  block,
  onProgress,
  onStepChange,
  onComplete,
  onRestart,
  className,
}: MemorySimulationEngineProps) {
  const reduceMotion = useReducedMotion();
  const uid = useId();
  const steps = block.data.steps;
  const lastIndex = Math.max(0, steps.length - 1);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(Boolean(block.autoPlayOnMount));
  const [zoomIndex, setZoomIndex] = useState(DEFAULT_ZOOM_INDEX);
  // Bumping remounts the canvas so entrance animations replay on restart.
  const [runId, setRunId] = useState(0);
  const completionReported = useRef(false);

  const step = steps[Math.min(index, lastIndex)];
  const progress = ratioProgress(index + 1, steps.length);
  const completed = steps.length > 0 && index === lastIndex;
  const intervalMs = block.autoPlayIntervalMs ?? DEFAULT_INTERVAL_MS;
  const zoom = ZOOM_LEVELS[zoomIndex]!;

  const ctx = useMemo<RenderContext>(
    () => ({ highlights: new Set(step?.highlights ?? []) }),
    [step],
  );

  const report = useCallback(
    (nextIndex: number) => {
      const isComplete = steps.length > 0 && nextIndex === lastIndex;
      onProgress?.(ratioProgress(nextIndex + 1, steps.length), isComplete);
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
    (next: number) => {
      if (steps.length === 0) return;
      const safe = Math.max(0, Math.min(lastIndex, next));
      setIndex(safe);
      report(safe);
      if (safe === lastIndex) setPlaying(false);
    },
    [lastIndex, report, steps.length],
  );

  const restart = useCallback(() => {
    completionReported.current = false;
    setPlaying(false);
    setIndex(0);
    setRunId((value) => value + 1);
    onProgress?.(ratioProgress(1, steps.length), false);
    const first = steps[0];
    if (first) onStepChange?.(first, 0);
    onRestart?.();
  }, [onProgress, onRestart, onStepChange, steps]);

  useEffect(() => {
    if (reduceMotion) setPlaying(false);
  }, [reduceMotion]);

  useEffect(() => {
    if (!playing || reduceMotion || steps.length <= 1) return;
    if (index >= lastIndex) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => goTo(index + 1), intervalMs);
    return () => window.clearTimeout(timer);
  }, [goTo, index, intervalMs, lastIndex, playing, reduceMotion, steps.length]);

  if (!step || steps.length === 0) {
    return (
      <InteractionShell title={block.title} instructions={block.instructions} className={className}>
        <ActivityConfigEmpty message="No memory simulation steps configured for this activity." />
      </InteractionShell>
    );
  }

  return (
    <InteractionShell
      title={block.title}
      instructions={block.instructions}
      progress={progress}
      completed={completed}
      className={className}
    >
      {/* Header row: optional badge + zoom */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {block.data.title ? (
            <Text size="sm" className="font-semibold">{block.data.title}</Text>
          ) : null}
          {block.data.language ? (
            <span className="rounded-full border border-border/70 px-2 py-0.5 text-caption font-medium text-foreground-muted">
              {block.data.language}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-1" role="group" aria-label="Zoom">
          <button
            type="button"
            onClick={() => setZoomIndex((value) => Math.max(0, value - 1))}
            disabled={zoomIndex === 0}
            aria-label="Zoom out"
            className="lv-focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-surface text-foreground-muted transition-colors hover:text-foreground disabled:opacity-40"
          >
            <ZoomOut className="h-3.5 w-3.5" aria-hidden />
          </button>
          <span className="min-w-[3rem] text-center text-caption tabular-nums text-foreground-muted">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoomIndex((value) => Math.min(ZOOM_LEVELS.length - 1, value + 1))}
            disabled={zoomIndex === ZOOM_LEVELS.length - 1}
            aria-label="Zoom in"
            className="lv-focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-surface text-foreground-muted transition-colors hover:text-foreground disabled:opacity-40"
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      </div>

      {/* Memory canvas */}
      <div className="overflow-auto rounded-2xl border border-border/60 bg-background/40 p-4" style={{ minHeight: 200 }}>
        <LayoutGroup id={`${uid}-${runId}`}>
          <div
            key={runId}
            className="flex flex-wrap items-start gap-5"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
              width: `${100 / zoom}%`,
            }}
          >
            {step.entities.map((entity) => (
              <MemoryEntityRenderer key={entity.id} entity={entity} ctx={ctx} />
            ))}
          </div>
        </LayoutGroup>
      </div>

      {/* Caption */}
      <div aria-live="polite" className="mt-3 min-h-[1.5rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step.id}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: reduceMotion ? 0 : DURATION.fast, ease: EASE_OUT_EXPO }}
          >
            <Text size="sm" className="leading-relaxed text-foreground-secondary">
              <span className="font-semibold text-foreground">
                Step {index + 1} of {steps.length}.
              </span>{' '}
              {step.caption}
            </Text>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Segmented progress track */}
      <div
        className="mt-3 flex gap-1"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-valuenow={index + 1}
        aria-label="Simulation progress"
      >
        {steps.map((item, stepIndex) => {
          const isActivePlaying = stepIndex === index && playing && !reduceMotion && index < lastIndex;
          return (
            <div key={item.id} className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-border/70">
              {stepIndex < index || (stepIndex === index && !isActivePlaying) ? (
                <div className="absolute inset-0 rounded-full bg-primary" />
              ) : isActivePlaying ? (
                <motion.div
                  key={`${item.id}-play-${index}`}
                  className="absolute inset-y-0 left-0 rounded-full bg-primary"
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: intervalMs / 1000, ease: 'linear' }}
                />
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Transport controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={index === 0}
            onClick={() => {
              setPlaying(false);
              goTo(index - 1);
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
              goTo(index + 1);
            }}
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden />
          </Button>
          {playing ? (
            <Button size="sm" variant="ghost" onClick={() => setPlaying(false)} aria-pressed>
              <Pause className="h-4 w-4" aria-hidden />
              Pause
            </Button>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              disabled={steps.length <= 1}
              onClick={() => {
                if (index >= lastIndex) {
                  completionReported.current = false;
                  setIndex(0);
                  setRunId((value) => value + 1);
                  onProgress?.(ratioProgress(1, steps.length), false);
                  const first = steps[0];
                  if (first) onStepChange?.(first, 0);
                }
                setPlaying(true);
              }}
            >
              <Play className="h-4 w-4" aria-hidden />
              Play
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={restart}>
            <RotateCcw className="h-4 w-4" aria-hidden />
            {block.restartLabel ?? 'Restart'}
          </Button>
        </div>

        {/* Step dots */}
        <div className="flex items-center gap-1.5" role="group" aria-label="Steps">
          {steps.map((item, stepIndex) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setPlaying(false);
                goTo(stepIndex);
              }}
              aria-label={`Go to step ${stepIndex + 1}`}
              aria-current={stepIndex === index ? 'step' : undefined}
              className="lv-focus-ring rounded-full p-1"
            >
              <span
                className={cn(
                  'block h-1.5 rounded-full',
                  !reduceMotion && 'transition-all duration-300',
                  stepIndex === index
                    ? 'w-5 bg-primary'
                    : stepIndex < index
                      ? 'w-1.5 bg-primary/50 hover:bg-primary'
                      : 'w-1.5 bg-border hover:bg-foreground-muted',
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </InteractionShell>
  );
}

/** Backward-compatible alias used by the interactive learning renderer. */
export const MemorySimulationActivity = MemorySimulationEngine;
