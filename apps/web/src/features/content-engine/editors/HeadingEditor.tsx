import type { ContentBlockRecord, HeadingPayload } from '@learnverse/content-engine';
import { Input } from '@learnverse/ui';

export function HeadingEditor({
  block,
  onChange,
}: {
  block: ContentBlockRecord<'heading'>;
  onChange: (payload: HeadingPayload) => void;
}) {
  return (
    <div className="space-y-3">
      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-foreground">Heading level</span>
        <select
          className="w-full rounded-lv border border-border bg-background px-3 py-2 text-sm"
          value={String(block.payload.level)}
          onChange={(e) =>
            onChange({ ...block.payload, level: Number(e.target.value) as HeadingPayload['level'] })
          }
        >
          {[1, 2, 3, 4, 5, 6].map((level) => (
            <option key={level} value={level}>
              H{level}
            </option>
          ))}
        </select>
      </label>
      <Input
        label="Heading text"
        value={block.payload.text}
        onChange={(e) => onChange({ ...block.payload, text: e.target.value })}
      />
      <Input
        label="Anchor ID (optional)"
        value={block.payload.anchor ?? ''}
        onChange={(e) => onChange({ ...block.payload, anchor: e.target.value || null })}
      />
    </div>
  );
}
