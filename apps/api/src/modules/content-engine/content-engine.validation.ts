import { z } from 'zod';
import {
  createBlockSchema,
  updateBlockSchema,
  reorderBlocksSchema,
  createLibraryBlockSchema,
  updateLibraryBlockSchema,
  cloneLibraryBlockSchema,
  createBlockVersionSchema,
  contentBlockTypeSchema,
  createSectionSchema,
  updateSectionSchema,
  reorderSectionsSchema,
} from '@learnverse/content-engine';

export {
  createBlockVersionSchema,
  createLibraryBlockSchema,
  updateLibraryBlockSchema,
  cloneLibraryBlockSchema,
  createSectionSchema,
  updateSectionSchema,
  reorderSectionsSchema,
};

export const blockTypeParamSchema = z.object({
  type: contentBlockTypeSchema,
});

export const blockIdParamSchema = z.object({
  blockId: z.string().uuid(),
});

export const libraryIdParamSchema = z.object({
  libraryId: z.string().uuid(),
});

export const topicIdQuerySchema = z.object({
  topicId: z.string().uuid(),
});

export const createBlockBodySchema = createBlockSchema.omit({ type: true });
export const updateBlockBodySchema = updateBlockSchema;
export const reorderBlocksBodySchema = reorderBlocksSchema;
export const saveTopicBlocksBodySchema = z.object({
  topicId: z.string().uuid(),
  blocks: z.array(
    z.object({
      id: z.string().uuid().optional(),
      type: contentBlockTypeSchema,
      title: z.string().nullable().optional(),
      payload: z.unknown(),
      sortOrder: z.number().int().min(0),
      status: z.enum(['draft', 'published']).optional(),
    }),
  ),
});

export const autosaveBodySchema = z.object({
  topicId: z.string().uuid(),
  blocks: z.array(z.unknown()),
});

export const cloneLibraryBodySchema = cloneLibraryBlockSchema;

export const lessonIdParamSchema = z.object({
  lessonId: z.string().uuid(),
});

export const sectionIdParamSchema = z.object({
  sectionId: z.string().uuid(),
});

export const assignBlockToSectionSchema = z.object({
  blockId: z.string().uuid(),
  sectionId: z.string().uuid().nullable(),
  sortOrder: z.number().int().min(0).optional(),
});
