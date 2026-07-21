import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { VisualizationShell } from '../../core/VisualizationShell.js';
import { useVisualizationTheme, useVizColors } from '../../core/useVisualizationTheme.js';
import type { GraphVisualizerProps, ReactComponentTreeVisualizerProps, TreeVisualizerProps } from '../props.js';
import type { TreeNodeData } from '../../types/index.js';

export function TreeVisualizer({ data, title, description, theme: forcedTheme, height = 420, className }: TreeVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const svg = d3.select(ref.current);
    svg.selectAll('*').remove();

    const width = ref.current.clientWidth || 640;
    const h = typeof height === 'number' ? height : 420;

    const hierarchy = d3.hierarchy(data.root, (d) => d.children);
    const layout = d3.tree<TreeNodeData>().size([width - 80, h - 60]);
    const root = layout(hierarchy);

    const g = svg.append('g').attr('transform', 'translate(40,30)');

    g.selectAll('path')
      .data(root.links())
      .join('path')
      .attr('fill', 'none')
      .attr('stroke', colors.edge)
      .attr(
        'd',
        d3
          .linkVertical<d3.HierarchyPointLink<TreeNodeData>, d3.HierarchyPointNode<TreeNodeData>>()
          .x((d) => d.x)
          .y((d) => d.y),
      );

    const node = g.selectAll('g.node').data(root.descendants()).join('g').attr('transform', (d) => `translate(${d.x},${d.y})`);

    node
      .append('circle')
      .attr('r', 18)
      .attr('fill', colors.nodeBg)
      .attr('stroke', colors.node)
      .attr('stroke-width', 2);

    node
      .append('text')
      .attr('dy', 4)
      .attr('text-anchor', 'middle')
      .attr('font-size', 10)
      .attr('fill', colors.text)
      .text((d) => d.data.label);
  }, [data.root, colors, height]);

  return (
    <VisualizationShell title={title ?? 'Tree'} description={description} theme={theme} height={height} className={className}>
      <svg ref={ref} className="h-full w-full" role="img" aria-label="Tree visualization" />
    </VisualizationShell>
  );
}

export function GraphVisualizer({ data, title, description, theme: forcedTheme, height = 420, className }: GraphVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const svg = d3.select(ref.current);
    svg.selectAll('*').remove();

    const width = ref.current.clientWidth || 640;
    const h = typeof height === 'number' ? height : 420;

    type SimNode = d3.SimulationNodeDatum & { id: string; label: string };
    const nodes: SimNode[] = data.nodes.map((node) => ({ ...node }));
    const links = data.links.map((link) => ({ ...link }));

    const resolveNode = (endpoint: SimNode | string | number): SimNode => {
      if (typeof endpoint === 'object' && endpoint !== null && 'id' in endpoint) {
        return endpoint;
      }
      const id = String(endpoint);
      return nodes.find((node) => node.id === id) ?? { id, label: id, x: 0, y: 0 };
    };

    const simulation = d3
      .forceSimulation(nodes)
      .force('link', d3.forceLink<SimNode, d3.SimulationLinkDatum<SimNode>>(links).id((d) => d.id).distance(90))
      .force('charge', d3.forceManyBody().strength(-220))
      .force('center', d3.forceCenter(width / 2, h / 2));

    const link = svg
      .append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', colors.edge)
      .attr('stroke-width', 1.5);

    const node = svg
      .append('g')
      .selectAll('g')
      .data(nodes)
      .join('g');

    node.append('circle').attr('r', 16).attr('fill', colors.nodeBg).attr('stroke', colors.node).attr('stroke-width', 2);
    node.append('text').attr('dy', 4).attr('text-anchor', 'middle').attr('font-size', 9).attr('fill', colors.text).text((d) => d.label);

    simulation.on('tick', () => {
      link
        .attr('x1', (d) => resolveNode(d.source).x ?? 0)
        .attr('y1', (d) => resolveNode(d.source).y ?? 0)
        .attr('x2', (d) => resolveNode(d.target).x ?? 0)
        .attr('y2', (d) => resolveNode(d.target).y ?? 0);
      node.attr('transform', (d) => `translate(${d.x ?? 0},${d.y ?? 0})`);
    });

    return () => {
      simulation.stop();
    };
  }, [data.nodes, data.links, colors, height]);

  return (
    <VisualizationShell title={title ?? 'Graph'} description={description} theme={theme} height={height} className={className}>
      <svg ref={ref} className="h-full w-full" role="img" aria-label="Graph visualization" />
    </VisualizationShell>
  );
}

export function ReactComponentTreeVisualizer({ data, title, description, theme, height, className }: ReactComponentTreeVisualizerProps) {
  return <TreeVisualizer data={data} title={title ?? 'React Component Tree'} description={description} theme={theme} height={height} className={className} />;
}
