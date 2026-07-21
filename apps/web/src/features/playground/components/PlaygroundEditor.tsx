import Editor, { type OnMount } from '@monaco-editor/react';
import type { PlaygroundFile } from '@learnverse/playground';
import { monacoLanguageFor } from '@learnverse/playground';
import { useCallback } from 'react';
import { resolveTheme, useTheme } from '../../../hooks/useTheme';

interface PlaygroundEditorProps {
  file: PlaygroundFile;
  readOnly?: boolean;
  compact?: boolean;
  errorLine?: number | null;
  onChange: (content: string) => void;
}

export function PlaygroundEditor({ file, readOnly, compact, errorLine, onChange }: PlaygroundEditorProps) {
  const { theme } = useTheme();
  const resolvedTheme = resolveTheme(theme);

  const handleMount: OnMount = useCallback(
    (editor, monaco) => {
      if (errorLine) {
        editor.deltaDecorations(
          [],
          [
            {
              range: new monaco.Range(errorLine, 1, errorLine, 1),
              options: {
                isWholeLine: true,
                className: 'bg-destructive/20',
                glyphMarginClassName: 'bg-destructive',
              },
            },
          ],
        );
        editor.revealLineInCenter(errorLine);
      }
    },
    [errorLine],
  );

  return (
    <Editor
      key={file.id}
      height={compact ? '240px' : '100%'}
      language={monacoLanguageFor(file)}
      value={file.content}
      onChange={(v) => onChange(v ?? '')}
      theme={resolvedTheme === 'dark' ? 'vs-dark' : 'light'}
      onMount={handleMount}
      options={{
        readOnly: readOnly ?? false,
        minimap: { enabled: !compact },
        fontSize: compact ? 13 : 14,
        lineNumbers: 'on',
        scrollBeyondLastLine: false,
        automaticLayout: true,
        wordWrap: 'on',
        tabSize: 2,
        suggestOnTriggerCharacters: true,
        quickSuggestions: true,
        formatOnPaste: true,
        ariaLabel: `${file.name} editor`,
      }}
    />
  );
}
