import type { Request, Response } from 'express';
import { successResponse } from '../../lib/response.js';
import * as playground from './playground.service.js';

export async function createSessionHandler(req: Request, res: Response): Promise<void> {
  const session = await playground.createSession(req.user!.sub, req.body);
  res.status(201).json(successResponse(session, req.requestId));
}

export async function listSessionsHandler(req: Request, res: Response): Promise<void> {
  const sessions = await playground.listSessions(req.user!.sub);
  res.json(successResponse(sessions, req.requestId));
}

export async function getSessionHandler(req: Request, res: Response): Promise<void> {
  const session = await playground.getSession(req.params.sessionId!, req.user!.sub);
  res.json(successResponse(session, req.requestId));
}

export async function saveSessionHandler(req: Request, res: Response): Promise<void> {
  const session = await playground.saveSession(req.params.sessionId!, req.user!.sub, req.body);
  res.json(successResponse(session, req.requestId));
}

export async function deleteSessionHandler(req: Request, res: Response): Promise<void> {
  const result = await playground.deleteSession(req.params.sessionId!, req.user!.sub);
  res.json(successResponse(result, req.requestId));
}

export async function executeHandler(req: Request, res: Response): Promise<void> {
  const result = await playground.executePlayground(req.user!.sub, req.body);
  res.json(successResponse(result, req.requestId));
}

export async function listAttemptsHandler(req: Request, res: Response): Promise<void> {
  const attempts = await playground.listAttempts(req.params.sessionId!, req.user!.sub);
  res.json(successResponse(attempts, req.requestId));
}

export async function createShareHandler(req: Request, res: Response): Promise<void> {
  const share = await playground.createShare(req.user!.sub, req.body);
  res.status(201).json(successResponse(share, req.requestId));
}

export async function getShareHandler(req: Request, res: Response): Promise<void> {
  const share = await playground.getShare(req.params.slug!);
  res.json(successResponse(share, req.requestId));
}

export async function aiAssistHandler(req: Request, res: Response): Promise<void> {
  const result = await playground.aiAssist(req.user!.sub, req.body);
  res.json(successResponse(result, req.requestId));
}
