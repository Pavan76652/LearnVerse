import type { Request, Response } from 'express';
import { successResponse } from '../../lib/response.js';
import {
  completeTutor,
  createAiTutorSession,
  getAiTutorSession,
  getAiTutorUsage,
  listAiTutorSessions,
  updateAiTutorSession,
} from './ai-tutor.service.js';

export async function createAiTutorSessionHandler(req: Request, res: Response): Promise<void> {
  const session = await createAiTutorSession(req.user!.sub, req.body);
  res.status(201).json(successResponse(session, req.requestId));
}

export async function listAiTutorSessionsHandler(req: Request, res: Response): Promise<void> {
  const lessonId = typeof req.query.lessonId === 'string' ? req.query.lessonId : undefined;
  const contentBlockId =
    typeof req.query.contentBlockId === 'string' ? req.query.contentBlockId : undefined;
  const sessions = await listAiTutorSessions(req.user!.sub, { lessonId, contentBlockId });
  res.json(successResponse(sessions, req.requestId));
}

export async function getAiTutorSessionHandler(req: Request, res: Response): Promise<void> {
  const session = await getAiTutorSession(req.user!.sub, req.params.sessionId!);
  res.json(successResponse(session, req.requestId));
}

export async function updateAiTutorSessionHandler(req: Request, res: Response): Promise<void> {
  const session = await updateAiTutorSession(req.user!.sub, req.params.sessionId!, req.body);
  res.json(successResponse(session, req.requestId));
}

export async function completeTutorHandler(req: Request, res: Response): Promise<void> {
  const result = await completeTutor(req.user!.sub, req.body);
  res.json(successResponse(result, req.requestId));
}

export async function getAiTutorUsageHandler(req: Request, res: Response): Promise<void> {
  const usage = await getAiTutorUsage(req.user!.sub);
  res.json(successResponse(usage, req.requestId));
}
