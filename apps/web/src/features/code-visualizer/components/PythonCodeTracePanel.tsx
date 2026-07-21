import { Button } from '@learnverse/ui';
import type { PythonCodeTraceData } from '@learnverse/visualization';
import { PythonCodeTraceVisualizer } from '@learnverse/visualization';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { tracePythonCode } from '../api/trace-api';

const DEFAULT_SOURCE = `numbers = [1, 2, 3]
total = 0

for n in numbers:
    total = total + n

print(total)`;

export interface PythonCodeTracePanelProps {
  initialSource?: string;
  initialData?: PythonCodeTraceData;
  title?: string;
  description?: string;
  lessonId?: string;
  contentBlockId?: string;
  height?: number;
}

export function PythonCodeTracePanel({
  initialSource,
  initialData,
  title,
  description,
  lessonId,
  contentBlockId,
  height = 520,
}: PythonCodeTracePanelProps) {
  const source = initialSource ?? initialData?.source ?? DEFAULT_SOURCE;
  const [traceData, setTraceData] = useState<PythonCodeTraceData | null>(initialData ?? null);

  const mutation = useMutation({
    mutationFn: () =>
      tracePythonCode({
        sourceCode: source,
        lessonId,
        contentBlockId,
        maxSteps: 200,
      }),
    onSuccess: (data) => setTraceData(data),
  });

  const visualizerData = useMemo<PythonCodeTraceData>(
    () =>
      traceData ?? {
        language: 'python',
        source,
        steps: [],
        error: null,
      },
    [source, traceData],
  );

  useEffect(() => {
    if (initialData?.steps?.length) {
      setTraceData(initialData);
      return;
    }
    if (!initialData && source) {
      mutation.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- auto-trace once on mount when no preloaded steps
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending}
        >
          {mutation.isPending ? 'Tracing…' : 'Run Trace'}
        </Button>
        {mutation.isError ? (
          <p className="text-sm text-red-600 dark:text-red-400">
            {mutation.error instanceof Error ? mutation.error.message : 'Trace failed'}
          </p>
        ) : null}
      </div>
      <PythonCodeTraceVisualizer
        data={visualizerData}
        title={title}
        description={description}
        height={height}
      />
    </div>
  );
}
