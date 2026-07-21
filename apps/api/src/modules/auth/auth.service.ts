import type { OAuthProvider, User } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { generateSecureToken, hashToken } from '../../lib/crypto.js';
import { sendPasswordResetEmail, sendVerificationEmail } from '../../lib/email.js';
import { ConflictError, UnauthorizedError, ValidationError, NotFoundError } from '../../lib/errors.js';
import { hashPassword, verifyPassword } from '../../lib/password.js';
import type { registerSchema, loginSchema } from './auth.validation.js';
import type { z } from 'zod';

type RegisterInput = z.infer<typeof registerSchema>;
type LoginInput = z.infer<typeof loginSchema>;

export async function registerUser(input: RegisterInput): Promise<User> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new ConflictError('An account with this email already exists');
  }

  if (input.username) {
    const existingUsername = await prisma.user.findUnique({ where: { username: input.username } });
    if (existingUsername) {
      throw new ConflictError('Username is already taken');
    }
  }

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      displayName: input.displayName,
      username: input.username ?? null,
      role: 'student',
      profile: { create: {} },
    },
  });

  await createEmailVerificationToken(user.id, user.email);
  return user;
}

export async function loginUser(input: LoginInput): Promise<User> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  if (!user || !user.passwordHash || user.deletedAt) {
    throw new UnauthorizedError('Invalid email or password');
  }

  if (!user.isActive) {
    throw new UnauthorizedError('Account is deactivated');
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  return user;
}

export async function createEmailVerificationToken(userId: string, email: string): Promise<void> {
  const token = generateSecureToken();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await prisma.emailVerificationToken.deleteMany({ where: { userId } });
  await prisma.emailVerificationToken.create({
    data: { userId, tokenHash: hashToken(token), expiresAt },
  });

  await sendVerificationEmail(email, token);
}

export async function verifyEmailToken(rawToken: string): Promise<User> {
  const record = await prisma.emailVerificationToken.findUnique({
    where: { tokenHash: hashToken(rawToken) },
    include: { user: true },
  });

  if (!record || record.expiresAt < new Date()) {
    throw new ValidationError('Invalid or expired verification token');
  }

  const user = await prisma.$transaction(async (tx) => {
    await tx.emailVerificationToken.delete({ where: { id: record.id } });
    return tx.user.update({
      where: { id: record.userId },
      data: { emailVerified: true },
    });
  });

  return user;
}

export async function requestPasswordReset(email: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.passwordHash || user.deletedAt) {
    return;
  }

  const token = generateSecureToken();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } });
  await prisma.passwordResetToken.create({
    data: { userId: user.id, tokenHash: hashToken(token), expiresAt },
  });

  await sendPasswordResetEmail(user.email, token);
}

export async function resetPassword(rawToken: string, newPassword: string): Promise<void> {
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(rawToken) },
    include: { user: true },
  });

  if (!record || record.usedAt || record.expiresAt < new Date()) {
    throw new ValidationError('Invalid or expired reset token');
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.$transaction([
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    }),
    prisma.refreshToken.updateMany({
      where: { userId: record.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);
}

export async function findOrCreateOAuthUser(data: {
  provider: OAuthProvider;
  providerId: string;
  email: string;
  displayName: string;
  avatarUrl?: string | null;
  emailVerified?: boolean;
}): Promise<User> {
  const byOAuth = await prisma.user.findFirst({
    where: { oauthProvider: data.provider, oauthId: data.providerId },
  });
  if (byOAuth) return byOAuth;

  const byEmail = await prisma.user.findUnique({ where: { email: data.email } });
  if (byEmail) {
    if (byEmail.deletedAt) {
      throw new UnauthorizedError('Account is deactivated');
    }
    return prisma.user.update({
      where: { id: byEmail.id },
      data: {
        oauthProvider: data.provider,
        oauthId: data.providerId,
        emailVerified: byEmail.emailVerified || (data.emailVerified ?? false),
        avatarUrl: byEmail.avatarUrl ?? data.avatarUrl ?? null,
        lastLoginAt: new Date(),
      },
    });
  }

  return prisma.user.create({
    data: {
      email: data.email,
      displayName: data.displayName,
      avatarUrl: data.avatarUrl ?? null,
      emailVerified: data.emailVerified ?? true,
      oauthProvider: data.provider,
      oauthId: data.providerId,
      role: 'student',
      profile: { create: {} },
    },
  });
}

export async function getUserById(id: string): Promise<User> {
  const user = await prisma.user.findFirst({
    where: { id, deletedAt: null },
  });
  if (!user) {
    throw new NotFoundError('User', id);
  }
  return user;
}
