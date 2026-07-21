import type { Express } from 'express';
import swaggerUi from 'swagger-ui-express';
import { env } from '../config/env.js';
import { openApiSpec } from './openapi.js';

/** Mount OpenAPI UI only outside production, or when ENABLE_SWAGGER=true. */
export function setupSwagger(app: Express): void {
  const enabled =
    env.NODE_ENV !== 'production' || process.env.ENABLE_SWAGGER === 'true';
  if (!enabled) return;

  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec, {
    customSiteTitle: 'Learnverse API Docs',
  }));
  app.get('/api/docs.json', (_req, res) => {
    res.json(openApiSpec);
  });
}
