import type { ContentBlockRecord, ParagraphPayload } from '@learnverse/content-engine';
import { Textarea } from '@learnverse/ui';

export function ParagraphEditor({
  block,
  onChange,
}: {
  block: ContentBlockRecord<'paragraph'>;
  onChange: (payload: ParagraphPayload) => void;
}) {
  return (
    <Textarea
      label="Markdown content"
      rows={12}
      value={block.payload.markdown}
      onChange={(e) => onChange({ ...block.payload, markdown: e.target.value })}
      hint="Supports Markdown, KaTeX math ($...$), and Mermaid diagrams."
    />
  );
}
