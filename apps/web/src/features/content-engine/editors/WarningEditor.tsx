import type { ContentBlockRecord, WarningPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface WarningEditorProps {
  block: ContentBlockRecord<'warning'>;
  onChange: (payload: WarningPayload) => void;
}

export function WarningEditor({ block, onChange }: WarningEditorProps) {
  const payload = block.payload as WarningPayload;

  return (
    <div className="space-y-3" data-editor-type="warning">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as WarningPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
