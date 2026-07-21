import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { showXpGain } from '../../xp-engine';
import {
  claimDailyReward,
  getAchievements,
  getAdminAnalytics,
  getBadges,
  getChallenges,
  getDailyMissions,
  getGoals,
  getLeaderboard,
  getProgressSummary,
  getStreakSnapshot,
  getStudentDashboard,
  recoverStreak,
} from '../api/progress-api';

export function useStudentDashboard() {
  return useQuery({
    queryKey: ['progress', 'dashboard'],
    queryFn: getStudentDashboard,
    staleTime: 30_000,
  });
}

export function useProgressSummary() {
  return useQuery({ queryKey: ['progress', 'me'], queryFn: getProgressSummary, staleTime: 30_000 });
}

export function useAdminAnalytics() {
  return useQuery({ queryKey: ['progress', 'analytics'], queryFn: getAdminAnalytics });
}

export function useLeaderboard() {
  return useQuery({
    queryKey: ['gamification', 'leaderboard'],
    queryFn: () => getLeaderboard(20),
    staleTime: 60_000,
  });
}

export function useAchievements() {
  return useQuery({
    queryKey: ['gamification', 'achievements'],
    queryFn: getAchievements,
    staleTime: 60_000,
  });
}

export function useBadges() {
  return useQuery({
    queryKey: ['gamification', 'badges'],
    queryFn: getBadges,
    staleTime: 60_000,
  });
}

export function useGoals() {
  return useQuery({ queryKey: ['gamification', 'goals'], queryFn: getGoals, staleTime: 30_000 });
}

export function useDailyMissions() {
  return useQuery({
    queryKey: ['gamification', 'daily-missions'],
    queryFn: getDailyMissions,
    staleTime: 30_000,
  });
}

export function useStreakSnapshot() {
  return useQuery({
    queryKey: ['gamification', 'streak'],
    queryFn: getStreakSnapshot,
    staleTime: 30_000,
  });
}

export function useRecoverStreak() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (restoredCurrent?: number) => recoverStreak(restoredCurrent),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['gamification', 'streak'] });
      void queryClient.invalidateQueries({ queryKey: ['progress'] });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
    },
  });
}

export function useChallenges() {
  return useQuery({ queryKey: ['gamification', 'challenges'], queryFn: getChallenges });
}

/** Prefer `@learnverse` xp-engine hook — this re-exports the same query shape for older call sites. */
export { useXpHistory } from '../../xp-engine';

export function useClaimDailyReward() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: claimDailyReward,
    onSuccess: (result) => {
      if (result.xpAward) showXpGain(result.xpAward);
      void queryClient.invalidateQueries({ queryKey: ['progress'] });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
    },
  });
}
