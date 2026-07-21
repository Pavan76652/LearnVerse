import { Router, type Router as RouterType } from 'express';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware, requireAdmin } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  createHandler,
  deleteHandler,
  dispatchDueHandler,
  getHandler,
  listHandler,
  previewHandler,
  scheduleHandler,
  sendHandler,
  updateHandler,
} from './announcements.controller.js';
import {
  announcementIdParamSchema,
  createAnnouncementBodySchema,
  listAnnouncementsQuerySchema,
  scheduleAnnouncementBodySchema,
  updateAnnouncementBodySchema,
} from './announcements.validation.js';

/** Admin Announcement module — create, schedule, preview, and send (inbox only). */
export const announcementsRouter: RouterType = Router();

announcementsRouter.use(authMiddleware, requireAdmin);

announcementsRouter.get(
  '/',
  validate(listAnnouncementsQuerySchema, 'query'),
  asyncHandler(listHandler),
);
announcementsRouter.post(
  '/dispatch-due',
  asyncHandler(dispatchDueHandler),
);
announcementsRouter.post(
  '/',
  validate(createAnnouncementBodySchema),
  asyncHandler(createHandler),
);
announcementsRouter.get(
  '/:id',
  validate(announcementIdParamSchema, 'params'),
  asyncHandler(getHandler),
);
announcementsRouter.patch(
  '/:id',
  validate(announcementIdParamSchema, 'params'),
  validate(updateAnnouncementBodySchema),
  asyncHandler(updateHandler),
);
announcementsRouter.delete(
  '/:id',
  validate(announcementIdParamSchema, 'params'),
  asyncHandler(deleteHandler),
);
announcementsRouter.post(
  '/:id/schedule',
  validate(announcementIdParamSchema, 'params'),
  validate(scheduleAnnouncementBodySchema),
  asyncHandler(scheduleHandler),
);
announcementsRouter.get(
  '/:id/preview',
  validate(announcementIdParamSchema, 'params'),
  asyncHandler(previewHandler),
);
announcementsRouter.post(
  '/:id/send',
  validate(announcementIdParamSchema, 'params'),
  asyncHandler(sendHandler),
);
