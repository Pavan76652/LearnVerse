import type {
  ApiResponse,
  AchievementItem,
  AdminAnalytics,
  BadgeItem,
  ChallengeItem,
  DailyMissionBoard,
  DailyRewardStatus,
  GamificationProfile,
  LeaderboardEntry,
  ProgressSummary,
  StreakSnapshot,
  StudentDashboard,
  UserCertificateItem,
  UserGoalItem,
  XpTransactionItem,
} from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export async function getStudentDashboard() {
  const res = await apiClient.get<ApiResponse<StudentDashboard>>('/progress/dashboard');
  return res.data.data;
}

export async function getProgressSummary() {
  const res = await apiClient.get<ApiResponse<ProgressSummary>>('/progress/me');
  return res.data.data;
}

export async function getAdminAnalytics() {
  const res = await apiClient.get<ApiResponse<AdminAnalytics>>('/progress/analytics');
  return res.data.data;
}

export async function getGamificationProfile() {
  const res = await apiClient.get<ApiResponse<GamificationProfile>>('/gamification/profile');
  return res.data.data;
}

export async function getLeaderboard(limit = 20) {
  const res = await apiClient.get<ApiResponse<LeaderboardEntry[]>>('/gamification/leaderboard', {
    params: { limit },
  });
  return res.data.data;
}

export async function getAchievements() {
  const res = await apiClient.get<ApiResponse<AchievementItem[]>>('/gamification/achievements');
  return res.data.data;
}

export async function getBadges() {
  const res = await apiClient.get<ApiResponse<BadgeItem[]>>('/gamification/badges');
  return res.data.data;
}

export async function getGoals() {
  const res = await apiClient.get<ApiResponse<UserGoalItem[]>>('/gamification/goals');
  return res.data.data;
}

export async function getDailyMissions() {
  const res = await apiClient.get<ApiResponse<DailyMissionBoard>>('/gamification/daily-missions');
  return res.data.data;
}

export async function getStreakSnapshot() {
  const res = await apiClient.get<ApiResponse<StreakSnapshot>>('/gamification/streak');
  return res.data.data;
}

export async function recoverStreak(restoredCurrent?: number) {
  const res = await apiClient.post<ApiResponse<{ recovered: boolean; snapshot: StreakSnapshot }>>(
    '/gamification/streak/recover',
    { restoredCurrent },
  );
  return res.data.data;
}

export async function getChallenges() {
  const res = await apiClient.get<ApiResponse<ChallengeItem[]>>('/gamification/challenges');
  return res.data.data;
}

export async function getDailyRewardStatus() {
  const res = await apiClient.get<ApiResponse<DailyRewardStatus>>('/gamification/daily-reward');
  return res.data.data;
}

export async function claimDailyReward() {
  const res = await apiClient.post<
    ApiResponse<{
      alreadyClaimed: boolean;
      xpAward?: {
        awarded: boolean;
        amount: number;
        coins: number;
        description: string | null;
        leveledUp: boolean;
        level: number;
        previousLevel: number;
      } | null;
    }>
  >('/gamification/daily-reward/claim');
  return res.data.data;
}

export async function getXpHistory() {
  const res = await apiClient.get<ApiResponse<XpTransactionItem[]>>('/gamification/xp/history');
  return res.data.data;
}

export async function getCertificates() {
  const res = await apiClient.get<ApiResponse<UserCertificateItem[]>>('/gamification/certificates');
  return res.data.data;
}
