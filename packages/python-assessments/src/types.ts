export const ASSESSMENT_QUESTION_TYPES = [
  'mcq',
  'coding',
  'output_prediction',
  'debugging',
  'fill_blank',
  'drag_drop',
  'interview',
] as const;

export type AssessmentQuestionType = (typeof ASSESSMENT_QUESTION_TYPES)[number];

export type AssessmentDifficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface McqPayload {
  options: Array<{ id: string; text: string }>;
  correctOptionId: string;
}

export interface CodingPayload {
  starterCode: string;
  testCases: Array<{ input?: string; expectedOutput: string }>;
  timeoutMs?: number;
}

export interface OutputPredictionPayload {
  code: string;
  choices: string[];
  correctChoice: string;
}

export interface DebuggingPayload {
  buggyCode: string;
  options: Array<{ id: string; text: string }>;
  correctOptionId: string;
}

export interface FillBlankPayload {
  template: string;
  blanks: Array<{ id: string; answer: string; alternatives?: string[] }>;
}

export interface DragDropPayload {
  items: Array<{ id: string; text: string }>;
  correctOrder: string[];
}

export interface InterviewPayload {
  question: string;
  sampleAnswer: string;
  options: Array<{ id: string; text: string }>;
  correctOptionId: string;
  rubricKeywords?: string[];
}

export type QuestionPayload =
  | McqPayload
  | CodingPayload
  | OutputPredictionPayload
  | DebuggingPayload
  | FillBlankPayload
  | DragDropPayload
  | InterviewPayload;

export interface AssessmentQuestionInput {
  id?: string;
  type: AssessmentQuestionType;
  prompt: string;
  explanation: string;
  difficulty: AssessmentDifficulty;
  topic: string;
  points?: number;
  payload: QuestionPayload;
}

export interface AssessmentDefinition {
  slug: string;
  title: string;
  description: string;
  difficulty: AssessmentDifficulty;
  timeLimitSeconds: number;
  passingScore: number;
  questionCount: number;
  randomizeQuestions: boolean;
  topics: string[];
  questions: AssessmentQuestionInput[];
}

export interface GradedAnswer {
  questionId: string;
  correct: boolean;
  pointsEarned: number;
  pointsPossible: number;
  explanation: string;
  userAnswer: unknown;
  correctAnswer: unknown;
}

export function normalizeText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function gradeMcq(payload: McqPayload, answer: string | undefined): boolean {
  return Boolean(answer && answer === payload.correctOptionId);
}

export function gradeOutputPrediction(payload: OutputPredictionPayload, answer: string | undefined): boolean {
  if (!answer) return false;
  return normalizeText(answer) === normalizeText(payload.correctChoice);
}

export function gradeDebugging(payload: DebuggingPayload, answer: string | undefined): boolean {
  return gradeMcq({ options: payload.options, correctOptionId: payload.correctOptionId }, answer);
}

export function gradeInterview(payload: InterviewPayload, answer: string | undefined): boolean {
  return gradeMcq({ options: payload.options, correctOptionId: payload.correctOptionId }, answer);
}

export function gradeFillBlank(
  payload: FillBlankPayload,
  answer: Record<string, string> | undefined,
): boolean {
  if (!answer) return false;
  return payload.blanks.every((blank) => {
    const user = normalizeText(answer[blank.id] ?? '');
    const accepted = [blank.answer, ...(blank.alternatives ?? [])].map(normalizeText);
    return accepted.includes(user);
  });
}

export function gradeDragDrop(payload: DragDropPayload, answer: string[] | undefined): boolean {
  if (!answer || answer.length !== payload.correctOrder.length) return false;
  return answer.every((id, i) => id === payload.correctOrder[i]);
}

/** Learner-safe payload with answers removed (shape varies by question type). */
export type PublicQuestionPayload = Record<string, unknown>;

export function stripCorrectAnswers(
  type: AssessmentQuestionType,
  payload: QuestionPayload,
): PublicQuestionPayload {
  switch (type) {
    case 'mcq': {
      const p = payload as McqPayload;
      return { options: p.options };
    }
    case 'coding': {
      const p = payload as CodingPayload;
      return { starterCode: p.starterCode, testCases: [], timeoutMs: p.timeoutMs };
    }
    case 'output_prediction': {
      const p = payload as OutputPredictionPayload;
      return { code: p.code, choices: p.choices, correctChoice: '' };
    }
    case 'debugging': {
      const p = payload as DebuggingPayload;
      return { buggyCode: p.buggyCode, options: p.options, correctOptionId: '' };
    }
    case 'fill_blank': {
      const p = payload as FillBlankPayload;
      return { template: p.template, blanks: p.blanks.map((b) => ({ id: b.id, answer: '' })) };
    }
    case 'drag_drop': {
      const p = payload as DragDropPayload;
      return { items: p.items, correctOrder: [] };
    }
    case 'interview': {
      const p = payload as InterviewPayload;
      return {
        question: p.question,
        sampleAnswer: '',
        options: p.options,
        correctOptionId: '',
      };
    }
    default:
      return payload as unknown as PublicQuestionPayload;
  }
}
