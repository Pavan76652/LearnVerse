import type { ContentBlockRecord, AiTutorPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface AiTutorEditorProps {
  block: ContentBlockRecord<'ai_tutor'>;
  onChange: (payload: AiTutorPayload) => void;
}

export function AiTutorEditor({ block, onChange }: AiTutorEditorProps) {
  const payload = block.payload as AiTutorPayload;

  return (
    <div className="space-y-3" data-editor-type="ai_tutor">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as AiTutorPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
