import type { ContentBlockRecord, PrerequisitesPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface PrerequisitesEditorProps {
  block: ContentBlockRecord<'prerequisites'>;
  onChange: (payload: PrerequisitesPayload) => void;
}

export function PrerequisitesEditor({ block, onChange }: PrerequisitesEditorProps) {
  const payload = block.payload as PrerequisitesPayload;

  return (
    <div className="space-y-3" data-editor-type="prerequisites">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as PrerequisitesPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
