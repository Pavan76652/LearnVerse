import type { Router } from 'express';
import { Router as createRouter } from 'express';
import { checkDatabaseHealth } from '../config/database.js';
import { checkRedisHealth } from '../config/redis.js';
import { successResponse } from '../lib/response.js';

const START_TIME = Date.now();
const VERSION = process.env.npm_package_version ?? '0.1.0';

export const healthRouter: Router = createRouter();

healthRouter.get('/health', (req, res) => {
  res.json(
    successResponse(
      {
        status: 'ok',
        version: VERSION,
        uptime: Math.floor((Date.now() - START_TIME) / 1000),
        timestamp: new Date().toISOString(),
      },
      req.requestId,
    ),
  );
});

healthRouter.get('/health/live', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

healthRouter.get('/health/ready', async (req, res) => {
  const [dbHealthy, redisHealthy] = await Promise.all([
    checkDatabaseHealth(),
    checkRedisHealth(),
  ]);

  const isReady = dbHealthy && redisHealthy;
  const status = isReady ? 'ok' : 'degraded';

  res.status(isReady ? 200 : 503).json(
    successResponse(
      {
        status,
        checks: {
          database: dbHealthy ? 'ok' : 'error',
          redis: redisHealthy ? 'ok' : 'error',
        },
        version: VERSION,
        uptime: Math.floor((Date.now() - START_TIME) / 1000),
        timestamp: new Date().toISOString(),
      },
      req.requestId,
    ),
  );
});
