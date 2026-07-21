import type { Request, Response } from 'express';
import { successResponse } from '../../lib/response.js';
import * as recommendations from './ai-recommendations.service.js';

export async function getEngineHandler(req: Request, res: Response): Promise<void> {
  const refresh = req.query.refresh !== 'false';
  const engine = await recommendations.getRecommendationEngine(req.user!.sub, refresh);
  res.json(successResponse(engine, req.requestId));
}

/** Heuristic next-best learning activity — no AI service call. */
export async function getNextBestHandler(req: Request, res: Response): Promise<void> {
  const data = await recommendations.getNextBestRecommendations(req.user!.sub);
  res.json(successResponse(data, req.requestId));
}

export async function refreshHandler(req: Request, res: Response): Promise<void> {
  await recommendations.refreshRecommendations(req.user!.sub);
  const engine = await recommendations.getRecommendationEngine(req.user!.sub, false);
  res.json(successResponse(engine, req.requestId));
}

export async function getProfileHandler(req: Request, res: Response): Promise<void> {
  const profile = await recommendations.buildLearnerProfile(req.user!.sub);
  res.json(successResponse(profile, req.requestId));
}

export async function getRoadmapHandler(req: Request, res: Response): Promise<void> {
  const roadmap = await recommendations.getLatestRoadmap(req.user!.sub);
  res.json(successResponse(roadmap, req.requestId));
}

export async function getStudyPlansHandler(req: Request, res: Response): Promise<void> {
  const plans = await recommendations.getStudyPlans(req.user!.sub);
  res.json(successResponse(plans, req.requestId));
}

export async function getInsightsHandler(req: Request, res: Response): Promise<void> {
  const insights = await recommendations.getStudentInsights(req.user!.sub);
  res.json(successResponse(insights, req.requestId));
}

export async function dismissHandler(req: Request, res: Response): Promise<void> {
  await recommendations.dismissRecommendation(req.user!.sub, req.params.id!);
  res.json(successResponse({ id: req.params.id }, req.requestId));
}
