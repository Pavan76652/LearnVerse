import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AnalyticsRange } from '@learnverse/types';
import {
  dismissRecommendation,
  getAdminLearningAnalytics,
  getStudentAnalytics,
} from '../api/analytics-api';

export function useStudentAnalytics(range: AnalyticsRange = '30d') {
  return useQuery({
    queryKey: ['learning-analytics', 'student', range],
    queryFn: () => getStudentAnalytics(range),
  });
}

export function useAdminLearningAnalytics(range: AnalyticsRange = '30d') {
  return useQuery({
    queryKey: ['learning-analytics', 'admin', range],
    queryFn: () => getAdminLearningAnalytics(range),
    // Fail fast so the dashboard can switch to its offline preview quickly.
    retry: 1,
  });
}

export function useDismissRecommendation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: dismissRecommendation,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['learning-analytics'] });
    },
  });
}
