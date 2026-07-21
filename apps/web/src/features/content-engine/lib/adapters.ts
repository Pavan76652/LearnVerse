import type { EngineContentBlock, LessonEngineWorkspace } from '@learnverse/types';
import type { ContentBlockRecord } from '@learnverse/content-engine';
import { normalizeBlockType, legacyFieldsToPayload } from '@learnverse/content-engine';

export function engineBlockToContentBlock(block: EngineContentBlock): ContentBlockRecord {
  const type = normalizeBlockType(block.type);
  const hasTypedPayload =
    block.contentJson &&
    typeof block.contentJson === 'object' &&
    !Array.isArray(block.contentJson) &&
    Object.keys(block.contentJson as object).length > 0;

  return {
    id: block.id,
    topicId: block.topicId,
    type,
    sortOrder: block.sortOrder,
    status: 'published',
    librarySourceId: null,
    title: block.title,
    payload: hasTypedPayload
      ? (block.contentJson as ContentBlockRecord['payload'])
      : legacyFieldsToPayload(type, block),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function workspaceBlocksToContentRecords(workspace: LessonEngineWorkspace): ContentBlockRecord[] {
  return workspace.lesson.topics
    .flatMap((topic) => topic.contentBlocks)
    .map(engineBlockToContentBlock)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}
