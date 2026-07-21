/** Canonical content block types for the educational content engine. */
export const CONTENT_BLOCK_TYPES = [
  'heading',
  'paragraph',
  'callout',
  'tip',
  'warning',
  'formula',
  'code_block',
  'code_playground',
  'image',
  'video',
  'audio',
  'animation',
  'flowchart',
  'mind_map',
  'timeline',
  'interactive_diagram',
  'interactive_learning',
  'table',
  'quiz',
  'assignment',
  'flashcards',
  'cheat_sheet',
  'interview_questions',
  'mini_project',
  'capstone_project',
  'ai_tutor',
  'download_resources',
  'external_links',
  'learning_objectives',
  'prerequisites',
  'summary',
] as const;

export type ContentBlockType = (typeof CONTENT_BLOCK_TYPES)[number];

export type ContentBlockStatus = 'draft' | 'published';

export type CalloutVariant = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

export interface HeadingPayload {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  text: string;
  anchor?: string | null;
}

export interface ParagraphPayload {
  markdown: string;
}

export interface CalloutPayload {
  variant: CalloutVariant;
  title?: string | null;
  markdown: string;
}

export interface TipPayload {
  title?: string | null;
  markdown: string;
}

export interface WarningPayload {
  title?: string | null;
  markdown: string;
}

export interface FormulaPayload {
  latex: string;
  displayMode?: boolean;
  caption?: string | null;
}

export interface CodeBlockPayload {
  language: string;
  code: string;
  filename?: string | null;
  showLineNumbers?: boolean;
}

export interface CodePlaygroundPayload {
  mode?: 'web' | 'script' | 'sql';
  language: 'python' | 'javascript' | 'typescript' | 'sql' | 'html' | 'css';
  starterCode: string;
  solutionCode?: string | null;
  instructions?: string | null;
  readOnly?: boolean;
  files?: Array<{
    name: string;
    language: 'html' | 'css' | 'javascript' | 'typescript' | 'python' | 'sql';
    content: string;
    isEntry?: boolean;
  }>;
}

export interface ImagePayload {
  url: string;
  alt: string;
  caption?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface VideoPayload {
  url: string;
  title?: string | null;
  posterUrl?: string | null;
  captionsUrl?: string | null;
}

export interface AudioPayload {
  url: string;
  title?: string | null;
  transcript?: string | null;
}

export interface AnimationPayload {
  markdown?: string | null;
  assetUrl?: string | null;
  autoplay?: boolean;
}

export interface FlowchartPayload {
  mermaid: string;
  title?: string | null;
}

export interface MindMapPayload {
  mermaid: string;
  title?: string | null;
}

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description?: string | null;
}

export interface TimelinePayload {
  title?: string | null;
  events: TimelineEvent[];
}

export interface InteractiveDiagramPayload {
  kind?: string | null;
  data?: Record<string, unknown> | null;
  title?: string | null;
  description?: string | null;
  mermaid?: string | null;
}

/** Serializable Interactive Learning Engine payload for lesson CMS blocks. */
export interface InteractiveLearningPayload {
  title?: string | null;
  instructions?: string | null;
  /** Discriminated interactive activity definitions consumed by the web engine. */
  blocks: Array<Record<string, unknown>>;
}

export interface TableColumn {
  key: string;
  label: string;
  align?: 'left' | 'center' | 'right';
}

export interface TablePayload {
  title?: string | null;
  columns: TableColumn[];
  rows: Record<string, string>[];
  caption?: string | null;
}

export interface QuizOptionPayload {
  id: string;
  text: string;
  isCorrect: boolean;
}

export const QUIZ_QUESTION_TYPES = [
  'single_choice',
  'multiple_choice',
  'true_false',
  'fill_blank',
  'drag_drop',
  'match_columns',
  'code_output',
  'ordering',
] as const;

export type QuizQuestionType = (typeof QUIZ_QUESTION_TYPES)[number];
export type QuizDifficulty = 'easy' | 'medium' | 'hard';

export interface QuizDragItem {
  id: string;
  text: string;
  targetId: string;
}

export interface QuizDropTarget {
  id: string;
  label: string;
}

export interface QuizMatchPair {
  id: string;
  left: string;
  right: string;
}

export interface QuizOrderingItem {
  id: string;
  text: string;
}

export interface QuizQuestionPayload {
  id: string;
  /** Missing on legacy records; treated as single choice. */
  type?: QuizQuestionType;
  prompt: string;
  difficulty?: QuizDifficulty;
  xpReward?: number;
  hint?: string | null;
  explanation?: string | null;
  /** Choice questions. Kept required for backward compatibility. */
  options: QuizOptionPayload[];
  /** True/False. */
  correctAnswer?: boolean;
  /** Fill in Blank. */
  acceptedAnswers?: string[];
  caseSensitive?: boolean;
  /** Drag & Drop. */
  dragItems?: QuizDragItem[];
  dropTargets?: QuizDropTarget[];
  /** Match Columns. */
  pairs?: QuizMatchPair[];
  /** Code Output. */
  language?: string;
  code?: string;
  acceptedOutputs?: string[];
  /** Ordering: array order is the correct order. */
  orderingItems?: QuizOrderingItem[];
}

export interface QuizPayload {
  title: string;
  passingScore?: number;
  xpReward?: number;
  shuffleQuestions?: boolean;
  questions: QuizQuestionPayload[];
}

export interface AssignmentPayload {
  title: string;
  instructions: string;
  maxScore?: number;
  dueInDays?: number | null;
}

export interface FlashcardItemPayload {
  id: string;
  front: string;
  back: string;
}

export interface FlashcardsPayload {
  title: string;
  cards: FlashcardItemPayload[];
}

export interface CheatSheetPayload {
  title?: string | null;
  markdown: string;
}

export interface InterviewQuestionItem {
  id: string;
  question: string;
  answer?: string | null;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface InterviewQuestionsPayload {
  title?: string | null;
  questions: InterviewQuestionItem[];
}

export interface MiniProjectPayload {
  title: string;
  brief: string;
  rubric?: string | null;
  maxScore?: number;
}

export interface CapstoneProjectPayload {
  title: string;
  brief: string;
  rubric?: string | null;
  maxScore?: number;
}

export interface AiTutorPayload {
  title?: string | null;
  prompt?: string | null;
  context?: string | null;
  suggestedPrompts?: string[];
}

export interface DownloadResourceItem {
  id: string;
  label: string;
  url: string;
  fileType?: string | null;
  sizeLabel?: string | null;
}

export interface DownloadResourcesPayload {
  title?: string | null;
  resources: DownloadResourceItem[];
}

export interface ExternalLinkItem {
  id: string;
  label: string;
  url: string;
  description?: string | null;
}

export interface ExternalLinksPayload {
  title?: string | null;
  links: ExternalLinkItem[];
}

export interface LearningObjectivesPayload {
  title?: string | null;
  objectives: string[];
}

export interface PrerequisitesPayload {
  title?: string | null;
  items: string[];
}

export interface SummaryPayload {
  title?: string | null;
  markdown: string;
}

export type ContentBlockPayloadMap = {
  heading: HeadingPayload;
  paragraph: ParagraphPayload;
  callout: CalloutPayload;
  tip: TipPayload;
  warning: WarningPayload;
  formula: FormulaPayload;
  code_block: CodeBlockPayload;
  code_playground: CodePlaygroundPayload;
  image: ImagePayload;
  video: VideoPayload;
  audio: AudioPayload;
  animation: AnimationPayload;
  flowchart: FlowchartPayload;
  mind_map: MindMapPayload;
  timeline: TimelinePayload;
  interactive_diagram: InteractiveDiagramPayload;
  interactive_learning: InteractiveLearningPayload;
  table: TablePayload;
  quiz: QuizPayload;
  assignment: AssignmentPayload;
  flashcards: FlashcardsPayload;
  cheat_sheet: CheatSheetPayload;
  interview_questions: InterviewQuestionsPayload;
  mini_project: MiniProjectPayload;
  capstone_project: CapstoneProjectPayload;
  ai_tutor: AiTutorPayload;
  download_resources: DownloadResourcesPayload;
  external_links: ExternalLinksPayload;
  learning_objectives: LearningObjectivesPayload;
  prerequisites: PrerequisitesPayload;
  summary: SummaryPayload;
};

export type ContentBlockPayload<T extends ContentBlockType = ContentBlockType> =
  ContentBlockPayloadMap[T];

export interface ContentBlockRecord<T extends ContentBlockType = ContentBlockType> {
  id: string;
  topicId: string;
  sectionId?: string | null;
  type: T;
  sortOrder: number;
  status: ContentBlockStatus;
  librarySourceId: string | null;
  title: string | null;
  payload: ContentBlockPayload<T>;
  createdAt: string;
  updatedAt: string;
}

export interface ReusableBlockRecord<T extends ContentBlockType = ContentBlockType> {
  id: string;
  type: T;
  name: string;
  description: string | null;
  tags: string[];
  payload: ContentBlockPayload<T>;
  usageCount: number;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContentBlockVersionRecord {
  id: string;
  contentBlockId: string;
  version: number;
  label: string | null;
  snapshotJson: unknown;
  createdById: string;
  createdAt: string;
}

export interface CreateContentBlockRequest<T extends ContentBlockType = ContentBlockType> {
  topicId: string;
  type: T;
  title?: string | null;
  payload: ContentBlockPayload<T>;
  sortOrder?: number;
  librarySourceId?: string | null;
}

export interface UpdateContentBlockRequest<T extends ContentBlockType = ContentBlockType> {
  title?: string | null;
  payload?: Partial<ContentBlockPayload<T>>;
  sortOrder?: number;
  status?: ContentBlockStatus;
}

export interface ReorderBlocksRequest {
  topicId: string;
  items: Array<{ id: string; sortOrder: number }>;
}

export interface LessonAutosavePayload {
  blocks: ContentBlockRecord[];
  topicId: string;
  savedAt: string;
}
