import { MEDIA_KINDS } from '@learnverse/types';
import { z } from 'zod';

export const mediaListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(60).optional(),
  search: z.string().trim().max(120).optional(),
  kind: z.enum(MEDIA_KINDS).optional(),
  folderId: z.union([z.string().uuid(), z.literal('root')]).optional(),
});

export const createMediaFolderSchema = z.object({
  name: z.string().trim().min(1).max(120),
  parentId: z.string().uuid().nullable().optional(),
});

export const updateMediaFolderSchema = createMediaFolderSchema.partial();

export const updateMediaAssetSchema = z.object({
  name: z.string().trim().min(1).max(255).optional(),
  folderId: z.string().uuid().nullable().optional(),
});
