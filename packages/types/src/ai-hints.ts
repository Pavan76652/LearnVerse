/** Domains the hint engine can serve across the platform. */
export type HintDomain = 'lesson' | 'quiz' | 'coding' | 'practice';

/** How much of the solution a hint level discloses. */
export type HintIntensity = 'gentle' | 'moderate' | 'strong' | 'reveal';

export type HintSessionStatus = 'active' | 'completed' | 'reset';

export interface HintContext {
  domain: HintDomain;
  topic?: string;
  concept?: string;
  courseId?: string;
  lessonId?: string;
  lessonTitle?: string;
  lessonSummary?: string;
  quizQuestionId?: string;
  quizQuestion?: string;
  quizOptions?: string[];
  selectedAnswer?: string;
  code?: string;
  language?: string;
  practicePrompt?: string;
  practiceChallengeId?: string;
  /** Optional author-supplied progressive steps (overrides stub ladder). */
  authoredSteps?: HintStepDefinition[];
}

export interface HintStepDefinition {
  level: number;
  label: string;
  intensity: HintIntensity;
  title: string;
  body: string;
  codeSnippet?: string;
  language?: string;
}

export interface HintLadder {
  id: string;
  domain: HintDomain;
  title: string;
  context: HintContext;
  steps: HintStepDefinition[];
  totalLevels: number;
}

export interface HintSession {
  id: string;
  ladderId: string;
  domain: HintDomain;
  status: HintSessionStatus;
  /** Highest level revealed so far (0 = nothing revealed). */
  revealedLevel: number;
  totalLevels: number;
  revealedAt: string[];
  createdAt: string;
  updatedAt: string;
}

export interface HintRevealResult {
  session: HintSession;
  /** Newly revealed step, or null if none left. */
  revealedStep: HintStepDefinition | null;
  /** All steps visible after this reveal (levels 1..revealedLevel). */
  visibleSteps: HintStepDefinition[];
  canRevealMore: boolean;
  alreadyComplete: boolean;
}

export interface HintSessionSnapshot {
  session: HintSession;
  ladder: HintLadder;
  visibleSteps: HintStepDefinition[];
  nextStep: HintStepDefinition | null;
  canRevealMore: boolean;
}

export interface CreateHintSessionRequest {
  context: HintContext;
  /** Start already revealing level 1. Default false. */
  revealFirst?: boolean;
}

export interface RevealHintRequest {
  sessionId: string;
}

export interface HintCapabilitiesResponse {
  domains: HintDomain[];
  maxLevels: number;
  progressive: true;
  providerReady: boolean;
  providerName: string;
}

export const HINT_DOMAIN_LABELS: Record<HintDomain, string> = {
  lesson: 'Lesson hints',
  quiz: 'Quiz hints',
  coding: 'Coding hints',
  practice: 'Practice hints',
};

export const HINT_INTENSITY_LABELS: Record<HintIntensity, string> = {
  gentle: 'Gentle nudge',
  moderate: 'Directional hint',
  strong: 'Strategic hint',
  reveal: 'Near-solution tip',
};

export const DEFAULT_HINT_LEVEL_LABELS: Record<number, string> = {
  1: 'Level 1 · Nudge',
  2: 'Level 2 · Direction',
  3: 'Level 3 · Concept',
  4: 'Level 4 · Approach',
};
