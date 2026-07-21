import type { Request, Response } from 'express';
import rateLimit, { type Options, type RateLimitRequestHandler } from 'express-rate-limit';
import { env } from '../config/env.js';

const isProd = env.NODE_ENV === 'production';

function secondsUntilReset(req: Request, windowMs: number): number {
  const info = (req as Request & { rateLimit?: { resetTime?: Date } }).rateLimit;
  const resetTime = info?.resetTime;
  if (resetTime instanceof Date) {
    return Math.max(1, Math.ceil((resetTime.getTime() - Date.now()) / 1000));
  }
  return Math.max(1, Math.ceil(windowMs / 1000));
}

function formatCooldownMessage(
  retryAfterSeconds: number,
  kind: 'sign-in' | 'request',
): string {
  const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));
  const unit = minutes === 1 ? 'minute' : 'minutes';

  if (kind === 'sign-in') {
    return `Too many sign-in attempts. Please wait about ${minutes} ${unit} and try again.`;
  }

  return `Too many requests. Please wait about ${minutes} ${unit} and try again.`;
}

function createRateLimitHandler(kind: 'sign-in' | 'request'): Options['handler'] {
  return (req: Request, res: Response, _next, optionsUsed) => {
    const retryAfterSeconds = secondsUntilReset(req, optionsUsed.windowMs);
    res.setHeader('Retry-After', String(retryAfterSeconds));
    res.status(optionsUsed.statusCode).json({
      error: {
        code: 'RATE_LIMITED',
        message: formatCooldownMessage(retryAfterSeconds, kind),
        retryAfterSeconds,
        requestId: req.requestId ?? 'unknown',
      },
    });
  };
}

export const globalRateLimiter: RateLimitRequestHandler = rateLimit({
  windowMs: 60 * 1000,
  max: isProd ? 100 : 1000,
  standardHeaders: true,
  legacyHeaders: false,
  handler: createRateLimitHandler('request'),
});

/**
 * Credential endpoints only (login / register / password reset).
 * Successful attempts do not consume the budget so legitimate users are not locked out.
 * Refresh must NOT share this limiter — session restore would burn sign-in quota.
 */
export const authCredentialRateLimiter: RateLimitRequestHandler = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isProd ? 20 : 100,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: createRateLimitHandler('sign-in'),
});

/** Session refresh: high ceiling so page reloads / multi-tab do not trigger auth lockouts. */
export const authRefreshRateLimiter: RateLimitRequestHandler = rateLimit({
  windowMs: 60 * 1000,
  max: isProd ? 60 : 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler: createRateLimitHandler('request'),
});

/** @deprecated Prefer authCredentialRateLimiter / authRefreshRateLimiter */
export const authRateLimiter = authCredentialRateLimiter;
