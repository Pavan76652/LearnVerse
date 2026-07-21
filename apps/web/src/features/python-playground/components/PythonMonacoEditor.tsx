import Editor, { type OnMount } from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';
import type { editor } from 'monaco-editor';
import { useCallback, useEffect, useRef } from 'react';
import { resolveTheme, useTheme } from '../../../hooks/useTheme';
import { PYTHON_BUILTINS, PYTHON_SNIPPETS } from '../lib/python-completions';

interface PythonMonacoEditorProps {
  value: string;
  readOnly?: boolean;
  errorLine?: number | null;
  syntaxIssues?: Array<{ line: number; message: string }>;
  onChange: (value: string) => void;
}

export function PythonMonacoEditor({
  value,
  readOnly,
  errorLine,
  syntaxIssues = [],
  onChange,
}: PythonMonacoEditorProps) {
  const { theme } = useTheme();
  const resolvedTheme = resolveTheme(theme);
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof Monaco | null>(null);
  const decorationIds = useRef<string[]>([]);

  const applyDecorations = useCallback(() => {
    const editorInstance = editorRef.current;
    const monaco = monacoRef.current;
    if (!editorInstance || !monaco) return;

    const decorations: editor.IModelDeltaDecoration[] = [];

    if (errorLine) {
      decorations.push({
        range: new monaco.Range(errorLine, 1, errorLine, 1),
        options: {
          isWholeLine: true,
          className: 'bg-destructive/20',
          glyphMarginClassName: 'bg-destructive',
          hoverMessage: { value: 'Runtime error on this line' },
        },
      });
    }

    syntaxIssues.forEach((issue) => {
      decorations.push({
        range: new monaco.Range(issue.line, 1, issue.line, 1),
        options: {
          isWholeLine: true,
          className: 'bg-amber-500/15',
          glyphMarginClassName: 'border-l-2 border-amber-500',
          hoverMessage: { value: issue.message },
        },
      });
    });

    decorationIds.current = editorInstance.deltaDecorations(decorationIds.current, decorations);

    const markers = syntaxIssues.map((issue) => ({
      severity: monaco.MarkerSeverity.Warning,
      message: issue.message,
      startLineNumber: issue.line,
      startColumn: 1,
      endLineNumber: issue.line,
      endColumn: 1,
    }));
    monaco.editor.setModelMarkers(editorInstance.getModel()!, 'python-playground', markers);
  }, [errorLine, syntaxIssues]);

  useEffect(() => {
    applyDecorations();
  }, [applyDecorations]);

  const handleMount: OnMount = useCallback((editorInstance, monaco) => {
    editorRef.current = editorInstance;
    monacoRef.current = monaco;

    const completionProvider = monaco.languages.registerCompletionItemProvider('python', {
      triggerCharacters: ['.', '(', '[', '"', "'"],
      provideCompletionItems: (model, position) => {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };

        const builtins = PYTHON_BUILTINS.map((name) => ({
          label: name,
          kind: monaco.languages.CompletionItemKind.Function,
          insertText: name,
          range,
          detail: 'Python builtin',
        }));

        const snippets = PYTHON_SNIPPETS.map((snippet) => ({
          label: snippet.label,
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: snippet.insertText,
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: snippet.documentation,
          range,
        }));

        return { suggestions: [...builtins, ...snippets] };
      },
    });

    editorInstance.onDidDispose(() => {
      completionProvider.dispose();
    });

    applyDecorations();
  }, [applyDecorations]);

  return (
    <Editor
      height="100%"
      language="python"
      value={value}
      onChange={(v) => onChange(v ?? '')}
      theme={resolvedTheme === 'dark' ? 'vs-dark' : 'light'}
      onMount={handleMount}
      options={{
        readOnly: readOnly ?? false,
        minimap: { enabled: true },
        fontSize: 14,
        lineNumbers: 'on',
        scrollBeyondLastLine: false,
        automaticLayout: true,
        wordWrap: 'on',
        tabSize: 4,
        suggestOnTriggerCharacters: true,
        quickSuggestions: true,
        formatOnPaste: true,
        glyphMargin: true,
        ariaLabel: 'Python code editor',
      }}
    />
  );
}
