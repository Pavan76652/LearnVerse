import { Router, type Router as RouterType } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware, requireRoles } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  applyCourseTemplateHandler,
  applyLessonTemplateHandler,
  getLessonTemplateStatusHandler,
  getTemplateHandler,
  listTemplatesHandler,
} from './lesson-templates.controller.js';

export const lessonTemplatesRouter: RouterType = Router();

const templateIdParam = z.object({ templateId: z.string().min(1) });
const lessonIdParam = z.object({ lessonId: z.string().uuid() });
const courseSlugParam = z.object({ courseSlug: z.string().min(1) });
const applyBodySchema = z.object({ force: z.boolean().optional() });

lessonTemplatesRouter.use(authMiddleware);

lessonTemplatesRouter.get('/', asyncHandler(listTemplatesHandler));
lessonTemplatesRouter.get(
  '/:templateId',
  validate(templateIdParam, 'params'),
  asyncHandler(getTemplateHandler),
);

lessonTemplatesRouter.get(
  '/:templateId/lessons/:lessonId/status',
  validate(templateIdParam.merge(lessonIdParam), 'params'),
  asyncHandler(getLessonTemplateStatusHandler),
);

lessonTemplatesRouter.post(
  '/:templateId/lessons/:lessonId/apply',
  requireRoles('admin', 'super_admin', 'instructor'),
  validate(templateIdParam.merge(lessonIdParam), 'params'),
  validate(applyBodySchema),
  asyncHandler(applyLessonTemplateHandler),
);

lessonTemplatesRouter.post(
  '/:templateId/courses/:courseSlug/apply',
  requireRoles('admin', 'super_admin', 'instructor'),
  validate(templateIdParam.merge(courseSlugParam), 'params'),
  validate(applyBodySchema),
  asyncHandler(applyCourseTemplateHandler),
);
