import type { ContentBlockRecord, FormulaPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface FormulaEditorProps {
  block: ContentBlockRecord<'formula'>;
  onChange: (payload: FormulaPayload) => void;
}

export function FormulaEditor({ block, onChange }: FormulaEditorProps) {
  const payload = block.payload as FormulaPayload;

  return (
    <div className="space-y-3" data-editor-type="formula">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as FormulaPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
