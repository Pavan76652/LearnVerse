import type { ContentBlockRecord, InteractiveDiagramPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface InteractiveDiagramEditorProps {
  block: ContentBlockRecord<'interactive_diagram'>;
  onChange: (payload: InteractiveDiagramPayload) => void;
}

export function InteractiveDiagramEditor({ block, onChange }: InteractiveDiagramEditorProps) {
  const payload = block.payload as InteractiveDiagramPayload;

  return (
    <div className="space-y-3" data-editor-type="interactive_diagram">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as InteractiveDiagramPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
