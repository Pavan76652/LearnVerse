import type { ContentBlockRecord, AnimationPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface AnimationEditorProps {
  block: ContentBlockRecord<'animation'>;
  onChange: (payload: AnimationPayload) => void;
}

export function AnimationEditor({ block, onChange }: AnimationEditorProps) {
  const payload = block.payload as AnimationPayload;

  return (
    <div className="space-y-3" data-editor-type="animation">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as AnimationPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
