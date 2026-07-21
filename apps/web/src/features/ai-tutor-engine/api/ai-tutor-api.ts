import type {
  ApiResponse,
  ExplanationLevel,
  TutorCompleteRequest,
  TutorCompleteResponse,
  TutorContext,
  TutorMode,
  TutorSessionDetail,
  TutorSessionSummary,
  TutorUsageSummary,
} from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export async function completeTutor(input: TutorCompleteRequest) {
  const res = await apiClient.post<ApiResponse<TutorCompleteResponse>>('/ai-tutor/complete', input);
  return res.data.data;
}

export async function createTutorSession(input: {
  courseId: string;
  lessonId?: string;
  contentBlockId?: string;
  title?: string;
  mode?: TutorMode;
  explanationLevel?: ExplanationLevel;
  context?: TutorContext;
}) {
  const res = await apiClient.post<ApiResponse<TutorSessionSummary>>('/ai-tutor/sessions', input);
  return res.data.data;
}

export async function listTutorSessions(params?: { lessonId?: string; contentBlockId?: string }) {
  const res = await apiClient.get<ApiResponse<TutorSessionSummary[]>>('/ai-tutor/sessions', {
    params,
  });
  return res.data.data;
}

export async function getTutorSession(sessionId: string) {
  const res = await apiClient.get<ApiResponse<TutorSessionDetail>>(`/ai-tutor/sessions/${sessionId}`);
  return res.data.data;
}

export async function getTutorUsage() {
  const res = await apiClient.get<ApiResponse<TutorUsageSummary>>('/ai-tutor/usage');
  return res.data.data;
}

export async function updateTutorSession(
  sessionId: string,
  input: {
    title?: string;
    mode?: TutorMode;
    explanationLevel?: ExplanationLevel;
    context?: TutorContext;
  },
) {
  const res = await apiClient.patch<ApiResponse<TutorSessionSummary>>(
    `/ai-tutor/sessions/${sessionId}`,
    input,
  );
  return res.data.data;
}
