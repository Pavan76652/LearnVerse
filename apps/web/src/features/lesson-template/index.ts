export { LessonTemplate, type LessonTemplateProps, type LessonProgressConfig } from './LessonTemplate';
export { MasterLessonTemplate, type MasterLessonTemplateProps } from './MasterLessonTemplate';
export { LessonHero, type LessonHeroData } from './LessonHero';
export { LessonSection, type LessonSectionProps } from './LessonSection';
export {
  LessonTemplateRail,
  LessonTemplateChipBar,
  type LessonNavEntry,
} from './LessonTemplateNav';
export { XpRewardPanel, type XpRewardPanelProps } from './XpRewardPanel';
export { LearningObjectives, type LearningObjectivesProps } from './LearningObjectives';
export {
  LessonProgressPanel,
  type LessonProgressPanelProps,
} from './LessonProgressPanel';
export {
  useLessonProgress,
  type UseLessonProgressOptions,
  type LessonProgressState,
} from './useLessonProgress';
export {
  loadLessonProgress,
  saveLessonProgress,
  clearLessonProgress,
  type LessonProgressSnapshot,
} from './lesson-progress-storage';
export {
  SECTION_META,
  SECTION_ORDER,
  scrollToLessonSection,
  sectionDomId,
  type LessonNavId,
  type LessonSectionId,
  type LessonSectionMeta,
  type LessonTemplateSection,
} from './sections';
export { useScrollSpy } from '../../hooks/useScrollSpy';
export { StoryModeSection } from './sections/StoryModeSection';
export { ConceptExplanationSection } from './sections/ConceptExplanationSection';
export { VisualLearningSection } from './sections/VisualLearningSection';
export { InteractiveDemoSection } from './sections/InteractiveDemoSection';
export { PlaygroundSection } from './sections/PlaygroundSection';
export { PracticeChallengeSection } from './sections/PracticeChallengeSection';
export { QuizSection } from './sections/QuizSection';
export { SummarySection } from './sections/SummarySection';
export { LessonAiAssistant } from './sections/LessonAiAssistant';
export { LessonCompletionSection } from './sections/LessonCompletionSection';
export { SAMPLE_MASTER_LESSON } from './data/sample-master-lesson';
export type {
  MasterLessonDocument,
  MasterLessonHeroConfig,
  MasterLessonObjectivesConfig,
  MasterLessonStoryConfig,
  MasterLessonConceptConfig,
  MasterLessonVisualConfig,
  MasterLessonDemoConfig,
  MasterLessonPlaygroundConfig,
  MasterLessonPracticeConfig,
  MasterLessonQuizConfig,
  MasterLessonSummaryConfig,
  MasterLessonAiAssistantConfig,
  MasterLessonCompletionConfig,
} from './types/master-lesson-document';
export {
  InteractiveDiagram,
  DiagramCanvas,
  DIAGRAM_TONES,
  type InteractiveDiagramProps,
  type DiagramCanvasProps,
  type InteractiveDiagramData,
  type DiagramPart,
  type DiagramArrow,
  type DiagramStep,
  type DiagramShape,
  type DiagramMode,
  type DiagramTone,
} from '../interactive-diagram';
export {
  VisualLearningContainer,
  loadVisualNote,
  saveVisualNote,
  type VisualLearningContainerProps,
  type VisualLearningItem,
} from '../visual-learning';
