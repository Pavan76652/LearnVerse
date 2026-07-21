interface PlaygroundOutputProps {
  stdout: string;
  stderr: string;
  durationMs?: number;
}

export function PlaygroundOutput({ stdout, stderr, durationMs }: PlaygroundOutputProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="text-label uppercase tracking-wide text-foreground-muted">Output</span>
        {durationMs !== undefined ? (
          <span className="text-body-sm text-foreground-muted">{durationMs}ms</span>
        ) : null}
      </div>
      <div className="flex-1 overflow-auto p-3">
        {stderr ? (
          <pre className="mb-3 whitespace-pre-wrap font-mono text-body-sm text-destructive" role="alert">
            {stderr}
          </pre>
        ) : null}
        <pre className="whitespace-pre-wrap font-mono text-body-sm text-code-fg" role="region" aria-label="Program output">
          {stdout || (stderr ? '' : '—')}
        </pre>
      </div>
    </div>
  );
}
