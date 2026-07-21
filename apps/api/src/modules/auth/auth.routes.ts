import { Router, type Router as RouterType } from 'express';
import {
  authCredentialRateLimiter,
  authRefreshRateLimiter,
} from '../../middleware/rate-limit.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { asyncHandler } from '../../lib/async-handler.js';
import {
  forgotPasswordHandler,
  githubAuthHandler,
  githubCallbackHandler,
  googleAuthHandler,
  googleCallbackHandler,
  loginHandler,
  logoutHandler,
  refreshHandler,
  registerHandler,
  resendVerificationHandler,
  resetPasswordHandler,
  verifyEmailHandler,
} from './auth.controller.js';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from './auth.validation.js';

export const authRouter: RouterType = Router();

authRouter.post(
  '/register',
  authCredentialRateLimiter,
  validate(registerSchema),
  asyncHandler(registerHandler),
);
authRouter.post(
  '/login',
  authCredentialRateLimiter,
  validate(loginSchema),
  asyncHandler(loginHandler),
);
authRouter.post('/refresh', authRefreshRateLimiter, asyncHandler(refreshHandler));
authRouter.post('/logout', asyncHandler(logoutHandler));
authRouter.post(
  '/forgot-password',
  authCredentialRateLimiter,
  validate(forgotPasswordSchema),
  asyncHandler(forgotPasswordHandler),
);
authRouter.post(
  '/reset-password',
  authCredentialRateLimiter,
  validate(resetPasswordSchema),
  asyncHandler(resetPasswordHandler),
);
authRouter.post('/verify-email', validate(verifyEmailSchema), asyncHandler(verifyEmailHandler));
authRouter.post('/resend-verification', authMiddleware, asyncHandler(resendVerificationHandler));

authRouter.get('/google', asyncHandler(googleAuthHandler));
authRouter.get('/google/callback', asyncHandler(googleCallbackHandler));
authRouter.get('/github', asyncHandler(githubAuthHandler));
authRouter.get('/github/callback', asyncHandler(githubCallbackHandler));
