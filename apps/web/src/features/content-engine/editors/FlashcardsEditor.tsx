import type { ContentBlockRecord, FlashcardsPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface FlashcardsEditorProps {
  block: ContentBlockRecord<'flashcards'>;
  onChange: (payload: FlashcardsPayload) => void;
}

export function FlashcardsEditor({ block, onChange }: FlashcardsEditorProps) {
  const payload = block.payload as FlashcardsPayload;

  return (
    <div className="space-y-3" data-editor-type="flashcards">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as FlashcardsPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
