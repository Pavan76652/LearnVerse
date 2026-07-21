import { Router, type Router as RouterType } from 'express';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware, requireRoles } from '../../middleware/auth.middleware.js';
import {
  getAdminOverviewHandler,
  getModuleProgressHandler,
  getStructureHandler,
} from './curriculum.controller.js';

export const curriculumRouter: RouterType = Router();

curriculumRouter.get('/python-complete/structure', asyncHandler(getStructureHandler));

curriculumRouter.get(
  '/python-complete/progress',
  authMiddleware,
  asyncHandler(getModuleProgressHandler),
);

curriculumRouter.get(
  '/python-complete/admin',
  authMiddleware,
  requireRoles('admin', 'super_admin', 'instructor'),
  asyncHandler(getAdminOverviewHandler),
);
