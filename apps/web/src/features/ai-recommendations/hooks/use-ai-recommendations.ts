import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  dismissAiRecommendation,
  getNextBestRecommendations,
  getRecommendationEngine,
  refreshRecommendations,
} from '../api/ai-recommendations-api';

export function useRecommendationEngine(refreshOnMount = false) {
  return useQuery({
    queryKey: ['ai-recommendations', 'engine'],
    queryFn: () => getRecommendationEngine(refreshOnMount),
  });
}

/** Heuristic Recommendation Engine — next best learning activity. */
export function useNextBestRecommendations() {
  return useQuery({
    queryKey: ['ai-recommendations', 'next-best'],
    queryFn: getNextBestRecommendations,
    staleTime: 60_000,
  });
}

export function useRefreshRecommendations() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: refreshRecommendations,
    onSuccess: (data) => {
      queryClient.setQueryData(['ai-recommendations', 'engine'], data);
      void queryClient.invalidateQueries({ queryKey: ['ai-recommendations', 'next-best'] });
      void queryClient.invalidateQueries({ queryKey: ['learning-analytics', 'student'] });
    },
  });
}

export function useDismissAiRecommendation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: dismissAiRecommendation,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['ai-recommendations', 'engine'] });
      void queryClient.invalidateQueries({ queryKey: ['ai-recommendations', 'next-best'] });
      void queryClient.invalidateQueries({ queryKey: ['learning-analytics', 'student'] });
    },
  });
}
