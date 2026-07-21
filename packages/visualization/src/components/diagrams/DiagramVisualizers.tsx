import { VisualizationShell } from '../../core/VisualizationShell.js';
import { MermaidChart } from '../../core/MermaidChart.js';
import { useVisualizationTheme } from '../../core/useVisualizationTheme.js';
import { FlowCanvas, toFlowEdges, toFlowNodes } from '../../core/FlowCanvas.js';
import type { FlowchartVisualizerProps, MindMapVisualizerProps, ProcessDiagramVisualizerProps } from '../props.js';

export function FlowchartVisualizer({ data, title, description, theme: forcedTheme, height, className }: FlowchartVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  return (
    <VisualizationShell title={title ?? 'Flowchart'} description={description} theme={theme} height={height} className={className}>
      <MermaidChart chart={data.mermaid} theme={theme} />
    </VisualizationShell>
  );
}

export function MindMapVisualizer({ data, title, description, theme: forcedTheme, height = 400, className }: MindMapVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const nodes = toFlowNodes(data.nodes, theme, 'grid');
  const edges = toFlowEdges(data.edges, theme);
  return (
    <VisualizationShell title={title ?? 'Mind Map'} description={description} theme={theme} height={height} className={className}>
      <FlowCanvas nodes={nodes} edges={edges} theme={theme} height={typeof height === 'number' ? height : 400} />
    </VisualizationShell>
  );
}

export function ProcessDiagramVisualizer({ data, title, description, theme: forcedTheme, height = 380, className }: ProcessDiagramVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const nodes = toFlowNodes(data.nodes, theme);
  const edges = toFlowEdges(data.edges, theme);
  return (
    <VisualizationShell title={title ?? 'Process Diagram'} description={description} theme={theme} height={height} className={className}>
      <FlowCanvas nodes={nodes} edges={edges} theme={theme} height={typeof height === 'number' ? height : 380} />
    </VisualizationShell>
  );
}
