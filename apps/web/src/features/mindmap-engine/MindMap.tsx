import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { Text } from '@learnverse/ui';
import { cn } from '@learnverse/utils';
import { Crosshair, Search, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Background,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  countDescendants,
  findMindMapNode,
  layoutMindMap,
  pathToNode,
  subtreeIds,
  NODE_HEIGHT,
  NODE_WIDTH,
  ROOT_HEIGHT,
  ROOT_WIDTH,
} from './layout';
import { MindMapNode, type LvMindMapNode, type MindMapNodeData } from './MindMapNode';
import { MINDMAP_TONES, type MindMapData, type MindMapNode as MindMapNodeType } from './types';

export interface MindMapProps {
  data: MindMapData;
  /** Branch ids collapsed on first render. */
  defaultCollapsedIds?: string[];
  /** Canvas height in px. Defaults to 440. */
  height?: number;
  onNodeSelect?: (node: MindMapNodeType) => void;
  className?: string;
}

const nodeTypes = { lvMindMapNode: MindMapNode };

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

function MindMapInner({
  data,
  defaultCollapsedIds,
  height = 440,
  onNodeSelect,
  className,
}: MindMapProps) {
  const theme = useFlowTheme();
  const reduceMotion = useReducedMotion();
  const { fitView, setCenter } = useReactFlow();

  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(
    () => new Set(defaultCollapsedIds ?? []),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [focusMode, setFocusMode] = useState(false);
  const [jumpTarget, setJumpTarget] = useState<string | null>(null);

  const toggle = useCallback((id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const placed = useMemo(() => layoutMindMap(data.root, collapsed), [data.root, collapsed]);

  const normalizedQuery = query.trim().toLowerCase();
  const matchIds = useMemo(() => {
    if (!normalizedQuery) return new Set<string>();
    const ids = new Set<string>();
    const visit = (node: MindMapNodeType) => {
      if (node.label.toLowerCase().includes(normalizedQuery)) ids.add(node.id);
      node.children?.forEach(visit);
    };
    visit(data.root);
    return ids;
  }, [data.root, normalizedQuery]);

  // Focus mode keeps the selected subtree + its path to the root visible.
  const focusSet = useMemo(() => {
    if (!focusMode || !selectedId) return null;
    return new Set([...pathToNode(data.root, selectedId), ...subtreeIds(data.root, selectedId)]);
  }, [focusMode, selectedId, data.root]);

  const activePath = useMemo(
    () => (selectedId ? new Set(pathToNode(data.root, selectedId)) : new Set<string>()),
    [data.root, selectedId],
  );

  const nodes = useMemo<Node[]>(
    () =>
      placed.map(({ node, cx, cy, tone }) => {
        const isRoot = node.id === data.root.id;
        const width = isRoot ? ROOT_WIDTH : NODE_WIDTH;
        const heightPx = isRoot ? ROOT_HEIGHT : NODE_HEIGHT;
        const dimByFocus = focusSet ? !focusSet.has(node.id) : false;
        const dimBySearch = normalizedQuery.length > 0 && !matchIds.has(node.id) && !isRoot;
        const nodeData: MindMapNodeData = {
          label: node.label,
          description: node.description,
          icon: node.icon,
          tone,
          isRoot,
          hasChildren: Boolean(node.children?.length),
          collapsed: collapsed.has(node.id),
          hiddenCount: collapsed.has(node.id) ? countDescendants(node) : 0,
          searchMatch: matchIds.has(node.id),
          dimmed: dimByFocus || dimBySearch,
          onToggle: toggle,
        };
        return {
          id: node.id,
          type: 'lvMindMapNode',
          position: { x: cx - width / 2, y: cy - heightPx / 2 },
          selected: node.id === selectedId,
          data: nodeData,
        } satisfies LvMindMapNode;
      }),
    [placed, data.root.id, collapsed, selectedId, matchIds, normalizedQuery, focusSet, toggle],
  );

  const edges = useMemo<Edge[]>(
    () =>
      placed
        .filter((p) => p.parentId != null)
        .map(({ node, parentId, tone }) => {
          const onPath = activePath.has(node.id) && activePath.has(parentId!);
          const dimmed = focusSet ? !(focusSet.has(node.id) && focusSet.has(parentId!)) : false;
          const edgeColor = MINDMAP_TONES[tone].edge[theme];
          return {
            id: `${parentId}->${node.id}`,
            source: parentId!,
            target: node.id,
            type: 'straight',
            animated: onPath && !reduceMotion,
            style: {
              stroke: edgeColor,
              strokeWidth: onPath ? 2.25 : 1.5,
              opacity: dimmed ? 0.12 : 0.75,
              transition: 'opacity 0.2s ease',
            },
          };
        }),
    [placed, activePath, focusSet, theme, reduceMotion],
  );

  // Smoothly re-fit when the visible tree changes size.
  useEffect(() => {
    if (jumpTarget) return;
    const id = globalThis.requestAnimationFrame(() => {
      void fitView({ padding: 0.12, duration: reduceMotion ? 0 : 400 });
    });
    return () => globalThis.cancelAnimationFrame(id);
  }, [placed.length, fitView, reduceMotion, jumpTarget]);

  // After a search jump expands branches, center on the target node.
  useEffect(() => {
    if (!jumpTarget) return;
    const target = placed.find((p) => p.node.id === jumpTarget);
    if (!target) return;
    void setCenter(target.cx, target.cy, { zoom: 1.1, duration: reduceMotion ? 0 : 500 });
    setJumpTarget(null);
  }, [jumpTarget, placed, setCenter, reduceMotion]);

  const jumpToFirstMatch = () => {
    const first = [...matchIds][0];
    if (!first) return;
    // Expand every collapsed ancestor so the target is visible.
    const ancestors = pathToNode(data.root, first);
    setCollapsed((prev) => {
      const next = new Set(prev);
      for (const id of ancestors) if (id !== first) next.delete(id);
      return next;
    });
    setSelectedId(first);
    setJumpTarget(first);
  };

  const handleSearchKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      jumpToFirstMatch();
    } else if (event.key === 'Escape') {
      setQuery('');
    }
  };

  const selectedNode = selectedId ? findMindMapNode(data.root, selectedId) : null;

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-border/60 bg-surface/70 shadow-sm backdrop-blur-sm',
        className,
      )}
    >
      <div className="relative w-full" style={{ height }} role="application" aria-label="Mind map">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          colorMode={theme}
          fitView
          minZoom={0.3}
          maxZoom={1.75}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable
          zoomOnDoubleClick={false}
          proOptions={{ hideAttribution: true }}
          onNodeClick={(_, node) => {
            setSelectedId((prev) => (prev === node.id ? null : node.id));
            const source = findMindMapNode(data.root, node.id);
            if (source) onNodeSelect?.(source);
          }}
          onPaneClick={() => setSelectedId(null)}
          style={{ background: 'transparent' }}
        >
          <Background gap={22} size={1} />
          <Controls showInteractive={false} position="bottom-right" />
        </ReactFlow>

        {/* Toolbar: search + focus mode */}
        <div className="pointer-events-none absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          <div className="pointer-events-auto relative min-w-0 flex-1 sm:max-w-[240px]">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground-muted"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search concepts…"
              aria-label="Search mind map concepts"
              className={cn(
                'lv-focus-ring h-8 w-full rounded-full border border-border/70 bg-surface/90 pl-8 pr-16',
                'text-body-sm text-foreground placeholder:text-foreground-muted shadow-sm backdrop-blur-sm',
              )}
            />
            {normalizedQuery ? (
              <span
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-background-subtle px-1.5 py-0.5 text-[10px] font-semibold text-foreground-muted"
                role="status"
              >
                {matchIds.size} found
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setFocusMode((f) => !f)}
            aria-pressed={focusMode}
            aria-label={focusMode ? 'Exit focus mode' : 'Focus on selected branch'}
            title="Focus mode: dim everything except the selected branch"
            className={cn(
              'lv-focus-ring pointer-events-auto flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3',
              'text-body-sm font-medium shadow-sm backdrop-blur-sm transition-colors',
              focusMode
                ? 'border-primary/50 bg-primary/10 text-primary'
                : 'border-border/70 bg-surface/90 text-foreground-muted hover:text-foreground',
            )}
          >
            <Crosshair className="h-3.5 w-3.5" aria-hidden />
            Focus
          </button>
        </div>

        {focusMode && !selectedId ? (
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-border/60 bg-surface/90 px-3 py-1 shadow-sm backdrop-blur-sm">
            <Text size="caption" className="text-foreground-muted">
              Select a concept to focus its branch
            </Text>
          </div>
        ) : null}
      </div>

      {/* Concept detail panel */}
      <AnimatePresence>
        {selectedNode?.description ? (
          <motion.div
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
            className="overflow-hidden border-t border-border/60"
          >
            <div className="flex items-start justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <Text className="font-semibold text-foreground">{selectedNode.label}</Text>
                <Text size="sm" className="mt-1 leading-relaxed text-foreground-secondary">
                  {selectedNode.description}
                </Text>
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
 * Mind Map Engine — reusable concept maps for every course. Central topic,
 * collapsible branches, animated tone-colored connections, zoom/pan, node
 * icons, search with jump-to-concept, and focus mode. Data-driven only.
 */
export function MindMap(props: MindMapProps) {
  return (
    <ReactFlowProvider>
      <MindMapInner {...props} />
    </ReactFlowProvider>
  );
}
