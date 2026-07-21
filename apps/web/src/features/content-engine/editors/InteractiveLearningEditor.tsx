import type { ContentBlockRecord, InteractiveLearningPayload } from '@learnverse/content-engine';
import { Text, Textarea } from '@learnverse/ui';
import { useEffect, useMemo, useState } from 'react';
import { isInteractiveLearningBlock } from '../../interactive-learning';

export interface InteractiveLearningEditorProps {
  block: ContentBlockRecord<'interactive_learning'>;
  onChange: (payload: InteractiveLearningPayload) => void;
}

/**
 * Admin CMS editor for Interactive Learning Engine payloads.
 * Authors paste validated JSON activity definitions — no lesson-specific content.
 */
export function InteractiveLearningEditor({
  block,
  onChange,
}: InteractiveLearningEditorProps) {
  const payload = block.payload as InteractiveLearningPayload;
  const serialized = useMemo(() => JSON.stringify(payload, null, 2), [payload]);
  const [draft, setDraft] = useState(serialized);
  const [parseError, setParseError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(serialized);
    setParseError(null);
  }, [block.id, serialized]);

  const stats = useMemo(() => {
    const blocks = payload.blocks ?? [];
    const valid = blocks.filter(isInteractiveLearningBlock).length;
    return { total: blocks.length, valid };
  }, [payload.blocks]);

  return (
    <div className="space-y-3" data-editor-type="interactive_learning">
      <Text size="sm" className="text-foreground-secondary">
        Provide a reusable Interactive Learning Engine payload. Each entry in{' '}
        <code className="rounded bg-background-subtle px-1 py-0.5 text-caption">blocks</code> must
        include an <code className="rounded bg-background-subtle px-1 py-0.5 text-caption">id</code>{' '}
        and a supported <code className="rounded bg-background-subtle px-1 py-0.5 text-caption">type</code>.
      </Text>
      <Text size="caption" className="text-foreground-muted" role="status">
        {stats.valid} of {stats.total} activities validated
        {stats.total > 0 && stats.valid < stats.total
          ? ' — invalid entries are skipped at runtime'
          : ''}
      </Text>
      <Textarea
        label="Interactive learning payload (JSON)"
        rows={16}
        value={draft}
        aria-invalid={Boolean(parseError)}
        aria-describedby={parseError ? 'ile-json-error' : undefined}
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          try {
            const parsed = JSON.parse(next) as InteractiveLearningPayload;
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
              setParseError('Payload must be a JSON object.');
              return;
            }
            if (parsed.blocks !== undefined && !Array.isArray(parsed.blocks)) {
              setParseError('"blocks" must be an array.');
              return;
            }
            setParseError(null);
            onChange({
              title: parsed.title ?? null,
              instructions: parsed.instructions ?? null,
              blocks: parsed.blocks ?? [],
            });
          } catch {
            setParseError('Invalid JSON — keep editing until the payload parses.');
          }
        }}
      />
      {parseError ? (
        <Text id="ile-json-error" size="caption" className="text-error" role="alert">
          {parseError}
        </Text>
      ) : null}
    </div>
  );
}
