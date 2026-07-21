import { BlockEditorRouter } from '../../content-engine/components/BlockEditorRouter';
import type { ContentBlockRecord } from '@learnverse/content-engine';
import { Input, Text } from '@learnverse/ui';
import { MousePointerClick } from 'lucide-react';

export interface BlockEditorProps {
  block: ContentBlockRecord | null;
  onChange: (block: ContentBlockRecord) => void;
}

export function BlockEditor({ block, onChange }: BlockEditorProps) {
  if (!block) {
    return (
      <div className="rounded-lv border border-dashed border-border/70 bg-background-subtle/40 px-3 py-6 text-center">
        <MousePointerClick className="mx-auto h-5 w-5 text-foreground-muted" aria-hidden />
        <Text size="sm" className="mt-2 text-foreground-muted">
          Select a block in the document to edit its content.
        </Text>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Input
        label="Block title (optional)"
        value={block.title ?? ''}
        onChange={(e) => onChange({ ...block, title: e.target.value || null })}
      />
      <BlockEditorRouter
        block={block}
        onChange={(updated) => onChange(updated)}
      />
    </div>
  );
}
