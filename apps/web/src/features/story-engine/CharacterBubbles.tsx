import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { motion, useReducedMotion } from 'framer-motion';
import { DEFAULT_STORY_TONE, STORY_TONES, type StoryTone } from './types';

interface BubbleProps {
  text: string;
  tone?: StoryTone;
  className?: string;
}

/** Speech bubble with a solid tail, popping in from the character. */
export function SpeechBubble({ text, tone = DEFAULT_STORY_TONE, className }: BubbleProps) {
  const reduceMotion = useReducedMotion();
  const styles = STORY_TONES[tone];
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
      style={{ originY: 1 }}
      className={cn('relative max-w-[240px]', className)}
      role="note"
    >
      <div className={cn('rounded-2xl border px-4 py-2.5 backdrop-blur-sm', styles.bubble)}>
        <Text size="sm" className="text-foreground-secondary">
          {text}
        </Text>
      </div>
      {/* Tail */}
      <span
        className={cn(
          'absolute -bottom-[7px] left-8 h-3.5 w-3.5 rotate-45 border-b border-r bg-surface/60 backdrop-blur-sm',
          styles.bubble,
        )}
        aria-hidden
      />
    </motion.div>
  );
}

/** Cloud-style thinking bubble with trailing dots and italic text. */
export function ThinkingBubble({ text, tone = DEFAULT_STORY_TONE, className }: BubbleProps) {
  const reduceMotion = useReducedMotion();
  const styles = STORY_TONES[tone];
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24, delay: reduceMotion ? 0 : 0.05 }}
      style={{ originY: 1 }}
      className={cn('relative max-w-[240px]', className)}
      role="note"
    >
      <div
        className={cn(
          'rounded-[1.75rem] border border-dashed px-4 py-2.5 backdrop-blur-sm',
          styles.bubble,
        )}
      >
        <Text size="sm" className="italic text-foreground-secondary">
          {text}
        </Text>
      </div>
      {/* Trailing thought dots */}
      <span
        className={cn(
          'absolute -bottom-2 left-9 h-3 w-3 rounded-full border border-dashed bg-surface/60',
          styles.bubble,
        )}
        aria-hidden
      />
      <span
        className={cn(
          'absolute -bottom-5 left-6 h-2 w-2 rounded-full border border-dashed bg-surface/60',
          styles.bubble,
        )}
        aria-hidden
      />
    </motion.div>
  );
}
