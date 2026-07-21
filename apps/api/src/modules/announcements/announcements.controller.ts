import type { Request, Response } from 'express';
import type { AnnouncementStatus } from '@learnverse/types';
import { successResponse } from '../../lib/response.js';
import * as service from './announcements.service.js';

export async function listHandler(req: Request, res: Response): Promise<void> {
  const query = req.query as {
    page?: number;
    limit?: number;
    status?: AnnouncementStatus;
    search?: string;
  };
  const data = await service.listAnnouncements({
    page: query.page ?? 1,
    limit: query.limit ?? 20,
    status: query.status,
    search: query.search,
  });
  res.json(successResponse(data, req.requestId));
}

export async function getHandler(req: Request, res: Response): Promise<void> {
  const data = await service.getAnnouncement(req.params.id!);
  res.json(successResponse(data, req.requestId));
}

export async function createHandler(req: Request, res: Response): Promise<void> {
  const data = await service.createAnnouncement(req.user!.sub, req.body);
  res.status(201).json(successResponse(data, req.requestId));
}

export async function updateHandler(req: Request, res: Response): Promise<void> {
  const data = await service.updateAnnouncement(req.params.id!, req.body);
  res.json(successResponse(data, req.requestId));
}

export async function deleteHandler(req: Request, res: Response): Promise<void> {
  await service.deleteAnnouncement(req.params.id!);
  res.json(successResponse({ id: req.params.id }, req.requestId));
}

export async function scheduleHandler(req: Request, res: Response): Promise<void> {
  const data = await service.scheduleAnnouncement(req.params.id!, req.body);
  res.json(successResponse(data, req.requestId));
}

export async function previewHandler(req: Request, res: Response): Promise<void> {
  const data = await service.previewAnnouncement(req.params.id!);
  res.json(successResponse(data, req.requestId));
}

export async function sendHandler(req: Request, res: Response): Promise<void> {
  const data = await service.sendAnnouncement(req.params.id!);
  res.json(successResponse(data, req.requestId));
}

export async function dispatchDueHandler(req: Request, res: Response): Promise<void> {
  const data = await service.dispatchDueAnnouncements();
  res.json(successResponse(data, req.requestId));
}
