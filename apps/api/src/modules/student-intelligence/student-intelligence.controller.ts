import type { Request, Response } from 'express';
import type { AnalyticsRange, StudentIntelligenceSort } from '@learnverse/types';
import { successResponse } from '../../lib/response.js';
import { buildStudentLearningProfile } from './learning-profile.service.js';
import * as service from './student-intelligence.service.js';

export async function getOverviewHandler(req: Request, res: Response): Promise<void> {
  const data = await service.getStudentIntelligenceOverview();
  res.json(successResponse(data, req.requestId));
}

export async function listStudentsHandler(req: Request, res: Response): Promise<void> {
  const data = await service.listStudentIntelligence({
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
    search: (req.query.search as string | undefined) || undefined,
    sort: (req.query.sort as StudentIntelligenceSort | undefined) ?? 'recent',
  });
  res.json(successResponse(data, req.requestId));
}

export async function getStudentDetailHandler(req: Request, res: Response): Promise<void> {
  const range = (req.query.range as AnalyticsRange | undefined) ?? '30d';
  const data = await service.getStudentIntelligenceDetail(req.params.userId!, range);
  res.json(successResponse(data, req.requestId));
}

export async function getStudentLearningProfileHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const range = (req.query.range as AnalyticsRange | undefined) ?? '30d';
  const data = await buildStudentLearningProfile(req.params.userId!, range);
  res.json(successResponse(data, req.requestId));
}
