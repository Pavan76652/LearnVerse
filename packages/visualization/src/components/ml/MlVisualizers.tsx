import { motion } from 'framer-motion';
import { VisualizationShell } from '../../core/VisualizationShell.js';
import { PlaybackControls, usePlayback } from '../../core/PlaybackControls.js';
import { useVisualizationTheme, useVizColors } from '../../core/useVisualizationTheme.js';
import type {
  AiAgentWorkflowVisualizerProps,
  CnnVisualizerProps,
  MlPipelineVisualizerProps,
  NeuralNetworkVisualizerProps,
  RagPipelineVisualizerProps,
  RnnLstmVisualizerProps,
} from '../props.js';
import { FlowCanvas, toFlowEdges, toFlowNodes } from '../../core/FlowCanvas.js';

export function MlPipelineVisualizer({ data, title, description, theme: forcedTheme, height = 360, className }: MlPipelineVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  return (
    <VisualizationShell title={title ?? 'ML Pipeline'} description={description} theme={theme} height={height} className={className}>
      <FlowCanvas nodes={toFlowNodes(data.nodes, theme)} edges={toFlowEdges(data.edges, theme)} theme={theme} height={typeof height === 'number' ? height : 360} />
    </VisualizationShell>
  );
}

export function RagPipelineVisualizer({ data, title, description, theme: forcedTheme, height = 360, className }: RagPipelineVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  return (
    <VisualizationShell title={title ?? 'RAG Pipeline'} description={description} theme={theme} height={height} className={className}>
      <FlowCanvas nodes={toFlowNodes(data.nodes, theme)} edges={toFlowEdges(data.edges, theme)} theme={theme} height={typeof height === 'number' ? height : 360} />
    </VisualizationShell>
  );
}

export function AiAgentWorkflowVisualizer({ data, title, description, theme: forcedTheme, height = 400, className }: AiAgentWorkflowVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  const nodes = data.nodes.map((node, index) => ({
    id: node.id,
    data: { label: node.label },
    position: { x: (index % 3) * 200, y: Math.floor(index / 3) * 120 },
    style: {
      background: node.role === 'agent' ? colors.nodeBg : colors.surface,
      color: colors.text,
      border: `2px solid ${node.role === 'tool' ? colors.highlight : colors.node}`,
      borderRadius: 10,
      padding: '10px 12px',
      fontSize: 12,
    },
  }));

  return (
    <VisualizationShell title={title ?? 'AI Agent Workflow'} description={description} theme={theme} height={height} className={className}>
      <FlowCanvas nodes={nodes} edges={toFlowEdges(data.edges, theme)} theme={theme} height={typeof height === 'number' ? height : 400} />
    </VisualizationShell>
  );
}

export function NeuralNetworkVisualizer({ data, title, description, theme: forcedTheme, height = 320, className }: NeuralNetworkVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  const layerGap = 120;
  const neuronGap = 28;

  const layers = data.layers.map((layer, li) => {
    const x = 60 + li * layerGap;
    const offsetY = 140 - ((layer.neurons - 1) * neuronGap) / 2;
    return { ...layer, x, offsetY };
  });

  const connections: Array<{ x1: number; y1: number; x2: number; y2: number; key: string }> = [];
  if (data.connections !== false) {
    for (let li = 1; li < layers.length; li++) {
      const prev = layers[li - 1]!;
      const curr = layers[li]!;
      for (let a = 0; a < prev.neurons; a++) {
        for (let b = 0; b < curr.neurons; b++) {
          connections.push({
            key: `${li}-${a}-${b}`,
            x1: prev.x,
            y1: prev.offsetY + a * neuronGap,
            x2: curr.x,
            y2: curr.offsetY + b * neuronGap,
          });
        }
      }
    }
  }

  return (
    <VisualizationShell title={title ?? 'Neural Network'} description={description} theme={theme} height={height} className={className}>
      <svg viewBox="0 0 640 280" className="mx-auto w-full max-w-4xl" role="img" aria-label="Neural network layers">
        {connections.map((line) => (
          <line key={line.key} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} stroke={colors.edge} strokeWidth={0.6} opacity={0.5} />
        ))}
        {layers.map((layer) => (
          <g key={layer.id}>
            <text x={layer.x} y={24} textAnchor="middle" fontSize={11} fill={colors.muted}>{layer.label ?? layer.id}</text>
            {Array.from({ length: layer.neurons }, (_, ni) => (
              <circle key={ni} cx={layer.x} cy={layer.offsetY + ni * neuronGap} r={10} fill={colors.nodeBg} stroke={colors.node} strokeWidth={2} />
            ))}
          </g>
        ))}
      </svg>
    </VisualizationShell>
  );
}

export function CnnVisualizer({ data, title, description, theme: forcedTheme, height, className }: CnnVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);

  return (
    <VisualizationShell title={title ?? 'CNN Architecture'} description={description} theme={theme} height={height} className={className}>
      <div className="flex flex-wrap items-end justify-center gap-3 p-6" role="list" aria-label="CNN layers">
        {data.layers.map((layer, index) => (
          <motion.div
            key={layer.id}
            role="listitem"
            className="flex flex-col items-center rounded-lg border p-3"
            style={{ borderColor: colors.border, background: colors.nodeBg, minWidth: 72 }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
          >
            <div
              className="mb-2 rounded border"
              style={{
                width: 48 + index * 4,
                height: 48 + index * 2,
                borderColor: colors.node,
                background: layer.type === 'conv' ? colors.highlight : colors.surface,
                opacity: 0.85,
              }}
            />
            <p className="text-xs font-semibold">{layer.label}</p>
            <p className="text-[10px] text-foreground-muted">{layer.size}</p>
          </motion.div>
        ))}
      </div>
    </VisualizationShell>
  );
}

export function RnnLstmVisualizer({ data, title, description, theme: forcedTheme, height, className }: RnnLstmVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  const playback = usePlayback(data.sequence.length, 900);
  const active = data.activeCell ?? playback.step;

  return (
    <VisualizationShell
      title={title ?? 'RNN / LSTM'}
      description={description}
      theme={theme}
      height={height}
      className={className}
      controls={
        data.activeCell === undefined ? (
          <PlaybackControls
            step={playback.step}
            totalSteps={data.sequence.length}
            onPrev={playback.onPrev}
            onNext={playback.onNext}
            onReset={playback.onReset}
            isPlaying={playback.isPlaying}
            onTogglePlay={playback.onTogglePlay}
          />
        ) : null
      }
    >
      <div className="space-y-4 p-4">
        <div className="flex flex-wrap justify-center gap-3">
          {data.cells.map((cell, index) => (
            <motion.div
              key={cell.id}
              className="rounded-lg border p-3 text-center"
              style={{
                borderColor: index === active ? colors.highlight : colors.border,
                background: index === active ? colors.nodeBg : colors.surface,
              }}
              animate={{ scale: index === active ? 1.05 : 1 }}
            >
              <p className="text-sm font-semibold">{cell.label}</p>
              {cell.gates ? <p className="mt-1 text-[10px] text-foreground-muted">{cell.gates.join(' · ')}</p> : null}
            </motion.div>
          ))}
        </div>
        <p className="text-center text-sm">
          Token: <span className="font-mono font-semibold">{data.sequence[active]}</span>
        </p>
      </div>
    </VisualizationShell>
  );
}
