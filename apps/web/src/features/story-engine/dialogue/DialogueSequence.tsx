import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { Pause, Play, SkipForward } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { DialogueLine } from './DialogueLine';
import {
  DEFAULT_DIALOGUE_PAUSE_MS,
  type DialogueLineData,
} from './types';

export interface DialogueSequenceProps {
  /** Ordered dialogue lines — fully data-driven, no baked-in content. */
  lines: DialogueLineData[];
  /** Auto-advance through lines with pauses. Defaults to true. */
  autoPlay?: boolean;
  /** Show skip / pause controls. Defaults to true. */
  showControls?: boolean;
  /** Fired when every line has been revealed. */
  onComplete?: () => void;
  className?: string;
}

/**
 * Plays a sequence of dialogue lines with typing animation and a pause
 * between each line. Courses pass `lines` only — reusable across every lesson.
 */
export function DialogueSequence({
  lines,
  autoPlay = true,
  showControls = true,
  onComplete,
  className,
}: DialogueSequenceProps) {
  const reduceMotion = useReducedMotion();
  const [visibleCount, setVisibleCount] = useState(1);
  const [lineReady, setLineReady] = useState(false);
  const [paused, setPaused] = useState(!autoPlay);
  const [done, setDone] = useState(false);
  const pauseTimer = useRef<ReturnType<typeof globalThis.setTimeout> | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Reset when the line list identity changes.
  const linesKey = lines.map((l) => `${typeof l.speaker === 'string' ? l.speaker : l.speaker.id}:${l.text}`).join('|');
  useEffect(() => {
    setVisibleCount(lines.length > 0 ? 1 : 0);
    setLineReady(false);
    setDone(false);
    setPaused(!autoPlay);
  }, [linesKey, lines.length, autoPlay]);

  useEffect(() => {
    return () => {
      if (pauseTimer.current) globalThis.clearTimeout(pauseTimer.current);
    };
  }, []);

  const advance = useCallback(() => {
    if (pauseTimer.current) {
      globalThis.clearTimeout(pauseTimer.current);
      pauseTimer.current = null;
    }
    setVisibleCount((n) => {
      if (n >= lines.length) {
        setDone(true);
        onCompleteRef.current?.();
        return n;
      }
      setLineReady(false);
      return n + 1;
    });
  }, [lines.length]);

  const handleTypingComplete = useCallback(
    (index: number) => {
      if (index !== visibleCount - 1) return;
      setLineReady(true);
      if (paused || reduceMotion) return;

      const line = lines[index];
      if (!line) return;

      if (index >= lines.length - 1) {
        setDone(true);
        onCompleteRef.current?.();
        return;
      }

      const pause = line.pauseMs ?? DEFAULT_DIALOGUE_PAUSE_MS;
      pauseTimer.current = globalThis.setTimeout(() => advance(), pause);
    },
    [visibleCount, paused, reduceMotion, lines, advance],
  );

  // When unpausing after a line already finished typing, resume the pause timer.
  useEffect(() => {
    if (paused || !lineReady || done || reduceMotion) return;
    const index = visibleCount - 1;
    if (index < 0 || index >= lines.length - 1) return;
    const line = lines[index];
    if (!line) return;
    const pause = line.pauseMs ?? DEFAULT_DIALOGUE_PAUSE_MS;
    pauseTimer.current = globalThis.setTimeout(() => advance(), pause);
    return () => {
      if (pauseTimer.current) globalThis.clearTimeout(pauseTimer.current);
    };
  }, [paused, lineReady, done, reduceMotion, visibleCount, lines, advance]);

  if (lines.length === 0) return null;

  const shown = lines.slice(0, visibleCount);

  return (
    <div className={cn('space-y-3.5', className)} role="log" aria-live="polite" aria-relevant="additions">
      <AnimatePresence initial={false}>
        {shown.map((line, i) => (
          <motion.div
            key={`${i}-${typeof line.speaker === 'string' ? line.speaker : line.speaker.id}`}
            layout
          >
            <DialogueLine
              line={line}
              instant={i < visibleCount - 1 || Boolean(reduceMotion)}
              onTypingComplete={() => handleTypingComplete(i)}
            />
          </motion.div>
        ))}
      </AnimatePresence>

      {showControls ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <Text size="caption" className="text-foreground-muted">
            {done
              ? 'Dialogue complete'
              : `Line ${visibleCount} of ${lines.length}`}
          </Text>
          <div className="flex items-center gap-2">
            {!done ? (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    if (pauseTimer.current) {
                      globalThis.clearTimeout(pauseTimer.current);
                      pauseTimer.current = null;
                    }
                    setPaused((p) => !p);
                  }}
                  leftIcon={
                    paused ? (
                      <Play className="h-3.5 w-3.5" />
                    ) : (
                      <Pause className="h-3.5 w-3.5" />
                    )
                  }
                >
                  {paused ? 'Play' : 'Pause'}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (!lineReady && visibleCount <= lines.length) {
                      // Skip typing on current line by advancing after forcing ready
                      setLineReady(true);
                    }
                    advance();
                  }}
                  leftIcon={<SkipForward className="h-3.5 w-3.5" />}
                >
                  Next
                </Button>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
