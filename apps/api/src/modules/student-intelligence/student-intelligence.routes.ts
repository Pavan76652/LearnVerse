import { Router, type Router as RouterType } from 'express';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware, requireAdmin } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  getOverviewHandler,
  getStudentDetailHandler,
  getStudentLearningProfileHandler,
  listStudentsHandler,
} from './student-intelligence.controller.js';
import {
  studentDetailParamsSchema,
  studentDetailQuerySchema,
  studentListQuerySchema,
} from './student-intelligence.validation.js';

/**
 * Student Intelligence Engine — admin-only learning analytics per student.
 * Every route requires an authenticated admin; nothing is exposed to learners.
 */
export const studentIntelligenceRouter: RouterType = Router();

studentIntelligenceRouter.use(authMiddleware, requireAdmin);

studentIntelligenceRouter.get('/overview', asyncHandler(getOverviewHandler));

studentIntelligenceRouter.get(
  '/students',
  validate(studentListQuerySchema, 'query'),
  asyncHandler(listStudentsHandler),
);

studentIntelligenceRouter.get(
  '/students/:userId/profile',
  validate(studentDetailParamsSchema, 'params'),
  validate(studentDetailQuerySchema, 'query'),
  asyncHandler(getStudentLearningProfileHandler),
);

studentIntelligenceRouter.get(
  '/students/:userId',
  validate(studentDetailParamsSchema, 'params'),
  validate(studentDetailQuerySchema, 'query'),
  asyncHandler(getStudentDetailHandler),
);
