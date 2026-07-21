import { randomBytes } from 'node:crypto';
import { env, isGitHubOAuthEnabled, isGoogleOAuthEnabled } from '../../config/env.js';
import { getRedis } from '../../config/redis.js';
import { ValidationError } from '../../lib/errors.js';
import { logger } from '../../lib/logger.js';

const OAUTH_STATE_TTL = 600;

export async function createOAuthState(provider: 'google' | 'github'): Promise<string> {
  const state = randomBytes(32).toString('base64url');
  try {
    const redis = getRedis();
    if (redis.status !== 'ready') await redis.connect();
    await redis.setex(`oauth:state:${state}`, OAUTH_STATE_TTL, provider);
  } catch {
    logger.warn('Redis unavailable — OAuth state stored without persistence (dev only)');
  }
  return state;
}

export async function verifyOAuthState(state: string, provider: 'google' | 'github'): Promise<boolean> {
  try {
    const redis = getRedis();
    if (redis.status !== 'ready') await redis.connect();
    const key = `oauth:state:${state}`;
    const stored = await redis.get(key);
    if (stored !== provider) return false;
    await redis.del(key);
    return true;
  } catch {
    logger.warn('Redis unavailable — OAuth state validation skipped (dev only)');
    return env.NODE_ENV !== 'production';
  }
}

export function getGoogleAuthUrl(state: string): string {
  if (!isGoogleOAuthEnabled()) {
    throw new ValidationError('Google OAuth is not configured');
  }
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID!,
    redirect_uri: `${env.API_URL}/api/v1/auth/google/callback`,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    access_type: 'online',
    prompt: 'select_account',
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}

export async function exchangeGoogleCode(code: string): Promise<{
  email: string;
  name: string;
  picture?: string;
  sub: string;
  emailVerified: boolean;
}> {
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID!,
      client_secret: env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: `${env.API_URL}/api/v1/auth/google/callback`,
      grant_type: 'authorization_code',
    }),
  });

  if (!tokenRes.ok) {
    throw new ValidationError('Failed to exchange Google authorization code');
  }

  const tokens = (await tokenRes.json()) as { access_token: string };
  const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });

  if (!userRes.ok) {
    throw new ValidationError('Failed to fetch Google user profile');
  }

  const profile = (await userRes.json()) as {
    sub: string;
    email: string;
    name: string;
    picture?: string;
    email_verified?: boolean;
  };

  return {
    sub: profile.sub,
    email: profile.email,
    name: profile.name,
    picture: profile.picture,
    emailVerified: profile.email_verified ?? false,
  };
}

export function getGitHubAuthUrl(state: string): string {
  if (!isGitHubOAuthEnabled()) {
    throw new ValidationError('GitHub OAuth is not configured');
  }
  const params = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID!,
    redirect_uri: `${env.API_URL}/api/v1/auth/github/callback`,
    scope: 'read:user user:email',
    state,
  });
  return `https://github.com/login/oauth/authorize?${params}`;
}

export async function exchangeGitHubCode(code: string): Promise<{
  email: string;
  name: string;
  picture?: string;
  sub: string;
  emailVerified: boolean;
}> {
  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${env.API_URL}/api/v1/auth/github/callback`,
    }),
  });

  if (!tokenRes.ok) {
    throw new ValidationError('Failed to exchange GitHub authorization code');
  }

  const tokens = (await tokenRes.json()) as { access_token?: string; error?: string };
  if (!tokens.access_token) {
    throw new ValidationError(tokens.error ?? 'GitHub token exchange failed');
  }

  const [userRes, emailsRes] = await Promise.all([
    fetch('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${tokens.access_token}`, Accept: 'application/vnd.github+json' },
    }),
    fetch('https://api.github.com/user/emails', {
      headers: { Authorization: `Bearer ${tokens.access_token}`, Accept: 'application/vnd.github+json' },
    }),
  ]);

  if (!userRes.ok) {
    throw new ValidationError('Failed to fetch GitHub user profile');
  }

  const profile = (await userRes.json()) as {
    id: number;
    login: string;
    name: string | null;
    avatar_url?: string;
    email?: string | null;
  };

  let email = profile.email ?? '';
  if (!email && emailsRes.ok) {
    const emails = (await emailsRes.json()) as Array<{ email: string; primary: boolean; verified: boolean }>;
    const primary = emails.find((e) => e.primary && e.verified) ?? emails.find((e) => e.verified);
    email = primary?.email ?? '';
  }

  if (!email) {
    throw new ValidationError('Unable to retrieve email from GitHub account');
  }

  return {
    sub: String(profile.id),
    email,
    name: profile.name ?? profile.login,
    picture: profile.avatar_url,
    emailVerified: true,
  };
}
