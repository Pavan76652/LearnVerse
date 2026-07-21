import { useId, useMemo } from 'react';
import { EntityShell, ValueChip, type RenderContext } from './MemoryEntities';
import type { MemoryEntity, MemoryTreeNode } from './types';

const TREE_COL = 64;
const TREE_ROW = 54;

interface PlacedTreeNode {
  node: MemoryTreeNode;
  x: number;
  y: number;
  parent?: PlacedTreeNode;
}

/** Simple tidy layout: leaves get equal columns, parents center over children. */
function layoutTree(root: MemoryTreeNode): { nodes: PlacedTreeNode[]; width: number; height: number } {
  const nodes: PlacedTreeNode[] = [];
  let maxDepth = 0;

  const leaves = (node: MemoryTreeNode): number =>
    node.children?.length ? node.children.reduce((sum, child) => sum + leaves(child), 0) : 1;

  const place = (node: MemoryTreeNode, depth: number, offset: number, parent?: PlacedTreeNode): PlacedTreeNode => {
    maxDepth = Math.max(maxDepth, depth);
    const span = leaves(node) * TREE_COL;
    const placed: PlacedTreeNode = { node, x: offset + span / 2, y: depth * TREE_ROW + 20, parent };
    nodes.push(placed);
    let cursor = offset;
    for (const child of node.children ?? []) {
      place(child, depth + 1, cursor, placed);
      cursor += leaves(child) * TREE_COL;
    }
    return placed;
  };

  place(root, 0, 0);
  return { nodes, width: leaves(root) * TREE_COL, height: (maxDepth + 1) * TREE_ROW };
}

export function TreeView({ entity, ctx }: { entity: Extract<MemoryEntity, { kind: 'tree' }>; ctx: RenderContext }) {
  const { nodes, width, height } = useMemo(() => layoutTree(entity.root), [entity.root]);
  return (
    <EntityShell entity={entity} ctx={ctx}>
      <div className="relative" style={{ width, height }} aria-label={`${entity.label} tree`}>
        <svg className="absolute inset-0 h-full w-full text-border" aria-hidden>
          {nodes
            .filter((p) => p.parent)
            .map((p) => (
              <line
                key={p.node.id}
                x1={p.parent!.x}
                y1={p.parent!.y}
                x2={p.x}
                y2={p.y}
                stroke="currentColor"
                strokeWidth="1.5"
              />
            ))}
        </svg>
        {nodes.map((p) => (
          <span
            key={p.node.id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: p.x, top: p.y }}
          >
            <ValueChip value={p.node.value} ctx={ctx} />
          </span>
        ))}
      </div>
    </EntityShell>
  );
}

export function GraphView({ entity, ctx }: { entity: Extract<MemoryEntity, { kind: 'graph' }>; ctx: RenderContext }) {
  const markerId = useId();
  const { positions, size } = useMemo(() => {
    const count = Math.max(entity.nodes.length, 1);
    const radius = Math.max(52, count * 15);
    const half = radius + 34;
    const map = new Map<string, { x: number; y: number }>();
    entity.nodes.forEach((node, i) => {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
      map.set(node.id, { x: half + Math.cos(angle) * radius, y: half + Math.sin(angle) * radius });
    });
    return { positions: map, size: half * 2 };
  }, [entity.nodes]);

  return (
    <EntityShell entity={entity} ctx={ctx}>
      <div className="relative" style={{ width: size, height: size }} aria-label={`${entity.label} graph`}>
        <svg className="absolute inset-0 h-full w-full text-border" aria-hidden>
          <defs>
            <marker id={markerId} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0 0 L8 4 L0 8 Z" fill="currentColor" />
            </marker>
          </defs>
          {entity.edges.map((edge, i) => {
            const from = positions.get(edge.from);
            const to = positions.get(edge.to);
            if (!from || !to) return null;
            // Trim the line so arrowheads stop at the chip edge.
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const len = Math.hypot(dx, dy) || 1;
            const trim = 20;
            return (
              <line
                key={`${edge.from}-${edge.to}-${i}`}
                x1={from.x + (dx / len) * trim}
                y1={from.y + (dy / len) * trim}
                x2={to.x - (dx / len) * trim}
                y2={to.y - (dy / len) * trim}
                stroke="currentColor"
                strokeWidth="1.5"
                markerEnd={edge.directed ? `url(#${markerId})` : undefined}
              />
            );
          })}
        </svg>
        {entity.nodes.map((node) => {
          const pos = positions.get(node.id)!;
          return (
            <span
              key={node.id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: pos.x, top: pos.y }}
            >
              <ValueChip value={node.value} ctx={ctx} />
            </span>
          );
        })}
      </div>
    </EntityShell>
  );
}
