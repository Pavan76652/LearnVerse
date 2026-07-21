import { Card, CardContent, CardHeader, CardTitle } from '@learnverse/ui';
import type { EngineContentBlock } from '@learnverse/types';
import {
  VisualizationRenderer,
  type PythonCodeTraceData,
  type VisualizationDataMap,
  type VisualizationKind,
} from '@learnverse/visualization';
import { PythonCodeTracePanel } from '../../../code-visualizer';
import { DiagramReveal } from '../../../content-engine/components/lesson-motion';
import { RichMarkdown } from '../rendering/RichMarkdown';

export function ImageBlock({ block }: { block: EngineContentBlock }) {
  if (!block.assetUrl) {
    return <p className="text-sm text-foreground-muted">No image configured.</p>;
  }
  return (
    <figure className="space-y-2">
      <img
        src={block.assetUrl}
        alt={block.title ?? 'Lesson image'}
        className="max-w-full rounded-lv-lg border border-border"
        loading="lazy"
        decoding="async"
      />
      {block.title ? <figcaption className="text-sm text-foreground-muted">{block.title}</figcaption> : null}
    </figure>
  );
}

export function VideoBlock({ block }: { block: EngineContentBlock }) {
  if (!block.assetUrl) {
    return <p className="text-sm text-foreground-muted">No video configured.</p>;
  }
  return (
    <div className="aspect-video w-full overflow-hidden rounded-lv-lg border border-border">
      <video
        src={block.assetUrl}
        controls
        preload="metadata"
        className="h-full w-full"
        aria-label={block.title ?? 'Lesson video'}
      >
        <track kind="captions" />
      </video>
    </div>
  );
}

export function AnimationBlock({ block }: { block: EngineContentBlock }) {
  const prefersReducedMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <div
      className={
        prefersReducedMotion
          ? 'rounded-lv border border-border p-4'
          : 'animate-pulse rounded-lv border border-border p-4 motion-safe:transition-all'
      }
      aria-live="polite"
    >
      {block.content ? <RichMarkdown content={block.content} /> : null}
      {block.assetUrl ? (
        <img
          src={block.assetUrl}
          alt={block.title ?? 'Animation'}
          className="mt-2 max-w-full rounded-lv"
          loading="lazy"
          decoding="async"
        />
      ) : null}
    </div>
  );
}

export function FlowchartBlock({ block }: { block: EngineContentBlock }) {
  const diagram =
    block.content ??
    (typeof block.contentJson === 'object' &&
    block.contentJson &&
    'mermaid' in (block.contentJson as Record<string, unknown>)
      ? String((block.contentJson as Record<string, unknown>).mermaid)
      : 'flowchart TD\n  A[Start] --> B[End]');

  return (
    <Card>
      {block.title ? (
        <CardHeader>
          <CardTitle>{block.title}</CardTitle>
        </CardHeader>
      ) : null}
      <CardContent>
        <DiagramReveal>
          <RichMarkdown content={`\`\`\`mermaid\n${diagram}\n\`\`\``} />
        </DiagramReveal>
      </CardContent>
    </Card>
  );
}

export function InteractiveDiagramBlock({ block }: { block: EngineContentBlock }) {
  const payload = (block.contentJson ?? {}) as {
    kind?: VisualizationKind | 'code_trace';
    data?: VisualizationDataMap[VisualizationKind] & { source?: string; sourceCode?: string };
    title?: string;
    description?: string;
    source?: string;
    sourceCode?: string;
  };

  const kind = payload.kind === 'code_trace' ? 'python-code-trace' : payload.kind;
  const traceSource =
    payload.source ??
    payload.sourceCode ??
    (payload.data && 'source' in payload.data ? String(payload.data.source) : undefined) ??
    (payload.data && 'sourceCode' in payload.data ? String(payload.data.sourceCode) : undefined);

  if (kind === 'python-code-trace') {
    const preloaded = payload.data as PythonCodeTraceData | undefined;
    if (preloaded?.steps?.length) {
      return (
        <VisualizationRenderer
          kind="python-code-trace"
          data={preloaded}
          title={payload.title ?? block.title ?? undefined}
          description={payload.description ?? block.content ?? undefined}
          height={520}
        />
      );
    }

    return (
      <PythonCodeTracePanel
        initialSource={traceSource}
        initialData={preloaded}
        title={payload.title ?? block.title ?? 'Python Code Visualizer'}
        description={payload.description ?? block.content ?? undefined}
        contentBlockId={block.id}
        height={520}
      />
    );
  }

  if (payload.kind && payload.data && payload.kind !== 'code_trace') {
    return (
      <VisualizationRenderer
        kind={payload.kind as VisualizationKind}
        data={payload.data as VisualizationDataMap[VisualizationKind]}
        title={payload.title ?? block.title ?? undefined}
        description={payload.description ?? block.content ?? undefined}
        height={420}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{block.title ?? 'Interactive Diagram'}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {block.content ? <RichMarkdown content={block.content} /> : null}
        <p className="text-sm text-foreground-muted">
          Configure an interactive visualization via contentJson: {`{ "kind": "array", "data": { ... } }`}
        </p>
      </CardContent>
    </Card>
  );
}

export function MarkdownContentBlock({ block }: { block: EngineContentBlock }) {
  return (
    <Card>
      {block.title ? (
        <CardHeader>
          <CardTitle>{block.title}</CardTitle>
        </CardHeader>
      ) : null}
      <CardContent>
        {block.content ? <RichMarkdown content={block.content} /> : <p className="text-sm text-foreground-muted">No content yet.</p>}
      </CardContent>
    </Card>
  );
}
