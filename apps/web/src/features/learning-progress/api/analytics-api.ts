import type { AnalyticsRange, AdminLearningAnalytics, StudentAnalytics } from '@learnverse/types';
import type { ApiResponse } from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export async function getStudentAnalytics(range: AnalyticsRange = '30d') {
  const res = await apiClient.get<ApiResponse<StudentAnalytics>>('/learning-analytics/student', {
    params: { range },
  });
  return res.data.data;
}

export async function getAdminLearningAnalytics(range: AnalyticsRange = '30d') {
  const res = await apiClient.get<ApiResponse<AdminLearningAnalytics>>('/learning-analytics/admin', {
    params: { range },
  });
  return res.data.data;
}

export async function dismissRecommendation(recommendationId: string) {
  const res = await apiClient.post<ApiResponse<{ dismissed: boolean }>>(
    `/learning-analytics/recommendations/${recommendationId}/dismiss`,
  );
  return res.data.data;
}
