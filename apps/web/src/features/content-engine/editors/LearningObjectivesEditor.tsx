import type { ContentBlockRecord, LearningObjectivesPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface LearningObjectivesEditorProps {
  block: ContentBlockRecord<'learning_objectives'>;
  onChange: (payload: LearningObjectivesPayload) => void;
}

export function LearningObjectivesEditor({ block, onChange }: LearningObjectivesEditorProps) {
  const payload = block.payload as LearningObjectivesPayload;

  return (
    <div className="space-y-3" data-editor-type="learning_objectives">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as LearningObjectivesPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
