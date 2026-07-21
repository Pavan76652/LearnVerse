import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { HighlightedText } from './HighlightedText';
import { plainDialogueText, sourceLength } from './highlight-utils';
import { DEFAULT_TYPING_SPEED } from './types';

export interface TypewriterTextProps {
  text: string;
  /** Characters per second. Defaults to 36. */
  speed?: number;
  /** Skip typing and show full text immediately. */
  instant?: boolean;
  /** Fired once when typing finishes (or immediately when instant). */
  onComplete?: () => void;
  className?: string;
  highlightClassName?: string;
  /** Show a blinking caret while typing. Defaults to true. */
  caret?: boolean;
}

/**
 * Types dialogue text character-by-character, preserving **highlight** markers.
 * Instant under reduced motion or when `instant` is set.
 */
export function TypewriterText({
  text,
  speed = DEFAULT_TYPING_SPEED,
  instant = false,
  onComplete,
  className,
  highlightClassName,
  caret = true,
}: TypewriterTextProps) {
  const reduceMotion = useReducedMotion();
  const skip = Boolean(instant || reduceMotion || speed <= 0);
  const total = sourceLength(text);
  const [visible, setVisible] = useState(skip ? total : 0);
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    doneRef.current = false;
    setVisible(skip ? total : 0);
  }, [text, skip, total]);

  useEffect(() => {
    if (skip) {
      if (!doneRef.current) {
        doneRef.current = true;
        onCompleteRef.current?.();
      }
      return;
    }
    if (visible >= total) {
      if (!doneRef.current) {
        doneRef.current = true;
        onCompleteRef.current?.();
      }
      return;
    }
    const ms = Math.max(12, 1000 / speed);
    const id = globalThis.setTimeout(() => setVisible((v) => Math.min(total, v + 1)), ms);
    return () => globalThis.clearTimeout(id);
  }, [visible, total, speed, skip]);

  const typing = !skip && visible < total;
  const plain = plainDialogueText(text);

  return (
    <span className={className}>
      <span aria-hidden>
        <HighlightedText
          text={text}
          visibleLength={visible}
          highlightClassName={highlightClassName}
        />
        {caret && typing ? (
          <span
            className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.1em] animate-pulse bg-current opacity-70"
            aria-hidden
          />
        ) : null}
      </span>
      <span className="sr-only">{plain}</span>
    </span>
  );
}
