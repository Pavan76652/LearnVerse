import { Router, type Router as RouterType } from 'express';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  completeTutorHandler,
  createAiTutorSessionHandler,
  getAiTutorSessionHandler,
  getAiTutorUsageHandler,
  listAiTutorSessionsHandler,
  updateAiTutorSessionHandler,
} from './ai-tutor.controller.js';
import { aiTutorRateLimiter } from './ai-tutor-rate-limit.middleware.js';
import {
  createAiTutorSessionSchema,
  tutorCompleteSchema,
  updateAiTutorSessionSchema,
} from './ai-tutor.validation.js';

export const aiTutorRouter: RouterType = Router();

aiTutorRouter.use(authMiddleware);
aiTutorRouter.use(aiTutorRateLimiter);

aiTutorRouter.get('/usage', asyncHandler(getAiTutorUsageHandler));
aiTutorRouter.post('/sessions', validate(createAiTutorSessionSchema), asyncHandler(createAiTutorSessionHandler));
aiTutorRouter.get('/sessions', asyncHandler(listAiTutorSessionsHandler));
aiTutorRouter.get('/sessions/:sessionId', asyncHandler(getAiTutorSessionHandler));
aiTutorRouter.patch(
  '/sessions/:sessionId',
  validate(updateAiTutorSessionSchema),
  asyncHandler(updateAiTutorSessionHandler),
);
aiTutorRouter.post('/complete', validate(tutorCompleteSchema), asyncHandler(completeTutorHandler));
