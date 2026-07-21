import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { Clapperboard } from 'lucide-react';
import { DialogueBubble } from './DialogueBubble';
import { NarrationPanel } from './NarrationPanel';
import type { StoryCharacter, StoryScene } from './types';

export interface SceneCardProps {
  scene: StoryScene;
  /** Scene position, 1-based, for the "Scene 2" eyebrow. */
  number: number;
  characters: StoryCharacter[];
  className?: string;
}

/**
 * One scene: eyebrow + title, optional visual, then the beats — narration
 * panels and dialogue bubbles — staggered in reading order.
 */
export function SceneCard({ scene, number, characters, className }: SceneCardProps) {
  const byId = new Map(characters.map((c) => [c.id, c]));

  return (
    <div className={cn('space-y-5', className)}>
      <div className="flex items-center justify-center gap-1.5">
        <Clapperboard className="h-3.5 w-3.5 text-primary" aria-hidden />
        <Text
          size="caption"
          className="font-semibold uppercase tracking-wider text-foreground-muted"
        >
          Scene {number}
          {scene.title ? ` — ${scene.title}` : ''}
        </Text>
      </div>

      {scene.visual ? <div className="mx-auto w-full max-w-lg">{scene.visual}</div> : null}

      <div className="space-y-4">
        {scene.beats.map((beat, i) => {
          if (beat.kind === 'narration') {
            return <NarrationPanel key={i} text={beat.text} index={i} />;
          }
          const character = byId.get(beat.characterId);
          if (!character) return null;
          const prev = scene.beats[i - 1];
          const grouped =
            prev?.kind === 'dialogue' &&
            prev.characterId === beat.characterId &&
            (prev.side ?? 'left') === (beat.side ?? 'left');
          return (
            <DialogueBubble
              key={i}
              character={character}
              text={beat.text}
              side={beat.side}
              index={i}
              grouped={grouped}
            />
          );
        })}
      </div>
    </div>
  );
}
