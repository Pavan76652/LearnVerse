import type { ComponentType } from 'react';
import type { ContentBlockRecord, ContentBlockType, ContentBlockPayloadMap } from '@learnverse/content-engine';
import { HeadingBlock } from './blocks/HeadingBlock.js';
import { ParagraphBlock } from './blocks/ParagraphBlock.js';
import { CalloutBlock } from './blocks/CalloutBlock.js';
import { TipBlock } from './blocks/TipBlock.js';
import { WarningBlock } from './blocks/WarningBlock.js';
import { FormulaBlock } from './blocks/FormulaBlock.js';
import { CodeBlockBlock } from './blocks/CodeBlockBlock.js';
import { CodePlaygroundBlock } from './blocks/CodePlaygroundBlock.js';
import { ImageBlock } from './blocks/ImageBlock.js';
import { VideoBlock } from './blocks/VideoBlock.js';
import { AudioBlock } from './blocks/AudioBlock.js';
import { AnimationBlock } from './blocks/AnimationBlock.js';
import { FlowchartBlock } from './blocks/FlowchartBlock.js';
import { MindMapBlock } from './blocks/MindMapBlock.js';
import { TimelineBlock } from './blocks/TimelineBlock.js';
import { InteractiveDiagramBlock } from './blocks/InteractiveDiagramBlock.js';
import { InteractiveLearningBlock } from './blocks/InteractiveLearningBlock.js';
import { TableBlock } from './blocks/TableBlock.js';
import { QuizBlock } from './blocks/QuizBlock.js';
import { AssignmentBlock } from './blocks/AssignmentBlock.js';
import { FlashcardsBlock } from './blocks/FlashcardsBlock.js';
import { CheatSheetBlock } from './blocks/CheatSheetBlock.js';
import { InterviewQuestionsBlock } from './blocks/InterviewQuestionsBlock.js';
import { MiniProjectBlock } from './blocks/MiniProjectBlock.js';
import { CapstoneProjectBlock } from './blocks/CapstoneProjectBlock.js';
import { AiTutorBlock } from './blocks/AiTutorBlock.js';
import { DownloadResourcesBlock } from './blocks/DownloadResourcesBlock.js';
import { ExternalLinksBlock } from './blocks/ExternalLinksBlock.js';
import { LearningObjectivesBlock } from './blocks/LearningObjectivesBlock.js';
import { PrerequisitesBlock } from './blocks/PrerequisitesBlock.js';
import { SummaryBlock } from './blocks/SummaryBlock.js';
import { HeadingEditor } from './editors/HeadingEditor.js';
import { ParagraphEditor } from './editors/ParagraphEditor.js';
import { CalloutEditor } from './editors/CalloutEditor.js';
import { TipEditor } from './editors/TipEditor.js';
import { WarningEditor } from './editors/WarningEditor.js';
import { FormulaEditor } from './editors/FormulaEditor.js';
import { CodeBlockEditor } from './editors/CodeBlockEditor.js';
import { CodePlaygroundEditor } from './editors/CodePlaygroundEditor.js';
import { ImageEditor } from './editors/ImageEditor.js';
import { VideoEditor } from './editors/VideoEditor.js';
import { AudioEditor } from './editors/AudioEditor.js';
import { AnimationEditor } from './editors/AnimationEditor.js';
import { FlowchartEditor } from './editors/FlowchartEditor.js';
import { MindMapEditor } from './editors/MindMapEditor.js';
import { TimelineEditor } from './editors/TimelineEditor.js';
import { InteractiveDiagramEditor } from './editors/InteractiveDiagramEditor.js';
import { InteractiveLearningEditor } from './editors/InteractiveLearningEditor.js';
import { TableEditor } from './editors/TableEditor.js';
import { QuizEditor } from './editors/QuizEditor.js';
import { AssignmentEditor } from './editors/AssignmentEditor.js';
import { FlashcardsEditor } from './editors/FlashcardsEditor.js';
import { CheatSheetEditor } from './editors/CheatSheetEditor.js';
import { InterviewQuestionsEditor } from './editors/InterviewQuestionsEditor.js';
import { MiniProjectEditor } from './editors/MiniProjectEditor.js';
import { CapstoneProjectEditor } from './editors/CapstoneProjectEditor.js';
import { AiTutorEditor } from './editors/AiTutorEditor.js';
import { DownloadResourcesEditor } from './editors/DownloadResourcesEditor.js';
import { ExternalLinksEditor } from './editors/ExternalLinksEditor.js';
import { LearningObjectivesEditor } from './editors/LearningObjectivesEditor.js';
import { PrerequisitesEditor } from './editors/PrerequisitesEditor.js';
import { SummaryEditor } from './editors/SummaryEditor.js';

type BlockRendererProps = {
  block: ContentBlockRecord;
  lessonId?: string;
  courseId?: string;
};

type BlockEditorProps<T extends ContentBlockType = ContentBlockType> = {
  block: ContentBlockRecord<T>;
  onChange: (payload: ContentBlockPayloadMap[T]) => void;
};

export const BLOCK_RENDERERS = {
  heading: HeadingBlock,
  paragraph: ParagraphBlock,
  callout: CalloutBlock,
  tip: TipBlock,
  warning: WarningBlock,
  formula: FormulaBlock,
  code_block: CodeBlockBlock,
  code_playground: CodePlaygroundBlock,
  image: ImageBlock,
  video: VideoBlock,
  audio: AudioBlock,
  animation: AnimationBlock,
  flowchart: FlowchartBlock,
  mind_map: MindMapBlock,
  timeline: TimelineBlock,
  interactive_diagram: InteractiveDiagramBlock,
  interactive_learning: InteractiveLearningBlock,
  table: TableBlock,
  quiz: QuizBlock,
  assignment: AssignmentBlock,
  flashcards: FlashcardsBlock,
  cheat_sheet: CheatSheetBlock,
  interview_questions: InterviewQuestionsBlock,
  mini_project: MiniProjectBlock,
  capstone_project: CapstoneProjectBlock,
  ai_tutor: AiTutorBlock,
  download_resources: DownloadResourcesBlock,
  external_links: ExternalLinksBlock,
  learning_objectives: LearningObjectivesBlock,
  prerequisites: PrerequisitesBlock,
  summary: SummaryBlock,
} as Record<ContentBlockType, ComponentType<BlockRendererProps>>;

export const BLOCK_EDITORS = {
  heading: HeadingEditor,
  paragraph: ParagraphEditor,
  callout: CalloutEditor,
  tip: TipEditor,
  warning: WarningEditor,
  formula: FormulaEditor,
  code_block: CodeBlockEditor,
  code_playground: CodePlaygroundEditor,
  image: ImageEditor,
  video: VideoEditor,
  audio: AudioEditor,
  animation: AnimationEditor,
  flowchart: FlowchartEditor,
  mind_map: MindMapEditor,
  timeline: TimelineEditor,
  interactive_diagram: InteractiveDiagramEditor,
  interactive_learning: InteractiveLearningEditor,
  table: TableEditor,
  quiz: QuizEditor,
  assignment: AssignmentEditor,
  flashcards: FlashcardsEditor,
  cheat_sheet: CheatSheetEditor,
  interview_questions: InterviewQuestionsEditor,
  mini_project: MiniProjectEditor,
  capstone_project: CapstoneProjectEditor,
  ai_tutor: AiTutorEditor,
  download_resources: DownloadResourcesEditor,
  external_links: ExternalLinksEditor,
  learning_objectives: LearningObjectivesEditor,
  prerequisites: PrerequisitesEditor,
  summary: SummaryEditor,
} as Record<ContentBlockType, ComponentType<BlockEditorProps>>;
