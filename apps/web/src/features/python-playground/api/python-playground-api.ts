import type { PythonCodeTraceData } from '@learnverse/visualization';
import type { ApiResponse } from '@learnverse/types';
import type { PlaygroundExecutionResult } from '@learnverse/playground';
import { apiClient } from '../../../lib/api-client';
import {
  createPlaygroundSession,
  executePlayground,
  listPlaygroundSessions,
  savePlaygroundSession,
} from '../../playground/api/playground-api';

export interface PythonAiAssistResult {
  reply: string;
  sessionId: string;
  mode: string;
}

export async function requestPythonAiAssist(input: {
  action: 'explain' | 'optimize' | 'hint' | 'debug';
  sourceCode: string;
  stderr?: string;
  tutorSessionId?: string;
}) {
  const res = await apiClient.post<ApiResponse<PythonAiAssistResult>>('/playground/ai-assist', input);
  return res.data.data;
}

export async function tracePythonPlayground(sourceCode: string) {
  const res = await apiClient.post<ApiResponse<PythonCodeTraceData>>('/ai-learning/code/trace', {
    sourceCode,
    maxSteps: 200,
  });
  return res.data.data;
}

export async function runPythonPlayground(input: {
  sourceCode: string;
  stdin?: string;
  sessionId?: string;
}): Promise<PlaygroundExecutionResult> {
  const files = [
    {
      id: crypto.randomUUID(),
      name: 'main.py',
      language: 'python' as const,
      content: input.sourceCode,
      isEntry: true,
    },
  ];

  return executePlayground({
    mode: 'script',
    files,
    stdin: input.stdin,
    sessionId: input.sessionId,
  });
}

export async function ensurePythonPlaygroundSession(title: string, sourceCode: string) {
  const sessions = await listPlaygroundSessions();
  const existing = sessions.find((s) => s.title === title && s.mode === 'script');
  if (existing) return existing.id;

  const session = await createPlaygroundSession({
    title,
    mode: 'script',
    files: [
      {
        id: crypto.randomUUID(),
        name: 'main.py',
        language: 'python',
        content: sourceCode,
        isEntry: true,
      },
    ],
  });
  return session.id;
}

export async function persistPythonPlaygroundSession(
  sessionId: string,
  title: string,
  sourceCode: string,
) {
  await savePlaygroundSession(sessionId, {
    title,
    mode: 'script',
    files: [
      {
        id: crypto.randomUUID(),
        name: 'main.py',
        language: 'python',
        content: sourceCode,
        isEntry: true,
      },
    ],
  });
}
