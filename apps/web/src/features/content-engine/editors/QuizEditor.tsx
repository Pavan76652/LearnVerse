import type { ContentBlockRecord, QuizPayload } from '@learnverse/content-engine';
import { QuizBuilder } from './QuizBuilder.js';

export interface QuizEditorProps {
  block: ContentBlockRecord<'quiz'>;
  onChange: (payload: QuizPayload) => void;
}

export function QuizEditor({ block, onChange }: QuizEditorProps) {
  const payload = block.payload as QuizPayload;

  return (
    <QuizBuilder value={payload} onChange={onChange} />
  );
}
