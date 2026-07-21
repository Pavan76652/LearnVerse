import type { Request, Response } from 'express';
import { successResponse } from '../../lib/response.js';
import { getAdminAnalytics, getProgressSummary, getStudentDashboard } from './progress.service.js';

export async function getDashboardHandler(req: Request, res: Response): Promise<void> {
  const dashboard = await getStudentDashboard(req.user!.sub);
  res.json(successResponse(dashboard, req.requestId));
}

export async function getProgressHandler(req: Request, res: Response): Promise<void> {
  const progress = await getProgressSummary(req.user!.sub);
  res.json(successResponse(progress, req.requestId));
}

export async function getAdminAnalyticsHandler(req: Request, res: Response): Promise<void> {
  const analytics = await getAdminAnalytics();
  res.json(successResponse(analytics, req.requestId));
}
