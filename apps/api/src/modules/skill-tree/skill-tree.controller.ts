import type { Request, Response } from 'express';
import { successResponse } from '../../lib/response.js';
import * as skillTree from './skill-tree.service.js';

export async function getSkillTreeHandler(req: Request, res: Response): Promise<void> {
  const courseId = typeof req.query.courseId === 'string' ? req.query.courseId : undefined;
  const data = await skillTree.getSkillTree(req.user!.sub, courseId);
  res.json(successResponse(data, req.requestId));
}
