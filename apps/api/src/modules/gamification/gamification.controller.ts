import type { Request, Response } from 'express';
import { successResponse } from '../../lib/response.js';
import {
  claimDailyReward,
  getAchievements,
  getBadges,
  getDailyMissionBoard,
  getDailyRewardStatus,
  getGamificationProfile,
  getLeaderboard,
  getStreakSnapshot,
  getUserCertificates,
  getUserChallenges,
  getUserGoals,
  getXpHistory,
  recoverStreak,
} from './gamification.service.js';

export async function getProfileHandler(req: Request, res: Response): Promise<void> {
  const profile = await getGamificationProfile(req.user!.sub);
  res.json(successResponse(profile, req.requestId));
}

export async function getXpHistoryHandler(req: Request, res: Response): Promise<void> {
  const limit = Number(req.query.limit ?? 20);
  const history = await getXpHistory(req.user!.sub, Number.isFinite(limit) ? limit : 20);
  res.json(successResponse(history, req.requestId));
}

export async function getAchievementsHandler(req: Request, res: Response): Promise<void> {
  const achievements = await getAchievements(req.user!.sub);
  res.json(successResponse(achievements, req.requestId));
}

export async function getBadgesHandler(req: Request, res: Response): Promise<void> {
  const badges = await getBadges(req.user!.sub);
  res.json(successResponse(badges, req.requestId));
}

export async function getGoalsHandler(req: Request, res: Response): Promise<void> {
  const goals = await getUserGoals(req.user!.sub);
  res.json(successResponse(goals, req.requestId));
}

export async function getDailyMissionsHandler(req: Request, res: Response): Promise<void> {
  const board = await getDailyMissionBoard(req.user!.sub);
  res.json(successResponse(board, req.requestId));
}

export async function getStreakHandler(req: Request, res: Response): Promise<void> {
  const streak = await getStreakSnapshot(req.user!.sub);
  res.json(successResponse(streak, req.requestId));
}

export async function recoverStreakHandler(req: Request, res: Response): Promise<void> {
  const body = req.body as { restoredCurrent?: number };
  const result = await recoverStreak(req.user!.sub, body?.restoredCurrent);
  res.json(successResponse(result, req.requestId));
}

export async function getChallengesHandler(req: Request, res: Response): Promise<void> {
  const challenges = await getUserChallenges(req.user!.sub);
  res.json(successResponse(challenges, req.requestId));
}

export async function getLeaderboardHandler(req: Request, res: Response): Promise<void> {
  const limit = Number(req.query.limit ?? 20);
  const leaderboard = await getLeaderboard(limit);
  res.json(successResponse(leaderboard, req.requestId));
}

export async function getDailyRewardHandler(req: Request, res: Response): Promise<void> {
  const status = await getDailyRewardStatus(req.user!.sub);
  res.json(successResponse(status, req.requestId));
}

export async function claimDailyRewardHandler(req: Request, res: Response): Promise<void> {
  const result = await claimDailyReward(req.user!.sub);
  res.json(successResponse(result, req.requestId));
}

export async function completePracticeHandler(req: Request, res: Response): Promise<void> {
  const body = req.body as { challengeId?: string; xpOverride?: number | null };
  const { onPracticeChallengeComplete } = await import('./gamification.engine.js');
  const xpAward = await onPracticeChallengeComplete(req.user!.sub, body);
  res.status(201).json(successResponse(xpAward, req.requestId));
}

export async function getCertificatesHandler(req: Request, res: Response): Promise<void> {
  const certificates = await getUserCertificates(req.user!.sub);
  res.json(successResponse(certificates, req.requestId));
}
