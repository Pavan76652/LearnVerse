import jwt, { type SignOptions } from 'jsonwebtoken';
import type { JwtPayload } from '@learnverse/types';
import { env } from '../config/env.js';

export type { JwtPayload };

export function signAccessToken(payload: JwtPayload): string {
  const options: SignOptions = {
    expiresIn: env.JWT_ACCESS_EXPIRY as SignOptions['expiresIn'],
    issuer: 'learnverse-api',
    audience: 'learnverse-web',
  };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, options);
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, env.JWT_ACCESS_SECRET, {
    issuer: 'learnverse-api',
    audience: 'learnverse-web',
  }) as JwtPayload;
}

export function getAccessTokenExpirySeconds(): number {
  const expiry = env.JWT_ACCESS_EXPIRY;
  const match = /^(\d+)([smhd])$/.exec(expiry);
  if (!match?.[1] || !match[2]) return 900;
  const value = Number(match[1]);
  const unit = match[2];
  const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
  return value * (multipliers[unit] ?? 60);
}

export function getRefreshTokenExpiryDate(): Date {
  const expiry = env.JWT_REFRESH_EXPIRY;
  const match = /^(\d+)([smhd])$/.exec(expiry);
  if (!match?.[1] || !match[2]) return new Date(Date.now() + 7 * 86400 * 1000);
  const value = Number(match[1]);
  const unit = match[2];
  const multipliers: Record<string, number> = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return new Date(Date.now() + value * (multipliers[unit] ?? 60000));
}
