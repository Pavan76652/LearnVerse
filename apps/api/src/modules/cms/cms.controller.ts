import type { Request, Response } from 'express';
import { successResponse } from '../../lib/response.js';
import * as cms from './cms.service.js';

export async function searchCmsHandler(req: Request, res: Response): Promise<void> {
  const result = await cms.searchCms(req.query.q as string, Number(req.query.limit ?? 20));
  res.json(successResponse(result, req.requestId));
}

export async function listCategoriesHandler(req: Request, res: Response): Promise<void> {
  const categories = await cms.listCategories();
  res.json(successResponse(categories, req.requestId));
}

export async function createCategoryHandler(req: Request, res: Response): Promise<void> {
  const category = await cms.createCategory(req.body);
  res.status(201).json(successResponse(category, req.requestId));
}

export async function updateCategoryHandler(req: Request, res: Response): Promise<void> {
  const category = await cms.updateCategory(req.params.categoryId!, req.body);
  res.json(successResponse(category, req.requestId));
}

export async function deleteCategoryHandler(req: Request, res: Response): Promise<void> {
  await cms.deleteCategory(req.params.categoryId!);
  res.status(204).send();
}

export async function getCourseWorkspaceHandler(req: Request, res: Response): Promise<void> {
  const workspace = await cms.getCourseWorkspace(req.params.courseId!);
  res.json(successResponse(workspace, req.requestId));
}

export async function updateCmsCourseHandler(req: Request, res: Response): Promise<void> {
  const course = await cms.updateCmsCourse(req.params.courseId!, req.user!.sub, req.body);
  res.json(successResponse(course, req.requestId));
}

export async function publishCourseHandler(req: Request, res: Response): Promise<void> {
  const course = await cms.publishCourse(req.params.courseId!, req.user!.sub);
  res.json(successResponse(course, req.requestId));
}

export async function unpublishCourseHandler(req: Request, res: Response): Promise<void> {
  const course = await cms.unpublishCourse(req.params.courseId!, req.user!.sub);
  res.json(successResponse(course, req.requestId));
}

export async function getLessonBuilderHandler(req: Request, res: Response): Promise<void> {
  const payload = await cms.getLessonBuilder(req.params.lessonId!, req.user!.sub);
  res.json(successResponse(payload, req.requestId));
}

export async function updateLessonCmsHandler(req: Request, res: Response): Promise<void> {
  const lesson = await cms.updateLessonCms(req.params.lessonId!, req.body);
  res.json(successResponse(lesson, req.requestId));
}

export async function saveLessonBlocksHandler(req: Request, res: Response): Promise<void> {
  const topic = await cms.saveLessonBlocks(req.params.lessonId!, req.user!.sub, req.body);
  res.json(successResponse(topic, req.requestId));
}

export async function saveLessonAutosaveHandler(req: Request, res: Response): Promise<void> {
  const autosave = await cms.saveLessonAutosave(
    req.params.lessonId!,
    req.user!.sub,
    req.body.payloadJson,
  );
  res.json(successResponse(autosave, req.requestId));
}

export async function getLessonAutosaveHandler(req: Request, res: Response): Promise<void> {
  const autosave = await cms.getLessonAutosave(req.params.lessonId!, req.user!.sub);
  res.json(successResponse(autosave, req.requestId));
}

export async function publishLessonHandler(req: Request, res: Response): Promise<void> {
  const lesson = await cms.publishLesson(req.params.lessonId!);
  res.json(successResponse(lesson, req.requestId));
}

export async function unpublishLessonHandler(req: Request, res: Response): Promise<void> {
  const lesson = await cms.unpublishLesson(req.params.lessonId!);
  res.json(successResponse(lesson, req.requestId));
}

export async function listLessonVersionsHandler(req: Request, res: Response): Promise<void> {
  const versions = await cms.listLessonVersions(req.params.lessonId!);
  res.json(successResponse(versions, req.requestId));
}

export async function createLessonVersionHandler(req: Request, res: Response): Promise<void> {
  const version = await cms.createLessonVersion(req.params.lessonId!, req.user!.sub, req.body.label);
  res.status(201).json(successResponse(version, req.requestId));
}

export async function restoreLessonVersionHandler(req: Request, res: Response): Promise<void> {
  const lesson = await cms.restoreLessonVersion(
    req.params.lessonId!,
    req.params.versionId!,
    req.user!.sub,
  );
  res.json(successResponse(lesson, req.requestId));
}

export async function reorderHandler(req: Request, res: Response): Promise<void> {
  await cms.reorderEntities(req.body.entity, req.body.items);
  res.json(successResponse({ ok: true }, req.requestId));
}

export async function listCertificatesHandler(req: Request, res: Response): Promise<void> {
  const certificates = await cms.listCertificates(req.params.courseId!);
  res.json(successResponse(certificates, req.requestId));
}

export async function createCertificateHandler(req: Request, res: Response): Promise<void> {
  const certificate = await cms.createCertificate(req.params.courseId!, req.body);
  res.status(201).json(successResponse(certificate, req.requestId));
}

export async function updateCertificateHandler(req: Request, res: Response): Promise<void> {
  const certificate = await cms.updateCertificate(req.params.certificateId!, req.body);
  res.json(successResponse(certificate, req.requestId));
}

export async function deleteCertificateHandler(req: Request, res: Response): Promise<void> {
  await cms.deleteCertificate(req.params.certificateId!);
  res.status(204).send();
}

export async function createQuizQuestionHandler(req: Request, res: Response): Promise<void> {
  const question = await cms.createQuizQuestion(req.params.quizId!, req.body);
  res.status(201).json(successResponse(question, req.requestId));
}

export async function updateQuizQuestionHandler(req: Request, res: Response): Promise<void> {
  const question = await cms.updateQuizQuestion(req.params.questionId!, req.body);
  res.json(successResponse(question, req.requestId));
}

export async function deleteQuizQuestionHandler(req: Request, res: Response): Promise<void> {
  await cms.deleteQuizQuestion(req.params.questionId!);
  res.status(204).send();
}

export async function createQuizOptionHandler(req: Request, res: Response): Promise<void> {
  const option = await cms.createQuizOption(req.params.questionId!, req.body);
  res.status(201).json(successResponse(option, req.requestId));
}

export async function updateQuizOptionHandler(req: Request, res: Response): Promise<void> {
  const option = await cms.updateQuizOption(req.params.optionId!, req.body);
  res.json(successResponse(option, req.requestId));
}

export async function deleteQuizOptionHandler(req: Request, res: Response): Promise<void> {
  await cms.deleteQuizOption(req.params.optionId!);
  res.status(204).send();
}
