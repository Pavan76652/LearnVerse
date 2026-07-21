/**
 * CMS-ready Master Lesson document.
 * Pure data — no React, no course-specific hardcoding in the template engine.
 * Future courses (Python, Java, SQL, AI…) supply a document shaped like this.
 */

export type LessonDifficulty = string;

export interface MasterLessonHeroConfig {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  difficulty?: LessonDifficulty;
  estimatedMinutes?: number;
  xpReward?: number;
  /** Short outcome bullets shown in the hero (keep 2–4). */
  objectives?: string[];
  ctaLabel?: string;
  /** Optional illustration asset URL (CMS media). */
  illustrationUrl?: string;
  illustrationAlt?: string;
}

export interface MasterLessonObjectivesConfig {
  title?: string;
  objectives: string[];
  skills?: string[];
  prerequisites?: string[];
  expectedOutcome?: string;
  difficulty?: LessonDifficulty;
  estimatedMinutes?: number;
}

export interface StorySceneConfig {
  id: string;
  title: string;
  /** Short scene label shown in the progress rail. */
  label?: string;
  narration?: string;
  dialogue?: Array<{ speaker: string; line: string }>;
  /** Optional image / illustration URL for the scene. */
  illustrationUrl?: string;
  illustrationAlt?: string;
}

export interface MasterLessonStoryConfig {
  title?: string;
  scenes: StorySceneConfig[];
}

export type ConceptCardTone = 'default' | 'tip' | 'note' | 'warning' | 'example';

export interface ConceptCardConfig {
  id: string;
  title: string;
  body: string;
  tone?: ConceptCardTone;
  /** Lucide icon name key resolved by the renderer (optional). */
  icon?: 'lightbulb' | 'book' | 'alert' | 'sparkles' | 'code' | 'check';
}

export interface MasterLessonConceptConfig {
  title?: string;
  intro?: string;
  cards: ConceptCardConfig[];
}

export type VisualKind =
  | 'flowchart'
  | 'mindmap'
  | 'timeline'
  | 'memory'
  | 'diagram';

export interface VisualTabConfig {
  id: string;
  label: string;
  kind: VisualKind;
  description?: string;
  /** Opaque CMS payload rendered by the matching visual adapter. */
  payload: Record<string, unknown>;
}

export interface MasterLessonVisualConfig {
  title?: string;
  tabs: VisualTabConfig[];
  storageKey?: string;
}

export interface DemoStepConfig {
  id: string;
  title: string;
  body: string;
  /** Optional highlight label under the step. */
  resultHint?: string;
  /** Short label shown on the animated demo stage. */
  stageLabel?: string;
  /** Optional code / expression shown on the stage. */
  stageCode?: string;
}

export interface MasterLessonDemoConfig {
  title?: string;
  steps: DemoStepConfig[];
}

export interface MasterLessonPlaygroundConfig {
  title?: string;
  language: string;
  initialCode: string;
  /** Shown when Run is pressed if no runtime is wired. */
  sampleOutput?: string;
  hintPlaceholder?: string;
  runLabel?: string;
  resetLabel?: string;
}

export interface MasterLessonPracticeConfig {
  title: string;
  prompt: string;
  difficulty?: LessonDifficulty;
  xpReward?: number;
  hints?: string[];
  solution?: string;
  maxAttempts?: number;
  /** Placeholder for the learner answer surface. */
  answerPlaceholder?: string;
  /**
   * Optional accepted answers (case-insensitive, trimmed).
   * When omitted, any non-empty submit counts as an attempt; solution remains the key.
   */
  acceptedAnswers?: string[];
}

export type QuizQuestionType = 'mcq' | 'true_false' | 'drag_drop' | 'match' | 'ordering';

export interface QuizOptionConfig {
  id: string;
  label: string;
}

export interface QuizQuestionConfig {
  id: string;
  type: QuizQuestionType;
  prompt: string;
  /** MCQ / true-false options. */
  options?: QuizOptionConfig[];
  /** Correct option id(s) for MCQ / true-false. */
  correctOptionIds?: string[];
  /** Match pairs: left id → right id. */
  matchPairs?: Array<{ leftId: string; left: string; rightId: string; right: string }>;
  /** Ordering: items in correct order. */
  orderItems?: Array<{ id: string; label: string }>;
  /** Drag-drop: items and drop targets. */
  dragItems?: Array<{ id: string; label: string; targetId: string }>;
  dropTargets?: Array<{ id: string; label: string }>;
  explanation?: string;
}

export interface MasterLessonQuizConfig {
  title?: string;
  questions: QuizQuestionConfig[];
}

export interface MasterLessonSummaryConfig {
  title?: string;
  takeaways: string[];
  commonMistakes?: string[];
  revisionNotes?: string[];
}

export interface MasterLessonAiAssistantConfig {
  /** Quick-action prompts shown on the floating card. */
  actions?: Array<{
    id: string;
    label: string;
    prompt: string;
  }>;
}

export interface MasterLessonCompletionConfig {
  title?: string;
  message?: string;
  xpReward: number;
  coins?: number;
  nextLessonLabel?: string;
  nextLessonHref?: string;
  reviewLabel?: string;
}

/**
 * Full master lesson payload — what CMS / API should eventually deliver.
 * Omit optional blocks to hide those sections from the template.
 */
export interface MasterLessonDocument {
  id: string;
  /** Stable progress key, e.g. `${courseSlug}/${lessonSlug}`. */
  progressKey: string;
  hero: MasterLessonHeroConfig;
  objectives?: MasterLessonObjectivesConfig;
  story?: MasterLessonStoryConfig;
  concept?: MasterLessonConceptConfig;
  visual?: MasterLessonVisualConfig;
  demo?: MasterLessonDemoConfig;
  playground?: MasterLessonPlaygroundConfig;
  practice?: MasterLessonPracticeConfig;
  quiz?: MasterLessonQuizConfig;
  summary?: MasterLessonSummaryConfig;
  aiAssistant?: MasterLessonAiAssistantConfig;
  completion?: MasterLessonCompletionConfig;
}
