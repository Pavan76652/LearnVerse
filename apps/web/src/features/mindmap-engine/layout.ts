import { BRANCH_TONE_CYCLE, type MindMapNode, type MindMapTone } from './types';

export const ROOT_WIDTH = 200;
export const ROOT_HEIGHT = 64;
export const NODE_WIDTH = 172;
export const NODE_HEIGHT = 52;

const FIRST_RING_RADIUS = 240;
const RING_STEP = 190;

export interface PlacedMindMapNode {
  node: MindMapNode;
  parentId: string | null;
  /** Center coordinates (the component offsets to top-left itself). */
  cx: number;
  cy: number;
  depth: number;
  tone: MindMapTone;
}

/**
 * Radial layout: the central topic sits at the origin, top-level branches
 * split the full circle proportionally to their visible leaf counts, and
 * each subtree fans out inside its parent's angular sector.
 */
export function layoutMindMap(
  root: MindMapNode,
  collapsedIds: ReadonlySet<string>,
): PlacedMindMapNode[] {
  const placed: PlacedMindMapNode[] = [];

  const leaves = (node: MindMapNode): number => {
    if (collapsedIds.has(node.id) || !node.children?.length) return 1;
    return node.children.reduce((sum, child) => sum + leaves(child), 0);
  };

  placed.push({ node: root, parentId: null, cx: 0, cy: 0, depth: 0, tone: root.tone ?? 'primary' });

  const placeChildren = (
    parent: MindMapNode,
    parentId: string,
    angleStart: number,
    angleEnd: number,
    depth: number,
    inheritedTone: MindMapTone,
  ) => {
    if (collapsedIds.has(parent.id) || !parent.children?.length) return;
    const total = parent.children.reduce((sum, child) => sum + leaves(child), 0);
    const radius = FIRST_RING_RADIUS + (depth - 1) * RING_STEP;
    let cursor = angleStart;
    parent.children.forEach((child, i) => {
      const span = ((angleEnd - angleStart) * leaves(child)) / total;
      const angle = cursor + span / 2;
      const tone =
        child.tone ??
        (depth === 1 ? BRANCH_TONE_CYCLE[i % BRANCH_TONE_CYCLE.length]! : inheritedTone);
      placed.push({
        node: child,
        parentId,
        cx: Math.cos(angle) * radius,
        cy: Math.sin(angle) * radius,
        depth,
        tone,
      });
      placeChildren(child, child.id, cursor, cursor + span, depth + 1, tone);
      cursor += span;
    });
  };

  // Start at -90° so the first branch grows upward.
  placeChildren(root, root.id, -Math.PI / 2, (3 * Math.PI) / 2, 1, root.tone ?? 'primary');
  return placed;
}

/** Ids from the root down to (and including) `targetId`. */
export function pathToNode(root: MindMapNode, targetId: string): string[] {
  const path: string[] = [];
  const visit = (node: MindMapNode, trail: string[]): boolean => {
    const next = [...trail, node.id];
    if (node.id === targetId) {
      path.push(...next);
      return true;
    }
    return (node.children ?? []).some((child) => visit(child, next));
  };
  visit(root, []);
  return path;
}

/** Ids of `startId` and everything beneath it. */
export function subtreeIds(root: MindMapNode, startId: string): string[] {
  const start = findMindMapNode(root, startId);
  if (!start) return [];
  const ids: string[] = [];
  const collect = (node: MindMapNode) => {
    ids.push(node.id);
    node.children?.forEach(collect);
  };
  collect(start);
  return ids;
}

export function findMindMapNode(root: MindMapNode, id: string): MindMapNode | null {
  if (root.id === id) return root;
  for (const child of root.children ?? []) {
    const found = findMindMapNode(child, id);
    if (found) return found;
  }
  return null;
}

export function countDescendants(node: MindMapNode): number {
  return (node.children ?? []).reduce((sum, child) => sum + 1 + countDescendants(child), 0);
}
