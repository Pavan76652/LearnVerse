import type { ContentBlockRecord, CalloutPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface CalloutEditorProps {
  block: ContentBlockRecord<'callout'>;
  onChange: (payload: CalloutPayload) => void;
}

export function CalloutEditor({ block, onChange }: CalloutEditorProps) {
  const payload = block.payload as CalloutPayload;

  return (
    <div className="space-y-3" data-editor-type="callout">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as CalloutPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
