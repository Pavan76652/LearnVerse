import { useId, useMemo, useState } from 'react';
import { Badge, Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { ChevronLeft, ChevronRight, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { LayoutGroup, useReducedMotion } from 'framer-motion';
import {
  ArrayView,
  BoxView,
  ObjectView,
  PointerView,
  QueueView,
  StackView,
  VariableView,
  type RenderContext,
} from './MemoryEntities';
import { GraphView, TreeView } from './MemoryStructures';
import type { MemoryDiagramData, MemoryEntity } from './types';

export interface MemoryDiagramProps {
  data: MemoryDiagramData;
  /** Minimum canvas height in px. Defaults to 200. */
  minHeight?: number;
  className?: string;
}

const ZOOM_LEVELS = [0.6, 0.75, 0.9, 1, 1.15, 1.3, 1.5] as const;
const DEFAULT_ZOOM_INDEX = 3;

/** Renders any memory entity. Reusable by engines that own their own step state. */
export function MemoryEntityRenderer({ entity, ctx }: { entity: MemoryEntity; ctx: RenderContext }) {
  switch (entity.kind) {
    case 'variable':
      return <VariableView entity={entity} ctx={ctx} />;
    case 'box':
      return <BoxView entity={entity} ctx={ctx} />;
    case 'array':
      return <ArrayView entity={entity} ctx={ctx} />;
    case 'object':
      return <ObjectView entity={entity} ctx={ctx} />;
    case 'stack':
      return <StackView entity={entity} ctx={ctx} />;
    case 'queue':
      return <QueueView entity={entity} ctx={ctx} />;
    case 'pointer':
      return <PointerView entity={entity} ctx={ctx} />;
    case 'tree':
      return <TreeView entity={entity} ctx={ctx} />;
    case 'graph':
      return <GraphView entity={entity} ctx={ctx} />;
  }
}

/**
 * Memory Diagram Engine — step-through visual memory for any language.
 * Renders boxes, variables, arrays, objects, stacks, queues, trees, and
 * graphs from snapshot data. Values with a stable id physically travel
 * between structures across steps; highlighted ids flash. Includes step
 * navigation, zoom, and a reset that replays the animation from step one.
 */
export function MemoryDiagram({ data, minHeight = 200, className }: MemoryDiagramProps) {
  const reduceMotion = useReducedMotion();
  const uid = useId();
  const [stepIndex, setStepIndex] = useState(0);
  const [zoomIndex, setZoomIndex] = useState(DEFAULT_ZOOM_INDEX);
  // Bumping this remounts the canvas so entrance animations replay.
  const [runId, setRunId] = useState(0);

  const step = data.steps[Math.min(stepIndex, data.steps.length - 1)];
  const ctx = useMemo<RenderContext>(
    () => ({ highlights: new Set(step?.highlights ?? []) }),
    [step],
  );
  if (!step) return null;

  const zoom = ZOOM_LEVELS[zoomIndex]!;
  const canPrev = stepIndex > 0;
  const canNext = stepIndex < data.steps.length - 1;

  const reset = () => {
    setStepIndex(0);
    setRunId((r) => r + 1);
  };

  return (
    <div
      className={cn(
        'rounded-2xl border border-border/60 bg-surface/70 p-4 shadow-sm backdrop-blur-sm',
        className,
      )}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {data.title ? <Text className="font-semibold text-foreground">{data.title}</Text> : null}
          {data.language ? <Badge variant="outline">{data.language}</Badge> : null}
        </div>
        <div className="flex items-center gap-1" role="group" aria-label="Zoom">
          <button
            type="button"
            onClick={() => setZoomIndex((z) => Math.max(0, z - 1))}
            disabled={zoomIndex === 0}
            aria-label="Zoom out"
            className="lv-focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-surface text-foreground-muted shadow-sm transition-colors hover:text-foreground disabled:opacity-40"
          >
            <ZoomOut className="h-3.5 w-3.5" aria-hidden />
          </button>
          <span className="min-w-[3rem] text-center text-caption tabular-nums text-foreground-muted">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoomIndex((z) => Math.min(ZOOM_LEVELS.length - 1, z + 1))}
            disabled={zoomIndex === ZOOM_LEVELS.length - 1}
            aria-label="Zoom in"
            className="lv-focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-surface text-foreground-muted shadow-sm transition-colors hover:text-foreground disabled:opacity-40"
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      </div>

      <div
        className="overflow-auto rounded-xl border border-border/60 bg-background/40 p-4"
        style={{ minHeight }}
      >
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

      <div aria-live="polite" className="mt-3 min-h-[1.5rem]">
        <Text size="sm" className="leading-relaxed text-foreground-secondary">
          <span className="font-semibold text-foreground">
            Step {stepIndex + 1} of {data.steps.length}.
          </span>{' '}
          {step.caption}
        </Text>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            disabled={!canPrev}
            aria-label="Previous step"
            className="lv-focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-surface text-foreground-muted transition-colors hover:text-foreground disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setStepIndex((i) => Math.min(data.steps.length - 1, i + 1))}
            disabled={!canNext}
            aria-label="Next step"
            className="lv-focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-surface text-foreground-muted transition-colors hover:text-foreground disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={reset}
            aria-label="Reset animation"
            className="lv-focus-ring ml-1 flex h-8 items-center gap-1.5 rounded-full border border-border/70 bg-surface px-3 text-body-sm font-medium text-foreground-muted transition-colors hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            Reset
          </button>
        </div>

        <div className="flex items-center gap-1.5" role="group" aria-label="Steps">
          {data.steps.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStepIndex(i)}
              aria-label={`Go to step ${i + 1}`}
              aria-current={i === stepIndex ? 'step' : undefined}
              className="lv-focus-ring rounded-full p-1"
            >
              <span
                className={cn(
                  'block h-1.5 rounded-full',
                  !reduceMotion && 'transition-all duration-300',
                  i === stepIndex ? 'w-5 bg-primary' : 'w-1.5 bg-border hover:bg-foreground-muted',
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
