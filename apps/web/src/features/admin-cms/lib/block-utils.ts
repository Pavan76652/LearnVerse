import type { ContentBlockType, ContentBlockRecord } from '@learnverse/content-engine';
import { createBlockWithDefaults } from '@learnverse/content-engine';

export function createDefaultBlock(type: ContentBlockType, sortOrder: number): ContentBlockRecord {
  const block = createBlockWithDefaults(type, sortOrder);
  return { ...block, id: `temp-${block.id}` };
}
