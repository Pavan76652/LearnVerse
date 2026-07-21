import { Router, type Router as RouterType } from 'express';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware, requireAdmin } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  dismissRecommendationHandler,
  getAdminAnalyticsHandler,
  getLearningCalendarHandler,
  getStudentAnalyticsHandler,
} from './analytics.controller.js';
import {
  analyticsRangeSchema,
  learningCalendarQuerySchema,
  recommendationIdSchema,
} from './analytics.validation.js';

export const learningAnalyticsRouter: RouterType = Router();

learningAnalyticsRouter.use(authMiddleware);

learningAnalyticsRouter.get(
  '/student',
  validate(analyticsRangeSchema, 'query'),
  asyncHandler(getStudentAnalyticsHandler),
);

learningAnalyticsRouter.get(
  '/calendar',
  validate(learningCalendarQuerySchema, 'query'),
  asyncHandler(getLearningCalendarHandler),
);

learningAnalyticsRouter.post(
  '/recommendations/:recommendationId/dismiss',
  validate(recommendationIdSchema, 'params'),
  asyncHandler(dismissRecommendationHandler),
);

learningAnalyticsRouter.get(
  '/admin',
  requireAdmin,
  validate(analyticsRangeSchema, 'query'),
  asyncHandler(getAdminAnalyticsHandler),
);
