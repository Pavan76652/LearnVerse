import { Router, type Router as RouterType } from 'express';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  aiAssistHandler,
  createSessionHandler,
  createShareHandler,
  deleteSessionHandler,
  executeHandler,
  getSessionHandler,
  getShareHandler,
  listAttemptsHandler,
  listSessionsHandler,
  saveSessionHandler,
} from './playground.controller.js';
import {
  aiAssistSchema,
  createShareSchema,
  executePlaygroundSchema,
  saveSessionSchema,
  sessionIdParamSchema,
  shareSlugParamSchema,
} from './playground.validation.js';

export const playgroundRouter: RouterType = Router();

playgroundRouter.get(
  '/share/:slug',
  validate(shareSlugParamSchema, 'params'),
  asyncHandler(getShareHandler),
);

playgroundRouter.use(authMiddleware);

playgroundRouter.post('/sessions', validate(saveSessionSchema), asyncHandler(createSessionHandler));
playgroundRouter.get('/sessions', asyncHandler(listSessionsHandler));
playgroundRouter.get(
  '/sessions/:sessionId',
  validate(sessionIdParamSchema, 'params'),
  asyncHandler(getSessionHandler),
);
playgroundRouter.patch(
  '/sessions/:sessionId',
  validate(sessionIdParamSchema, 'params'),
  validate(saveSessionSchema),
  asyncHandler(saveSessionHandler),
);
playgroundRouter.delete(
  '/sessions/:sessionId',
  validate(sessionIdParamSchema, 'params'),
  asyncHandler(deleteSessionHandler),
);
playgroundRouter.post('/execute', validate(executePlaygroundSchema), asyncHandler(executeHandler));
playgroundRouter.post('/ai-assist', validate(aiAssistSchema), asyncHandler(aiAssistHandler));
playgroundRouter.get(
  '/sessions/:sessionId/attempts',
  validate(sessionIdParamSchema, 'params'),
  asyncHandler(listAttemptsHandler),
);
playgroundRouter.post('/share', validate(createShareSchema), asyncHandler(createShareHandler));
