import type { ContentBlockRecord, SummaryPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface SummaryEditorProps {
  block: ContentBlockRecord<'summary'>;
  onChange: (payload: SummaryPayload) => void;
}

export function SummaryEditor({ block, onChange }: SummaryEditorProps) {
  const payload = block.payload as SummaryPayload;

  return (
    <div className="space-y-3" data-editor-type="summary">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as SummaryPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
