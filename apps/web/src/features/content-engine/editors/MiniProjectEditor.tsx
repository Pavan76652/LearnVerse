import type { ContentBlockRecord, MiniProjectPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface MiniProjectEditorProps {
  block: ContentBlockRecord<'mini_project'>;
  onChange: (payload: MiniProjectPayload) => void;
}

export function MiniProjectEditor({ block, onChange }: MiniProjectEditorProps) {
  const payload = block.payload as MiniProjectPayload;

  return (
    <div className="space-y-3" data-editor-type="mini_project">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as MiniProjectPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
