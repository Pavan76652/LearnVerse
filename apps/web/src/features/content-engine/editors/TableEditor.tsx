import type { ContentBlockRecord, TablePayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface TableEditorProps {
  block: ContentBlockRecord<'table'>;
  onChange: (payload: TablePayload) => void;
}

export function TableEditor({ block, onChange }: TableEditorProps) {
  const payload = block.payload as TablePayload;

  return (
    <div className="space-y-3" data-editor-type="table">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as TablePayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
