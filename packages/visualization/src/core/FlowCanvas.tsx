import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  type Edge,
  type Node,
  type ReactFlowProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { cn } from '../lib/cn.js';
import type { VisualizationTheme } from '../types/index.js';
import { getVizColors } from './useVisualizationTheme.js';

export interface FlowCanvasProps extends Omit<ReactFlowProps, 'nodes' | 'edges'> {
  nodes: Node[];
  edges: Edge[];
  theme: VisualizationTheme;
  className?: string;
  height?: number;
  showMiniMap?: boolean;
}

export function FlowCanvas({
  nodes,
  edges,
  theme,
  className,
  height = 360,
  showMiniMap = false,
  fitView = true,
  ...props
}: FlowCanvasProps) {
  const colors = getVizColors(theme);

  return (
    <div className={cn('w-full', className)} style={{ height }} role="img" aria-label="Flow diagram">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView={fitView}
        colorMode={theme}
        proOptions={{ hideAttribution: true }}
        style={{ background: colors.surface }}
        {...props}
      >
        <Background color={colors.border} gap={16} />
        <Controls showInteractive={false} />
        {showMiniMap ? <MiniMap pannable zoomable /> : null}
      </ReactFlow>
    </div>
  );
}

export function toFlowNodes(
  items: Array<{ id: string; label: string; type?: string }>,
  theme: VisualizationTheme,
  layout: 'grid' | 'horizontal' = 'horizontal',
): Node[] {
  const colors = getVizColors(theme);
  return items.map((item, index) => ({
    id: item.id,
    data: { label: item.label },
    position:
      layout === 'horizontal'
        ? { x: index * 180, y: 80 }
        : { x: (index % 3) * 180, y: Math.floor(index / 3) * 100 },
    style: {
      background: colors.nodeBg,
      color: colors.text,
      border: `1px solid ${colors.border}`,
      borderRadius: 8,
      padding: '8px 12px',
      fontSize: 12,
    },
    type: item.type ?? 'default',
  }));
}

export function toFlowEdges(
  items: Array<{ id: string; source: string; target: string; label?: string }>,
  theme: VisualizationTheme,
): Edge[] {
  const colors = getVizColors(theme);
  return items.map((item) => ({
    id: item.id,
    source: item.source,
    target: item.target,
    label: item.label,
    animated: true,
    style: { stroke: colors.edge },
  }));
}
