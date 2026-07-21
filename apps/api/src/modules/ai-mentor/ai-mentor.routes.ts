import { Router, type Router as RouterType } from 'express';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  createMentorConversationHandler,
  getMentorCapabilitiesHandler,
  getMentorConversationHandler,
  getMentorHistoryHandler,
  getMentorSuggestionsHandler,
  listMentorConversationsHandler,
  sendMentorMessageHandler,
  updateMentorConversationHandler,
} from './ai-mentor.controller.js';
import {
  createMentorConversationSchema,
  listMentorConversationsSchema,
  mentorHistorySchema,
  mentorSuggestionsSchema,
  sendMentorMessageSchema,
  updateMentorConversationSchema,
} from './ai-mentor.validation.js';

export const aiMentorRouter: RouterType = Router();

aiMentorRouter.use(authMiddleware);

aiMentorRouter.get('/capabilities', asyncHandler(getMentorCapabilitiesHandler));
aiMentorRouter.post(
  '/suggestions',
  validate(mentorSuggestionsSchema),
  asyncHandler(getMentorSuggestionsHandler),
);

aiMentorRouter.post(
  '/conversations',
  validate(createMentorConversationSchema),
  asyncHandler(createMentorConversationHandler),
);
aiMentorRouter.get(
  '/conversations',
  validate(listMentorConversationsSchema, 'query'),
  asyncHandler(listMentorConversationsHandler),
);
aiMentorRouter.get('/conversations/:conversationId', asyncHandler(getMentorConversationHandler));
aiMentorRouter.patch(
  '/conversations/:conversationId',
  validate(updateMentorConversationSchema),
  asyncHandler(updateMentorConversationHandler),
);
aiMentorRouter.get(
  '/conversations/:conversationId/messages',
  validate(mentorHistorySchema, 'query'),
  asyncHandler(getMentorHistoryHandler),
);
aiMentorRouter.post(
  '/conversations/:conversationId/messages',
  validate(sendMentorMessageSchema),
  asyncHandler(sendMentorMessageHandler),
);
