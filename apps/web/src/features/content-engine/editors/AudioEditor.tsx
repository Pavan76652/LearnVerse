import type { ContentBlockRecord, AudioPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface AudioEditorProps {
  block: ContentBlockRecord<'audio'>;
  onChange: (payload: AudioPayload) => void;
}

export function AudioEditor({ block, onChange }: AudioEditorProps) {
  const payload = block.payload as AudioPayload;

  return (
    <div className="space-y-3" data-editor-type="audio">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as AudioPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
