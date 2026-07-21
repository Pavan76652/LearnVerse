import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { XpAwardResult, XpTransactionItem } from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';
import { showXpGain } from '../store/xp-gain.store';

interface ApiEnvelope<T> {
  data: T;
}

export async function fetchXpHistory(limit = 30): Promise<XpTransactionItem[]> {
  const { data } = await apiClient.get<ApiEnvelope<XpTransactionItem[]>>('/gamification/xp/history', {
    params: { limit },
  });
  return data.data;
}

export async function completePracticeChallenge(input?: {
  challengeId?: string;
  xpOverride?: number | null;
}): Promise<XpAwardResult> {
  const { data } = await apiClient.post<ApiEnvelope<XpAwardResult>>(
    '/gamification/practice/complete',
    input ?? {},
  );
  return data.data;
}

export function useXpHistory(limit = 30, enabled = true) {
  return useQuery({
    queryKey: ['gamification', 'xp', 'history', limit],
    queryFn: () => fetchXpHistory(limit),
    enabled,
    staleTime: 30_000,
  });
}

/** Completes a practice challenge and plays the XP gain animation. */
export function useCompletePracticeChallenge() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: completePracticeChallenge,
    onSuccess: (award) => {
      showXpGain(award);
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
      void queryClient.invalidateQueries({ queryKey: ['progress'] });
    },
  });
}
