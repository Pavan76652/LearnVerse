import type { Request, Response } from 'express';
import { successResponse } from '../../lib/response.js';
import * as templates from './lesson-templates.service.js';

export async function listTemplatesHandler(_req: Request, res: Response): Promise<void> {
  res.json(successResponse(templates.getTemplates(), _req.requestId));
}

export async function getTemplateHandler(req: Request, res: Response): Promise<void> {
  const template = templates.getTemplate(req.params.templateId!);
  res.json(successResponse(template, req.requestId));
}

export async function applyLessonTemplateHandler(req: Request, res: Response): Promise<void> {
  const force = req.body?.force === true;
  const result = await templates.applyPythonLessonTemplate(req.params.lessonId!, { force });
  res.json(successResponse(result, req.requestId));
}

export async function applyCourseTemplateHandler(req: Request, res: Response): Promise<void> {
  const force = req.body?.force === true;
  const result = await templates.applyPythonTemplateToCourse(req.params.courseSlug!, { force });
  res.json(successResponse(result, req.requestId));
}

export async function getLessonTemplateStatusHandler(req: Request, res: Response): Promise<void> {
  const status = await templates.getLessonTemplateStatus(req.params.lessonId!);
  res.json(successResponse(status, req.requestId));
}
