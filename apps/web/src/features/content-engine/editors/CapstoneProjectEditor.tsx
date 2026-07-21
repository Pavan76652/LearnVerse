import type { ContentBlockRecord, CapstoneProjectPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface CapstoneProjectEditorProps {
  block: ContentBlockRecord<'capstone_project'>;
  onChange: (payload: CapstoneProjectPayload) => void;
}

export function CapstoneProjectEditor({ block, onChange }: CapstoneProjectEditorProps) {
  const payload = block.payload as CapstoneProjectPayload;

  return (
    <div className="space-y-3" data-editor-type="capstone_project">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as CapstoneProjectPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
