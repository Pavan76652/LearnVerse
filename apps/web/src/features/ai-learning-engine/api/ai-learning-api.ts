import type {
  ApiResponse,
  AutoSaveRequest,
  ExecuteCodeRequest,
  ExecuteCodeResponse,
  RecordFlashcardReviewRequest,
  SendTutorMessageRequest,
  TutorMessageResponse,
} from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export async function sendTutorMessage(input: SendTutorMessageRequest) {
  const res = await apiClient.post<ApiResponse<TutorMessageResponse>>('/ai-learning/tutor/messages', input);
  return res.data.data;
}

export async function executeCode(input: ExecuteCodeRequest) {
  const res = await apiClient.post<ApiResponse<ExecuteCodeResponse>>('/ai-learning/code/execute', input);
  return res.data.data;
}

export async function autoSaveLessonDraft(lessonId: string, input: AutoSaveRequest) {
  const res = await apiClient.post<ApiResponse<unknown>>(`/courses/lessons/${lessonId}/auto-save`, input);
  return res.data.data;
}

export async function recordFlashcardReview(input: RecordFlashcardReviewRequest) {
  const res = await apiClient.post<ApiResponse<unknown>>('/ai-learning/flashcards/reviews', input);
  return res.data.data;
}
