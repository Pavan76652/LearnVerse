import rateLimit from 'express-rate-limit';
import { env } from '../../config/env.js';

export const aiTutorRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: env.AI_TUTOR_RATE_LIMIT_PER_MIN,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.sub ?? req.ip ?? 'anonymous',
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many AI tutor requests, please try again later',
    },
  },
});
