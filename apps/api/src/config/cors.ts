import cors from 'cors';
import type { CorsOptions } from 'cors';
import { getCorsOrigins } from './env.js';

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    const allowed = getCorsOrigins();
    if (!origin || allowed.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
  exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset'],
};

export const corsMiddleware = cors(corsOptions);
