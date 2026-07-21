import { motion } from 'framer-motion';
import { VisualizationShell } from '../../core/VisualizationShell.js';
import { useVisualizationTheme, useVizColors } from '../../core/useVisualizationTheme.js';
import type {
  ArrayVisualizerProps,
  LinkedListVisualizerProps,
  QueueVisualizerProps,
  StackVisualizerProps,
} from '../props.js';

function BarArray({ values, highlights = [], pointers = [], colors }: {
  values: number[];
  highlights?: number[];
  pointers?: Array<{ index: number; label: string }>;
  colors: ReturnType<typeof useVizColors>;
}) {
  const max = Math.max(...values, 1);
  return (
    <svg viewBox={`0 0 ${values.length * 48 + 20} 200`} className="mx-auto w-full max-w-3xl" role="img" aria-label="Array visualization">
      {values.map((value, index) => {
        const h = (value / max) * 140;
        const highlighted = highlights.includes(index);
        return (
          <g key={index} transform={`translate(${index * 48 + 20}, 0)`}>
            <motion.rect
              x={0}
              y={160 - h}
              width={36}
              height={h}
              rx={4}
              fill={highlighted ? colors.highlight : colors.node}
              animate={{ height: h, y: 160 - h }}
              transition={{ type: 'spring', stiffness: 200, damping: 18 }}
            />
            <text x={18} y={175} textAnchor="middle" fontSize={11} fill={colors.text}>{value}</text>
            <text x={18} y={192} textAnchor="middle" fontSize={9} fill={colors.muted}>{index}</text>
          </g>
        );
      })}
      {pointers.map((p) => (
        <text key={p.label} x={p.index * 48 + 38} y={12} textAnchor="middle" fontSize={10} fill={colors.success}>
          {p.label}
        </text>
      ))}
    </svg>
  );
}

export function ArrayVisualizer({ data, title, description, theme: forcedTheme, height, className }: ArrayVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  return (
    <VisualizationShell title={title ?? 'Array'} description={description} theme={theme} height={height} className={className}>
      <div className="p-4">
        <BarArray values={data.values} highlights={data.highlights} pointers={data.pointers} colors={colors} />
      </div>
    </VisualizationShell>
  );
}

export function StackVisualizer({ data, title, description, theme: forcedTheme, height, className }: StackVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  return (
    <VisualizationShell title={title ?? 'Stack'} description={description ?? 'LIFO — Last In, First Out'} theme={theme} height={height} className={className}>
      <div className="flex flex-col items-center gap-2 p-6" role="list" aria-label="Stack items">
        <p className="text-xs uppercase text-foreground-muted">Top</p>
        {[...data.items].reverse().map((item, index) => (
          <motion.div
            key={`${item}-${index}`}
            role="listitem"
            className="w-48 rounded-lg border px-4 py-2 text-center text-sm font-medium"
            style={{ borderColor: colors.border, background: index === 0 ? colors.nodeBg : colors.surface }}
            layout
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {item}
          </motion.div>
        ))}
        <p className="text-xs uppercase text-foreground-muted">Bottom</p>
      </div>
    </VisualizationShell>
  );
}

export function QueueVisualizer({ data, title, description, theme: forcedTheme, height, className }: QueueVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  return (
    <VisualizationShell title={title ?? 'Queue'} description={description ?? 'FIFO — First In, First Out'} theme={theme} height={height} className={className}>
      <div className="flex flex-wrap items-center justify-center gap-3 p-6" role="list" aria-label="Queue items">
        <span className="text-xs text-foreground-muted">Front</span>
        {data.items.map((item, index) => (
          <motion.div
            key={`${item}-${index}`}
            role="listitem"
            className="rounded-lg border px-4 py-2 text-sm font-medium"
            style={{
              borderColor: colors.border,
              background:
                index === data.dequeueIndex ? colors.highlight :
                index === data.enqueueIndex ? colors.success :
                colors.nodeBg,
            }}
            layout
          >
            {item}
          </motion.div>
        ))}
        <span className="text-xs text-foreground-muted">Rear</span>
      </div>
    </VisualizationShell>
  );
}

export function LinkedListVisualizer({ data, title, description, theme: forcedTheme, height, className }: LinkedListVisualizerProps) {
  const theme = useVisualizationTheme(forcedTheme);
  const colors = useVizColors(theme);
  const nodeMap = new Map(data.nodes.map((n) => [n.id, n]));
  const ordered: typeof data.nodes = [];
  let current: string | undefined = data.headId;
  const seen = new Set<string>();
  while (current && !seen.has(current)) {
    seen.add(current);
    const node = nodeMap.get(current);
    if (!node) break;
    ordered.push(node);
    current = node.next;
  }

  return (
    <VisualizationShell title={title ?? 'Linked List'} description={description} theme={theme} height={height} className={className}>
      <div className="flex flex-wrap items-center gap-2 overflow-x-auto p-6" role="list" aria-label="Linked list nodes">
        {ordered.map((node, index) => (
          <div key={node.id} className="flex items-center gap-2" role="listitem">
            <motion.div
              className="rounded-lg border px-4 py-3 text-center"
              style={{
                borderColor: data.highlights?.includes(node.id) ? colors.highlight : colors.border,
                background: colors.nodeBg,
              }}
              whileHover={{ scale: 1.03 }}
            >
              <p className="text-xs text-foreground-muted">{node.id}</p>
              <p className="text-sm font-semibold">{node.value}</p>
            </motion.div>
            {index < ordered.length - 1 ? <span aria-hidden className="text-foreground-muted">→</span> : <span className="text-xs text-foreground-muted">null</span>}
          </div>
        ))}
      </div>
    </VisualizationShell>
  );
}
