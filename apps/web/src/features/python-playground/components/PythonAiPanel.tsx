import { RichMarkdown } from '../../ai-learning-engine/components/rendering/RichMarkdown';
import type { PythonAiAction } from '../hooks/usePythonPlayground';

const ACTION_LABELS: Record<PythonAiAction, string> = {
  explain: 'Code Explanation',
  optimize: 'Optimization Suggestions',
  debug: 'AI Debug',
};

interface PythonAiPanelProps {
  action: PythonAiAction | null;
  reply: string;
  isLoading: boolean;
}

export function PythonAiPanel({ action, reply, isLoading }: PythonAiPanelProps) {
  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center p-6" role="status" aria-live="polite">
        <p className="lv-skeleton-shimmer h-4 w-48 rounded-md text-sm text-transparent">
          AI is analyzing your code…
        </p>
        <span className="sr-only">AI is analyzing your code</span>
      </div>
    );
  }

  if (!reply) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
        <p className="text-sm font-medium text-foreground">AI Assistant</p>
        <p className="max-w-sm text-sm text-foreground-muted">
          Use Explain Code, AI Debug, or AI Optimize in the toolbar for contextual help.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto p-4">
      {action ? (
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-primary">{ACTION_LABELS[action]}</p>
      ) : null}
      <div className="prose prose-sm dark:prose-invert max-w-none">
        <RichMarkdown content={reply} />
      </div>
    </div>
  );
}
