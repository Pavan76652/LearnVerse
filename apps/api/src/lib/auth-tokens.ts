import type { User } from '@prisma/client';
import type { User as UserDto } from '@learnverse/types';
import type { Request, Response } from 'express';
import { env } from '../config/env.js';
import { prisma } from '../config/database.js';
import { generateSecureToken, hashToken } from './crypto.js';
import { getAccessTokenExpirySeconds, getRefreshTokenExpiryDate, signAccessToken } from './jwt.js';
import { UnauthorizedError } from './errors.js';

export const REFRESH_COOKIE_PATH = '/api/v1/auth';

export function toUserDto(user: User): UserDto {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    username: user.username,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    role: user.role,
    emailVerified: user.emailVerified,
    theme: user.theme,
    timezone: user.timezone,
    locale: user.locale,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export async function issueAuthTokens(
  user: User,
  req: Request,
): Promise<{ accessToken: string; expiresIn: number; refreshToken: string; refreshExpiresAt: Date }> {
  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });
  const refreshToken = generateSecureToken(48);
  const refreshExpiresAt = getRefreshTokenExpiryDate();

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: refreshExpiresAt,
      userAgent: req.headers['user-agent']?.slice(0, 500) ?? null,
      ipAddress: req.ip ?? null,
    },
  });

  return {
    accessToken,
    expiresIn: getAccessTokenExpirySeconds(),
    refreshToken,
    refreshExpiresAt,
  };
}

export function setRefreshTokenCookie(res: Response, token: string, expiresAt: Date): void {
  res.cookie(env.REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: REFRESH_COOKIE_PATH,
    expires: expiresAt,
  });
}

export function clearRefreshTokenCookie(res: Response): void {
  res.clearCookie(env.REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: REFRESH_COOKIE_PATH,
  });
}

export function getRefreshTokenFromRequest(req: Request): string | null {
  return req.cookies?.[env.REFRESH_COOKIE_NAME] ?? null;
}

export async function rotateRefreshToken(
  rawToken: string,
  req: Request,
): Promise<{ user: User; refreshToken: string; refreshExpiresAt: Date }> {
  const tokenHash = hashToken(rawToken);
  const existing = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!existing || existing.revokedAt || existing.expiresAt < new Date()) {
    if (existing && !existing.revokedAt) {
      await prisma.refreshToken.updateMany({
        where: { userId: existing.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    throw new UnauthorizedError('Invalid or expired refresh token');
  }

  const newRefreshToken = generateSecureToken(48);
  const refreshExpiresAt = getRefreshTokenExpiryDate();

  await prisma.$transaction([
    prisma.refreshToken.update({
      where: { id: existing.id },
      data: { revokedAt: new Date() },
    }),
    prisma.refreshToken.create({
      data: {
        userId: existing.userId,
        tokenHash: hashToken(newRefreshToken),
        expiresAt: refreshExpiresAt,
        userAgent: req.headers['user-agent']?.slice(0, 500) ?? null,
        ipAddress: req.ip ?? null,
      },
    }),
  ]);

  return { user: existing.user, refreshToken: newRefreshToken, refreshExpiresAt };
}

export async function revokeRefreshToken(rawToken: string): Promise<void> {
  const tokenHash = hashToken(rawToken);
  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function revokeAllUserRefreshTokens(userId: string): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
