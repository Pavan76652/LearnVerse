import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { SpeechBubble, ThinkingBubble } from './CharacterBubbles';
import { CharacterFigure } from './CharacterFigure';
import {
  DEFAULT_STORY_TONE,
  STORY_TONES,
  type CharacterEmotion,
  type StoryCharacter,
} from './types';

export interface AnimatedCharacterProps {
  /** Character data — must include an `archetype` to render figure art. */
  character: StoryCharacter;
  /** Overrides the character's default emotion for this moment. */
  emotion?: CharacterEmotion;
  /** Speech bubble text (solid bubble). */
  speech?: string;
  /** Thinking bubble text (dashed cloud). Ignored when `speech` is set. */
  thought?: string;
  /** Figure width in px. Defaults to 120. */
  size?: number;
  /** Mirror the figure so characters can face each other. */
  flip?: boolean;
  /** Show the name label under the figure. Defaults to true. */
  showName?: boolean;
  className?: string;
}

const figureVariants = {
  hidden: { opacity: 0, y: 28, scale: 0.8 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 260, damping: 22 },
  },
  exit: {
    opacity: 0,
    y: 16,
    scale: 0.85,
    transition: { duration: 0.25, ease: 'easeIn' },
  },
};

/**
 * A complete story character: archetype figure with emotion, entrance spring,
 * gentle idle float, exit animation (via parent AnimatePresence), name label,
 * and an optional speech or thinking bubble above the head.
 *
 * Fully data-driven — no character is hardcoded. Wrap in AnimatePresence to
 * get the exit animation when the character unmounts.
 */
export function AnimatedCharacter({
  character,
  emotion,
  speech,
  thought,
  size = 120,
  flip = false,
  showName = true,
  className,
}: AnimatedCharacterProps) {
  const reduceMotion = useReducedMotion();
  const tone = character.tone ?? DEFAULT_STORY_TONE;
  const resolvedEmotion = emotion ?? character.emotion ?? 'neutral';
  const bubbleText = speech ?? thought;
  const bubbleKind = speech != null ? 'speech' : thought != null ? 'thought' : null;

  return (
    <motion.div
      variants={reduceMotion ? undefined : figureVariants}
      initial={reduceMotion ? false : 'hidden'}
      animate="visible"
      exit="exit"
      className={cn('inline-flex flex-col items-center gap-1', className)}
      role="img"
      aria-label={
        bubbleText
          ? `${character.name} ${bubbleKind === 'thought' ? 'thinks' : 'says'}: ${bubbleText}`
          : character.name
      }
    >
      {/* Bubble slot — keeps height stable while bubbles swap */}
      <div className="flex min-h-[2.5rem] items-end">
        <AnimatePresence mode="wait">
          {bubbleKind === 'speech' && bubbleText ? (
            <SpeechBubble key={`s-${bubbleText}`} text={bubbleText} tone={tone} />
          ) : bubbleKind === 'thought' && bubbleText ? (
            <ThinkingBubble key={`t-${bubbleText}`} text={bubbleText} tone={tone} />
          ) : null}
        </AnimatePresence>
      </div>

      {/* Idle float loop around the figure */}
      <motion.div
        animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        {character.archetype ? (
          <CharacterFigure
            archetype={character.archetype}
            emotion={resolvedEmotion}
            tone={tone}
            size={size}
            flip={flip}
          />
        ) : (
          <span
            className={cn(
              'flex items-center justify-center rounded-full border border-border/50 text-4xl shadow-sm',
              STORY_TONES[tone].avatar,
            )}
            style={{ width: size * 0.7, height: size * 0.7 }}
            aria-hidden
          >
            {character.avatar ?? character.name.charAt(0)}
          </span>
        )}
      </motion.div>

      {showName ? (
        <div className="text-center leading-tight">
          <Text size="sm" as="span" className={cn('block font-semibold', STORY_TONES[tone].name)}>
            {character.name}
          </Text>
          {character.role ? (
            <Text size="caption" as="span" className="block text-foreground-muted">
              {character.role}
            </Text>
          ) : null}
        </div>
      ) : null}
    </motion.div>
  );
}
