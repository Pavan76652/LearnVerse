import { useEffect, useId, useRef } from 'react';
import mermaid from 'mermaid';
import { cn } from '../lib/cn.js';
import type { VisualizationTheme } from '../types/index.js';

export interface MermaidChartProps {
  chart: string;
  theme: VisualizationTheme;
  className?: string;
}

export function MermaidChart({ chart, theme, className }: MermaidChartProps) {
  const id = useId().replace(/:/g, '');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    mermaid.initialize({
      startOnLoad: false,
      theme: theme === 'dark' ? 'dark' : 'default',
      securityLevel: 'strict',
    });
    void mermaid.render(`mermaid-${id}`, chart).then(({ svg }) => {
      if (!cancelled && ref.current) ref.current.innerHTML = svg;
    });
    return () => {
      cancelled = true;
    };
  }, [chart, id, theme]);

  return (
    <div
      ref={ref}
      className={cn('flex justify-center p-4', className)}
      role="img"
      aria-label="Mermaid diagram"
    />
  );
}
