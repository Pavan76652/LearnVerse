import type { ContentBlockRecord, CodeBlockPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface CodeBlockEditorProps {
  block: ContentBlockRecord<'code_block'>;
  onChange: (payload: CodeBlockPayload) => void;
}

export function CodeBlockEditor({ block, onChange }: CodeBlockEditorProps) {
  const payload = block.payload as CodeBlockPayload;

  return (
    <div className="space-y-3" data-editor-type="code_block">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as CodeBlockPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
