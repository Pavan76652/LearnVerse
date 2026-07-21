import {
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type TouchEvent as ReactTouchEvent,
} from 'react';
import { Button, Heading } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CharacterSection } from './CharacterSection';
import { SceneCard } from './SceneCard';
import { SceneProgress } from './SceneProgress';
import {
  DEFAULT_SCENE_TRANSITION,
  SCENE_TRANSITIONS,
  type SceneTransitionKind,
} from './scene-transitions';
import type { StoryDefinition } from './types';

export interface StoryEngineProps {
  story: StoryDefinition;
  /**
   * Cinematic scene transition: 'fade' | 'slide' | 'zoom' | 'blur' |
   * 'flip' | 'reveal'. Defaults to 'slide'.
   */
  transition?: SceneTransitionKind;
  /** Show the cast strip above the scenes. Defaults to true. */
  showCast?: boolean;
  /** Called when the learner clicks the finish button on the last scene. */
  onComplete?: () => void;
  /** Label for the last-scene button. Defaults to "Finish story". */
  finishLabel?: string;
  className?: string;
}

/**
 * Story Engine container: renders a multi-scene story with a cast strip,
 * scene progress, animated scene transitions, and previous/next controls.
 * Fully data-driven — courses supply a StoryDefinition, nothing else.
 */
export function StoryEngine({
  story,
  transition = DEFAULT_SCENE_TRANSITION,
  showCast = true,
  onComplete,
  finishLabel = 'Finish story',
  className,
}: StoryEngineProps) {
  const reduceMotion = useReducedMotion();
  const preset = SCENE_TRANSITIONS[transition];
  const [[index, direction], setState] = useState<[number, number]>([0, 0]);
  const [finished, setFinished] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const total = story.scenes.length;
  const scene = story.scenes[index];

  const activeCharacterIds = useMemo(() => {
    if (!scene) return [];
    const ids = new Set<string>();
    for (const beat of scene.beats) {
      if (beat.kind === 'dialogue') ids.add(beat.characterId);
    }
    return [...ids];
  }, [scene]);

  if (!scene || total === 0) return null;

  const isFirst = index === 0;
  const isLast = index === total - 1;

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(total - 1, next));
    if (clamped === index) return;
    setState([clamped, clamped > index ? 1 : -1]);
  };

  const handleFinish = () => {
    setFinished(true);
    onComplete?.();
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight' && !isLast) {
      event.preventDefault();
      goTo(index + 1);
    } else if (event.key === 'ArrowLeft' && !isFirst) {
      event.preventDefault();
      goTo(index - 1);
    }
  };

  const handleTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (touchStartX.current == null) return;
    const delta = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 48) return;
    if (delta < 0 && !isLast) goTo(index + 1);
    else if (delta > 0 && !isFirst) goTo(index - 1);
  };

  return (
    <div
      className={cn('space-y-4', className)}
      role="group"
      tabIndex={0}
      aria-roledescription="story"
      aria-label={story.title ?? 'Story'}
      onKeyDown={handleKeyDown}
    >
      {/* Persistent announcer — scene swaps remount the stage, so announce here */}
      <span className="sr-only" aria-live="polite">
        Scene {index + 1} of {total}
        {scene.title ? `: ${scene.title}` : ''}
      </span>
      {story.title ? (
        <Heading level={3} className="text-h4 text-center tracking-tight">
          {story.title}
        </Heading>
      ) : null}

      {showCast ? (
        <CharacterSection characters={story.characters} activeIds={activeCharacterIds} />
      ) : null}

      <SceneProgress current={index} total={total} onSelect={goTo} />

      {/* Scene stage: cinematic transition + swipe navigation on touch */}
      <div
        className="relative min-h-[11rem] touch-pan-y overflow-hidden rounded-2xl border border-border/50 bg-background/30 p-4 sm:p-6"
        style={preset.stageStyle}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={scene.id}
            custom={direction}
            variants={reduceMotion ? undefined : preset.variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={preset.transition}
          >
            <SceneCard scene={scene} number={index + 1} characters={story.characters} />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Scene controls */}
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => goTo(index - 1)}
          disabled={isFirst}
          leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
        >
          Previous
        </Button>

        {isLast ? (
          finished ? (
            <motion.span
              initial={reduceMotion ? false : { scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              className="inline-flex items-center gap-1.5 text-body-sm font-semibold text-success"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden /> Story complete
            </motion.span>
          ) : (
            <Button size="sm" onClick={handleFinish}>
              {finishLabel}
            </Button>
          )
        ) : (
          <Button
            size="sm"
            onClick={() => goTo(index + 1)}
            rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
          >
            Next scene
          </Button>
        )}
      </div>
    </div>
  );
}
