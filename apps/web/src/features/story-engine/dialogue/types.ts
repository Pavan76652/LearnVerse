import type { StoryCharacter, StoryTone } from '../types';

/** Built-in speaker roles every course can reuse. */
export type DialogueSpeakerRole = 'mentor' | 'student' | 'ai' | 'narrator';

/**
 * One dialogue line. Courses supply text; roles map to reusable speaker
 * presets. Optional `character` overrides the preset's name/avatar.
 */
export interface DialogueLineData {
  /** Built-in role, or a full StoryCharacter for custom speakers. */
  speaker: DialogueSpeakerRole | StoryCharacter;
  /** Supports **bold highlights** for important words. */
  text: string;
  /** Bubble alignment. Defaults: mentor/ai left, student right, narrator center. */
  side?: 'left' | 'right';
  /** Pause after this line before the next appears (ms). Defaults to 600. */
  pauseMs?: number;
  /** Type the text out. Defaults to true (instant under reduced motion). */
  typing?: boolean;
  /** Characters typed per second. Defaults to 36. */
  typingSpeed?: number;
}

export interface DialogueSpeakerPreset {
  role: DialogueSpeakerRole;
  /** Default display name — courses can override via `character`. */
  name: string;
  roleLabel: string;
  tone: StoryTone;
  /** Maps onto CharacterFigure archetypes (narrator uses panel style). */
  archetype: 'mentor' | 'student' | 'robot' | 'narrator';
  defaultSide: 'left' | 'right' | 'center';
}

/** Reusable speaker presets — no lesson content baked in. */
export const DIALOGUE_SPEAKERS: Record<DialogueSpeakerRole, DialogueSpeakerPreset> = {
  mentor: {
    role: 'mentor',
    name: 'Mentor',
    roleLabel: 'Mentor',
    tone: 'violet',
    archetype: 'mentor',
    defaultSide: 'left',
  },
  student: {
    role: 'student',
    name: 'Student',
    roleLabel: 'Student',
    tone: 'sky',
    archetype: 'student',
    defaultSide: 'right',
  },
  ai: {
    role: 'ai',
    name: 'AI',
    roleLabel: 'AI assistant',
    tone: 'emerald',
    archetype: 'robot',
    defaultSide: 'left',
  },
  narrator: {
    role: 'narrator',
    name: 'Narrator',
    roleLabel: 'Narrator',
    tone: 'amber',
    archetype: 'narrator',
    defaultSide: 'center',
  },
};

export const DEFAULT_DIALOGUE_PAUSE_MS = 600;
export const DEFAULT_TYPING_SPEED = 36;

/** Resolve a line's speaker into a StoryCharacter for avatars/bubbles. */
export function resolveDialogueCharacter(
  speaker: DialogueSpeakerRole | StoryCharacter,
): StoryCharacter {
  if (typeof speaker !== 'string') return speaker;
  const preset = DIALOGUE_SPEAKERS[speaker];
  return {
    id: preset.role,
    name: preset.name,
    role: preset.roleLabel,
    archetype: preset.archetype,
    tone: preset.tone,
  };
}

export function resolveDialogueSide(
  speaker: DialogueSpeakerRole | StoryCharacter,
  side?: 'left' | 'right',
): 'left' | 'right' | 'center' {
  if (side) return side;
  if (typeof speaker === 'string') return DIALOGUE_SPEAKERS[speaker].defaultSide;
  return 'left';
}

export function isNarratorSpeaker(speaker: DialogueSpeakerRole | StoryCharacter): boolean {
  if (typeof speaker === 'string') return speaker === 'narrator';
  return speaker.archetype === 'narrator' || speaker.id === 'narrator';
}
