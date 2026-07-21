/** Node roles map to shapes/colors, shared by every course. */
export type FlowNodeKind = 'start' | 'process' | 'decision' | 'data' | 'end';

/**
 * One flowchart node. Flowcharts are trees: children hang below their parent
 * and can be collapsed. Content comes entirely from the course.
 */
export interface InteractiveFlowNode {
  id: string;
  label: string;
  /** Shown in the detail panel when the node is clicked. */
  description?: string;
  kind?: FlowNodeKind;
  /** Label on the connector coming from the parent (e.g. "Yes" / "No"). */
  edgeLabel?: string;
  /** Child steps — collapsible under this node. */
  children?: InteractiveFlowNode[];
}

export interface InteractiveFlowchartData {
  /** One or more root nodes laid out side by side. */
  nodes: InteractiveFlowNode[];
}

/** Theme-aware chrome colors for edges and canvas (SVG needs real colors). */
export const FLOW_THEME_COLORS = {
  light: {
    edge: '#94a3b8',
    edgeActive: '#6366f1',
    edgeLabelBg: '#f8fafc',
    edgeLabelText: '#475569',
  },
  dark: {
    edge: '#475569',
    edgeActive: '#818cf8',
    edgeLabelBg: '#1e293b',
    edgeLabelText: '#cbd5e1',
  },
} as const;
