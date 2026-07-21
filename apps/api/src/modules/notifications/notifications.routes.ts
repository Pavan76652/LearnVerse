import { Router, type Router as RouterType } from 'express';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware, requireAdmin } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  createHandler,
  deleteHandler,
  listHandler,
  markAllReadHandler,
  markReadHandler,
  unreadCountHandler,
} from './notifications.controller.js';
import {
  createNotificationBodySchema,
  listNotificationsQuerySchema,
  notificationIdParamSchema,
} from './notifications.validation.js';

/**
 * Notification System — authenticated inbox for all roles.
 * HTTP create is admin-only; domain emitters use the service directly.
 */
export const notificationsRouter: RouterType = Router();

notificationsRouter.use(authMiddleware);

notificationsRouter.get(
  '/',
  validate(listNotificationsQuerySchema, 'query'),
  asyncHandler(listHandler),
);
notificationsRouter.get('/unread-count', asyncHandler(unreadCountHandler));
notificationsRouter.post(
  '/',
  requireAdmin,
  validate(createNotificationBodySchema),
  asyncHandler(createHandler),
);
notificationsRouter.post('/read-all', asyncHandler(markAllReadHandler));
notificationsRouter.patch(
  '/:id/read',
  validate(notificationIdParamSchema, 'params'),
  asyncHandler(markReadHandler),
);
notificationsRouter.delete(
  '/:id',
  validate(notificationIdParamSchema, 'params'),
  asyncHandler(deleteHandler),
);
