import type { Request, Response } from 'express';
import { successResponse } from '../../lib/response.js';
import * as curriculum from './curriculum.service.js';

export async function getStructureHandler(req: Request, res: Response): Promise<void> {
  const structure = await curriculum.getPythonCompleteStructure();
  res.json(successResponse(structure, req.requestId));
}

export async function getModuleProgressHandler(req: Request, res: Response): Promise<void> {
  const progress = await curriculum.getModuleProgress(req.user!.sub);
  res.json(successResponse(progress, req.requestId));
}

export async function getAdminOverviewHandler(req: Request, res: Response): Promise<void> {
  const overview = await curriculum.getAdminCurriculumOverview();
  res.json(successResponse(overview, req.requestId));
}
