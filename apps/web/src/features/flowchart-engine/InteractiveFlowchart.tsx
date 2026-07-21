import { useCallback, useEffect, useMemo, useState } from 'react';
import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Background,
  Controls,
  MarkerType,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { FlowchartNode, type FlowchartNodeData, type LvFlowNode } from './FlowchartNode';
import { layoutFlowchart, pathToNode, NODE_HEIGHT } from './layout';
import {
  FLOW_THEME_COLORS,
  type InteractiveFlowNode,
  type InteractiveFlowchartData,
} from './types';

export interface InteractiveFlowchartProps {
  data: InteractiveFlowchartData;
  /** "You are here" node — gets a pulsing ring and a highlighted path. */
  currentId?: string;
  /** Node ids collapsed on first render. */
  defaultCollapsedIds?: string[];
  /** Canvas height in px. Defaults to 400. */
  height?: number;
  /** Called when the learner selects a node. */
  onNodeSelect?: (node: InteractiveFlowNode) => void;
  className?: string;
}

const nodeTypes = { lvFlowNode: FlowchartNode };

/** App theme (data-theme / .dark) so the canvas follows dark & light mode. */
function useFlowTheme(): 'light' | 'dark' {
  const read = () => {
    const root = globalThis.document?.documentElement;
    if (!root) return 'light';
    const attr = root.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr;
    return root.classList.contains('dark') ? 'dark' : 'light';
  };
  const [theme, setTheme] = useState<'light' | 'dark'>(read);
  useEffect(() => {
    const root = globalThis.document?.documentElement;
    if (!root) return;
    const observer = new MutationObserver(() => setTheme(read()));
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    return () => observer.disconnect();
  }, []);
  return theme;
}

function countDescendants(node: InteractiveFlowNode): number {
  return (node.children ?? []).reduce((sum, child) => sum + 1 + countDescendants(child), 0);
}

function findNode(roots: InteractiveFlowNode[], id: string): InteractiveFlowNode | null {
  for (const root of roots) {
    if (root.id === id) return root;
    const found = findNode(root.children ?? [], id);
    if (found) return found;
  }
  return null;
}

function FlowchartInner({
  data,
  currentId,
  defaultCollapsedIds,
  height = 400,
  onNodeSelect,
  className,
}: InteractiveFlowchartProps) {
  const theme = useFlowTheme();
  const reduceMotion = useReducedMotion();
  const colors = FLOW_THEME_COLORS[theme];
  const { fitView } = useReactFlow();

  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(
    () => new Set(defaultCollapsedIds ?? []),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const toggle = useCallback((id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const placed = useMemo(() => layoutFlowchart(data.nodes, collapsed), [data.nodes, collapsed]);
  const activePath = useMemo(
    () => (currentId ? new Set(pathToNode(data.nodes, currentId)) : new Set<string>()),
    [data.nodes, currentId],
  );

  const nodes = useMemo<Node[]>(
    () =>
      placed.map(({ node, x, y }) => {
        const nodeData: FlowchartNodeData = {
          label: node.label,
          description: node.description,
          kind: node.kind ?? 'process',
          hasChildren: Boolean(node.children?.length),
          collapsed: collapsed.has(node.id),
          hiddenCount: collapsed.has(node.id) ? countDescendants(node) : 0,
          isCurrent: node.id === currentId,
          onToggle: toggle,
        };
        return {
          id: node.id,
          type: 'lvFlowNode',
          position: { x, y },
          height: NODE_HEIGHT,
          selected: node.id === selectedId,
          data: nodeData,
        } satisfies LvFlowNode;
      }),
    [placed, collapsed, currentId, selectedId, toggle],
  );

  const edges = useMemo<Edge[]>(
    () =>
      placed
        .filter((p) => p.parentId != null)
        .map(({ node, parentId }) => {
          const onPath = activePath.has(node.id) && activePath.has(parentId!);
          return {
            id: `${parentId}->${node.id}`,
            source: parentId!,
            target: node.id,
            type: 'smoothstep',
            label: node.edgeLabel,
            animated: onPath && !reduceMotion,
            style: {
              stroke: onPath ? colors.edgeActive : colors.edge,
              strokeWidth: onPath ? 2 : 1.5,
            },
            labelStyle: { fill: colors.edgeLabelText, fontSize: 11, fontWeight: 600 },
            labelBgStyle: { fill: colors.edgeLabelBg, fillOpacity: 0.9 },
            labelBgPadding: [6, 3] as [number, number],
            labelBgBorderRadius: 6,
            markerEnd: {
              type: MarkerType.ArrowClosed,
              width: 16,
              height: 16,
              color: onPath ? colors.edgeActive : colors.edge,
            },
          };
        }),
    [placed, activePath, colors, reduceMotion],
  );

  // Re-fit smoothly whenever the visible tree changes size.
  useEffect(() => {
    const id = globalThis.requestAnimationFrame(() => {
      void fitView({ padding: 0.15, duration: reduceMotion ? 0 : 400 });
    });
    return () => globalThis.cancelAnimationFrame(id);
  }, [placed.length, fitView, reduceMotion]);

  const selectedNode = selectedId ? findNode(data.nodes, selectedId) : null;

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-border/60 bg-surface/70 shadow-sm backdrop-blur-sm',
        className,
      )}
    >
      <div style={{ height }} className="w-full" aria-label="Interactive flowchart" role="application">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          colorMode={theme}
          fitView
          minZoom={0.35}
          maxZoom={1.6}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable
          panOnScroll={false}
          zoomOnDoubleClick={false}
          proOptions={{ hideAttribution: true }}
          onNodeClick={(_, node) => {
            setSelectedId((prev) => (prev === node.id ? null : node.id));
            const source = findNode(data.nodes, node.id);
            if (source) onNodeSelect?.(source);
          }}
          onPaneClick={() => setSelectedId(null)}
          style={{ background: 'transparent' }}
        >
          <Background gap={20} size={1} />
          <Controls showInteractive={false} position="bottom-right" />
        </ReactFlow>
      </div>

      {/* Node detail panel */}
      <AnimatePresence>
        {selectedNode ? (
          <motion.div
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
            className="overflow-hidden border-t border-border/60"
          >
            <div className="flex items-start justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <Text size="caption" className="font-semibold uppercase tracking-wider text-foreground-muted">
                  {selectedNode.kind ?? 'process'}
                </Text>
                <Text className="font-semibold text-foreground">{selectedNode.label}</Text>
                {selectedNode.description ? (
                  <Text size="sm" className="mt-1 leading-relaxed text-foreground-secondary">
                    {selectedNode.description}
                  </Text>
                ) : (
                  <Text size="sm" className="mt-1 italic text-foreground-muted">
                    No description for this step.
                  </Text>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close details"
                className="lv-focus-ring shrink-0 rounded-lg p-1.5 text-foreground-muted transition-colors hover:bg-background-subtle hover:text-foreground"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/**
 * Interactive Flowchart Engine — reusable for every course. Clickable nodes
 * with descriptions, collapsible branches, animated connectors, zoom/pan,
 * current-node highlighting, and dark/light theming. Data-driven only.
 */
export function InteractiveFlowchart(props: InteractiveFlowchartProps) {
  return (
    <ReactFlowProvider>
      <FlowchartInner {...props} />
    </ReactFlowProvider>
  );
}
