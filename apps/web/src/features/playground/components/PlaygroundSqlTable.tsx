import type { SqlTableResult } from '@learnverse/playground';

interface PlaygroundSqlTableProps {
  result: SqlTableResult;
}

export function PlaygroundSqlTable({ result }: PlaygroundSqlTableProps) {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="border-b border-border px-3 py-2 text-label uppercase tracking-wide text-foreground-muted">
        Results
      </div>
      <div className="flex-1 overflow-auto p-3">
        <table className="w-full border-collapse text-body-sm">
          <thead>
            <tr>
              {result.columns.map((col) => (
                <th key={col} className="border border-border bg-background-subtle px-3 py-2 text-left font-medium">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j} className="border border-border px-3 py-2 font-mono">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
