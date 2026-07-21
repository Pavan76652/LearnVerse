import type { NextFunction, Request, Response } from 'express';
import { isAdminRole, type UserRole } from '@learnverse/types';
import { verifyAccessToken } from '../lib/jwt.js';
import { UnauthorizedError, ForbiddenError } from '../lib/errors.js';

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    next(new UnauthorizedError('Missing or invalid authorization header'));
    return;
  }

  const token = authHeader.slice(7);

  try {
    req.user = verifyAccessToken(token);
    next();
  } catch {
    next(new UnauthorizedError('Invalid or expired token'));
  }
}

export function optionalAuthMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    next();
    return;
  }

  const token = authHeader.slice(7);

  try {
    req.user = verifyAccessToken(token);
  } catch {
    // Optional auth — ignore invalid tokens
  }

  next();
}

const ROLE_RANK: Record<UserRole, number> = {
  student: 1,
  instructor: 2,
  admin: 3,
  super_admin: 4,
};

export function requireRoles(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError());
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new ForbiddenError('Insufficient permissions'));
      return;
    }
    next();
  };
}

/** Reusable authorization boundary for every admin API. */
export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(new UnauthorizedError());
    return;
  }
  if (!isAdminRole(req.user.role)) {
    next(new ForbiddenError('Admin access required'));
    return;
  }
  next();
}

export function requireMinRole(minRole: UserRole) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError());
      return;
    }
    if (ROLE_RANK[req.user.role] < ROLE_RANK[minRole]) {
      next(new ForbiddenError('Insufficient permissions'));
      return;
    }
    next();
  };
}
