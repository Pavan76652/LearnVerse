import type { ContentBlockRecord, InterviewQuestionsPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export interface InterviewQuestionsEditorProps {
  block: ContentBlockRecord<'interview_questions'>;
  onChange: (payload: InterviewQuestionsPayload) => void;
}

export function InterviewQuestionsEditor({ block, onChange }: InterviewQuestionsEditorProps) {
  const payload = block.payload as InterviewQuestionsPayload;

  return (
    <div className="space-y-3" data-editor-type="interview_questions">
      <Textarea
        label="Payload (JSON)"
        rows={12}
        value={JSON.stringify(payload, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value) as InterviewQuestionsPayload);
          } catch {
            // allow typing until valid JSON
          }
        }}
      />
    </div>
  );
}
