import type { ContentBlockRecord, TimelinePayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface TimelineEditorProps {
  block: ContentBlockRecord<'timeline'>;
  onChange: (payload: TimelinePayload) => void;
}

export function TimelineEditor({ block, onChange }: TimelineEditorProps) {
  const payload = block.payload as TimelinePayload;

  return (
    <div className="space-y-3" data-editor-type="timeline">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as TimelinePayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
