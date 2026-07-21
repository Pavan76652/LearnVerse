import { Text } from '@learnverse/ui';
import { Bot, Sparkles } from 'lucide-react';
import { RichMarkdown } from '../../content-engine/components/RichMarkdown';

interface PlaygroundAiPanelProps {
  reply: string;
  isLoading: boolean;
  error?: string;
}

export function PlaygroundAiPanel({
  reply,
  isLoading,
  error,
}: PlaygroundAiPanelProps) {
  if (isLoading) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6" role="status">
        <Sparkles className="h-6 w-6 animate-pulse text-primary" aria-hidden />
        <Text size="sm" className="text-foreground-muted">
          Analyzing the active file…
        </Text>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <div className="rounded-xl border border-error/30 bg-error/5 p-3">
          <Text size="sm" className="text-error">{error}</Text>
        </div>
      </div>
    );
  }

  if (!reply) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Bot className="h-5 w-5" aria-hidden />
        </span>
        <Text className="font-semibold">AI Explanation</Text>
        <Text size="sm" className="max-w-sm text-foreground-muted">
          Select Explain to get a structured walkthrough of the active file.
        </Text>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto p-4">
      <div className="mb-3 flex items-center gap-2">
        <Bot className="h-4 w-4 text-primary" aria-hidden />
        <Text size="caption" className="font-semibold uppercase tracking-wide text-primary">
          AI Explanation
        </Text>
      </div>
      <RichMarkdown content={reply} />
    </div>
  );
}
