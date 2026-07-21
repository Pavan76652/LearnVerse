import type { User, UserRole } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { revokeAllUserRefreshTokens } from '../../lib/auth-tokens.js';
import { ConflictError, ForbiddenError, NotFoundError, UnauthorizedError, ValidationError } from '../../lib/errors.js';
import { hashPassword, verifyPassword } from '../../lib/password.js';
import type {
  changePasswordSchema,
  listUsersQuerySchema,
  updateProfileSchema,
  updateUserRoleSchema,
  updateUserStatusSchema,
} from '../auth/auth.validation.js';
import type { z } from 'zod';

type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;

export type AdminUserRow = User & {
  xp: number;
  currentCourseId: string | null;
  currentCourseTitle: string | null;
  currentLessonId: string | null;
  currentLessonTitle: string | null;
};

export async function updateProfile(userId: string, input: UpdateProfileInput): Promise<User> {
  if (input.username) {
    const existing = await prisma.user.findFirst({
      where: { username: input.username, NOT: { id: userId } },
    });
    if (existing) {
      throw new ConflictError('Username is already taken');
    }
  }

  return prisma.user.update({
    where: { id: userId },
    data: {
      displayName: input.displayName,
      username: input.username,
      bio: input.bio,
      avatarUrl: input.avatarUrl,
      timezone: input.timezone,
      locale: input.locale,
      theme: input.theme,
    },
  });
}

export async function changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.passwordHash) {
    throw new ValidationError('Password change is not available for OAuth-only accounts');
  }

  const valid = await verifyPassword(input.currentPassword, user.passwordHash);
  if (!valid) {
    throw new UnauthorizedError('Current password is incorrect');
  }

  const passwordHash = await hashPassword(input.newPassword);
  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { passwordHash } }),
    prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);
}

export async function deactivateAccount(userId: string): Promise<void> {
  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { isActive: false, deletedAt: new Date() },
    }),
  ]);
  await revokeAllUserRefreshTokens(userId);
}

export async function listUsers(query: ListUsersQuery, requesterRole: UserRole) {
  if (requesterRole !== 'admin' && requesterRole !== 'super_admin') {
    throw new ForbiddenError();
  }

  const where = {
    deletedAt: null,
    ...(query.role ? { role: query.role } : {}),
    ...(query.status === 'active' ? { isActive: true } : {}),
    ...(query.status === 'inactive' ? { isActive: false } : {}),
    ...(query.search
      ? {
          OR: [
            { email: { contains: query.search, mode: 'insensitive' as const } },
            { displayName: { contains: query.search, mode: 'insensitive' as const } },
            { username: { contains: query.search, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip: (query.page - 1) * query.limit,
      take: query.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        profile: { select: { xpTotal: true } },
        enrollments: {
          orderBy: { updatedAt: 'desc' },
          take: 1,
          include: { course: { select: { id: true, title: true } } },
        },
        lessonProgress: {
          where: { lastVisitedAt: { not: null } },
          orderBy: { lastVisitedAt: 'desc' },
          take: 1,
          include: { lesson: { select: { id: true, title: true } } },
        },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const rows: AdminUserRow[] = users.map((user) => {
    const enrollment = user.enrollments[0];
    const progress = user.lessonProgress[0];
    return {
      id: user.id,
      email: user.email,
      emailVerified: user.emailVerified,
      passwordHash: user.passwordHash,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      role: user.role,
      oauthProvider: user.oauthProvider,
      oauthId: user.oauthId,
      timezone: user.timezone,
      locale: user.locale,
      theme: user.theme,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      deletedAt: user.deletedAt,
      xp: user.profile?.xpTotal ?? 0,
      currentCourseId: enrollment?.course.id ?? null,
      currentCourseTitle: enrollment?.course.title ?? null,
      currentLessonId: progress?.lesson.id ?? null,
      currentLessonTitle: progress?.lesson.title ?? null,
    };
  });

  return { users: rows, total, page: query.page, limit: query.limit };
}

/**
 * Admin-only enable/disable. Soft-deleted accounts stay hidden from the list;
 * this only flips `isActive` and revokes sessions when disabling.
 */
export async function updateUserStatus(
  targetUserId: string,
  input: UpdateUserStatusInput,
  requesterId: string,
  requesterRole: UserRole,
): Promise<User> {
  if (requesterRole !== 'admin' && requesterRole !== 'super_admin') {
    throw new ForbiddenError();
  }
  if (targetUserId === requesterId) {
    throw new ValidationError('Cannot change your own account status');
  }

  const target = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!target || target.deletedAt) {
    throw new NotFoundError('User', targetUserId);
  }

  if (target.role === 'super_admin' && requesterRole !== 'super_admin') {
    throw new ForbiddenError('Only super admins can change another super admin');
  }

  if (target.isActive === input.isActive) {
    return target;
  }

  const updated = await prisma.user.update({
    where: { id: targetUserId },
    data: { isActive: input.isActive },
  });

  if (!input.isActive) {
    await revokeAllUserRefreshTokens(targetUserId);
  }

  return updated;
}

export async function updateUserRole(
  targetUserId: string,
  input: UpdateUserRoleInput,
  requesterId: string,
  requesterRole: UserRole,
): Promise<User> {
  if (requesterRole !== 'super_admin') {
    throw new ForbiddenError('Only super admins can change user roles');
  }
  if (targetUserId === requesterId) {
    throw new ValidationError('Cannot change your own role');
  }

  const target = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!target || target.deletedAt) {
    throw new NotFoundError('User', targetUserId);
  }

  if (target.role === 'super_admin' && input.role !== 'super_admin') {
    throw new ForbiddenError('Cannot demote a super admin');
  }

  if (target.role === input.role) {
    return target;
  }

  const updated = await prisma.user.update({
    where: { id: targetUserId },
    data: { role: input.role },
  });

  // Force re-authentication so the next session issues a JWT with the new role.
  // Short-lived access tokens remain valid until expiry; refresh can no longer extend them.
  await revokeAllUserRefreshTokens(targetUserId);

  return updated;
}

export async function getUserByIdPublic(id: string): Promise<User> {
  const user = await prisma.user.findFirst({ where: { id, deletedAt: null } });
  if (!user) {
    throw new NotFoundError('User', id);
  }
  return user;
}
