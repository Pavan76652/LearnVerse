import type { ContentBlockRecord, ExternalLinksPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface ExternalLinksEditorProps {
  block: ContentBlockRecord<'external_links'>;
  onChange: (payload: ExternalLinksPayload) => void;
}

export function ExternalLinksEditor({ block, onChange }: ExternalLinksEditorProps) {
  const payload = block.payload as ExternalLinksPayload;

  return (
    <div className="space-y-3" data-editor-type="external_links">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as ExternalLinksPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
