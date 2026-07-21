import { DURATION, EASE_OUT_EXPO, Heading, Text, cn } from '@learnverse/ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Suspense,
  lazy,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { MatchItems, PracticeWidget } from './AssessmentBlocks';
import { ClickToExplore } from './ClickToExploreEngine';
import {
  BeforeAfter,
  RevealAnswer,
} from './ExplorationBlocks';
import { InteractionErrorBoundary } from './InteractionErrorBoundary';
import {
  InteractionEmptyState,
  InteractionInvalidState,
  InteractionLoadingState,
} from './InteractionStates';
import { ratioProgress } from './interaction-utils';
import { isInteractiveLearningBlock, type InteractionProgress, type InteractiveLearningBlock } from './types';

const DragDrop = lazy(() =>
  import('./DragAndDropEngine').then((module) => ({ default: module.DragDrop })),
);
const InteractiveCards = lazy(() =>
  import('./InteractiveCardsEngine').then((module) => ({ default: module.InteractiveCards })),
);
const StepNavigation = lazy(() =>
  import('./StepSimulatorEngine').then((module) => ({ default: module.StepNavigation })),
);
const MemorySimulationActivity = lazy(() =>
  import('./MemorySimulationEngine').then((module) => ({
    default: module.MemorySimulationActivity,
  })),
);
const InteractiveDiagramActivity = lazy(() =>
  import('./VisualizationBlocks').then((module) => ({
    default: module.InteractiveDiagramActivity,
  })),
);

export interface InteractiveLearningBlockRendererProps {
  block: InteractiveLearningBlock;
  onProgress?: (progress: InteractionProgress) => void;
}

function BlockRendererInner({
  block,
  onProgress,
}: InteractiveLearningBlockRendererProps) {
  const report = useCallback(
    (progress: number, completed: boolean) =>
      onProgress?.({ blockId: block.id, progress, completed }),
    [block.id, onProgress],
  );

  switch (block.type) {
    case 'click_to_explore':
      return <ClickToExplore block={block} onProgress={report} />;
    case 'drag_drop':
      return <DragDrop block={block} onProgress={report} />;
    case 'match_items':
      return <MatchItems block={block} onProgress={report} />;
    case 'step_navigation':
      return <StepNavigation block={block} onProgress={report} />;
    case 'reveal_answer':
      return <RevealAnswer block={block} onProgress={report} />;
    case 'before_after':
      return <BeforeAfter block={block} onProgress={report} />;
    case 'interactive_cards':
      return <InteractiveCards block={block} onProgress={report} />;
    case 'interactive_diagram':
      return <InteractiveDiagramActivity block={block} onProgress={report} />;
    case 'memory_simulation':
      return <MemorySimulationActivity block={block} onProgress={report} />;
    case 'practice_widget':
      return <PracticeWidget block={block} onProgress={report} />;
    default: {
      const exhaustive: never = block;
      void exhaustive;
      return (
        <InteractionInvalidState
          title="Unknown activity type"
          description="This interactive block type is not supported by the current engine."
        />
      );
    }
  }
}

export const InteractiveLearningBlockRenderer = memo(function InteractiveLearningBlockRenderer({
  block,
  onProgress,
}: InteractiveLearningBlockRendererProps) {
  if (!isInteractiveLearningBlock(block)) {
    return <InteractionInvalidState />;
  }

  return (
    <InteractionErrorBoundary label={block.title ?? block.type.replaceAll('_', ' ')}>
      <Suspense fallback={<InteractionLoadingState label={`Loading ${block.type.replaceAll('_', ' ')}…`} />}>
        <BlockRendererInner block={block} onProgress={onProgress} />
      </Suspense>
    </InteractionErrorBoundary>
  );
});

export interface InteractiveLearningEngineProps {
  blocks: InteractiveLearningBlock[];
  /** Pass `null` to hide the engine title (e.g. when a CMS BlockShell already shows it). */
  title?: ReactNode | null;
  /** Pass `null` to hide the engine description. */
  description?: ReactNode | null;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onBlockProgress?: (progress: InteractionProgress) => void;
  onComplete?: () => void;
  className?: string;
}

/**
 * Course-agnostic interaction framework for lesson, story, visual, and CMS surfaces.
 *
 * The engine owns orchestration, progress, loading/empty/error boundaries, and
 * reduced-motion-aware entrance animations. Every block remains data-driven.
 */
export function InteractiveLearningEngine({
  blocks,
  title = 'Interactive learning',
  description = 'Complete each activity to reinforce the lesson.',
  loading = false,
  emptyTitle,
  emptyDescription,
  onBlockProgress,
  onComplete,
  className,
}: InteractiveLearningEngineProps) {
  const reduceMotion = useReducedMotion();
  const [progressById, setProgressById] = useState<Record<string, InteractionProgress>>({});
  const completionReported = useRef(false);
  const blockIds = useMemo(() => blocks.map((block) => block.id).join('|'), [blocks]);

  useEffect(() => {
    completionReported.current = false;
    setProgressById((current) => {
      const next: Record<string, InteractionProgress> = {};
      for (const block of blocks) {
        if (current[block.id]) next[block.id] = current[block.id]!;
      }
      return next;
    });
  }, [blockIds, blocks]);

  const validBlocks = useMemo(
    () => blocks.filter((block) => isInteractiveLearningBlock(block)),
    [blocks],
  );

  const completedCount = useMemo(
    () => validBlocks.filter((block) => progressById[block.id]?.completed).length,
    [validBlocks, progressById],
  );
  const overallProgress = ratioProgress(completedCount, validBlocks.length);

  const handleProgress = useCallback(
    (progress: InteractionProgress) => {
      setProgressById((current) => {
        const next = { ...current, [progress.blockId]: progress };
        if (
          !completionReported.current &&
          validBlocks.length > 0 &&
          validBlocks.every((block) => next[block.id]?.completed)
        ) {
          completionReported.current = true;
          onComplete?.();
        }
        return next;
      });
      onBlockProgress?.(progress);
    },
    [onBlockProgress, onComplete, validBlocks],
  );

  if (loading) {
    return (
      <section className={cn('space-y-4', className)} aria-label="Interactive learning activities">
        <InteractionLoadingState />
      </section>
    );
  }

  if (validBlocks.length === 0) {
    return (
      <section className={className} aria-label="Interactive learning activities">
        <InteractionEmptyState title={emptyTitle} description={emptyDescription} />
      </section>
    );
  }

  return (
    <section className={className} aria-label="Interactive learning activities">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          {title != null ? (
            typeof title === 'string' ? (
              <Heading level={4} className="font-semibold tracking-tight">
                {title}
              </Heading>
            ) : (
              title
            )
          ) : null}
          {description != null ? (
            typeof description === 'string' ? (
              <Text size="sm" className="mt-1 max-w-2xl leading-relaxed text-foreground-secondary">
                {description}
              </Text>
            ) : (
              <div className="mt-1 max-w-2xl text-body-sm text-foreground-secondary">{description}</div>
            )
          ) : null}
        </div>
        <Text
          size="caption"
          className="font-semibold tabular-nums text-foreground-muted"
          role="status"
          aria-live="polite"
        >
          {completedCount} of {validBlocks.length} completed · {overallProgress}%
        </Text>
      </div>

      <div
        className="mb-5 h-1.5 overflow-hidden rounded-full bg-border/70"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={overallProgress}
        aria-label="Overall interactive progress"
      >
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={false}
          animate={{ width: `${overallProgress}%` }}
          transition={{ duration: reduceMotion ? 0 : DURATION.normal, ease: EASE_OUT_EXPO }}
        />
      </div>

      <AnimatePresence initial={false}>
        <motion.div
          initial={reduceMotion ? false : 'hidden'}
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: reduceMotion ? 0 : 0.05 },
            },
          }}
          className="space-y-5"
        >
          {validBlocks.map((block) => (
            <motion.div
              key={block.id}
              variants={
                reduceMotion
                  ? { hidden: { opacity: 1 }, visible: { opacity: 1 } }
                  : {
                      hidden: { opacity: 0, y: 10 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: DURATION.normal, ease: EASE_OUT_EXPO },
                      },
                    }
              }
            >
              <InteractiveLearningBlockRenderer block={block} onProgress={handleProgress} />
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
