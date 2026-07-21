import type { ContentBlockRecord, MindMapPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface MindMapEditorProps {
  block: ContentBlockRecord<'mind_map'>;
  onChange: (payload: MindMapPayload) => void;
}

export function MindMapEditor({ block, onChange }: MindMapEditorProps) {
  const payload = block.payload as MindMapPayload;

  return (
    <div className="space-y-3" data-editor-type="mind_map">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as MindMapPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
