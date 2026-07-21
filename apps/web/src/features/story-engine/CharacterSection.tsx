import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { motion, useReducedMotion } from 'framer-motion';
import { CharacterAvatar } from './DialogueBubble';
import type { StoryCharacter } from './types';

export interface CharacterSectionProps {
  characters: StoryCharacter[];
  /** Character ids speaking in the current scene get a highlight ring. */
  activeIds?: string[];
  className?: string;
}

/**
 * Cast strip: introduces the story's characters with avatars, names, and
 * roles. Characters speaking in the current scene are highlighted.
 */
export function CharacterSection({ characters, activeIds = [], className }: CharacterSectionProps) {
  const reduceMotion = useReducedMotion();
  if (characters.length === 0) return null;
  const activeSet = new Set(activeIds);

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-center gap-x-5 gap-y-3 rounded-2xl border border-border/50 bg-background/40 px-4 py-3',
        className,
      )}
      role="list"
      aria-label="Story characters"
    >
      {characters.map((character, i) => {
        const isActive = activeSet.has(character.id);
        return (
          <motion.div
            key={character.id}
            role="listitem"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: reduceMotion ? 0 : 0.05 * i, duration: 0.3, ease: 'easeOut' }}
            className="flex items-center gap-2"
          >
            <span className={cn('rounded-full transition-shadow', isActive && 'ring-2 ring-primary/50')}>
              <CharacterAvatar character={character} size="sm" />
            </span>
            <div className="min-w-0 leading-tight">
              <Text size="sm" as="span" className="block font-semibold text-foreground">
                {character.name}
              </Text>
              {character.role ? (
                <Text size="caption" as="span" className="block text-foreground-muted">
                  {character.role}
                </Text>
              ) : null}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
