import type {
  AiAgentWorkflowData,
  ApiFlowData,
  ArrayData,
  BaseVisualizationProps,
  CnnData,
  CodeExecutionData,
  DatabaseRelationshipData,
  FlowchartData,
  GraphData,
  HttpLifecycleData,
  LinkedListData,
  MindMapData,
  MlPipelineData,
  NeuralNetworkData,
  NlpTokenizationData,
  ProcessDiagramData,
  PythonMemoryData,
  PythonCodeTraceData,
  QueueData,
  RagPipelineData,
  ReactComponentTreeData,
  RnnLstmData,
  SearchingData,
  SortingData,
  SqlQueryData,
  StackData,
  TimelineData,
  TransformerAttentionData,
  TreeData,
  VariableStateData,
} from '../types/index.js';

export type FlowchartVisualizerProps = BaseVisualizationProps & { data: FlowchartData };
export type MindMapVisualizerProps = BaseVisualizationProps & { data: MindMapData };
export type TimelineVisualizerProps = BaseVisualizationProps & { data: TimelineData };
export type ProcessDiagramVisualizerProps = BaseVisualizationProps & { data: ProcessDiagramData };
export type CodeExecutionVisualizerProps = BaseVisualizationProps & { data: CodeExecutionData };
export type VariableStateVisualizerProps = BaseVisualizationProps & { data: VariableStateData };
export type ArrayVisualizerProps = BaseVisualizationProps & { data: ArrayData };
export type StackVisualizerProps = BaseVisualizationProps & { data: StackData };
export type QueueVisualizerProps = BaseVisualizationProps & { data: QueueData };
export type LinkedListVisualizerProps = BaseVisualizationProps & { data: LinkedListData };
export type TreeVisualizerProps = BaseVisualizationProps & { data: TreeData };
export type GraphVisualizerProps = BaseVisualizationProps & { data: GraphData };
export type SortingVisualizerProps = BaseVisualizationProps & { data: SortingData };
export type SearchingVisualizerProps = BaseVisualizationProps & { data: SearchingData };
export type SqlQueryVisualizerProps = BaseVisualizationProps & { data: SqlQueryData };
export type DatabaseRelationshipVisualizerProps = BaseVisualizationProps & { data: DatabaseRelationshipData };
export type ApiFlowVisualizerProps = BaseVisualizationProps & { data: ApiFlowData };
export type HttpLifecycleVisualizerProps = BaseVisualizationProps & { data: HttpLifecycleData };
export type ReactComponentTreeVisualizerProps = BaseVisualizationProps & { data: ReactComponentTreeData };
export type PythonMemoryVisualizerProps = BaseVisualizationProps & { data: PythonMemoryData };
export type PythonCodeTraceVisualizerProps = BaseVisualizationProps & { data: PythonCodeTraceData };
export type MlPipelineVisualizerProps = BaseVisualizationProps & { data: MlPipelineData };
export type NeuralNetworkVisualizerProps = BaseVisualizationProps & { data: NeuralNetworkData };
export type CnnVisualizerProps = BaseVisualizationProps & { data: CnnData };
export type RnnLstmVisualizerProps = BaseVisualizationProps & { data: RnnLstmData };
export type TransformerAttentionVisualizerProps = BaseVisualizationProps & { data: TransformerAttentionData };
export type NlpTokenizationVisualizerProps = BaseVisualizationProps & { data: NlpTokenizationData };
export type RagPipelineVisualizerProps = BaseVisualizationProps & { data: RagPipelineData };
export type AiAgentWorkflowVisualizerProps = BaseVisualizationProps & { data: AiAgentWorkflowData };
