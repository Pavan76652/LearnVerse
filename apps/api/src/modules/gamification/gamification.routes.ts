import { Router, type Router as RouterType } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  claimDailyRewardHandler,
  completePracticeHandler,
  getAchievementsHandler,
  getBadgesHandler,
  getCertificatesHandler,
  getChallengesHandler,
  getDailyMissionsHandler,
  getDailyRewardHandler,
  getGoalsHandler,
  getLeaderboardHandler,
  getProfileHandler,
  getStreakHandler,
  getXpHistoryHandler,
  recoverStreakHandler,
} from './gamification.controller.js';

export const gamificationRouter: RouterType = Router();

const practiceCompleteSchema = z.object({
  challengeId: z.string().trim().max(120).optional(),
  xpOverride: z.number().int().positive().max(5000).nullable().optional(),
});

gamificationRouter.use(authMiddleware);

gamificationRouter.get('/profile', asyncHandler(getProfileHandler));
gamificationRouter.get('/xp/history', asyncHandler(getXpHistoryHandler));
gamificationRouter.get('/achievements', asyncHandler(getAchievementsHandler));
gamificationRouter.get('/badges', asyncHandler(getBadgesHandler));
gamificationRouter.get('/goals', asyncHandler(getGoalsHandler));
gamificationRouter.get('/daily-missions', asyncHandler(getDailyMissionsHandler));
gamificationRouter.get('/streak', asyncHandler(getStreakHandler));
gamificationRouter.post('/streak/recover', asyncHandler(recoverStreakHandler));
gamificationRouter.get('/challenges', asyncHandler(getChallengesHandler));
gamificationRouter.get('/leaderboard', asyncHandler(getLeaderboardHandler));
gamificationRouter.get('/daily-reward', asyncHandler(getDailyRewardHandler));
gamificationRouter.post('/daily-reward/claim', asyncHandler(claimDailyRewardHandler));
gamificationRouter.post(
  '/practice/complete',
  validate(practiceCompleteSchema),
  asyncHandler(completePracticeHandler),
);
gamificationRouter.get('/certificates', asyncHandler(getCertificatesHandler));
gamificationRouter.get('/leaderboard/public', asyncHandler(getLeaderboardHandler));
