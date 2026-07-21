import type { Request, Response } from 'express';
import { successResponse } from '../../lib/response.js';
import * as service from './python-assessments.service.js';

export async function listAssessmentsHandler(_req: Request, res: Response): Promise<void> {
  const assessments = await service.listAssessments();
  res.json(successResponse(assessments, res.getHeader('X-Request-Id') as string));
}

export async function getAssessmentHandler(req: Request, res: Response): Promise<void> {
  const assessment = await service.getAssessmentBySlug(req.params.slug!);
  res.json(successResponse(assessment, req.requestId));
}

export async function startAssessmentHandler(req: Request, res: Response): Promise<void> {
  const session = await service.startAssessment(req.user!.sub, req.params.slug!);
  res.status(201).json(successResponse(session, req.requestId));
}

export async function submitAssessmentHandler(req: Request, res: Response): Promise<void> {
  const result = await service.submitAssessment(req.user!.sub, req.params.attemptId!, req.body);
  res.json(successResponse(result, req.requestId));
}

export async function getAnalyticsHandler(req: Request, res: Response): Promise<void> {
  const analytics = await service.getUserAnalytics(req.user!.sub);
  res.json(successResponse(analytics, req.requestId));
}

export async function getLeaderboardHandler(req: Request, res: Response): Promise<void> {
  const assessmentId = typeof req.query.assessmentId === 'string' ? req.query.assessmentId : undefined;
  const limit = typeof req.query.limit === 'string' ? Number.parseInt(req.query.limit, 10) : 20;
  const leaderboard = await service.getLeaderboard(assessmentId, limit);
  res.json(successResponse(leaderboard, req.requestId));
}

export async function getAttemptResultsHandler(req: Request, res: Response): Promise<void> {
  const result = await service.getAttemptResults(req.user!.sub, req.params.attemptId!);
  res.json(successResponse(result, req.requestId));
}
