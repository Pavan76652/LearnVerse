export type LessonBlockKey =
  | 'Introduction'
  | 'LearningObjectives'
  | 'Prerequisites'
  | 'RealWorldStory'
  | 'RealWorldExample'
  | 'AnimatedExplanation'
  | 'VisualFlowchart'
  | 'ConceptDiagram'
  | 'MindMap'
  | 'MemoryTrick'
  | 'SyntaxExplanation'
  | 'InteractiveExamples'
  | 'CodeExecution'
  | 'CodeVisualizer'
  | 'PracticeProblems'
  | 'Quiz'
  | 'Assignment'
  | 'MiniProject'
  | 'CapstoneProject'
  | 'InterviewQuestions'
  | 'CheatSheet'
  | 'Flashcards'
  | 'RevisionNotes'
  | 'Summary'
  | 'AiTutor'
  | 'Discussion'
  | 'Resources'
  | 'NextLesson';

/** Canonical order for the Python standard lesson template */
export const PYTHON_LESSON_BLOCK_KEY_ORDER: LessonBlockKey[] = [
  'Introduction',
  'LearningObjectives',
  'Prerequisites',
  'RealWorldStory',
  'RealWorldExample',
  'AnimatedExplanation',
  'VisualFlowchart',
  'ConceptDiagram',
  'MindMap',
  'MemoryTrick',
  'SyntaxExplanation',
  'CodeExecution',
  'InteractiveExamples',
  'CodeVisualizer',
  'PracticeProblems',
  'Quiz',
  'Assignment',
  'MiniProject',
  'InterviewQuestions',
  'CheatSheet',
  'Flashcards',
  'RevisionNotes',
  'Summary',
  'AiTutor',
  'Discussion',
  'Resources',
  'CapstoneProject',
  'NextLesson',
];

export const LESSON_BLOCK_KEY_ORDER: LessonBlockKey[] = [...PYTHON_LESSON_BLOCK_KEY_ORDER];

export type CodeExecutionLanguage = 'python' | 'javascript';
export type AiTutorMessageRole = 'user' | 'assistant' | 'system';

export interface EngineContentBlock {
  id: string;
  topicId: string;
  blockKey: LessonBlockKey | null;
  type: string;
  title: string | null;
  content: string | null;
  contentJson: unknown | null;
  assetUrl: string | null;
  metadata: unknown | null;
  sortOrder: number;
}

export interface EngineSection {
  blockKey: LessonBlockKey;
  blocks: EngineContentBlock[];
}

export interface FlashcardItem {
  id: string;
  setId: string;
  front: string;
  back: string;
  sortOrder: number;
}

export interface FlashcardSetItem {
  id: string;
  courseId: string;
  lessonId: string | null;
  title: string;
  description: string | null;
  flashcards: FlashcardItem[];
}

export interface NextLessonNav {
  id: string;
  slug: string;
  title: string;
  chapterId: string;
  courseId: string;
  courseSlug: string;
}

export interface RevisionSessionSummary {
  id: string;
  courseId: string;
  lessonId: string | null;
  startedAt: string;
  endedAt: string | null;
  durationSeconds: number;
  notes: string | null;
}

export interface LessonEngineWorkspace {
  courseId: string;
  courseSlug: string;
  lesson: {
    id: string;
    chapterId: string;
    slug: string;
    title: string;
    summary: string | null;
    estimatedMinutes: number;
    revisionEnabled: boolean;
    sortOrder: number;
    topics: Array<{
      id: string;
      title: string;
      description: string | null;
      sortOrder: number;
      contentBlocks: EngineContentBlock[];
    }>;
    quizzes: Array<{
      id: string;
      title: string;
      passingScore: number;
      maxAttempts: number;
      timeLimitSeconds: number | null;
      sortOrder: number;
    }>;
    assignments: Array<{
      id: string;
      title: string;
      instructions: string;
      dueAt: string | null;
      maxScore: number;
    }>;
    miniProjects: Array<{
      id: string;
      title: string;
      brief: string;
      maxScore: number;
    }>;
    capstoneProjects: Array<{
      id: string;
      title: string;
      brief: string;
      maxScore: number;
    }>;
  };
  sections: EngineSection[];
  flashcardSets: FlashcardSetItem[];
  nextLesson: NextLessonNav | null;
  progress: {
    id: string;
    status: string;
    completionPct: number;
    timeSpentSeconds: number;
    completedAt: string | null;
    lastVisitedAt: string | null;
  } | null;
  notes: { id: string; content: string; isRevision: boolean } | null;
  revisionNotes: { id: string; content: string; isRevision: boolean } | null;
  revisionSessions: RevisionSessionSummary[];
  drafts: Array<{ id: string; blockId: string | null; draftJson: unknown; updatedAt: string }>;
  bookmarks: unknown[];
  comments: unknown[];
  quizAttempts: unknown[];
  assignmentSubmissions: unknown[];
  projectSubmissions: unknown[];
  tutorSessions: Array<{
    id: string;
    title: string | null;
    contentBlockId: string | null;
    createdAt: string;
    updatedAt: string;
  }>;
}

export interface CreateTutorSessionRequest {
  courseId: string;
  lessonId?: string;
  contentBlockId?: string;
  title?: string;
}

export interface SendTutorMessageRequest {
  sessionId?: string;
  courseId: string;
  lessonId?: string;
  contentBlockId?: string;
  message: string;
  lessonContext?: string;
}

export interface TutorMessageResponse {
  sessionId: string;
  userMessage: { id: string; role: AiTutorMessageRole; content: string; createdAt: string };
  assistantMessage: { id: string; role: AiTutorMessageRole; content: string; createdAt: string };
}

export interface ExecuteCodeRequest {
  lessonId?: string;
  contentBlockId?: string;
  language: CodeExecutionLanguage;
  sourceCode: string;
}

export interface ExecuteCodeResponse {
  attemptId: string;
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
}

export interface AutoSaveRequest {
  blockId?: string;
  draftJson: unknown;
}

export interface AutoSaveResponse {
  id: string;
  lessonId: string;
  blockId: string | null;
  draftJson: unknown;
  updatedAt: string;
}

export interface CreateFlashcardSetRequest {
  lessonId?: string;
  title: string;
  description?: string;
}

export interface UpdateFlashcardSetRequest {
  title?: string;
  description?: string | null;
  lessonId?: string | null;
}

export interface CreateFlashcardRequest {
  setId: string;
  front: string;
  back: string;
  sortOrder?: number;
}

export interface UpdateFlashcardRequest {
  front?: string;
  back?: string;
  sortOrder?: number;
}

export interface RecordFlashcardReviewRequest {
  flashcardId: string;
  knewAnswer: boolean;
}
