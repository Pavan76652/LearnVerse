import type { AssessmentQuestionType } from '@prisma/client';
import {
  gradeDebugging,
  gradeDragDrop,
  gradeFillBlank,
  gradeInterview,
  gradeMcq,
  gradeOutputPrediction,
  normalizeText,
  type CodingPayload,
  type DebuggingPayload,
  type DragDropPayload,
  type FillBlankPayload,
  type InterviewPayload,
  type McqPayload,
  type OutputPredictionPayload,
  type QuestionPayload,
} from '@learnverse/python-assessments';
import { executeCode as aiExecuteCode } from '../../lib/ai-service-client.js';

export interface GradeResult {
  questionId: string;
  correct: boolean;
  pointsEarned: number;
  pointsPossible: number;
  explanation: string;
  userAnswer: unknown;
  correctAnswer: unknown;
}

async function gradeCoding(payload: CodingPayload, sourceCode: string | undefined): Promise<boolean> {
  if (!sourceCode?.trim()) return false;
  for (const testCase of payload.testCases) {
    const result = await aiExecuteCode({
      language: 'python',
      sourceCode,
      stdin: testCase.input,
      timeoutMs: payload.timeoutMs ?? 5000,
    });
    if (result.exitCode !== 0) return false;
    const actual = normalizeText(result.stdout.trim());
    const expected = normalizeText(testCase.expectedOutput.trim());
    if (actual !== expected) return false;
  }
  return payload.testCases.length > 0;
}

export async function gradeQuestion(
  type: AssessmentQuestionType,
  payload: QuestionPayload,
  points: number,
  explanation: string,
  questionId: string,
  answer: unknown,
): Promise<GradeResult> {
  let correct = false;
  let correctAnswer: unknown = null;

  switch (type) {
    case 'mcq': {
      const p = payload as McqPayload;
      correct = gradeMcq(p, answer as string | undefined);
      correctAnswer = p.correctOptionId;
      break;
    }
    case 'output_prediction': {
      const p = payload as OutputPredictionPayload;
      correct = gradeOutputPrediction(p, answer as string | undefined);
      correctAnswer = p.correctChoice;
      break;
    }
    case 'debugging': {
      const p = payload as DebuggingPayload;
      correct = gradeDebugging(p, answer as string | undefined);
      correctAnswer = p.correctOptionId;
      break;
    }
    case 'interview': {
      const p = payload as InterviewPayload;
      correct = gradeInterview(p, answer as string | undefined);
      correctAnswer = p.correctOptionId;
      break;
    }
    case 'fill_blank': {
      const p = payload as FillBlankPayload;
      correct = gradeFillBlank(p, answer as Record<string, string> | undefined);
      correctAnswer = Object.fromEntries(p.blanks.map((b) => [b.id, b.answer]));
      break;
    }
    case 'drag_drop': {
      const p = payload as DragDropPayload;
      correct = gradeDragDrop(p, answer as string[] | undefined);
      correctAnswer = p.correctOrder;
      break;
    }
    case 'coding': {
      const p = payload as CodingPayload;
      correct = await gradeCoding(p, answer as string | undefined);
      correctAnswer = p.testCases.map((t) => t.expectedOutput);
      break;
    }
    default:
      correct = false;
  }

  return {
    questionId,
    correct,
    pointsEarned: correct ? points : 0,
    pointsPossible: points,
    explanation,
    userAnswer: answer ?? null,
    correctAnswer,
  };
}
