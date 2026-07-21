import type { NextFunction, Request, Response } from 'express';
import type { UserRole } from '@learnverse/types';
import { describe, expect, it, vi } from 'vitest';
import { ForbiddenError, UnauthorizedError } from '../lib/errors.js';
import { requireAdmin } from './auth.middleware.js';

function requestFor(role?: UserRole): Request {
  return {
    user: role ? { sub: 'user-id', email: 'user@example.com', role } : undefined,
  } as unknown as Request;
}

function runGuard(role?: UserRole) {
  const next = vi.fn() as unknown as NextFunction;
  requireAdmin(requestFor(role), {} as Response, next);
  return vi.mocked(next);
}

describe('requireAdmin', () => {
  it.each<UserRole>(['admin', 'super_admin'])('allows %s accounts', (role) => {
    const next = runGuard(role);
    expect(next).toHaveBeenCalledOnce();
    expect(next).toHaveBeenCalledWith();
  });

  it.each<UserRole>(['student', 'instructor'])('rejects %s accounts', (role) => {
    const next = runGuard(role);
    expect(next).toHaveBeenCalledOnce();
    expect(next.mock.calls[0]?.[0]).toBeInstanceOf(ForbiddenError);
  });

  it('rejects unauthenticated requests', () => {
    const next = runGuard();
    expect(next).toHaveBeenCalledOnce();
    expect(next.mock.calls[0]?.[0]).toBeInstanceOf(UnauthorizedError);
  });
});
