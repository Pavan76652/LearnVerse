import type { InteractiveFlowNode } from './types';

export const NODE_WIDTH = 200;
export const NODE_HEIGHT = 74;
const GAP_X = 36;
const GAP_Y = 64;

export interface PlacedFlowNode {
  node: InteractiveFlowNode;
  parentId: string | null;
  x: number;
  y: number;
  depth: number;
}

/**
 * Tidy tree layout: every subtree is centered over its children, collapsed
 * branches take a single node's width. Pure function — no DOM.
 */
export function layoutFlowchart(
  roots: InteractiveFlowNode[],
  collapsedIds: ReadonlySet<string>,
): PlacedFlowNode[] {
  const placed: PlacedFlowNode[] = [];

  const widthOf = (node: InteractiveFlowNode): number => {
    if (collapsedIds.has(node.id) || !node.children?.length) return NODE_WIDTH;
    const childWidths = node.children.map(widthOf);
    const total =
      childWidths.reduce((a, b) => a + b, 0) + GAP_X * (node.children.length - 1);
    return Math.max(NODE_WIDTH, total);
  };

  const place = (
    node: InteractiveFlowNode,
    centerX: number,
    depth: number,
    parentId: string | null,
  ) => {
    placed.push({
      node,
      parentId,
      x: centerX - NODE_WIDTH / 2,
      y: depth * (NODE_HEIGHT + GAP_Y),
      depth,
    });
    if (collapsedIds.has(node.id) || !node.children?.length) return;
    const childWidths = node.children.map(widthOf);
    const total =
      childWidths.reduce((a, b) => a + b, 0) + GAP_X * (node.children.length - 1);
    let cursor = centerX - total / 2;
    node.children.forEach((child, i) => {
      const w = childWidths[i]!;
      place(child, cursor + w / 2, depth + 1, node.id);
      cursor += w + GAP_X;
    });
  };

  const rootWidths = roots.map(widthOf);
  const total = rootWidths.reduce((a, b) => a + b, 0) + GAP_X * Math.max(0, roots.length - 1);
  let cursor = -total / 2;
  roots.forEach((root, i) => {
    const w = rootWidths[i]!;
    place(root, cursor + w / 2, 0, null);
    cursor += w + GAP_X;
  });

  return placed;
}

/** Ids of every ancestor of `targetId` (for highlighting the active path). */
export function pathToNode(
  roots: InteractiveFlowNode[],
  targetId: string,
): string[] {
  const path: string[] = [];
  const visit = (node: InteractiveFlowNode, trail: string[]): boolean => {
    const next = [...trail, node.id];
    if (node.id === targetId) {
      path.push(...next);
      return true;
    }
    return (node.children ?? []).some((child) => visit(child, next));
  };
  roots.some((root) => visit(root, []));
  return path;
}
