import type { Request, Response } from 'express';
import { SECTION_DEFINITIONS } from '@learnverse/content-engine';
import { isAdminRole } from '@learnverse/types';
import { successResponse } from '../../lib/response.js';
import * as sections from './sections.service.js';

export async function listSectionTypesHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(SECTION_DEFINITIONS, req.requestId));
}

export async function listLessonSectionsHandler(req: Request, res: Response): Promise<void> {
  const lessonId = req.params.lessonId!;
  const allowDraft = isAdminRole(req.user?.role);
  const result = await sections.listLessonSections(lessonId, { allowDraft });
  res.json(successResponse({ lessonId, sections: result }, req.requestId));
}

export async function getSectionHandler(req: Request, res: Response): Promise<void> {
  const allowDraft = isAdminRole(req.user?.role);
  res.json(
    successResponse(await sections.getSection(req.params.sectionId!, { allowDraft }), req.requestId),
  );
}

export async function createSectionHandler(req: Request, res: Response): Promise<void> {
  const result = await sections.createSection(req.body);
  res.status(201).json(successResponse(result, req.requestId));
}

export async function updateSectionHandler(req: Request, res: Response): Promise<void> {
  res.json(
    successResponse(await sections.updateSection(req.params.sectionId!, req.body), req.requestId),
  );
}

export async function deleteSectionHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(await sections.deleteSection(req.params.sectionId!), req.requestId));
}

export async function reorderSectionsHandler(req: Request, res: Response): Promise<void> {
  res.json(
    successResponse(
      await sections.reorderSections(req.body.lessonId, req.body.items),
      req.requestId,
    ),
  );
}

export async function assignBlockToSectionHandler(req: Request, res: Response): Promise<void> {
  res.json(successResponse(await sections.assignBlockToSection(req.body), req.requestId));
}

export async function scaffoldLessonSectionsHandler(req: Request, res: Response): Promise<void> {
  const lessonId = req.params.lessonId!;
  const result = await sections.scaffoldLessonSections(lessonId);
  res.status(201).json(successResponse({ lessonId, sections: result }, req.requestId));
}
