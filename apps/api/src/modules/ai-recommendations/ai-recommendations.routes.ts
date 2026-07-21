import { Router, type Router as RouterType } from 'express';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  dismissHandler,
  getEngineHandler,
  getInsightsHandler,
  getNextBestHandler,
  getProfileHandler,
  getRoadmapHandler,
  getStudyPlansHandler,
  refreshHandler,
} from './ai-recommendations.controller.js';
import { recommendationIdParamSchema, refreshQuerySchema } from './ai-recommendations.validation.js';

export const aiRecommendationsRouter: RouterType = Router();

aiRecommendationsRouter.use(authMiddleware);

aiRecommendationsRouter.get('/', validate(refreshQuerySchema, 'query'), asyncHandler(getEngineHandler));
aiRecommendationsRouter.get('/next-best', asyncHandler(getNextBestHandler));
aiRecommendationsRouter.post('/refresh', asyncHandler(refreshHandler));
aiRecommendationsRouter.get('/profile', asyncHandler(getProfileHandler));
aiRecommendationsRouter.get('/roadmap', asyncHandler(getRoadmapHandler));
aiRecommendationsRouter.get('/study-plans', asyncHandler(getStudyPlansHandler));
aiRecommendationsRouter.get('/insights', asyncHandler(getInsightsHandler));
aiRecommendationsRouter.post(
  '/recommendations/:id/dismiss',
  validate(recommendationIdParamSchema, 'params'),
  asyncHandler(dismissHandler),
);
