import { Router, type Router as RouterType } from 'express';
import { authMiddleware, requireAdmin, requireRoles } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { asyncHandler } from '../../lib/async-handler.js';
import {
  changePasswordHandler,
  deleteMeHandler,
  getMeHandler,
  getUserHandler,
  listUsersHandler,
  updateMeHandler,
  updateUserRoleHandler,
  updateUserStatusHandler,
} from './users.controller.js';
import {
  changePasswordSchema,
  listUsersQuerySchema,
  updateProfileSchema,
  updateUserRoleSchema,
  updateUserStatusSchema,
} from '../auth/auth.validation.js';

export const usersRouter: RouterType = Router();

usersRouter.get('/me', authMiddleware, asyncHandler(getMeHandler));
usersRouter.patch('/me', authMiddleware, validate(updateProfileSchema), asyncHandler(updateMeHandler));
usersRouter.post('/me/password', authMiddleware, validate(changePasswordSchema), asyncHandler(changePasswordHandler));
usersRouter.delete('/me', authMiddleware, asyncHandler(deleteMeHandler));

usersRouter.get('/', authMiddleware, requireAdmin, validate(listUsersQuerySchema, 'query'), asyncHandler(listUsersHandler));
usersRouter.get('/:id', authMiddleware, requireAdmin, asyncHandler(getUserHandler));
usersRouter.patch(
  '/:id/role',
  authMiddleware,
  requireRoles('super_admin'),
  validate(updateUserRoleSchema),
  asyncHandler(updateUserRoleHandler),
);
usersRouter.patch(
  '/:id/status',
  authMiddleware,
  requireAdmin,
  validate(updateUserStatusSchema),
  asyncHandler(updateUserStatusHandler),
);
