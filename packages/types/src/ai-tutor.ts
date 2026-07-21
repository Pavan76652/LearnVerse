export type TutorMode =
  | 'chat'
  | 'hint'
  | 'step_by_step'
  | 'code_explain'
  | 'code_review'
  | 'quiz_explain'
  | 'flashcards_generate'
  | 'revision_notes'
  | 'study_plan'
  | 'interview_questions'
  | 'practice_questions'
  | 'project_guidance'
  | 'recommendations';

export type ExplanationLevel = 'beginner' | 'intermediate' | 'advanced';

export interface TutorContext {
  lessonTitle?: string;
  lessonSummary?: string;
  blockContent?: string;
  code?: string;
  language?: string;
  quizQuestion?: string;
  quizOptions?: string[];
  projectBrief?: string;
  topic?: string;
  goals?: string[];
  completedLessons?: string[];
  interests?: string[];
}

export interface TutorSessionSummary {
  id: string;
  courseId: string;
  lessonId: string | null;
  contentBlockId: string | null;
  title: string | null;
  mode: TutorMode;
  explanationLevel: ExplanationLevel;
  totalTokens: number;
  createdAt: string;
  updatedAt: string;
}

export interface TutorMessageItem {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant' | 'system';
  mode: TutorMode | null;
  content: string;
  metadata: unknown | null;
  promptTokens: number;
  completionTokens: number;
  createdAt: string;
}

export interface TutorSessionDetail extends TutorSessionSummary {
  contextJson: TutorContext | null;
  messages: TutorMessageItem[];
}

export interface TutorUsageSummary {
  dailyTokenLimit: number;
  dailyTokensUsed: number;
  remainingTokens: number;
  requestCountToday: number;
}

export interface TutorTokenMetadata {
  provider: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  mode: TutorMode;
  latencyMs?: number;
}

export interface CreateTutorSessionRequest {
  courseId: string;
  lessonId?: string;
  contentBlockId?: string;
  title?: string;
  mode?: TutorMode;
  explanationLevel?: ExplanationLevel;
  context?: TutorContext;
}

export interface TutorCompleteRequest {
  sessionId?: string;
  courseId: string;
  lessonId?: string;
  contentBlockId?: string;
  message: string;
  mode?: TutorMode;
  explanationLevel?: ExplanationLevel;
  context?: TutorContext;
  lessonContext?: string;
}

export interface TutorCompleteResponse {
  sessionId: string;
  userMessage: TutorMessageItem;
  assistantMessage: TutorMessageItem;
  usage: TutorTokenMetadata;
  structured?: unknown;
}

export const TUTOR_MODE_LABELS: Record<TutorMode, string> = {
  chat: 'Chat',
  hint: 'Hint',
  step_by_step: 'Step-by-Step',
  code_explain: 'Code Explanation',
  code_review: 'Code Review',
  quiz_explain: 'Quiz Explanation',
  flashcards_generate: 'Flashcards',
  revision_notes: 'Revision Notes',
  study_plan: 'Study Plan',
  interview_questions: 'Interview Prep',
  practice_questions: 'Practice Questions',
  project_guidance: 'Project Guidance',
  recommendations: 'Recommendations',
};

export const EXPLANATION_LEVEL_LABELS: Record<ExplanationLevel, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const SUGGESTED_PROMPTS: Partial<Record<TutorMode, string[]>> = {
  chat: ['Explain this concept simply', 'What should I focus on next?', 'Give me a real-world example'],
  hint: ['Give me a small hint', 'What is the next step?', 'Am I on the right track?'],
  step_by_step: ['Walk me through this problem', 'Break this into steps', 'Explain step 1 first'],
  code_explain: ['Explain this code line by line', 'What does this function do?', 'Why use this pattern?'],
  code_review: ['Review my code for bugs', 'Suggest improvements', 'Is this idiomatic?'],
  quiz_explain: ['Explain the correct answer', 'Why are other options wrong?', 'Help me understand this question'],
  flashcards_generate: ['Generate 5 flashcards from this lesson', 'Create Q&A cards for key terms'],
  revision_notes: ['Summarize key points for revision', 'Create concise revision notes'],
  study_plan: ['Create a 7-day study plan', 'How should I schedule this module?'],
  interview_questions: ['Generate 5 interview questions', 'What might an interviewer ask about this topic?'],
  practice_questions: ['Give me 3 practice problems', 'Create exercises with increasing difficulty'],
  project_guidance: ['How should I approach this project?', 'What milestones should I set?'],
  recommendations: ['What should I learn next?', 'Recommend related topics to study'],
};
