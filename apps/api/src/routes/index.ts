import type { Router } from 'express';
import { Router as createRouter } from 'express';
import { v1Router } from './v1/index.js';

export const apiRouter: Router = createRouter();

apiRouter.use('/v1', v1Router);
