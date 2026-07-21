import { Router, type Router as RouterType } from 'express';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  getAnalyticsHandler,
  getAssessmentHandler,
  getAttemptResultsHandler,
  getLeaderboardHandler,
  listAssessmentsHandler,
  startAssessmentHandler,
  submitAssessmentHandler,
} from './python-assessments.controller.js';
import {
  assessmentSlugParamSchema,
  attemptIdParamSchema,
  leaderboardQuerySchema,
  submitAssessmentSchema,
} from './python-assessments.validation.js';

export const pythonAssessmentsRouter: RouterType = Router();

pythonAssessmentsRouter.get('/', asyncHandler(listAssessmentsHandler));
pythonAssessmentsRouter.get(
  '/leaderboard',
  validate(leaderboardQuerySchema, 'query'),
  asyncHandler(getLeaderboardHandler),
);

pythonAssessmentsRouter.use(authMiddleware);

pythonAssessmentsRouter.get('/me/analytics', asyncHandler(getAnalyticsHandler));
pythonAssessmentsRouter.post(
  '/attempts/:attemptId/submit',
  validate(attemptIdParamSchema, 'params'),
  validate(submitAssessmentSchema),
  asyncHandler(submitAssessmentHandler),
);
pythonAssessmentsRouter.get(
  '/attempts/:attemptId/results',
  validate(attemptIdParamSchema, 'params'),
  asyncHandler(getAttemptResultsHandler),
);
pythonAssessmentsRouter.post(
  '/:slug/start',
  validate(assessmentSlugParamSchema, 'params'),
  asyncHandler(startAssessmentHandler),
);
pythonAssessmentsRouter.get(
  '/:slug',
  validate(assessmentSlugParamSchema, 'params'),
  asyncHandler(getAssessmentHandler),
);
