import type { ContentBlockRecord, FlowchartPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface FlowchartEditorProps {
  block: ContentBlockRecord<'flowchart'>;
  onChange: (payload: FlowchartPayload) => void;
}

export function FlowchartEditor({ block, onChange }: FlowchartEditorProps) {
  const payload = block.payload as FlowchartPayload;

  return (
    <div className="space-y-3" data-editor-type="flowchart">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as FlowchartPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
