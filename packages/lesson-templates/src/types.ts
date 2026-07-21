import type { ContentBlockType } from '@learnverse/content-engine';

/** Semantic section keys aligned with Prisma LessonBlockKey */
export type PythonLessonBlockKey =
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
  | 'CodeExecution'
  | 'InteractiveExamples'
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

export interface PythonLessonTemplateContext {
  lessonTitle: string;
  lessonSlug: string;
  moduleTitle?: string;
  chapterTitle?: string;
  learningObjectives?: string[];
  prerequisites?: string[];
  nextLessonTitle?: string | null;
}

export interface LessonTemplateSectionDef {
  blockKey: PythonLessonBlockKey;
  type: ContentBlockType;
  title: string;
  label: string;
  description: string;
  required: boolean;
}

export interface LessonTemplateBlockSpec {
  blockKey: PythonLessonBlockKey;
  type: ContentBlockType;
  title: string;
  payload: Record<string, unknown>;
}

export interface LessonTemplateDefinition {
  id: string;
  name: string;
  description: string;
  language: 'python';
  version: string;
  sectionCount: number;
  sections: LessonTemplateSectionDef[];
  blockKeyOrder: PythonLessonBlockKey[];
}
