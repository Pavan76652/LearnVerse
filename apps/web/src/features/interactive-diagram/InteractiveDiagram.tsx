import { useMemo, useState } from 'react';
import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import {
  ChevronLeft,
  ChevronRight,
  Highlighter,
  ListOrdered,
  MousePointerClick,
  RotateCcw,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { DiagramCanvas } from './DiagramCanvas';
import {
  DIAGRAM_TONES,
  type DiagramMode,
  type DiagramPart,
  type InteractiveDiagramData,
} from './types';

export interface InteractiveDiagramProps {
  data: InteractiveDiagramData;
  defaultMode?: DiagramMode;
  defaultSelectedId?: string;
  onPartSelect?: (part: DiagramPart) => void;
  className?: string;
}

const MODES: Array<{
  id: DiagramMode;
  label: string;
  icon: typeof MousePointerClick;
}> = [
  { id: 'explore', label: 'Explore', icon: MousePointerClick },
  { id: 'highlight', label: 'Highlight', icon: Highlighter },
  { id: 'step', label: 'Steps', icon: ListOrdered },
];

/**
 * Reusable Interactive Diagram Engine. It combines a responsive SVG canvas
 * with clickable parts, hover tooltips, isolate/highlight mode, guided step
 * mode, animated arrows, keyboard controls, and an accessible details panel.
 */
export function InteractiveDiagram({
  data,
  defaultMode = 'explore',
  defaultSelectedId,
  onPartSelect,
  className,
}: InteractiveDiagramProps) {
  const reduceMotion = useReducedMotion();
  const hasSteps = Boolean(data.steps?.length);
  const [mode, setMode] = useState<DiagramMode>(
    defaultMode === 'step' && !hasSteps ? 'explore' : defaultMode,
  );
  const [selectedId, setSelectedId] = useState<string | null>(defaultSelectedId ?? null);
  const [stepIndex, setStepIndex] = useState(0);

  const step = data.steps?.[Math.min(stepIndex, (data.steps?.length ?? 1) - 1)];
  const selectedPart = data.parts.find((part) => part.id === selectedId) ?? null;

  const activePartIds = useMemo(() => {
    if (mode === 'step') return new Set(step?.activePartIds ?? []);
    if (mode === 'highlight' && selectedId) return new Set([selectedId]);
    return new Set<string>();
  }, [mode, selectedId, step]);

  const activeArrowIds = useMemo(
    () => new Set(mode === 'step' ? (step?.activeArrowIds ?? []) : []),
    [mode, step],
  );

  const selectPart = (part: DiagramPart) => {
    setSelectedId((current) => (current === part.id ? null : part.id));
    onPartSelect?.(part);
  };

  const selectMode = (next: DiagramMode) => {
    if (next === 'step' && !hasSteps) return;
    setMode(next);
    if (next === 'step') {
      setSelectedId(null);
      setStepIndex(0);
    }
  };

  const goToStep = (next: number) => {
    if (!data.steps?.length) return;
    setStepIndex(Math.min(data.steps.length - 1, Math.max(0, next)));
    setSelectedId(null);
  };

  return (
    <section
      className={cn(
        'rounded-2xl border border-border/60 bg-surface/70 p-4 shadow-sm backdrop-blur-sm',
        className,
      )}
      aria-label={data.title ?? 'Interactive diagram'}
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          {data.title ? <Text className="font-semibold text-foreground">{data.title}</Text> : null}
          {data.description ? (
            <Text size="sm" className="mt-0.5 max-w-2xl leading-relaxed text-foreground-secondary">
              {data.description}
            </Text>
          ) : null}
        </div>

        <div
          className="flex shrink-0 items-center rounded-full border border-border/70 bg-background/50 p-0.5"
          role="group"
          aria-label="Diagram mode"
        >
          {MODES.map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            const disabled = item.id === 'step' && !hasSteps;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectMode(item.id)}
                disabled={disabled}
                aria-pressed={active}
                title={disabled ? 'No guided steps provided' : `${item.label} mode`}
                className={cn(
                  'lv-focus-ring flex h-8 items-center gap-1.5 rounded-full px-2.5 text-caption font-semibold transition-colors',
                  active
                    ? 'bg-surface text-primary shadow-sm'
                    : 'text-foreground-muted hover:text-foreground',
                  disabled && 'cursor-not-allowed opacity-40',
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <DiagramCanvas
        data={data}
        activePartIds={activePartIds}
        activeArrowIds={activeArrowIds}
        dimInactive={mode === 'highlight' || mode === 'step'}
        selectedId={selectedId}
        onPartSelect={selectPart}
      />

      {mode === 'highlight' && !selectedId ? (
        <Text size="caption" className="mt-2 text-center text-foreground-muted">
          Select a part to isolate it.
        </Text>
      ) : null}

      <AnimatePresence mode="wait" initial={false}>
        {mode === 'step' && step ? (
          <motion.div
            key={step.id}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="mt-3 rounded-xl border border-border/60 bg-background/40 p-3"
            aria-live="polite"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Text size="caption" className="font-semibold uppercase tracking-wide text-primary">
                  Step {stepIndex + 1} of {data.steps!.length}
                </Text>
                <Text size="sm" className="mt-0.5 font-semibold text-foreground">
                  {step.title}
                </Text>
                {step.description ? (
                  <Text size="sm" className="mt-1 leading-relaxed text-foreground-secondary">
                    {step.description}
                  </Text>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => goToStep(stepIndex - 1)}
                  disabled={stepIndex === 0}
                  aria-label="Previous diagram step"
                  className="lv-focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-surface text-foreground-muted transition-colors hover:text-foreground disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(stepIndex + 1)}
                  disabled={stepIndex === data.steps!.length - 1}
                  aria-label="Next diagram step"
                  className="lv-focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-surface text-foreground-muted transition-colors hover:text-foreground disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(0)}
                  disabled={stepIndex === 0}
                  aria-label="Reset diagram steps"
                  className="lv-focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-surface text-foreground-muted transition-colors hover:text-foreground disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                </button>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1" role="group" aria-label="Diagram steps">
              {data.steps!.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToStep(index)}
                  aria-label={`Go to diagram step ${index + 1}`}
                  aria-current={index === stepIndex ? 'step' : undefined}
                  className="lv-focus-ring rounded-full p-1"
                >
                  <span
                    className={cn(
                      'block h-1.5 rounded-full transition-all duration-200',
                      index === stepIndex
                        ? 'w-5 bg-primary'
                        : 'w-1.5 bg-border hover:bg-foreground-muted',
                    )}
                  />
                </button>
              ))}
            </div>
          </motion.div>
        ) : null}

        {mode !== 'step' && selectedPart ? (
          <motion.div
            key={selectedPart.id}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 4 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="mt-3 flex items-start justify-between gap-3 rounded-xl border border-border/60 bg-background/40 p-3"
            role="status"
          >
            <div className="min-w-0">
              <Text
                size="sm"
                className={cn(
                  'font-semibold',
                  DIAGRAM_TONES[selectedPart.tone ?? 'primary'].text,
                )}
              >
                {selectedPart.label}
              </Text>
              {selectedPart.description ? (
                <Text size="sm" className="mt-0.5 leading-relaxed text-foreground-secondary">
                  {selectedPart.description}
                </Text>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close part details"
              className="lv-focus-ring shrink-0 rounded-lg p-1.5 text-foreground-muted transition-colors hover:bg-surface hover:text-foreground"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
