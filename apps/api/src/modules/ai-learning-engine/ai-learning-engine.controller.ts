import type { Request, Response } from 'express';
import { successResponse } from '../../lib/response.js';
import {
  autoSaveLessonDraft,
  createTutorSession,
  executeLessonCode,
  listTutorSessions,
  recordFlashcardReview,
  sendTutorMessage,
  traceLessonCode,
} from './ai-learning-engine.service.js';

export async function createTutorSessionHandler(req: Request, res: Response): Promise<void> {
  const session = await createTutorSession(req.user!.sub, req.body);
  res.status(201).json(successResponse(session, req.requestId));
}

export async function listTutorSessionsHandler(req: Request, res: Response): Promise<void> {
  const lessonId = typeof req.query.lessonId === 'string' ? req.query.lessonId : undefined;
  const sessions = await listTutorSessions(req.user!.sub, lessonId);
  res.json(successResponse(sessions, req.requestId));
}

export async function sendTutorMessageHandler(req: Request, res: Response): Promise<void> {
  const result = await sendTutorMessage(req.user!.sub, req.body);
  res.json(successResponse(result, req.requestId));
}

export async function executeCodeHandler(req: Request, res: Response): Promise<void> {
  const result = await executeLessonCode(req.user!.sub, req.body);
  res.json(successResponse(result, req.requestId));
}

export async function traceCodeHandler(req: Request, res: Response): Promise<void> {
  const result = await traceLessonCode(req.user!.sub, req.body);
  res.json(successResponse(result, req.requestId));
}

export async function autoSaveHandler(req: Request, res: Response): Promise<void> {
  const draft = await autoSaveLessonDraft(req.user!.sub, req.params.lessonId!, req.body);
  res.json(successResponse(draft, req.requestId));
}

export async function recordFlashcardReviewHandler(req: Request, res: Response): Promise<void> {
  const review = await recordFlashcardReview(req.user!.sub, req.body);
  res.status(201).json(successResponse(review, req.requestId));
}
