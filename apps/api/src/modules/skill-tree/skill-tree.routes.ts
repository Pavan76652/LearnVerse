import { Router, type Router as RouterType } from 'express';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { getSkillTreeHandler } from './skill-tree.controller.js';
import { skillTreeQuerySchema } from './skill-tree.validation.js';

export const skillTreeRouter: RouterType = Router();

skillTreeRouter.use(authMiddleware);

skillTreeRouter.get('/', validate(skillTreeQuerySchema, 'query'), asyncHandler(getSkillTreeHandler));
