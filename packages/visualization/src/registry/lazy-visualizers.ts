import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { VisualizationDataMap, VisualizationKind } from '../types/index.js';
import type { BaseVisualizationProps } from '../types/index.js';

type VisualizerComponent<K extends VisualizationKind> = ComponentType<
  BaseVisualizationProps & { data: VisualizationDataMap[K] }
>;

export const lazyVisualizers: { [K in VisualizationKind]: LazyExoticComponent<VisualizerComponent<K>> } = {
  flowchart: lazy(() => import('../components/diagrams/DiagramVisualizers.js').then((m) => ({ default: m.FlowchartVisualizer }))),
  'mind-map': lazy(() => import('../components/diagrams/DiagramVisualizers.js').then((m) => ({ default: m.MindMapVisualizer }))),
  timeline: lazy(() => import('../components/timeline/TimelineVisualizers.js').then((m) => ({ default: m.TimelineVisualizer }))),
  'process-diagram': lazy(() => import('../components/diagrams/DiagramVisualizers.js').then((m) => ({ default: m.ProcessDiagramVisualizer }))),
  'code-execution': lazy(() => import('../components/code/CodeVisualizers.js').then((m) => ({ default: m.CodeExecutionVisualizer }))),
  'variable-state': lazy(() => import('../components/code/CodeVisualizers.js').then((m) => ({ default: m.VariableStateVisualizer }))),
  array: lazy(() => import('../components/structures/DataStructureVisualizers.js').then((m) => ({ default: m.ArrayVisualizer }))),
  stack: lazy(() => import('../components/structures/DataStructureVisualizers.js').then((m) => ({ default: m.StackVisualizer }))),
  queue: lazy(() => import('../components/structures/DataStructureVisualizers.js').then((m) => ({ default: m.QueueVisualizer }))),
  'linked-list': lazy(() => import('../components/structures/DataStructureVisualizers.js').then((m) => ({ default: m.LinkedListVisualizer }))),
  tree: lazy(() => import('../components/d3/D3Visualizers.js').then((m) => ({ default: m.TreeVisualizer }))),
  graph: lazy(() => import('../components/d3/D3Visualizers.js').then((m) => ({ default: m.GraphVisualizer }))),
  sorting: lazy(() => import('../components/algorithms/AlgorithmVisualizers.js').then((m) => ({ default: m.SortingVisualizer }))),
  searching: lazy(() => import('../components/algorithms/AlgorithmVisualizers.js').then((m) => ({ default: m.SearchingVisualizer }))),
  'sql-query': lazy(() => import('../components/data/DataVisualizers.js').then((m) => ({ default: m.SqlQueryVisualizer }))),
  'database-relationship': lazy(() => import('../components/data/DataVisualizers.js').then((m) => ({ default: m.DatabaseRelationshipVisualizer }))),
  'api-flow': lazy(() => import('../components/data/DataVisualizers.js').then((m) => ({ default: m.ApiFlowVisualizer }))),
  'http-lifecycle': lazy(() => import('../components/timeline/TimelineVisualizers.js').then((m) => ({ default: m.HttpLifecycleVisualizer }))),
  'react-component-tree': lazy(() => import('../components/d3/D3Visualizers.js').then((m) => ({ default: m.ReactComponentTreeVisualizer }))),
  'python-memory': lazy(() => import('../components/code/CodeVisualizers.js').then((m) => ({ default: m.PythonMemoryVisualizer }))),
  'python-code-trace': lazy(() =>
    import('../components/code/PythonCodeTraceVisualizer.js').then((m) => ({ default: m.PythonCodeTraceVisualizer })),
  ),
  'ml-pipeline': lazy(() => import('../components/ml/MlVisualizers.js').then((m) => ({ default: m.MlPipelineVisualizer }))),
  'neural-network': lazy(() => import('../components/ml/MlVisualizers.js').then((m) => ({ default: m.NeuralNetworkVisualizer }))),
  cnn: lazy(() => import('../components/ml/MlVisualizers.js').then((m) => ({ default: m.CnnVisualizer }))),
  'rnn-lstm': lazy(() => import('../components/ml/MlVisualizers.js').then((m) => ({ default: m.RnnLstmVisualizer }))),
  'transformer-attention': lazy(() => import('../components/nlp/NlpVisualizers.js').then((m) => ({ default: m.TransformerAttentionVisualizer }))),
  'nlp-tokenization': lazy(() => import('../components/nlp/NlpVisualizers.js').then((m) => ({ default: m.NlpTokenizationVisualizer }))),
  'rag-pipeline': lazy(() => import('../components/ml/MlVisualizers.js').then((m) => ({ default: m.RagPipelineVisualizer }))),
  'ai-agent-workflow': lazy(() => import('../components/ml/MlVisualizers.js').then((m) => ({ default: m.AiAgentWorkflowVisualizer }))),
};

export function getLazyVisualizer<K extends VisualizationKind>(kind: K) {
  return lazyVisualizers[kind];
}
