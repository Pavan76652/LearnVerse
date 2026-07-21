export { StoryEngine, type StoryEngineProps } from './StoryEngine';
export {
  SCENE_TRANSITIONS,
  DEFAULT_SCENE_TRANSITION,
  type SceneTransitionKind,
  type SceneTransitionPreset,
} from './scene-transitions';
export { AnimatedCharacter, type AnimatedCharacterProps } from './AnimatedCharacter';
export { CharacterFigure, type CharacterFigureProps } from './CharacterFigure';
export { SpeechBubble, ThinkingBubble } from './CharacterBubbles';
export { SceneCard, type SceneCardProps } from './SceneCard';
export { SceneProgress, type SceneProgressProps } from './SceneProgress';
export { DialogueBubble, CharacterAvatar, type DialogueBubbleProps } from './DialogueBubble';
export { NarrationPanel, type NarrationPanelProps } from './NarrationPanel';
export { CharacterSection, type CharacterSectionProps } from './CharacterSection';
export {
  DialogueSequence,
  DialogueLine,
  TypewriterText,
  HighlightedText,
  parseHighlights,
  plainDialogueText,
  DIALOGUE_SPEAKERS,
  DEFAULT_DIALOGUE_PAUSE_MS,
  DEFAULT_TYPING_SPEED,
  resolveDialogueCharacter,
  resolveDialogueSide,
  isNarratorSpeaker,
  type DialogueSequenceProps,
  type DialogueLineProps,
  type TypewriterTextProps,
  type HighlightedTextProps,
  type DialogueSpeakerRole,
  type DialogueLineData,
  type DialogueSpeakerPreset,
} from './dialogue';
export {
  STORY_TONES,
  STORY_TONE_HEX,
  DEFAULT_STORY_TONE,
  type StoryTone,
  type StoryToneStyle,
  type StoryCharacter,
  type StoryBeat,
  type StoryScene,
  type StoryDefinition,
  type CharacterArchetype,
  type CharacterEmotion,
} from './types';
