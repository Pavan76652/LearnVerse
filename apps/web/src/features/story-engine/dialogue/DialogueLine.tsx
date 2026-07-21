import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { Feather } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { CharacterAvatar } from '../DialogueBubble';
import {
  DEFAULT_STORY_TONE,
  STORY_TONES,
} from '../types';
import { TypewriterText } from './TypewriterText';
import {
  isNarratorSpeaker,
  resolveDialogueCharacter,
  resolveDialogueSide,
  type DialogueLineData,
} from './types';

export interface DialogueLineProps {
  line: DialogueLineData;
  /** When true, text appears instantly (used for already-played lines). */
  instant?: boolean;
  /** Fired when typing (or instant reveal) finishes. */
  onTypingComplete?: () => void;
  className?: string;
}

/**
 * One reusable dialogue beat: mentor / student / AI speech bubble with avatar,
 * or centered narrator text — all with optional typing + **highlights**.
 */
export function DialogueLine({
  line,
  instant = false,
  onTypingComplete,
  className,
}: DialogueLineProps) {
  const reduceMotion = useReducedMotion();
  const character = resolveDialogueCharacter(line.speaker);
  const side = resolveDialogueSide(line.speaker, line.side);
  const typing = line.typing !== false && !instant && !reduceMotion;
  const tone = STORY_TONES[character.tone ?? DEFAULT_STORY_TONE];

  if (isNarratorSpeaker(line.speaker) || side === 'center') {
    return (
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className={cn(
          'relative mx-auto w-full max-w-xl rounded-2xl border border-border/50 bg-background/50 px-5 py-3.5 text-center backdrop-blur-sm',
          className,
        )}
        role="article"
        aria-label={`Narrator: ${line.text.replace(/\*\*/g, '')}`}
      >
        <span
          className="absolute -top-2.5 left-1/2 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full border border-border/60 bg-surface text-foreground-muted"
          aria-hidden
        >
          <Feather className="h-3 w-3" />
        </span>
        <Text size="sm" as="div" className="italic text-foreground-secondary">
          <TypewriterText
            text={line.text}
            instant={!typing}
            speed={line.typingSpeed}
            onComplete={onTypingComplete}
          />
        </Text>
      </motion.div>
    );
  }

  const isRight = side === 'right';

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className={cn(
        'flex w-full items-end gap-2.5',
        isRight && 'flex-row-reverse',
        className,
      )}
      role="article"
      aria-label={`${character.name} says: ${line.text.replace(/\*\*/g, '')}`}
    >
      <CharacterAvatar character={character} />
      <div className={cn('flex max-w-[85%] flex-col gap-0.5 sm:max-w-[75%]', isRight && 'items-end')}>
        <Text size="caption" className={cn('px-1 font-semibold', tone.name)}>
          {character.name}
          {character.role ? (
            <span className="ml-1.5 font-normal text-foreground-muted">· {character.role}</span>
          ) : null}
        </Text>
        <div
          className={cn(
            'rounded-2xl border px-4 py-2.5 backdrop-blur-sm',
            isRight ? 'rounded-br-md' : 'rounded-bl-md',
            tone.bubble,
          )}
        >
          <Text size="sm" as="div" className="text-foreground-secondary">
            <TypewriterText
              text={line.text}
              instant={!typing}
              speed={line.typingSpeed}
              onComplete={onTypingComplete}
            />
          </Text>
        </div>
      </div>
    </motion.div>
  );
}
