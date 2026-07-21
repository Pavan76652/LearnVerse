import type { Request, Response } from 'express';
import { successResponse } from '../../lib/response.js';
import {
  addBookmark,
  addComment,
  archiveCourse,
  assertAdminRole,
  createAssignment,
  createCapstoneProject,
  createChapter,
  createContentBlock,
  createCourse,
  duplicateCourse,
  duplicateLesson,
  createLesson,
  createMiniProject,
  createModule,
  createQuiz,
  createFlashcard,
  createFlashcardSet,
  createRevisionSession,
  createTopic,
  deleteAssignment,
  deleteCapstoneProject,
  deleteChapter,
  deleteContentBlock,
  deleteLesson,
  deleteMiniProject,
  deleteModule,
  deleteQuiz,
  deleteFlashcard,
  deleteFlashcardSet,
  deleteTopic,
  enrollInCourse,
  getAdminCourse,
  getCourseBySlug,
  getCourseLandingBySlug,
  getCourseLessonProgress,
  getLearnerStats,
  getLessonWorkspace,
  listAdminCourses,
  listAdminLessons,
  listCatalogCourses,
  listMyEnrollments,
  submitAssignment,
  submitProject,
  submitQuizAttempt,
  updateAssignment,
  updateCapstoneProject,
  updateChapter,
  updateContentBlock,
  updateCourse,
  updateLesson,
  updateLessonProgress,
  updateMiniProject,
  updateModule,
  updateQuiz,
  updateFlashcard,
  updateFlashcardSet,
  updateTopic,
  upsertLessonNote,
} from './courses.service.js';

export async function listCoursesHandler(req: Request, res: Response): Promise<void> {
  const result = await listCatalogCourses(req.query as never);
  res.json(successResponse(result, req.requestId));
}

export async function listAdminCoursesHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const result = await listAdminCourses(req.query as never);
  res.json(successResponse(result, req.requestId));
}

export async function getCourseBySlugHandler(req: Request, res: Response): Promise<void> {
  const course = await getCourseBySlug(req.params.slug!);
  res.json(successResponse(course, req.requestId));
}

export async function getCourseLandingHandler(req: Request, res: Response): Promise<void> {
  const landing = await getCourseLandingBySlug(req.params.slug!);
  res.json(successResponse(landing, req.requestId));
}

export async function getCourseLessonProgressHandler(req: Request, res: Response): Promise<void> {
  const progress = await getCourseLessonProgress(req.user!.sub, req.params.slug!);
  res.json(successResponse(progress, req.requestId));
}

export async function getAdminCourseHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const course = await getAdminCourse(req.params.courseId!);
  res.json(successResponse(course, req.requestId));
}

export async function createCourseHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const course = await createCourse(req.user!.sub, req.body);
  res.status(201).json(successResponse(course, req.requestId));
}

export async function updateCourseHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const course = await updateCourse(req.params.courseId!, req.user!.sub, req.body);
  res.json(successResponse(course, req.requestId));
}

export async function archiveCourseHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const course = await archiveCourse(req.params.courseId!, req.user!.sub);
  res.json(successResponse(course, req.requestId));
}

export async function duplicateCourseHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const course = await duplicateCourse(req.params.courseId!, req.user!.sub);
  res.status(201).json(successResponse(course, req.requestId));
}

export async function createModuleHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await createModule(req.params.courseId!, req.body);
  res.status(201).json(successResponse(item, req.requestId));
}

export async function updateModuleHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await updateModule(req.params.moduleId!, req.body);
  res.json(successResponse(item, req.requestId));
}

export async function deleteModuleHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await deleteModule(req.params.moduleId!);
  res.json(successResponse(item, req.requestId));
}

export async function createChapterHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await createChapter(req.body);
  res.status(201).json(successResponse(item, req.requestId));
}

export async function updateChapterHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await updateChapter(req.params.chapterId!, req.body);
  res.json(successResponse(item, req.requestId));
}

export async function deleteChapterHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await deleteChapter(req.params.chapterId!);
  res.json(successResponse(item, req.requestId));
}

export async function createLessonHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await createLesson(req.params.courseId!, req.body);
  res.status(201).json(successResponse(item, req.requestId));
}

export async function listAdminLessonsHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const result = await listAdminLessons(req.query as never);
  res.json(successResponse(result, req.requestId));
}

export async function duplicateLessonHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await duplicateLesson(req.params.lessonId!);
  res.status(201).json(successResponse(item, req.requestId));
}

export async function updateLessonHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await updateLesson(req.params.lessonId!, req.body);
  res.json(successResponse(item, req.requestId));
}

export async function deleteLessonHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await deleteLesson(req.params.lessonId!);
  res.json(successResponse(item, req.requestId));
}

export async function createTopicHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await createTopic(req.body);
  res.status(201).json(successResponse(item, req.requestId));
}

export async function updateTopicHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await updateTopic(req.params.topicId!, req.body);
  res.json(successResponse(item, req.requestId));
}

export async function deleteTopicHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await deleteTopic(req.params.topicId!);
  res.json(successResponse(item, req.requestId));
}

export async function createContentBlockHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await createContentBlock(req.body);
  res.status(201).json(successResponse(item, req.requestId));
}

export async function updateContentBlockHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await updateContentBlock(req.params.contentBlockId!, req.body);
  res.json(successResponse(item, req.requestId));
}

export async function deleteContentBlockHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await deleteContentBlock(req.params.contentBlockId!);
  res.json(successResponse(item, req.requestId));
}

export async function createQuizHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await createQuiz(req.body);
  res.status(201).json(successResponse(item, req.requestId));
}

export async function updateQuizHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await updateQuiz(req.params.quizId!, req.body);
  res.json(successResponse(item, req.requestId));
}

export async function deleteQuizHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await deleteQuiz(req.params.quizId!);
  res.json(successResponse(item, req.requestId));
}

export async function createAssignmentHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await createAssignment(req.params.courseId!, req.body);
  res.status(201).json(successResponse(item, req.requestId));
}

export async function updateAssignmentHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await updateAssignment(req.params.assignmentId!, req.body);
  res.json(successResponse(item, req.requestId));
}

export async function deleteAssignmentHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await deleteAssignment(req.params.assignmentId!);
  res.json(successResponse(item, req.requestId));
}

export async function createMiniProjectHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await createMiniProject(req.params.courseId!, req.body);
  res.status(201).json(successResponse(item, req.requestId));
}

export async function updateMiniProjectHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await updateMiniProject(req.params.miniProjectId!, req.body);
  res.json(successResponse(item, req.requestId));
}

export async function deleteMiniProjectHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await deleteMiniProject(req.params.miniProjectId!);
  res.json(successResponse(item, req.requestId));
}

export async function createCapstoneProjectHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await createCapstoneProject(req.params.courseId!, req.body);
  res.status(201).json(successResponse(item, req.requestId));
}

export async function updateCapstoneProjectHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await updateCapstoneProject(req.params.capstoneProjectId!, req.body);
  res.json(successResponse(item, req.requestId));
}

export async function deleteCapstoneProjectHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await deleteCapstoneProject(req.params.capstoneProjectId!);
  res.json(successResponse(item, req.requestId));
}

export async function enrollHandler(req: Request, res: Response): Promise<void> {
  const enrollment = await enrollInCourse(req.user!.sub, req.body.courseId);
  res.status(201).json(successResponse(enrollment, req.requestId));
}

export async function myEnrollmentsHandler(req: Request, res: Response): Promise<void> {
  const enrollments = await listMyEnrollments(req.user!.sub);
  res.json(successResponse(enrollments, req.requestId));
}

export async function lessonWorkspaceHandler(req: Request, res: Response): Promise<void> {
  const workspace = await getLessonWorkspace(req.user!.sub, req.params.lessonId!);
  res.json(successResponse(workspace, req.requestId));
}

export async function lessonProgressHandler(req: Request, res: Response): Promise<void> {
  const progress = await updateLessonProgress(req.user!.sub, req.body);
  res.json(successResponse(progress, req.requestId));
}

export async function quizAttemptHandler(req: Request, res: Response): Promise<void> {
  const attempt = await submitQuizAttempt(req.user!.sub, req.body);
  res.status(201).json(successResponse(attempt, req.requestId));
}

export async function assignmentSubmissionHandler(req: Request, res: Response): Promise<void> {
  const submission = await submitAssignment(req.user!.sub, req.body);
  res.status(201).json(successResponse(submission, req.requestId));
}

export async function projectSubmissionHandler(req: Request, res: Response): Promise<void> {
  const submission = await submitProject(req.user!.sub, req.body);
  res.status(201).json(successResponse(submission, req.requestId));
}

export async function lessonNoteHandler(req: Request, res: Response): Promise<void> {
  const note = await upsertLessonNote(
    req.user!.sub,
    req.body.lessonId,
    req.body.content,
    req.body.isRevision ?? false,
  );
  res.json(successResponse(note, req.requestId));
}

export async function bookmarkHandler(req: Request, res: Response): Promise<void> {
  const bookmark = await addBookmark(req.user!.sub, req.body);
  res.status(201).json(successResponse(bookmark, req.requestId));
}

export async function commentHandler(req: Request, res: Response): Promise<void> {
  const comment = await addComment(req.user!.sub, req.body);
  res.status(201).json(successResponse(comment, req.requestId));
}

export async function learnerStatsHandler(req: Request, res: Response): Promise<void> {
  const stats = await getLearnerStats(req.user!.sub);
  res.json(successResponse(stats, req.requestId));
}

export async function revisionSessionHandler(req: Request, res: Response): Promise<void> {
  const session = await createRevisionSession(req.user!.sub, req.body);
  res.status(201).json(successResponse(session, req.requestId));
}

export async function createFlashcardSetHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await createFlashcardSet(req.params.courseId!, req.body);
  res.status(201).json(successResponse(item, req.requestId));
}

export async function updateFlashcardSetHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await updateFlashcardSet(req.params.setId!, req.body);
  res.json(successResponse(item, req.requestId));
}

export async function deleteFlashcardSetHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await deleteFlashcardSet(req.params.setId!);
  res.json(successResponse(item, req.requestId));
}

export async function createFlashcardHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await createFlashcard(req.body);
  res.status(201).json(successResponse(item, req.requestId));
}

export async function updateFlashcardHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await updateFlashcard(req.params.flashcardId!, req.body);
  res.json(successResponse(item, req.requestId));
}

export async function deleteFlashcardHandler(req: Request, res: Response): Promise<void> {
  await assertAdminRole(req.user!.role);
  const item = await deleteFlashcard(req.params.flashcardId!);
  res.json(successResponse(item, req.requestId));
}
