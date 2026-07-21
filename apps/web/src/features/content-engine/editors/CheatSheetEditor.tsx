import type { ContentBlockRecord, CheatSheetPayload } from '@learnverse/content-engine';
import { Input, Text, Textarea } from '@learnverse/ui';

export interface CheatSheetEditorProps {
  block: ContentBlockRecord<'cheat_sheet'>;
  onChange: (payload: CheatSheetPayload) => void;
}

export function CheatSheetEditor({ block, onChange }: CheatSheetEditorProps) {
  const payload = block.payload as CheatSheetPayload;

  return (
    <div className="space-y-3" data-editor-type="cheat_sheet">
      <Input
        label="Cheat sheet title"
        value={payload.title ?? ''}
        onChange={(event) => onChange({ ...payload, title: event.target.value || undefined })}
        placeholder="Python Quick Reference"
      />
      <Textarea
        label="Markdown content"
        rows={18}
        value={payload.markdown}
        onChange={(event) => onChange({ ...payload, markdown: event.target.value })}
        placeholder={'## Variables\n\n| Syntax | Meaning |\n| --- | --- |\n| `name = value` | Store a value |\n\n```python\nscore = 42\n```'}
        className="font-mono"
      />
      <Text size="sm" className="text-foreground-muted">
        Use level-two headings (`##`) to create printable cards. Markdown tables become syntax tables, and fenced
        code blocks become formatted examples.
      </Text>
    </div>
  );
}
