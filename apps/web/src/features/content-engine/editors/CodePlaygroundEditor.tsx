import type { ContentBlockRecord, CodePlaygroundPayload } from '@learnverse/content-engine';
import { Input, Textarea } from '@learnverse/ui';
import { PlaygroundIDE, filesFromStarterCode } from '../../playground';

export interface CodePlaygroundEditorProps {
  block: ContentBlockRecord<'code_playground'>;
  onChange: (payload: CodePlaygroundPayload) => void;
}

export function CodePlaygroundEditor({ block, onChange }: CodePlaygroundEditorProps) {
  const payload = block.payload;

  return (
    <div className="space-y-4" data-editor-type="code_playground">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="block text-body-sm">
          Mode
          <select
            className="mt-1 w-full rounded-lv border border-border bg-surface px-3 py-2"
            value={payload.mode ?? 'script'}
            onChange={(e) =>
              onChange({ ...payload, mode: e.target.value as CodePlaygroundPayload['mode'] })
            }
          >
            <option value="web">Web (HTML/CSS/JS)</option>
            <option value="script">Script (JS/TS/Python)</option>
            <option value="sql">SQL</option>
          </select>
        </label>
        <Input
          label="Language"
          value={payload.language}
          onChange={(e) =>
            onChange({ ...payload, language: e.target.value as CodePlaygroundPayload['language'] })
          }
        />
      </div>
      <Textarea
        label="Instructions (Markdown)"
        rows={3}
        value={payload.instructions ?? ''}
        onChange={(e) => onChange({ ...payload, instructions: e.target.value || null })}
      />
      <Textarea
        label="Starter Code"
        rows={8}
        value={payload.starterCode}
        onChange={(e) => onChange({ ...payload, starterCode: e.target.value })}
      />
      <div>
        <p className="mb-2 text-body-sm font-medium text-foreground-muted">Live Preview</p>
        <PlaygroundIDE
          initialMode={payload.mode ?? 'script'}
          initialFiles={filesFromStarterCode(
            payload.language === 'html' || payload.language === 'css'
              ? 'javascript'
              : payload.language === 'sql'
                ? 'sql'
                : payload.language === 'typescript'
                  ? 'typescript'
                  : payload.language === 'python'
                    ? 'python'
                    : 'javascript',
            payload.starterCode,
          )}
          title={block.title ?? 'Preview'}
          compact
        />
      </div>
    </div>
  );
}
