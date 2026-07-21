import express, { Router, type Router as RouterType } from 'express';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware, requireAdmin } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  createMediaFolderHandler,
  deleteMediaAssetHandler,
  deleteMediaFolderHandler,
  getMediaAssetHandler,
  listMediaAssetsHandler,
  listMediaFoldersHandler,
  mediaContentHandler,
  replaceMediaAssetHandler,
  updateMediaAssetHandler,
  updateMediaFolderHandler,
  uploadMediaAssetHandler,
} from './media.controller.js';
import {
  createMediaFolderSchema,
  mediaListQuerySchema,
  updateMediaAssetSchema,
  updateMediaFolderSchema,
} from './media.validation.js';

export const mediaRouter: RouterType = Router();
const binaryBody = express.raw({ type: 'application/octet-stream', limit: '100mb' });

// Asset delivery uses short-lived HMAC query signatures (no Bearer) so <img>/<video> work.
mediaRouter.get('/assets/:assetId/content', asyncHandler(mediaContentHandler));

mediaRouter.use(authMiddleware);
mediaRouter.use(requireAdmin);

mediaRouter.get('/assets', validate(mediaListQuerySchema, 'query'), asyncHandler(listMediaAssetsHandler));
mediaRouter.get('/assets/:assetId', asyncHandler(getMediaAssetHandler));
mediaRouter.post('/assets', binaryBody, asyncHandler(uploadMediaAssetHandler));
mediaRouter.post('/assets/:assetId/replace', binaryBody, asyncHandler(replaceMediaAssetHandler));
mediaRouter.patch('/assets/:assetId', validate(updateMediaAssetSchema), asyncHandler(updateMediaAssetHandler));
mediaRouter.delete('/assets/:assetId', asyncHandler(deleteMediaAssetHandler));

mediaRouter.get('/folders', asyncHandler(listMediaFoldersHandler));
mediaRouter.post('/folders', validate(createMediaFolderSchema), asyncHandler(createMediaFolderHandler));
mediaRouter.patch(
  '/folders/:folderId',
  validate(updateMediaFolderSchema),
  asyncHandler(updateMediaFolderHandler),
);
mediaRouter.delete('/folders/:folderId', asyncHandler(deleteMediaFolderHandler));
