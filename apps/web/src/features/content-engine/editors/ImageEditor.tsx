import type { ContentBlockRecord, ImagePayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface ImageEditorProps {
  block: ContentBlockRecord<'image'>;
  onChange: (payload: ImagePayload) => void;
}

export function ImageEditor({ block, onChange }: ImageEditorProps) {
  const payload = block.payload as ImagePayload;

  return (
    <div className="space-y-3" data-editor-type="image">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as ImagePayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
