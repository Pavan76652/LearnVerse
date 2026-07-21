import type {
  CreatePlaygroundShareRequest,
  ExecutePlaygroundRequest,
  PlaygroundExecutionResult,
  PlaygroundFile,
  PlaygroundLanguage,
  PlaygroundMode,
  PlaygroundSessionRecord,
  SavePlaygroundSessionRequest,
} from '@learnverse/playground';
import type { ApiResponse } from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export async function createPlaygroundSession(input: SavePlaygroundSessionRequest) {
  const res = await apiClient.post<ApiResponse<PlaygroundSessionRecord>>('/playground/sessions', input);
  return res.data.data;
}

export async function listPlaygroundSessions() {
  const res = await apiClient.get<ApiResponse<PlaygroundSessionRecord[]>>('/playground/sessions');
  return res.data.data;
}

export async function getPlaygroundSession(sessionId: string) {
  const res = await apiClient.get<ApiResponse<PlaygroundSessionRecord>>(`/playground/sessions/${sessionId}`);
  return res.data.data;
}

export async function savePlaygroundSession(sessionId: string, input: SavePlaygroundSessionRequest) {
  const res = await apiClient.patch<ApiResponse<PlaygroundSessionRecord>>(
    `/playground/sessions/${sessionId}`,
    input,
  );
  return res.data.data;
}

export async function deletePlaygroundSession(sessionId: string) {
  const res = await apiClient.delete<ApiResponse<{ id: string }>>(`/playground/sessions/${sessionId}`);
  return res.data.data;
}

export async function executePlayground(input: ExecutePlaygroundRequest) {
  const res = await apiClient.post<ApiResponse<PlaygroundExecutionResult>>('/playground/execute', input);
  return res.data.data;
}

export async function createPlaygroundShare(input: CreatePlaygroundShareRequest) {
  const res = await apiClient.post<ApiResponse<{ slug: string; sessionId: string; url: string }>>(
    '/playground/share',
    input,
  );
  return res.data.data;
}

export async function getPlaygroundShare(slug: string) {
  const res = await apiClient.get<
    ApiResponse<{ title: string; mode: PlaygroundMode; files: PlaygroundFile[]; updatedAt: string }>
  >(`/playground/share/${slug}`);
  return res.data.data;
}

export interface PlaygroundAttemptRecord {
  id: string;
  language: string;
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
  createdAt: string;
}

export async function listPlaygroundAttempts(sessionId: string) {
  const res = await apiClient.get<ApiResponse<PlaygroundAttemptRecord[]>>(
    `/playground/sessions/${sessionId}/attempts`,
  );
  return res.data.data;
}

export interface PlaygroundAiAssistResult {
  reply: string;
  sessionId: string;
  mode: string;
}

export async function requestPlaygroundAiExplanation(input: {
  sourceCode: string;
  language: PlaygroundLanguage;
  stderr?: string;
  tutorSessionId?: string;
}) {
  const res = await apiClient.post<ApiResponse<PlaygroundAiAssistResult>>(
    '/playground/ai-assist',
    {
      action: 'explain',
      ...input,
    },
  );
  return res.data.data;
}
