import type { Request, Response } from 'express';
import { successResponse } from '../../lib/response.js';
import * as analytics from './analytics.service.js';

export async function getStudentAnalyticsHandler(req: Request, res: Response): Promise<void> {
  const range = (req.query.range as '7d' | '30d' | '90d' | '365d') ?? '30d';
  const data = await analytics.getStudentAnalytics(req.user!.sub, range);
  res.json(successResponse(data, req.requestId));
}

export async function getAdminAnalyticsHandler(req: Request, res: Response): Promise<void> {
  const range = (req.query.range as '7d' | '30d' | '90d' | '365d') ?? '30d';
  const data = await analytics.getAdminLearningAnalytics(range);
  res.json(successResponse(data, req.requestId));
}

export async function dismissRecommendationHandler(req: Request, res: Response): Promise<void> {
  await analytics.dismissRecommendation(req.user!.sub, req.params.recommendationId!);
  res.json(successResponse({ dismissed: true }, req.requestId));
}

export async function getLearningCalendarHandler(req: Request, res: Response): Promise<void> {
  const view = (req.query.view as 'month' | 'week' | undefined) ?? 'month';
  const anchor = typeof req.query.anchor === 'string' ? req.query.anchor : undefined;
  const data = await analytics.getLearningCalendar(req.user!.sub, { view, anchor });
  res.json(successResponse(data, req.requestId));
}
