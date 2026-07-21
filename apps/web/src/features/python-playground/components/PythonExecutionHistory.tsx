import type { PlaygroundAttemptRecord } from '../../playground/api/playground-api';
import type { LocalHistoryEntry } from '../hooks/usePythonPlayground';

interface PythonExecutionHistoryProps {
  attempts: Array<PlaygroundAttemptRecord | LocalHistoryEntry>;
  onSelect?: (attempt: PlaygroundAttemptRecord | LocalHistoryEntry) => void;
}

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export function PythonExecutionHistory({ attempts, onSelect }: PythonExecutionHistoryProps) {
  if (!attempts.length) {
    return <p className="p-4 text-sm text-foreground-muted">No runs yet. Press Run to execute your code.</p>;
  }

  return (
    <div className="h-full overflow-auto p-2">
      <ul className="space-y-2">
        {attempts.map((attempt) => {
          const failed = attempt.exitCode !== 0 || Boolean(attempt.stderr);
          return (
            <li key={attempt.id}>
              <button
                type="button"
                onClick={() => onSelect?.(attempt)}
                className="w-full rounded-lv border border-border bg-surface p-3 text-left transition-colors hover:bg-background-subtle"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-semibold ${failed ? 'text-destructive' : 'text-emerald-600 dark:text-emerald-400'}`}>
                    {failed ? 'Error' : 'Success'} · exit {attempt.exitCode}
                  </span>
                  <span className="text-xs text-foreground-muted">{attempt.durationMs}ms</span>
                </div>
                <p className="mt-1 text-xs text-foreground-muted">{formatTime(attempt.createdAt)}</p>
                <p className="mt-2 line-clamp-2 font-mono text-xs text-foreground">
                  {attempt.stdout || attempt.stderr || '—'}
                </p>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
