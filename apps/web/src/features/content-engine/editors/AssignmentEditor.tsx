import type { ContentBlockRecord, AssignmentPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface AssignmentEditorProps {
  block: ContentBlockRecord<'assignment'>;
  onChange: (payload: AssignmentPayload) => void;
}

export function AssignmentEditor({ block, onChange }: AssignmentEditorProps) {
  const payload = block.payload as AssignmentPayload;

  return (
    <div className="space-y-3" data-editor-type="assignment">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as AssignmentPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
