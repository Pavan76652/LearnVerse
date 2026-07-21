export type VisualizationKind =
  | 'flowchart'
  | 'mind-map'
  | 'timeline'
  | 'process-diagram'
  | 'code-execution'
  | 'variable-state'
  | 'array'
  | 'stack'
  | 'queue'
  | 'linked-list'
  | 'tree'
  | 'graph'
  | 'sorting'
  | 'searching'
  | 'sql-query'
  | 'database-relationship'
  | 'api-flow'
  | 'http-lifecycle'
  | 'react-component-tree'
  | 'python-memory'
  | 'python-code-trace'
  | 'ml-pipeline'
  | 'neural-network'
  | 'cnn'
  | 'rnn-lstm'
  | 'transformer-attention'
  | 'nlp-tokenization'
  | 'rag-pipeline'
  | 'ai-agent-workflow';

export type VisualizationTheme = 'light' | 'dark';

export interface VisualizationMeta {
  kind: VisualizationKind;
  title: string;
  description: string;
  tags?: string[];
}

export interface BaseVisualizationProps {
  className?: string;
  title?: string;
  description?: string;
  'aria-label'?: string;
  theme?: VisualizationTheme;
  height?: number | string;
}

export interface FlowNode {
  id: string;
  label: string;
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface FlowchartData {
  mermaid: string;
}

export interface MindMapData {
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export interface TimelineEvent {
  id: string;
  label: string;
  date: string;
  description?: string;
}

export interface TimelineData {
  events: TimelineEvent[];
}

export interface ProcessDiagramData {
  nodes: Array<FlowNode & { type?: 'input' | 'process' | 'output' | 'decision' }>;
  edges: FlowEdge[];
}

export interface CodeExecutionStep {
  line: number;
  highlight?: boolean;
  variables?: Record<string, string | number>;
  stdout?: string;
}

export interface CodeExecutionData {
  language: string;
  source: string;
  steps: CodeExecutionStep[];
}

export interface VariableStateData {
  frames: Array<{
    name: string;
    variables: Array<{ name: string; type: string; value: string }>;
  }>;
  stepIndex?: number;
}

export interface ArrayData {
  values: number[];
  highlights?: number[];
  pointers?: Array<{ index: number; label: string }>;
}

export interface StackData {
  items: string[];
  pushAnimation?: boolean;
}

export interface QueueData {
  items: string[];
  enqueueIndex?: number;
  dequeueIndex?: number;
}

export interface LinkedListNode {
  id: string;
  value: string | number;
  next?: string;
}

export interface LinkedListData {
  nodes: LinkedListNode[];
  headId: string;
  highlights?: string[];
}

export interface TreeNodeData {
  id: string;
  label: string;
  children?: TreeNodeData[];
}

export interface TreeData {
  root: TreeNodeData;
}

export interface GraphData {
  nodes: Array<{ id: string; label: string; group?: string }>;
  links: Array<{ source: string; target: string; weight?: number }>;
}

export interface SortingData {
  values: number[];
  algorithm: 'bubble' | 'selection' | 'insertion' | 'merge' | 'quick';
  frames: Array<{ values: number[]; comparing?: [number, number]; sorted?: number[] }>;
}

export interface SearchingData {
  values: number[];
  target: number;
  algorithm: 'linear' | 'binary';
  frames: Array<{ index: number; range?: [number, number]; found?: boolean }>;
}

export interface SqlQueryData {
  query: string;
  tables: Array<{ name: string; columns: string[]; rows: string[][] }>;
  steps: Array<{ description: string; highlightTable?: string; result?: string[][] }>;
}

export interface DatabaseRelationshipData {
  tables: Array<{ id: string; name: string; columns: string[] }>;
  relationships: Array<{ id: string; from: string; to: string; type: '1:1' | '1:N' | 'N:M'; label?: string }>;
}

export interface ApiFlowData {
  nodes: FlowNode[];
  edges: FlowEdge[];
  request?: { method: string; path: string; body?: string };
  response?: { status: number; body?: string };
}

export interface HttpLifecycleData {
  steps: Array<{ id: string; label: string; description: string }>;
  activeStep?: number;
}

export interface ReactComponentTreeData {
  root: TreeNodeData;
}

export interface PythonMemoryData {
  stack: Array<{ name: string; type: string; value: string }>;
  heap: Array<{ id: string; type: string; value: string; refs: string[] }>;
}

export type {
  PythonCodeTraceData,
  PythonDictView,
  PythonHeapObject,
  PythonListView,
  PythonStackFrame,
  PythonTraceEvent,
  PythonTracePanel,
  PythonTraceStep,
  PythonTraceVariable,
} from './python-code-trace.js';

export interface MlPipelineData {
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export interface NeuralNetworkData {
  layers: Array<{ id: string; neurons: number; label?: string }>;
  connections?: boolean;
}

export interface CnnData {
  layers: Array<{ id: string; type: 'input' | 'conv' | 'pool' | 'fc' | 'output'; label: string; size: string }>;
}

export interface RnnLstmData {
  cells: Array<{ id: string; label: string; gates?: string[] }>;
  sequence: string[];
  activeCell?: number;
}

export interface TransformerAttentionData {
  tokens: string[];
  weights: number[][];
}

export interface NlpTokenizationData {
  text: string;
  tokens: Array<{ text: string; type: 'word' | 'subword' | 'special' }>;
}

export interface RagPipelineData {
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export interface AiAgentWorkflowData {
  nodes: Array<FlowNode & { role?: 'agent' | 'tool' | 'memory' | 'user' }>;
  edges: FlowEdge[];
}

export type VisualizationDataMap = {
  flowchart: FlowchartData;
  'mind-map': MindMapData;
  timeline: TimelineData;
  'process-diagram': ProcessDiagramData;
  'code-execution': CodeExecutionData;
  'variable-state': VariableStateData;
  array: ArrayData;
  stack: StackData;
  queue: QueueData;
  'linked-list': LinkedListData;
  tree: TreeData;
  graph: GraphData;
  sorting: SortingData;
  searching: SearchingData;
  'sql-query': SqlQueryData;
  'database-relationship': DatabaseRelationshipData;
  'api-flow': ApiFlowData;
  'http-lifecycle': HttpLifecycleData;
  'react-component-tree': ReactComponentTreeData;
  'python-memory': PythonMemoryData;
  'python-code-trace': import('./python-code-trace.js').PythonCodeTraceData;
  'ml-pipeline': MlPipelineData;
  'neural-network': NeuralNetworkData;
  cnn: CnnData;
  'rnn-lstm': RnnLstmData;
  'transformer-attention': TransformerAttentionData;
  'nlp-tokenization': NlpTokenizationData;
  'rag-pipeline': RagPipelineData;
  'ai-agent-workflow': AiAgentWorkflowData;
};

export interface VisualizationProps<K extends VisualizationKind = VisualizationKind> extends BaseVisualizationProps {
  kind: K;
  data: VisualizationDataMap[K];
}
