import { Router, type Router as RouterType } from 'express';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware, requireAdmin } from '../../middleware/auth.middleware.js';
import {
  getAdminAnalyticsHandler,
  getDashboardHandler,
  getProgressHandler,
} from './progress.controller.js';

export const progressRouter: RouterType = Router();

progressRouter.use(authMiddleware);

progressRouter.get('/dashboard', asyncHandler(getDashboardHandler));
progressRouter.get('/me', asyncHandler(getProgressHandler));
progressRouter.get('/analytics', requireAdmin, asyncHandler(getAdminAnalyticsHandler));
