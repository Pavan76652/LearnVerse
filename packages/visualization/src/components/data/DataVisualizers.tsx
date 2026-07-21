import { VisualizationShell } from '../../core/VisualizationShell.js';
import { FlowCanvas, toFlowEdges, toFlowNodes } from '../../core/FlowCanvas.js';
import { PlaybackControls, usePlayback } from '../../core/PlaybackControls.js';
import { useVisualizationTheme, useVizColors } from '../../core/useVisualizationTheme.js';
import type { ApiFlowVisualizerProps, DatabaseRelationshipVisualizerProps, SqlQueryVisualizerProps } from '../props.js';

export function SqlQueryVisualizer({ data, title, description, theme: forcedTheme, height, className }: SqlQueryVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  const playback = usePlayback(data.steps.length, 1000);
  const step = data.steps[playback.step];

  return (
    <VisualizationShell
      title={title ?? 'SQL Query Execution'}
      description={description}
      theme={theme}
      height={height}
      className={className}
      controls={
        <PlaybackControls
          step={playback.step}
          totalSteps={data.steps.length}
          onPrev={playback.onPrev}
          onNext={playback.onNext}
          onReset={playback.onReset}
          isPlaying={playback.isPlaying}
          onTogglePlay={playback.onTogglePlay}
        />
      }
      footer={<code className="font-mono text-xs">{data.query}</code>}
    >
      <div className="space-y-4 p-4">
        <p className="text-sm text-foreground">{step?.description}</p>
        <div className="grid gap-3 md:grid-cols-2">
          {data.tables.map((table) => (
            <div
              key={table.name}
              className="overflow-auto rounded-lg border"
              style={{
                borderColor: step?.highlightTable === table.name ? colors.highlight : colors.border,
              }}
            >
              <p className="border-b px-3 py-2 text-xs font-semibold uppercase" style={{ borderColor: colors.border }}>
                {table.name}
              </p>
              <table className="w-full text-xs">
                <thead>
                  <tr>{table.columns.map((c) => <th key={c} className="px-2 py-1 text-left">{c}</th>)}</tr>
                </thead>
                <tbody>
                  {table.rows.map((row, i) => (
                    <tr key={i}>{row.map((cell, j) => <td key={j} className="px-2 py-1">{cell}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
        {step?.result ? (
          <div className="rounded-lg border p-3" style={{ borderColor: colors.border }}>
            <p className="mb-2 text-xs font-semibold uppercase text-foreground-muted">Result</p>
            <table className="w-full text-xs">
              <tbody>
                {step.result.map((row, i) => (
                  <tr key={i}>{row.map((cell, j) => <td key={j} className="px-2 py-1">{cell}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </VisualizationShell>
  );
}

export function DatabaseRelationshipVisualizer({ data, title, description, theme: forcedTheme, height = 400, className }: DatabaseRelationshipVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  const nodes = data.tables.map((table, index) => ({
    id: table.id,
    data: { label: `${table.name}\n${table.columns.join(', ')}` },
    position: { x: (index % 2) * 280, y: Math.floor(index / 2) * 160 },
    style: {
      background: colors.nodeBg,
      color: colors.text,
      border: `1px solid ${colors.border}`,
      borderRadius: 8,
      padding: 10,
      fontSize: 11,
      whiteSpace: 'pre-wrap' as const,
      width: 200,
    },
  }));
  const edges = data.relationships.map((rel) => ({
    id: rel.id,
    source: rel.from,
    target: rel.to,
    label: `${rel.type}${rel.label ? ` — ${rel.label}` : ''}`,
    animated: true,
    style: { stroke: colors.edge },
  }));

  return (
    <VisualizationShell title={title ?? 'Database Relationships'} description={description} theme={theme} height={height} className={className}>
      <FlowCanvas nodes={nodes} edges={edges} theme={theme} height={typeof height === 'number' ? height : 400} />
    </VisualizationShell>
  );
}

export function ApiFlowVisualizer({ data, title, description, theme: forcedTheme, height = 380, className }: ApiFlowVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const nodes = toFlowNodes(data.nodes, theme);
  const edges = toFlowEdges(data.edges, theme);

  return (
    <VisualizationShell
      title={title ?? 'API Request / Response Flow'}
      description={description}
      theme={theme}
      height={height}
      className={className}
      footer={
        data.request ? (
          <div className="grid gap-2 md:grid-cols-2">
            <code className="text-xs">{data.request.method} {data.request.path}</code>
            {data.response ? <code className="text-xs">Status {data.response.status}</code> : null}
          </div>
        ) : undefined
      }
    >
      <FlowCanvas nodes={nodes} edges={edges} theme={theme} height={typeof height === 'number' ? height : 380} />
    </VisualizationShell>
  );
}
