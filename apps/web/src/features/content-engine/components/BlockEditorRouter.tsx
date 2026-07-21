import type { ContentBlockRecord, ContentBlockType, ContentBlockPayloadMap } from '@learnverse/content-engine';
import { normalizeBlockType } from '@learnverse/content-engine';
import { BLOCK_EDITORS } from '../registry';

export interface BlockEditorRouterProps {
  block: ContentBlockRecord | null;
  onChange: (block: ContentBlockRecord) => void;
}

export function BlockEditorRouter({ block, onChange }: BlockEditorRouterProps) {
  if (!block) {
    return <p className="text-sm text-foreground-muted">Select a block to edit.</p>;
  }

  const type = normalizeBlockType(block.type) as ContentBlockType;
  const Editor = BLOCK_EDITORS[type];

  if (!Editor) {
    return <p className="text-sm text-foreground-muted">No editor for block type: {type}</p>;
  }

  return (
    <Editor
      block={{ ...block, type }}
      onChange={(payload) => onChange({ ...block, type, payload, updatedAt: new Date().toISOString() })}
    />
  );
}

export type { ContentBlockPayloadMap };
