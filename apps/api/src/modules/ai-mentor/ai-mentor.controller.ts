import type { Request, Response } from 'express';
import { successResponse } from '../../lib/response.js';
import * as aiMentor from './ai-mentor.service.js';

export async function getMentorCapabilitiesHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(aiMentor.getMentorCapabilities(), req.requestId));
}

export async function createMentorConversationHandler(req: Request, res: Response): Promise<void> {
  const data = await aiMentor.createMentorConversation(req.user!.sub, req.body);
  res.status(201).json(successResponse(data, req.requestId));
}

export async function listMentorConversationsHandler(req: Request, res: Response): Promise<void> {
  const data = await aiMentor.listMentorConversations(req.user!.sub, req.query as never);
  res.json(successResponse(data, req.requestId));
}

export async function getMentorConversationHandler(req: Request, res: Response): Promise<void> {
  const data = await aiMentor.getMentorConversation(req.user!.sub, req.params.conversationId!);
  res.json(successResponse(data, req.requestId));
}

export async function updateMentorConversationHandler(req: Request, res: Response): Promise<void> {
  const data = await aiMentor.updateMentorConversation(
    req.user!.sub,
    req.params.conversationId!,
    req.body,
  );
  res.json(successResponse(data, req.requestId));
}

export async function getMentorHistoryHandler(req: Request, res: Response): Promise<void> {
  const data = await aiMentor.getMentorHistory(
    req.user!.sub,
    req.params.conversationId!,
    req.query as never,
  );
  res.json(successResponse(data, req.requestId));
}

export async function sendMentorMessageHandler(req: Request, res: Response): Promise<void> {
  const data = await aiMentor.sendMentorMessage(
    req.user!.sub,
    req.params.conversationId!,
    req.body,
  );
  res.json(successResponse(data, req.requestId));
}

export async function getMentorSuggestionsHandler(req: Request, res: Response): Promise<void> {
  const data = aiMentor.getMentorSuggestions(req.body);
  res.json(successResponse(data, req.requestId));
}
