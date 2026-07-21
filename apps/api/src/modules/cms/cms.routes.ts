import { Router, type Router as RouterType } from 'express';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware, requireAdmin } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  createCategoryHandler,
  createCertificateHandler,
  createLessonVersionHandler,
  createQuizOptionHandler,
  createQuizQuestionHandler,
  deleteCategoryHandler,
  deleteCertificateHandler,
  deleteQuizOptionHandler,
  deleteQuizQuestionHandler,
  getCourseWorkspaceHandler,
  getLessonAutosaveHandler,
  getLessonBuilderHandler,
  listCategoriesHandler,
  listCertificatesHandler,
  listLessonVersionsHandler,
  publishCourseHandler,
  publishLessonHandler,
  reorderHandler,
  restoreLessonVersionHandler,
  saveLessonAutosaveHandler,
  saveLessonBlocksHandler,
  searchCmsHandler,
  unpublishCourseHandler,
  unpublishLessonHandler,
  updateCategoryHandler,
  updateCertificateHandler,
  updateCmsCourseHandler,
  updateLessonCmsHandler,
  updateQuizOptionHandler,
  updateQuizQuestionHandler,
} from './cms.controller.js';
import {
  cmsSearchSchema,
  createCategorySchema,
  createCertificateSchema,
  createQuizOptionSchema,
  createQuizQuestionSchema,
  createVersionSchema,
  lessonAutosaveSchema,
  reorderSchema,
  saveLessonBlocksSchema,
  updateCategorySchema,
  updateCertificateSchema,
  updateCmsCourseSchema,
  updateLessonCmsSchema,
  updateQuizOptionSchema,
  updateQuizQuestionSchema,
} from './cms.validation.js';

export const cmsRouter: RouterType = Router();

cmsRouter.use(authMiddleware);
cmsRouter.use(requireAdmin);

cmsRouter.get('/search', validate(cmsSearchSchema, 'query'), asyncHandler(searchCmsHandler));
cmsRouter.get('/categories', asyncHandler(listCategoriesHandler));
cmsRouter.post('/categories', validate(createCategorySchema), asyncHandler(createCategoryHandler));
cmsRouter.patch(
  '/categories/:categoryId',
  validate(updateCategorySchema),
  asyncHandler(updateCategoryHandler),
);
cmsRouter.delete('/categories/:categoryId', asyncHandler(deleteCategoryHandler));

cmsRouter.get('/courses/:courseId/workspace', asyncHandler(getCourseWorkspaceHandler));
cmsRouter.patch(
  '/courses/:courseId',
  validate(updateCmsCourseSchema),
  asyncHandler(updateCmsCourseHandler),
);
cmsRouter.post('/courses/:courseId/publish', asyncHandler(publishCourseHandler));
cmsRouter.post('/courses/:courseId/unpublish', asyncHandler(unpublishCourseHandler));

cmsRouter.get('/courses/:courseId/certificates', asyncHandler(listCertificatesHandler));
cmsRouter.post(
  '/courses/:courseId/certificates',
  validate(createCertificateSchema),
  asyncHandler(createCertificateHandler),
);
cmsRouter.patch(
  '/certificates/:certificateId',
  validate(updateCertificateSchema),
  asyncHandler(updateCertificateHandler),
);
cmsRouter.delete('/certificates/:certificateId', asyncHandler(deleteCertificateHandler));

cmsRouter.get('/lessons/:lessonId/builder', asyncHandler(getLessonBuilderHandler));
cmsRouter.patch(
  '/lessons/:lessonId',
  validate(updateLessonCmsSchema),
  asyncHandler(updateLessonCmsHandler),
);
cmsRouter.put(
  '/lessons/:lessonId/blocks',
  validate(saveLessonBlocksSchema),
  asyncHandler(saveLessonBlocksHandler),
);
cmsRouter.post(
  '/lessons/:lessonId/autosave',
  validate(lessonAutosaveSchema),
  asyncHandler(saveLessonAutosaveHandler),
);
cmsRouter.get('/lessons/:lessonId/autosave', asyncHandler(getLessonAutosaveHandler));
cmsRouter.post('/lessons/:lessonId/publish', asyncHandler(publishLessonHandler));
cmsRouter.post('/lessons/:lessonId/unpublish', asyncHandler(unpublishLessonHandler));
cmsRouter.get('/lessons/:lessonId/versions', asyncHandler(listLessonVersionsHandler));
cmsRouter.post(
  '/lessons/:lessonId/versions',
  validate(createVersionSchema),
  asyncHandler(createLessonVersionHandler),
);
cmsRouter.post(
  '/lessons/:lessonId/versions/:versionId/restore',
  asyncHandler(restoreLessonVersionHandler),
);

cmsRouter.post('/reorder', validate(reorderSchema), asyncHandler(reorderHandler));

cmsRouter.post(
  '/quizzes/:quizId/questions',
  validate(createQuizQuestionSchema),
  asyncHandler(createQuizQuestionHandler),
);
cmsRouter.patch(
  '/questions/:questionId',
  validate(updateQuizQuestionSchema),
  asyncHandler(updateQuizQuestionHandler),
);
cmsRouter.delete('/questions/:questionId', asyncHandler(deleteQuizQuestionHandler));
cmsRouter.post(
  '/questions/:questionId/options',
  validate(createQuizOptionSchema),
  asyncHandler(createQuizOptionHandler),
);
cmsRouter.patch(
  '/options/:optionId',
  validate(updateQuizOptionSchema),
  asyncHandler(updateQuizOptionHandler),
);
cmsRouter.delete('/options/:optionId', asyncHandler(deleteQuizOptionHandler));
