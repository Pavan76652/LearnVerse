import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { motion, useReducedMotion } from 'framer-motion';
import { CharacterFigure } from './CharacterFigure';
import {
  DEFAULT_STORY_TONE,
  STORY_TONES,
  type StoryCharacter,
} from './types';

export interface DialogueBubbleProps {
  character: StoryCharacter;
  text: string;
  side?: 'left' | 'right';
  /** Stagger index inside the scene. */
  index?: number;
  /**
   * Consecutive line from the same speaker: hides the repeated avatar and
   * name so back-to-back messages read as one exchange.
   */
  grouped?: boolean;
  className?: string;
}

/** Cap the reading-order stagger so long scenes don't keep readers waiting. */
function beatDelay(index: number) {
  return 0.1 + Math.min(index, 5) * 0.11;
}

/** Round avatar with emoji/custom art, tinted by the character's tone. */
export function CharacterAvatar({
  character,
  size = 'md',
  className,
}: {
  character: StoryCharacter;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const tone = STORY_TONES[character.tone ?? DEFAULT_STORY_TONE];
  const sizes = {
    sm: 'h-8 w-8 text-base',
    md: 'h-10 w-10 text-xl',
    lg: 'h-12 w-12 text-2xl',
  } as const;
  const figureSizes = { sm: 30, md: 38, lg: 46 } as const;
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border/50 shadow-sm',
        tone.avatar,
        sizes[size],
        className,
      )}
      aria-hidden
    >
      {character.avatar ??
        (character.archetype ? (
          <CharacterFigure
            archetype={character.archetype}
            emotion={character.emotion}
            tone={character.tone}
            size={figureSizes[size]}
            className="translate-y-1.5"
          />
        ) : (
          character.name.charAt(0)
        ))}
    </span>
  );
}

/**
 * Chat-style dialogue bubble: avatar, character name, and a tinted speech
 * bubble that pops in with a spring. Aligns left or right.
 */
export function DialogueBubble({
  character,
  text,
  side = 'left',
  index = 0,
  grouped = false,
  className,
}: DialogueBubbleProps) {
  const reduceMotion = useReducedMotion();
  const tone = STORY_TONES[character.tone ?? DEFAULT_STORY_TONE];
  const isRight = side === 'right';

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        delay: reduceMotion ? 0 : beatDelay(index),
        type: 'spring',
        stiffness: 320,
        damping: 26,
      }}
      className={cn(
        'flex w-full items-end gap-2.5',
        isRight && 'flex-row-reverse',
        grouped && '-mt-1.5',
        className,
      )}
      role="article"
      aria-label={`${character.name} says: ${text}`}
    >
      {grouped ? (
        <span className="w-10 shrink-0" aria-hidden />
      ) : (
        <CharacterAvatar character={character} />
      )}
      <div className={cn('flex max-w-[85%] flex-col gap-0.5 sm:max-w-[75%]', isRight && 'items-end')}>
        {!grouped ? (
          <Text size="caption" className={cn('px-1 font-semibold', tone.name)}>
            {character.name}
          </Text>
        ) : null}
        <div
          className={cn(
            'rounded-2xl border px-4 py-2.5 backdrop-blur-sm',
            isRight ? 'rounded-br-md' : 'rounded-bl-md',
            tone.bubble,
          )}
        >
          <Text size="sm" className="leading-relaxed text-foreground-secondary">
            {text}
          </Text>
        </div>
      </div>
    </motion.div>
  );
}
