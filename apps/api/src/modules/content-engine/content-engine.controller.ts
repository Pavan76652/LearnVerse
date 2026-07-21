import type { Request, Response } from 'express';
import { normalizeBlockType, type ContentBlockType } from '@learnverse/content-engine';
import { isAdminRole } from '@learnverse/types';
import { successResponse } from '../../lib/response.js';
import * as service from './content-engine.service.js';

export async function listBlockTypesHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(service.listBlockTypes(), req.requestId));
}

export async function getBlockTypeSchemaHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(service.getBlockTypeSchema(req.params.type!), req.requestId));
}

export async function listBlocksByTypeHandler(req: Request, res: Response): Promise<void> {
  const topicId = String(req.query.topicId ?? '');
  const allowDraft = isAdminRole(req.user?.role);
  res.json(
    successResponse(
      await service.listBlocksByType(req.params.type!, topicId, { allowDraft }),
      req.requestId,
    ),
  );
}

export async function getBlockHandler(req: Request, res: Response): Promise<void> {
  const allowDraft = isAdminRole(req.user?.role);
  res.json(
    successResponse(await service.getBlock(req.params.blockId!, { allowDraft }), req.requestId),
  );
}

export async function createBlockByTypeHandler(req: Request, res: Response): Promise<void> {
  const result = await service.createBlock(normalizeBlockType(req.params.type!) as ContentBlockType, { ...req.body, userId: req.user!.sub });
  res.status(201).json(successResponse(result, req.requestId));
}

export async function updateBlockHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(await service.updateBlock(req.params.blockId!, { ...req.body, userId: req.user!.sub }), req.requestId));
}

export async function deleteBlockHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(await service.deleteBlock(req.params.blockId!), req.requestId));
}

export async function reorderBlocksHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(await service.reorderBlocks(req.body.topicId, req.body.items), req.requestId));
}

export async function saveTopicBlocksHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(await service.saveTopicBlocks(req.body.topicId, req.body.blocks, req.user!.sub), req.requestId));
}

export async function createBlockVersionHandler(req: Request, res: Response): Promise<void> {
  const result = await service.createBlockVersion(req.params.blockId!, req.user!.sub, req.body.label);
  res.status(201).json(successResponse(result, req.requestId));
}

export async function listBlockVersionsHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(await service.listBlockVersions(req.params.blockId!), req.requestId));
}

export async function restoreBlockVersionHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(await service.restoreBlockVersion(req.params.blockId!, req.params.versionId!, req.user!.sub), req.requestId));
}

export async function listLibraryBlocksHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(await service.listLibraryBlocks(req.query.type as string | undefined), req.requestId));
}

export async function createLibraryBlockHandler(req: Request, res: Response): Promise<void> {
  const result = await service.createLibraryBlock(req.body, req.user!.sub);
  res.status(201).json(successResponse(result, req.requestId));
}

export async function updateLibraryBlockHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(await service.updateLibraryBlock(req.params.libraryId!, req.body), req.requestId));
}

export async function deleteLibraryBlockHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(await service.deleteLibraryBlock(req.params.libraryId!), req.requestId));
}

export async function cloneLibraryBlockHandler(req: Request, res: Response): Promise<void> {
  const result = await service.cloneLibraryBlockToTopic(
    req.params.libraryId!,
    req.body.topicId,
    req.user!.sub,
    req.body.sortOrder,
  );
  res.status(201).json(successResponse(result, req.requestId));
}

export async function autosaveHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(await service.autosaveLessonBlocks(req.params.lessonId!, req.user!.sub, req.body), req.requestId));
}

export async function publishTopicBlocksHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(await service.publishBlocks(req.params.topicId!), req.requestId));
}

export async function unpublishTopicBlocksHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(await service.unpublishBlocks(req.params.topicId!), req.requestId));
}
