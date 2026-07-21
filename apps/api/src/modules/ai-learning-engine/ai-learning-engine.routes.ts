import { Router, type Router as RouterType } from 'express';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  autoSaveHandler,
  createTutorSessionHandler,
  executeCodeHandler,
  listTutorSessionsHandler,
  recordFlashcardReviewHandler,
  sendTutorMessageHandler,
  traceCodeHandler,
} from './ai-learning-engine.controller.js';
import {
  autoSaveSchema,
  createTutorSessionSchema,
  executeCodeSchema,
  recordFlashcardReviewSchema,
  sendTutorMessageSchema,
  traceCodeSchema,
} from './ai-learning-engine.validation.js';

export const aiLearningRouter: RouterType = Router();

aiLearningRouter.use(authMiddleware);

aiLearningRouter.post('/tutor/sessions', validate(createTutorSessionSchema), asyncHandler(createTutorSessionHandler));
aiLearningRouter.get('/tutor/sessions', asyncHandler(listTutorSessionsHandler));
aiLearningRouter.post('/tutor/messages', validate(sendTutorMessageSchema), asyncHandler(sendTutorMessageHandler));
aiLearningRouter.post('/code/execute', validate(executeCodeSchema), asyncHandler(executeCodeHandler));
aiLearningRouter.post('/code/trace', validate(traceCodeSchema), asyncHandler(traceCodeHandler));
aiLearningRouter.post(
  '/lessons/:lessonId/auto-save',
  validate(autoSaveSchema),
  asyncHandler(autoSaveHandler),
);
aiLearningRouter.post(
  '/flashcards/reviews',
  validate(recordFlashcardReviewSchema),
  asyncHandler(recordFlashcardReviewHandler),
);
