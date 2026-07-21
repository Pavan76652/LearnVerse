import { Badge, Text, cn } from '@learnverse/ui';
import { CheckCircle2, GitCompareArrows } from 'lucide-react';

interface PlaygroundComparePanelProps {
  expected: string;
  actual: string;
}

function normalize(value: string) {
  return value.replace(/\r\n/g, '\n').trimEnd();
}

export function PlaygroundComparePanel({
  expected,
  actual,
}: PlaygroundComparePanelProps) {
  const expectedLines = normalize(expected).split('\n');
  const actualLines = normalize(actual).split('\n');
  const matches = normalize(expected) === normalize(actual);
  const count = Math.max(expectedLines.length, actualLines.length);

  if (!expected) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
        <GitCompareArrows className="h-6 w-6 text-primary" aria-hidden />
        <Text className="font-semibold">Compare Output</Text>
        <Text size="sm" className="max-w-sm text-foreground-muted">
          Run the code, set the output as the baseline, then run again to compare results.
        </Text>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <Text size="caption" className="font-semibold uppercase tracking-wide text-foreground-muted">
          Expected vs actual
        </Text>
        <Badge variant={matches ? 'success' : 'warning'}>
          {matches ? 'Match' : 'Different'}
        </Badge>
      </div>
      {matches ? (
        <div className="flex items-center gap-2 border-b border-success/20 bg-success/5 px-3 py-2 text-success">
          <CheckCircle2 className="h-4 w-4" aria-hidden />
          <Text size="sm" className="font-medium">Output matches the baseline</Text>
        </div>
      ) : null}
      <div className="min-h-0 flex-1 overflow-auto">
        <div className="grid min-w-[34rem] grid-cols-2 divide-x divide-border font-mono text-body-sm">
          <div className="bg-background-subtle/40 px-3 py-2 font-sans text-caption font-semibold text-foreground-muted">
            Expected
          </div>
          <div className="bg-background-subtle/40 px-3 py-2 font-sans text-caption font-semibold text-foreground-muted">
            Actual
          </div>
          {Array.from({ length: count }, (_, index) => {
            const expectedLine = expectedLines[index] ?? '';
            const actualLine = actualLines[index] ?? '';
            const equal = expectedLine === actualLine;
            return (
              <div key={index} className="contents">
                <pre className={cn('whitespace-pre-wrap px-3 py-1', !equal && 'bg-warning/10')}>
                  {expectedLine || ' '}
                </pre>
                <pre className={cn('whitespace-pre-wrap px-3 py-1', !equal && 'bg-error/10')}>
                  {actualLine || ' '}
                </pre>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
