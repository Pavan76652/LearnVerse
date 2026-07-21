import type { ContentBlockRecord } from '@learnverse/content-engine';
import {
  VisualizationRenderer,
  type PythonCodeTraceData,
  type VisualizationDataMap,
  type VisualizationKind,
} from '@learnverse/visualization';
import { PythonCodeTracePanel } from '../../code-visualizer/index.js';
import { motion, useReducedMotion } from 'framer-motion';
import { BlockShell } from '../components/BlockShell';
import { RichMarkdown } from '../components/RichMarkdown';
import { DiagramReveal, LESSON_EASE } from '../components/lesson-motion';

export function ImageBlock({ block }: { block: ContentBlockRecord<'image'> }) {
  const { url, alt, caption, width, height } = block.payload;
  if (!url) return <BlockShell type="image" status={block.status}><p className="text-sm text-foreground-muted">No image URL configured.</p></BlockShell>;
  return (
    <BlockShell type="image" status={block.status} noPadding>
      <figure className="p-4">
        <img
          src={url}
          alt={alt}
          width={width ?? undefined}
          height={height ?? undefined}
          className="mx-auto max-w-full rounded-lv-lg"
          loading="lazy"
          decoding="async"
        />
        {caption ? <figcaption className="mt-2 text-center text-sm text-foreground-muted">{caption}</figcaption> : null}
      </figure>
    </BlockShell>
  );
}

export function VideoBlock({ block }: { block: ContentBlockRecord<'video'> }) {
  const { url, title, posterUrl, captionsUrl } = block.payload;
  if (!url) return <BlockShell type="video" status={block.status}><p className="text-sm text-foreground-muted">No video URL configured.</p></BlockShell>;
  return (
    <BlockShell type="video" title={title ?? block.title ?? undefined} status={block.status} noPadding>
      <div className="aspect-video w-full">
        <video
          src={url}
          poster={posterUrl ?? undefined}
          controls
          preload="metadata"
          className="h-full w-full"
          aria-label={title ?? 'Lesson video'}
        >
          {captionsUrl ? <track kind="captions" src={captionsUrl} /> : null}
        </video>
      </div>
    </BlockShell>
  );
}

export function AudioBlock({ block }: { block: ContentBlockRecord<'audio'> }) {
  const { url, title, transcript } = block.payload;
  return (
    <BlockShell type="audio" title={title ?? block.title ?? undefined} status={block.status}>
      {url ? <audio src={url} controls className="w-full" /> : <p className="text-sm text-foreground-muted">No audio URL.</p>}
      {transcript ? <RichMarkdown content={transcript} className="mt-4" /> : null}
    </BlockShell>
  );
}

export function AnimationBlock({ block }: { block: ContentBlockRecord<'animation'> }) {
  const { markdown, assetUrl, autoplay } = block.payload;
  return (
    <BlockShell type="animation" title={block.title ?? undefined} status={block.status}>
      {markdown ? <RichMarkdown content={markdown} /> : null}
      {assetUrl ? (
        <img
          src={assetUrl}
          alt="Animation"
          className={`mt-3 max-w-full rounded-lv ${autoplay ? 'motion-safe:animate-pulse' : ''}`}
          loading="lazy"
          decoding="async"
        />
      ) : null}
    </BlockShell>
  );
}

export function FlowchartBlock({ block }: { block: ContentBlockRecord<'flowchart'> }) {
  return (
    <BlockShell type="flowchart" title={block.payload.title ?? block.title ?? undefined} status={block.status}>
      <DiagramReveal>
        <RichMarkdown content={`\`\`\`mermaid\n${block.payload.mermaid}\n\`\`\``} />
      </DiagramReveal>
    </BlockShell>
  );
}

export function MindMapBlock({ block }: { block: ContentBlockRecord<'mind_map'> }) {
  return (
    <BlockShell type="mind_map" title={block.payload.title ?? block.title ?? undefined} status={block.status}>
      <DiagramReveal>
        <RichMarkdown content={`\`\`\`mermaid\n${block.payload.mermaid}\n\`\`\``} />
      </DiagramReveal>
    </BlockShell>
  );
}

export function TimelineBlock({ block }: { block: ContentBlockRecord<'timeline'> }) {
  const { title, events } = block.payload;
  const reduceMotion = useReducedMotion();
  return (
    <BlockShell type="timeline" title={title ?? block.title ?? undefined} status={block.status}>
      <ol className="relative space-y-4 border-l border-border pl-6">
        {events.map((event, i) => (
          <motion.li
            key={event.id}
            className="relative"
            initial={reduceMotion ? false : { opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, delay: i * 0.12, ease: LESSON_EASE }}
          >
            <motion.span
              className="absolute -left-[1.6rem] top-1 h-3 w-3 rounded-full bg-primary"
              initial={reduceMotion ? false : { scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ type: 'spring', stiffness: 320, damping: 20, delay: i * 0.12 + 0.15 }}
            />
            <time className="text-xs font-medium text-foreground-muted">{event.date}</time>
            <p className="font-semibold">{event.title}</p>
            {event.description ? <p className="text-sm text-foreground-secondary">{event.description}</p> : null}
          </motion.li>
        ))}
      </ol>
    </BlockShell>
  );
}

export function InteractiveDiagramBlock({ block }: { block: ContentBlockRecord<'interactive_diagram'> }) {
  const { kind, data, title, description, mermaid, source, sourceCode } = block.payload as {
    kind?: VisualizationKind | 'code_trace';
    data?: VisualizationDataMap[VisualizationKind] & { source?: string };
    title?: string;
    description?: string;
    mermaid?: string;
    source?: string;
    sourceCode?: string;
  };

  const resolvedKind = kind === 'code_trace' ? 'python-code-trace' : kind;
  const traceSource = source ?? sourceCode ?? (data && 'source' in data ? String(data.source) : undefined);

  if (resolvedKind === 'python-code-trace') {
    const preloaded = data as PythonCodeTraceData | undefined;
    if (preloaded?.steps?.length) {
      return (
        <BlockShell type="interactive_diagram" status={block.status} noPadding>
          <VisualizationRenderer
            kind="python-code-trace"
            data={preloaded}
            title={title ?? block.title ?? undefined}
            description={description ?? undefined}
            height={520}
          />
        </BlockShell>
      );
    }

    return (
      <BlockShell type="interactive_diagram" status={block.status} noPadding>
        <PythonCodeTracePanel
          initialSource={traceSource}
          initialData={preloaded}
          title={title ?? block.title ?? 'Python Code Visualizer'}
          description={description ?? undefined}
          contentBlockId={block.id}
          height={520}
        />
      </BlockShell>
    );
  }

  if (kind && data) {
    return (
      <BlockShell type="interactive_diagram" status={block.status} noPadding>
        <VisualizationRenderer
          kind={kind as VisualizationKind}
          data={data as unknown as VisualizationDataMap[VisualizationKind]}
          title={title ?? block.title ?? undefined}
          description={description ?? undefined}
          height={400}
        />
      </BlockShell>
    );
  }
  if (mermaid) {
    return (
      <BlockShell type="interactive_diagram" title={title ?? block.title ?? undefined} status={block.status}>
        <RichMarkdown content={`\`\`\`mermaid\n${mermaid}\n\`\`\``} />
      </BlockShell>
    );
  }
  return (
    <BlockShell type="interactive_diagram" title={title ?? block.title ?? undefined} status={block.status}>
      {description ? <RichMarkdown content={description} /> : <p className="text-sm text-foreground-muted">Configure diagram data.</p>}
    </BlockShell>
  );
}

export function TableBlock({ block }: { block: ContentBlockRecord<'table'> }) {
  const { title, columns, rows, caption } = block.payload;
  return (
    <BlockShell type="table" title={title ?? block.title ?? undefined} status={block.status}>
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} className="border border-border bg-background-subtle px-3 py-2 text-left font-semibold" style={{ textAlign: col.align ?? 'left' }}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {columns.map((col) => (
                  <td key={col.key} className="border border-border px-3 py-2" style={{ textAlign: col.align ?? 'left' }}>
                    {row[col.key] ?? ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption ? <p className="mt-2 text-sm text-foreground-muted">{caption}</p> : null}
    </BlockShell>
  );
}
