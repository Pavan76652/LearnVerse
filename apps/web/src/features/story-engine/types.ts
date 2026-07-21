import type { ReactNode } from 'react';

/** Accent palette shared by avatars, bubbles, and scene chrome. */
export type StoryTone = 'sky' | 'violet' | 'emerald' | 'amber' | 'rose';

/** Built-in animated character archetypes. Courses pick one per character. */
export type CharacterArchetype = 'mentor' | 'student' | 'robot' | 'animal' | 'narrator';

/** Facial expressions supported by every archetype. */
export type CharacterEmotion =
  | 'neutral'
  | 'happy'
  | 'excited'
  | 'thinking'
  | 'confused'
  | 'surprised'
  | 'sad';

export interface StoryCharacter {
  id: string;
  name: string;
  /** Short descriptor shown under the name, e.g. "Barista", "Mentor". */
  role?: string;
  /** Emoji (string) or any custom node rendered inside the avatar circle. */
  avatar?: ReactNode;
  /** Animated archetype art, used when no custom avatar is provided. */
  archetype?: CharacterArchetype;
  /** Default emotion for this character (per-beat overrides allowed). */
  emotion?: CharacterEmotion;
  tone?: StoryTone;
}

/** One beat inside a scene — either narration or a character speaking. */
export type StoryBeat =
  | { kind: 'narration'; text: string }
  | {
      kind: 'dialogue';
      characterId: string;
      text: string;
      /** Bubble alignment. Defaults to 'left'. */
      side?: 'left' | 'right';
    };

export interface StoryScene {
  id: string;
  /** Short scene title, e.g. "The morning rush". */
  title?: string;
  /** Optional visual (illustration, image) rendered above the beats. */
  visual?: ReactNode;
  beats: StoryBeat[];
}

/** A complete story: cast + ordered scenes. Content comes from the course. */
export interface StoryDefinition {
  title?: string;
  characters: StoryCharacter[];
  scenes: StoryScene[];
}

export interface StoryToneStyle {
  /** Avatar circle background + text. */
  avatar: string;
  /** Dialogue bubble border + background. */
  bubble: string;
  /** Character name accent. */
  name: string;
}

export const STORY_TONES: Record<StoryTone, StoryToneStyle> = {
  sky: {
    avatar: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
    bubble: 'border-sky-500/25 bg-sky-500/[0.07]',
    name: 'text-sky-600 dark:text-sky-400',
  },
  violet: {
    avatar: 'bg-violet-500/15 text-violet-600 dark:text-violet-400',
    bubble: 'border-violet-500/25 bg-violet-500/[0.07]',
    name: 'text-violet-600 dark:text-violet-400',
  },
  emerald: {
    avatar: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    bubble: 'border-emerald-500/25 bg-emerald-500/[0.07]',
    name: 'text-emerald-600 dark:text-emerald-400',
  },
  amber: {
    avatar: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
    bubble: 'border-amber-500/25 bg-amber-500/[0.07]',
    name: 'text-amber-600 dark:text-amber-400',
  },
  rose: {
    avatar: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
    bubble: 'border-rose-500/25 bg-rose-500/[0.07]',
    name: 'text-rose-600 dark:text-rose-400',
  },
};

export const DEFAULT_STORY_TONE: StoryTone = 'sky';

/** Concrete SVG fill colors per tone (Tailwind classes can't color SVG art). */
export const STORY_TONE_HEX: Record<StoryTone, { primary: string; soft: string; deep: string }> = {
  sky: { primary: '#38bdf8', soft: '#bae6fd', deep: '#0284c7' },
  violet: { primary: '#a78bfa', soft: '#ddd6fe', deep: '#7c3aed' },
  emerald: { primary: '#34d399', soft: '#a7f3d0', deep: '#059669' },
  amber: { primary: '#fbbf24', soft: '#fde68a', deep: '#d97706' },
  rose: { primary: '#fb7185', soft: '#fecdd3', deep: '#e11d48' },
};
