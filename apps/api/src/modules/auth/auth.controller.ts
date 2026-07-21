import type { Request, Response } from 'express';
import { env } from '../../config/env.js';
import {
  clearRefreshTokenCookie,
  getRefreshTokenFromRequest,
  issueAuthTokens,
  revokeRefreshToken,
  rotateRefreshToken,
  setRefreshTokenCookie,
  toUserDto,
} from '../../lib/auth-tokens.js';
import { getAccessTokenExpirySeconds, signAccessToken } from '../../lib/jwt.js';
import { successResponse } from '../../lib/response.js';
import {
  createEmailVerificationToken,
  findOrCreateOAuthUser,
  loginUser,
  registerUser,
  requestPasswordReset,
  resetPassword,
  verifyEmailToken,
} from './auth.service.js';
import {
  createOAuthState,
  exchangeGitHubCode,
  exchangeGoogleCode,
  getGitHubAuthUrl,
  getGoogleAuthUrl,
  verifyOAuthState,
} from './oauth.service.js';

export async function registerHandler(req: Request, res: Response): Promise<void> {
  const user = await registerUser(req.body);
  const tokens = await issueAuthTokens(user, req);
  setRefreshTokenCookie(res, tokens.refreshToken, tokens.refreshExpiresAt);

  res.status(201).json(
    successResponse(
      {
        user: toUserDto(user),
        accessToken: tokens.accessToken,
        expiresIn: tokens.expiresIn,
      },
      req.requestId,
    ),
  );
}

export async function loginHandler(req: Request, res: Response): Promise<void> {
  const user = await loginUser(req.body);
  const tokens = await issueAuthTokens(user, req);
  setRefreshTokenCookie(res, tokens.refreshToken, tokens.refreshExpiresAt);

  res.json(
    successResponse(
      {
        user: toUserDto(user),
        accessToken: tokens.accessToken,
        expiresIn: tokens.expiresIn,
      },
      req.requestId,
    ),
  );
}

export async function refreshHandler(req: Request, res: Response): Promise<void> {
  const rawToken = getRefreshTokenFromRequest(req);
  if (!rawToken) {
    res.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Refresh token missing', requestId: req.requestId },
    });
    return;
  }

  const { user, refreshToken, refreshExpiresAt } = await rotateRefreshToken(rawToken, req);
  setRefreshTokenCookie(res, refreshToken, refreshExpiresAt);

  const accessToken = signAccessToken({ sub: user.id, email: user.email, role: user.role });
  res.json(
    successResponse(
      {
        user: toUserDto(user),
        accessToken,
        expiresIn: getAccessTokenExpirySeconds(),
      },
      req.requestId,
    ),
  );
}

export async function logoutHandler(req: Request, res: Response): Promise<void> {
  const rawToken = getRefreshTokenFromRequest(req);
  if (rawToken) {
    await revokeRefreshToken(rawToken);
  }
  clearRefreshTokenCookie(res);
  res.json(successResponse({ message: 'Logged out successfully' }, req.requestId));
}

export async function forgotPasswordHandler(req: Request, res: Response): Promise<void> {
  await requestPasswordReset(req.body.email);
  res.json(
    successResponse(
      { message: 'If an account exists with that email, a reset link has been sent.' },
      req.requestId,
    ),
  );
}

export async function resetPasswordHandler(req: Request, res: Response): Promise<void> {
  await resetPassword(req.body.token, req.body.password);
  res.json(successResponse({ message: 'Password reset successfully' }, req.requestId));
}

export async function verifyEmailHandler(req: Request, res: Response): Promise<void> {
  const user = await verifyEmailToken(req.body.token);
  res.json(successResponse({ user: toUserDto(user), message: 'Email verified successfully' }, req.requestId));
}

export async function resendVerificationHandler(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Unauthorized', requestId: req.requestId } });
    return;
  }
  const { getUserById } = await import('./auth.service.js');
  const currentUser = await getUserById(req.user.sub);
  if (currentUser.emailVerified) {
    res.json(successResponse({ message: 'Email is already verified' }, req.requestId));
    return;
  }
  await createEmailVerificationToken(currentUser.id, currentUser.email);
  res.json(successResponse({ message: 'Verification email sent' }, req.requestId));
}

export async function googleAuthHandler(_req: Request, res: Response): Promise<void> {
  const state = await createOAuthState('google');
  res.redirect(getGoogleAuthUrl(state));
}

export async function googleCallbackHandler(req: Request, res: Response): Promise<void> {
  const { code, state } = req.query as { code?: string; state?: string };
  if (!code || !state || !(await verifyOAuthState(state, 'google'))) {
    res.redirect(`${env.WEB_APP_URL}/login?error=oauth_state_invalid`);
    return;
  }

  const profile = await exchangeGoogleCode(code);
  const user = await findOrCreateOAuthUser({
    provider: 'google',
    providerId: profile.sub,
    email: profile.email,
    displayName: profile.name,
    avatarUrl: profile.picture,
    emailVerified: profile.emailVerified,
  });

  const tokens = await issueAuthTokens(user, req);
  setRefreshTokenCookie(res, tokens.refreshToken, tokens.refreshExpiresAt);
  res.redirect(`${env.WEB_APP_URL}/auth/callback?success=true`);
}

export async function githubAuthHandler(_req: Request, res: Response): Promise<void> {
  const state = await createOAuthState('github');
  res.redirect(getGitHubAuthUrl(state));
}

export async function githubCallbackHandler(req: Request, res: Response): Promise<void> {
  const { code, state } = req.query as { code?: string; state?: string };
  if (!code || !state || !(await verifyOAuthState(state, 'github'))) {
    res.redirect(`${env.WEB_APP_URL}/login?error=oauth_state_invalid`);
    return;
  }

  const profile = await exchangeGitHubCode(code);
  const user = await findOrCreateOAuthUser({
    provider: 'github',
    providerId: profile.sub,
    email: profile.email,
    displayName: profile.name,
    avatarUrl: profile.picture,
    emailVerified: profile.emailVerified,
  });

  const tokens = await issueAuthTokens(user, req);
  setRefreshTokenCookie(res, tokens.refreshToken, tokens.refreshExpiresAt);
  res.redirect(`${env.WEB_APP_URL}/auth/callback?success=true`);
}
