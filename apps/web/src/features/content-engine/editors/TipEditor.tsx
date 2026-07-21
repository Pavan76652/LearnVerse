import type { ContentBlockRecord, TipPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface TipEditorProps {
  block: ContentBlockRecord<'tip'>;
  onChange: (payload: TipPayload) => void;
}

export function TipEditor({ block, onChange }: TipEditorProps) {
  const payload = block.payload as TipPayload;

  return (
    <div className="space-y-3" data-editor-type="tip">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as TipPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
