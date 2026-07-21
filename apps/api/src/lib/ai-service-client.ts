import { env } from '../config/env.js';

interface AiServiceResponse<T> {
  data: T;
}

export async function callAiService<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const response = await fetch(`${env.AI_SERVICE_URL}${path}`, {
    method: options.method ?? 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Service-Secret': env.AI_SERVICE_SECRET,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(errorBody?.error?.message ?? `AI service error: ${response.status}`);
  }

  const payload = (await response.json()) as AiServiceResponse<T>;
  return payload.data;
}

export interface AiTutorRespondInput {
  message: string;
  lessonContext?: string;
  history?: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
}

export interface AiTutorRespondOutput {
  reply: string;
  metadata?: Record<string, unknown>;
}

export interface AiCodeExecuteInput {
  language: 'python' | 'javascript' | 'typescript' | 'sql';
  sourceCode: string;
  timeoutMs?: number;
  files?: Array<{ name: string; language: string; content: string; isEntry?: boolean }>;
  stdin?: string;
}

export interface AiCodeExecuteOutput {
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
  previewHtml?: string | null;
  tableColumns?: string[] | null;
  tableRows?: string[][] | null;
}

export interface AiTutorCompleteInput {
  message: string;
  mode?: string;
  explanationLevel?: string;
  lessonContext?: string;
  context?: Record<string, unknown>;
  history?: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
}

export interface AiTutorTokenUsage {
  provider: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  mode: string;
  latencyMs: number;
}

export interface AiTutorCompleteOutput {
  reply: string;
  usage: AiTutorTokenUsage;
  structured?: Record<string, unknown> | null;
}

export function tutorComplete(input: AiTutorCompleteInput): Promise<AiTutorCompleteOutput> {
  return callAiService<AiTutorCompleteOutput>('/api/v1/tutor/complete', { body: input });
}

export function tutorRespond(input: AiTutorRespondInput): Promise<AiTutorRespondOutput> {
  return callAiService<AiTutorRespondOutput>('/api/v1/tutor/respond', { body: input });
}

export function executeCode(input: AiCodeExecuteInput): Promise<AiCodeExecuteOutput> {
  return callAiService<AiCodeExecuteOutput>('/api/v1/code/execute', { body: input });
}

export interface AiCodeTraceInput {
  sourceCode: string;
  maxSteps?: number;
  stdin?: string;
  timeoutMs?: number;
}

export interface AiCodeTraceOutput {
  language: string;
  source: string;
  steps: Array<Record<string, unknown>>;
  truncated: boolean;
  error?: string | null;
  durationMs: number;
}

export function traceCode(input: AiCodeTraceInput): Promise<AiCodeTraceOutput> {
  return callAiService<AiCodeTraceOutput>('/api/v1/code/trace', { body: input });
}

export interface AiGenerateRecommendationsInput {
  profile: Record<string, unknown>;
  heuristicRecommendations: Array<Record<string, unknown>>;
  heuristicFeedback: string;
}

export interface AiGenerateRecommendationsOutput {
  aiFeedback: string;
  enhancedRecommendations: Array<Record<string, unknown>>;
  interviewQuestions: string[];
}

export function generateRecommendations(
  input: AiGenerateRecommendationsInput,
): Promise<AiGenerateRecommendationsOutput> {
  return callAiService<AiGenerateRecommendationsOutput>('/api/v1/recommendations/generate', {
    body: input,
  });
}
