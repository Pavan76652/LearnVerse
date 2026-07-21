import type {
  ApiResponse,
  AiRecommendationEngineResponse,
  NextBestRecommendationResponse,
} from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export async function getRecommendationEngine(refresh = true) {
  const res = await apiClient.get<ApiResponse<AiRecommendationEngineResponse>>(
    '/ai-recommendations',
    { params: { refresh: refresh ? 'true' : 'false' } },
  );
  return res.data.data;
}

/** Heuristic next-best recommendations — no AI. */
export async function getNextBestRecommendations() {
  const res = await apiClient.get<ApiResponse<NextBestRecommendationResponse>>(
    '/ai-recommendations/next-best',
  );
  return res.data.data;
}

export async function refreshRecommendations() {
  const res = await apiClient.post<ApiResponse<AiRecommendationEngineResponse>>(
    '/ai-recommendations/refresh',
  );
  return res.data.data;
}

export async function dismissAiRecommendation(id: string) {
  const res = await apiClient.post<ApiResponse<{ id: string }>>(
    `/ai-recommendations/recommendations/${id}/dismiss`,
  );
  return res.data.data;
}
