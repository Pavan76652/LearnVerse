import type { Request, Response } from 'express';
import type { AdminUserListItem } from '@learnverse/types';
import { toUserDto } from '../../lib/auth-tokens.js';
import { successResponse } from '../../lib/response.js';
import { getUserById } from '../auth/auth.service.js';
import {
  changePassword,
  deactivateAccount,
  getUserByIdPublic,
  listUsers,
  updateProfile,
  updateUserRole,
  updateUserStatus,
  type AdminUserRow,
} from './users.service.js';

function toAdminUserDto(user: AdminUserRow): AdminUserListItem {
  return {
    ...toUserDto(user),
    xp: user.xp,
    currentCourseId: user.currentCourseId,
    currentCourseTitle: user.currentCourseTitle,
    currentLessonId: user.currentLessonId,
    currentLessonTitle: user.currentLessonTitle,
  };
}

export async function getMeHandler(req: Request, res: Response): Promise<void> {
  const user = await getUserById(req.user!.sub);
  res.json(successResponse(toUserDto(user), req.requestId));
}

export async function updateMeHandler(req: Request, res: Response): Promise<void> {
  const user = await updateProfile(req.user!.sub, req.body);
  res.json(successResponse(toUserDto(user), req.requestId));
}

export async function changePasswordHandler(req: Request, res: Response): Promise<void> {
  await changePassword(req.user!.sub, req.body);
  res.json(successResponse({ message: 'Password changed successfully' }, req.requestId));
}

export async function deleteMeHandler(req: Request, res: Response): Promise<void> {
  await deactivateAccount(req.user!.sub);
  res.json(successResponse({ message: 'Account deactivated' }, req.requestId));
}

export async function listUsersHandler(req: Request, res: Response): Promise<void> {
  const result = await listUsers(req.query as never, req.user!.role);
  res.json(
    successResponse(
      {
        items: result.users.map(toAdminUserDto),
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: Math.ceil(result.total / result.limit),
      },
      req.requestId,
    ),
  );
}

export async function getUserHandler(req: Request, res: Response): Promise<void> {
  const user = await getUserByIdPublic(req.params.id!);
  res.json(successResponse(toUserDto(user), req.requestId));
}

export async function updateUserRoleHandler(req: Request, res: Response): Promise<void> {
  const user = await updateUserRole(req.params.id!, req.body, req.user!.sub, req.user!.role);
  res.json(successResponse(toUserDto(user), req.requestId));
}

export async function updateUserStatusHandler(req: Request, res: Response): Promise<void> {
  const user = await updateUserStatus(req.params.id!, req.body, req.user!.sub, req.user!.role);
  res.json(successResponse(toUserDto(user), req.requestId));
}
