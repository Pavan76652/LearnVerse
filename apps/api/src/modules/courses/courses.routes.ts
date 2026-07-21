import { Router, type Router as RouterType } from 'express';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware, requireAdmin } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { autoSaveHandler } from '../ai-learning-engine/ai-learning-engine.controller.js';
import { autoSaveSchema } from '../ai-learning-engine/ai-learning-engine.validation.js';
import {
  archiveCourseHandler,
  assignmentSubmissionHandler,
  bookmarkHandler,
  commentHandler,
  deleteAssignmentHandler,
  deleteCapstoneProjectHandler,
  deleteChapterHandler,
  deleteContentBlockHandler,
  deleteFlashcardHandler,
  deleteFlashcardSetHandler,
  deleteLessonHandler,
  duplicateLessonHandler,
  deleteMiniProjectHandler,
  deleteModuleHandler,
  deleteQuizHandler,
  deleteTopicHandler,
  duplicateCourseHandler,
  createAssignmentHandler,
  createCapstoneProjectHandler,
  createChapterHandler,
  createContentBlockHandler,
  createCourseHandler,
  createFlashcardHandler,
  createFlashcardSetHandler,
  createLessonHandler,
  createMiniProjectHandler,
  createModuleHandler,
  createQuizHandler,
  createTopicHandler,
  enrollHandler,
  getAdminCourseHandler,
  getCourseBySlugHandler,
  getCourseLandingHandler,
  getCourseLessonProgressHandler,
  learnerStatsHandler,
  lessonNoteHandler,
  lessonProgressHandler,
  lessonWorkspaceHandler,
  listAdminCoursesHandler,
  listAdminLessonsHandler,
  listCoursesHandler,
  myEnrollmentsHandler,
  projectSubmissionHandler,
  quizAttemptHandler,
  revisionSessionHandler,
  updateAssignmentHandler,
  updateCapstoneProjectHandler,
  updateChapterHandler,
  updateContentBlockHandler,
  updateCourseHandler,
  updateFlashcardHandler,
  updateFlashcardSetHandler,
  updateLessonHandler,
  updateMiniProjectHandler,
  updateModuleHandler,
  updateQuizHandler,
  updateTopicHandler,
} from './courses.controller.js';
import {
  assignmentSubmissionSchema,
  adminLessonListQuerySchema,
  bookmarkSchema,
  commentSchema,
  createAssignmentSchema,
  createCapstoneProjectSchema,
  createChapterSchema,
  createContentBlockSchema,
  createCourseSchema,
  createFlashcardSchema,
  createFlashcardSetSchema,
  createLessonSchema,
  createModuleSchema,
  createProjectSchema,
  createQuizSchema,
  createTopicSchema,
  enrollSchema,
  lessonProgressSchema,
  noteSchema,
  paginationQuerySchema,
  projectSubmissionSchema,
  quizAttemptSchema,
  revisionSessionSchema,
  updateAssignmentSchema,
  updateCapstoneProjectSchema,
  updateChapterSchema,
  updateContentBlockSchema,
  updateCourseSchema,
  updateFlashcardSchema,
  updateFlashcardSetSchema,
  updateLessonSchema,
  updateModuleSchema,
  updateProjectSchema,
  updateQuizSchema,
  updateTopicSchema,
} from './courses.validation.js';

export const coursesRouter: RouterType = Router();

coursesRouter.get('/', validate(paginationQuerySchema, 'query'), asyncHandler(listCoursesHandler));
coursesRouter.get('/:slug/landing', asyncHandler(getCourseLandingHandler));
coursesRouter.get('/:slug', asyncHandler(getCourseBySlugHandler));

coursesRouter.use(authMiddleware);

coursesRouter.get('/:slug/lesson-progress', asyncHandler(getCourseLessonProgressHandler));
coursesRouter.post('/enroll', validate(enrollSchema), asyncHandler(enrollHandler));
coursesRouter.get('/me/enrollments', asyncHandler(myEnrollmentsHandler));
coursesRouter.get('/me/stats', asyncHandler(learnerStatsHandler));
coursesRouter.get('/lessons/:lessonId/workspace', asyncHandler(lessonWorkspaceHandler));
coursesRouter.post(
  '/lessons/:lessonId/auto-save',
  validate(autoSaveSchema),
  asyncHandler(autoSaveHandler),
);
coursesRouter.post('/lessons/progress', validate(lessonProgressSchema), asyncHandler(lessonProgressHandler));
coursesRouter.post('/quizzes/attempts', validate(quizAttemptSchema), asyncHandler(quizAttemptHandler));
coursesRouter.post(
  '/assignments/submissions',
  validate(assignmentSubmissionSchema),
  asyncHandler(assignmentSubmissionHandler),
);
coursesRouter.post(
  '/projects/submissions',
  validate(projectSubmissionSchema),
  asyncHandler(projectSubmissionHandler),
);
coursesRouter.post('/notes', validate(noteSchema), asyncHandler(lessonNoteHandler));
coursesRouter.post('/bookmarks', validate(bookmarkSchema), asyncHandler(bookmarkHandler));
coursesRouter.post('/comments', validate(commentSchema), asyncHandler(commentHandler));
coursesRouter.post('/revision-sessions', validate(revisionSessionSchema), asyncHandler(revisionSessionHandler));

coursesRouter.use('/admin', requireAdmin);
coursesRouter.get('/admin/courses', validate(paginationQuerySchema, 'query'), asyncHandler(listAdminCoursesHandler));
coursesRouter.post('/admin/courses', validate(createCourseSchema), asyncHandler(createCourseHandler));
coursesRouter.get('/admin/courses/:courseId', asyncHandler(getAdminCourseHandler));
coursesRouter.patch('/admin/courses/:courseId', validate(updateCourseSchema), asyncHandler(updateCourseHandler));
coursesRouter.delete('/admin/courses/:courseId', asyncHandler(archiveCourseHandler));
coursesRouter.post('/admin/courses/:courseId/duplicate', asyncHandler(duplicateCourseHandler));

coursesRouter.post('/admin/courses/:courseId/modules', validate(createModuleSchema), asyncHandler(createModuleHandler));
coursesRouter.patch('/admin/modules/:moduleId', validate(updateModuleSchema), asyncHandler(updateModuleHandler));
coursesRouter.delete('/admin/modules/:moduleId', asyncHandler(deleteModuleHandler));
coursesRouter.post('/admin/courses/:courseId/chapters', validate(createChapterSchema), asyncHandler(createChapterHandler));
coursesRouter.patch('/admin/chapters/:chapterId', validate(updateChapterSchema), asyncHandler(updateChapterHandler));
coursesRouter.delete('/admin/chapters/:chapterId', asyncHandler(deleteChapterHandler));
coursesRouter.post('/admin/courses/:courseId/lessons', validate(createLessonSchema), asyncHandler(createLessonHandler));
coursesRouter.get('/admin/lessons', validate(adminLessonListQuerySchema, 'query'), asyncHandler(listAdminLessonsHandler));
coursesRouter.patch('/admin/lessons/:lessonId', validate(updateLessonSchema), asyncHandler(updateLessonHandler));
coursesRouter.delete('/admin/lessons/:lessonId', asyncHandler(deleteLessonHandler));
coursesRouter.post('/admin/lessons/:lessonId/duplicate', asyncHandler(duplicateLessonHandler));
coursesRouter.post('/admin/courses/:courseId/topics', validate(createTopicSchema), asyncHandler(createTopicHandler));
coursesRouter.patch('/admin/topics/:topicId', validate(updateTopicSchema), asyncHandler(updateTopicHandler));
coursesRouter.delete('/admin/topics/:topicId', asyncHandler(deleteTopicHandler));
coursesRouter.post(
  '/admin/courses/:courseId/content-blocks',
  validate(createContentBlockSchema),
  asyncHandler(createContentBlockHandler),
);
coursesRouter.patch(
  '/admin/content-blocks/:contentBlockId',
  validate(updateContentBlockSchema),
  asyncHandler(updateContentBlockHandler),
);
coursesRouter.delete('/admin/content-blocks/:contentBlockId', asyncHandler(deleteContentBlockHandler));
coursesRouter.post('/admin/courses/:courseId/quizzes', validate(createQuizSchema), asyncHandler(createQuizHandler));
coursesRouter.patch('/admin/quizzes/:quizId', validate(updateQuizSchema), asyncHandler(updateQuizHandler));
coursesRouter.delete('/admin/quizzes/:quizId', asyncHandler(deleteQuizHandler));
coursesRouter.post(
  '/admin/courses/:courseId/assignments',
  validate(createAssignmentSchema),
  asyncHandler(createAssignmentHandler),
);
coursesRouter.patch(
  '/admin/assignments/:assignmentId',
  validate(updateAssignmentSchema),
  asyncHandler(updateAssignmentHandler),
);
coursesRouter.delete('/admin/assignments/:assignmentId', asyncHandler(deleteAssignmentHandler));
coursesRouter.post(
  '/admin/courses/:courseId/mini-projects',
  validate(createProjectSchema),
  asyncHandler(createMiniProjectHandler),
);
coursesRouter.patch(
  '/admin/mini-projects/:miniProjectId',
  validate(updateProjectSchema),
  asyncHandler(updateMiniProjectHandler),
);
coursesRouter.delete('/admin/mini-projects/:miniProjectId', asyncHandler(deleteMiniProjectHandler));
coursesRouter.post(
  '/admin/courses/:courseId/capstone-projects',
  validate(createCapstoneProjectSchema),
  asyncHandler(createCapstoneProjectHandler),
);
coursesRouter.patch(
  '/admin/capstone-projects/:capstoneProjectId',
  validate(updateCapstoneProjectSchema),
  asyncHandler(updateCapstoneProjectHandler),
);
coursesRouter.delete('/admin/capstone-projects/:capstoneProjectId', asyncHandler(deleteCapstoneProjectHandler));
coursesRouter.post(
  '/admin/courses/:courseId/flashcard-sets',
  validate(createFlashcardSetSchema),
  asyncHandler(createFlashcardSetHandler),
);
coursesRouter.patch(
  '/admin/flashcard-sets/:setId',
  validate(updateFlashcardSetSchema),
  asyncHandler(updateFlashcardSetHandler),
);
coursesRouter.delete('/admin/flashcard-sets/:setId', asyncHandler(deleteFlashcardSetHandler));
coursesRouter.post('/admin/flashcards', validate(createFlashcardSchema), asyncHandler(createFlashcardHandler));
coursesRouter.patch(
  '/admin/flashcards/:flashcardId',
  validate(updateFlashcardSchema),
  asyncHandler(updateFlashcardHandler),
);
coursesRouter.delete('/admin/flashcards/:flashcardId', asyncHandler(deleteFlashcardHandler));
