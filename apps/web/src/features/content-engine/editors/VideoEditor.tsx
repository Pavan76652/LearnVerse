import type { ContentBlockRecord, VideoPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface VideoEditorProps {
  block: ContentBlockRecord<'video'>;
  onChange: (payload: VideoPayload) => void;
}

export function VideoEditor({ block, onChange }: VideoEditorProps) {
  const payload = block.payload as VideoPayload;

  return (
    <div className="space-y-3" data-editor-type="video">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as VideoPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
