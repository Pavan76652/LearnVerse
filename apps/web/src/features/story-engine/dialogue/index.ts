export {
  DialogueSequence,
  type DialogueSequenceProps,
} from './DialogueSequence';
export { DialogueLine, type DialogueLineProps } from './DialogueLine';
export { TypewriterText, type TypewriterTextProps } from './TypewriterText';
export { HighlightedText, type HighlightedTextProps } from './HighlightedText';
export {
  parseHighlights,
  plainDialogueText,
  sourceLength,
  type HighlightSegment,
} from './highlight-utils';
export {
  DIALOGUE_SPEAKERS,
  DEFAULT_DIALOGUE_PAUSE_MS,
  DEFAULT_TYPING_SPEED,
  resolveDialogueCharacter,
  resolveDialogueSide,
  isNarratorSpeaker,
  type DialogueSpeakerRole,
  type DialogueLineData,
  type DialogueSpeakerPreset,
} from './types';
