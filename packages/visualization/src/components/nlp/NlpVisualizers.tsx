import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { motion } from 'framer-motion';
import { VisualizationShell } from '../../core/VisualizationShell.js';
import { useVisualizationTheme, useVizColors } from '../../core/useVisualizationTheme.js';
import type { NlpTokenizationVisualizerProps, TransformerAttentionVisualizerProps } from '../props.js';

export function TransformerAttentionVisualizer({
  data,
  title,
  description,
  theme: forcedTheme,
  height = 360,
  className,
}: TransformerAttentionVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const svg = d3.select(ref.current);
    svg.selectAll('*').remove();

    const size = data.tokens.length;
    const cell = 36;
    const margin = 48;
    const width = size * cell + margin * 2;
    const heightPx = size * cell + margin * 2;

    svg.attr('viewBox', `0 0 ${width} ${heightPx}`);

    const color = d3.scaleSequential(d3.interpolateYlOrRd).domain([0, 1]);

    const g = svg.append('g').attr('transform', `translate(${margin},${margin})`);

    data.tokens.forEach((token, col) => {
      g.append('text').attr('x', col * cell + cell / 2).attr('y', -8).attr('text-anchor', 'middle').attr('font-size', 10).attr('fill', colors.text).text(token);
      g.append('text').attr('x', -8).attr('y', col * cell + cell / 2).attr('text-anchor', 'end').attr('dominant-baseline', 'middle').attr('font-size', 10).attr('fill', colors.text).text(token);
    });

    data.weights.forEach((row, rowIndex) => {
      row.forEach((weight, colIndex) => {
        const rect = g
          .append('rect')
          .attr('x', colIndex * cell)
          .attr('y', rowIndex * cell)
          .attr('width', cell - 2)
          .attr('height', cell - 2)
          .attr('rx', 3)
          .attr('fill', color(weight))
          .attr('stroke', colors.border);
        rect.append('title').text(`${data.tokens[rowIndex]} → ${data.tokens[colIndex]}: ${weight.toFixed(2)}`);
      });
    });
  }, [data.tokens, data.weights, colors]);

  return (
    <VisualizationShell title={title ?? 'Transformer Attention'} description={description} theme={theme} height={height} className={className}>
      <svg ref={ref} className="mx-auto w-full max-w-2xl" role="img" aria-label="Attention weight heatmap" />
    </VisualizationShell>
  );
}

export function NlpTokenizationVisualizer({ data, title, description, theme: forcedTheme, height, className }: NlpTokenizationVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  const typeColor = {
    word: colors.node,
    subword: colors.highlight,
    special: colors.success,
  };

  return (
    <VisualizationShell title={title ?? 'NLP Tokenization'} description={description} theme={theme} height={height} className={className}>
      <div className="space-y-4 p-4">
        <p className="rounded-lg border p-3 text-sm" style={{ borderColor: colors.border }}>{data.text}</p>
        <div className="flex flex-wrap gap-2" role="list" aria-label="Tokens">
          {data.tokens.map((token, index) => (
            <motion.span
              key={`${token.text}-${index}`}
              role="listitem"
              className="rounded-md border px-2 py-1 text-xs font-mono"
              style={{ borderColor: typeColor[token.type], background: colors.nodeBg }}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
            >
              {token.text}
              <span className="ml-1 text-[10px] text-foreground-muted">({token.type})</span>
            </motion.span>
          ))}
        </div>
      </div>
    </VisualizationShell>
  );
}
