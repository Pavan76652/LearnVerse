import { Router, type Router as RouterType } from 'express';
import { CONTENT_BLOCK_TYPES } from '@learnverse/content-engine';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware, requireAdmin } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  autosaveHandler,
  cloneLibraryBlockHandler,
  createBlockByTypeHandler,
  createBlockVersionHandler,
  createLibraryBlockHandler,
  deleteBlockHandler,
  deleteLibraryBlockHandler,
  getBlockHandler,
  getBlockTypeSchemaHandler,
  listBlockTypesHandler,
  listBlockVersionsHandler,
  listBlocksByTypeHandler,
  listLibraryBlocksHandler,
  publishTopicBlocksHandler,
  reorderBlocksHandler,
  restoreBlockVersionHandler,
  saveTopicBlocksHandler,
  unpublishTopicBlocksHandler,
  updateBlockHandler,
  updateLibraryBlockHandler,
} from './content-engine.controller.js';
import {
  assignBlockToSectionSchema,
  autosaveBodySchema,
  blockIdParamSchema,
  blockTypeParamSchema,
  cloneLibraryBodySchema,
  createBlockBodySchema,
  createBlockVersionSchema,
  createLibraryBlockSchema,
  createSectionSchema,
  lessonIdParamSchema,
  libraryIdParamSchema,
  reorderBlocksBodySchema,
  reorderSectionsSchema,
  saveTopicBlocksBodySchema,
  sectionIdParamSchema,
  topicIdQuerySchema,
  updateBlockBodySchema,
  updateLibraryBlockSchema,
  updateSectionSchema,
} from './content-engine.validation.js';
import {
  assignBlockToSectionHandler,
  createSectionHandler,
  deleteSectionHandler,
  getSectionHandler,
  listLessonSectionsHandler,
  listSectionTypesHandler,
  reorderSectionsHandler,
  scaffoldLessonSectionsHandler,
  updateSectionHandler,
} from './sections.controller.js';

export const contentEngineRouter: RouterType = Router();

contentEngineRouter.use(authMiddleware);

// Public (authenticated) read endpoints
contentEngineRouter.get('/types', asyncHandler(listBlockTypesHandler));
contentEngineRouter.get(
  '/types/:type',
  validate(blockTypeParamSchema, 'params'),
  asyncHandler(getBlockTypeSchemaHandler),
);

// Per-type block APIs (one route per block type)
for (const type of CONTENT_BLOCK_TYPES) {
  contentEngineRouter.get(
    `/${type.replace(/_/g, '-')}`,
    validate(topicIdQuerySchema, 'query'),
    asyncHandler((req, res, next) => {
      req.params.type = type;
      return listBlocksByTypeHandler(req, res).catch(next);
    }),
  );
  contentEngineRouter.post(
    `/${type.replace(/_/g, '-')}`,
    requireAdmin,
    validate(createBlockBodySchema),
    asyncHandler((req, res, next) => {
      req.params.type = type;
      return createBlockByTypeHandler(req, res).catch(next);
    }),
  );
}

// Generic block operations
contentEngineRouter.get(
  '/blocks/:blockId',
  validate(blockIdParamSchema, 'params'),
  asyncHandler(getBlockHandler),
);
contentEngineRouter.patch(
  '/blocks/:blockId',
  requireAdmin,
  validate(blockIdParamSchema, 'params'),
  validate(updateBlockBodySchema),
  asyncHandler(updateBlockHandler),
);
contentEngineRouter.delete(
  '/blocks/:blockId',
  requireAdmin,
  validate(blockIdParamSchema, 'params'),
  asyncHandler(deleteBlockHandler),
);

// Batch operations
contentEngineRouter.post(
  '/blocks/reorder',
  requireAdmin,
  validate(reorderBlocksBodySchema),
  asyncHandler(reorderBlocksHandler),
);
contentEngineRouter.put(
  '/blocks/save',
  requireAdmin,
  validate(saveTopicBlocksBodySchema),
  asyncHandler(saveTopicBlocksHandler),
);

// Block versioning
contentEngineRouter.get(
  '/blocks/:blockId/versions',
  requireAdmin,
  validate(blockIdParamSchema, 'params'),
  asyncHandler(listBlockVersionsHandler),
);
contentEngineRouter.post(
  '/blocks/:blockId/versions',
  requireAdmin,
  validate(blockIdParamSchema, 'params'),
  validate(createBlockVersionSchema),
  asyncHandler(createBlockVersionHandler),
);
contentEngineRouter.post(
  '/blocks/:blockId/versions/:versionId/restore',
  requireAdmin,
  validate(blockIdParamSchema, 'params'),
  asyncHandler(restoreBlockVersionHandler),
);

// Publish / draft
contentEngineRouter.post(
  '/topics/:topicId/publish',
  requireAdmin,
  asyncHandler(publishTopicBlocksHandler),
);
contentEngineRouter.post(
  '/topics/:topicId/unpublish',
  requireAdmin,
  asyncHandler(unpublishTopicBlocksHandler),
);

// Autosave
contentEngineRouter.post(
  '/lessons/:lessonId/autosave',
  requireAdmin,
  validate(autosaveBodySchema),
  asyncHandler(autosaveHandler),
);

// Lesson sections (Course → Module → Lesson → Section → Blocks)
contentEngineRouter.get('/section-types', asyncHandler(listSectionTypesHandler));
contentEngineRouter.get(
  '/lessons/:lessonId/sections',
  validate(lessonIdParamSchema, 'params'),
  asyncHandler(listLessonSectionsHandler),
);
contentEngineRouter.post(
  '/lessons/:lessonId/sections/scaffold',
  requireAdmin,
  validate(lessonIdParamSchema, 'params'),
  asyncHandler(scaffoldLessonSectionsHandler),
);
contentEngineRouter.post(
  '/sections',
  requireAdmin,
  validate(createSectionSchema),
  asyncHandler(createSectionHandler),
);
contentEngineRouter.post(
  '/sections/reorder',
  requireAdmin,
  validate(reorderSectionsSchema),
  asyncHandler(reorderSectionsHandler),
);
contentEngineRouter.post(
  '/sections/assign-block',
  requireAdmin,
  validate(assignBlockToSectionSchema),
  asyncHandler(assignBlockToSectionHandler),
);
contentEngineRouter.get(
  '/sections/:sectionId',
  validate(sectionIdParamSchema, 'params'),
  asyncHandler(getSectionHandler),
);
contentEngineRouter.patch(
  '/sections/:sectionId',
  requireAdmin,
  validate(sectionIdParamSchema, 'params'),
  validate(updateSectionSchema),
  asyncHandler(updateSectionHandler),
);
contentEngineRouter.delete(
  '/sections/:sectionId',
  requireAdmin,
  validate(sectionIdParamSchema, 'params'),
  asyncHandler(deleteSectionHandler),
);

// Reusable block library
contentEngineRouter.get('/library', asyncHandler(listLibraryBlocksHandler));
contentEngineRouter.post(
  '/library',
  requireAdmin,
  validate(createLibraryBlockSchema),
  asyncHandler(createLibraryBlockHandler),
);
contentEngineRouter.patch(
  '/library/:libraryId',
  requireAdmin,
  validate(libraryIdParamSchema, 'params'),
  validate(updateLibraryBlockSchema),
  asyncHandler(updateLibraryBlockHandler),
);
contentEngineRouter.delete(
  '/library/:libraryId',
  requireAdmin,
  validate(libraryIdParamSchema, 'params'),
  asyncHandler(deleteLibraryBlockHandler),
);
contentEngineRouter.post(
  '/library/:libraryId/clone',
  requireAdmin,
  validate(libraryIdParamSchema, 'params'),
  validate(cloneLibraryBodySchema),
  asyncHandler(cloneLibraryBlockHandler),
);
