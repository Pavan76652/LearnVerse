import type { PlaygroundConsoleEntry } from '@learnverse/playground';

interface PlaygroundConsoleProps {
  entries: PlaygroundConsoleEntry[];
}

const TYPE_STYLES: Record<PlaygroundConsoleEntry['type'], string> = {
  log: 'text-foreground',
  info: 'text-foreground-muted',
  warn: 'text-warning',
  error: 'text-destructive',
  result: 'text-primary',
};

export function PlaygroundConsole({ entries }: PlaygroundConsoleProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border px-3 py-2 text-label uppercase tracking-wide text-foreground-muted">
        Console
      </div>
      <pre
        className="flex-1 overflow-auto p-3 font-mono text-body-sm"
        role="log"
        aria-label="Console output"
        aria-live="polite"
      >
        {entries.length === 0 ? (
          <span className="text-foreground-muted">No console output yet. Run your code to see logs.</span>
        ) : (
          entries.map((entry) => (
            <div key={entry.id} className={TYPE_STYLES[entry.type]}>
              <span className="mr-2 text-foreground-muted">[{entry.type}]</span>
              {entry.message}
            </div>
          ))
        )}
      </pre>
    </div>
  );
}
