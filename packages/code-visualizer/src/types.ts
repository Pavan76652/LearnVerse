/** Shared types for Python step-by-step code visualization */

export type PythonTraceEvent =
  | 'line'
  | 'call'
  | 'return'
  | 'exception'
  | 'loop'
  | 'error';

export interface PythonTraceVariable {
  name: string;
  type: string;
  value: string;
  repr: string;
  objectId?: string | null;
}

export interface PythonHeapObject {
  id: string;
  type: string;
  value: string;
  refs: string[];
}

export interface PythonStackFrame {
  name: string;
  line: number;
  filename: string;
  variables: PythonTraceVariable[];
}

export interface PythonListView {
  name: string;
  items: string[];
  length: number;
}

export interface PythonDictView {
  name: string;
  entries: Array<{ key: string; value: string }>;
  length: number;
}

export interface PythonTraceStep {
  stepIndex: number;
  line: number;
  event: PythonTraceEvent;
  description: string;
  stdout: string;
  stderr: string;
  variables: PythonTraceVariable[];
  stack: PythonStackFrame[];
  heap: PythonHeapObject[];
  objects: PythonHeapObject[];
  callStack: string[];
  executionFlow: string;
  functionCalls: string[];
  loopInfo?: { label: string; iteration: number } | null;
  exception?: { type: string; message: string; line: number } | null;
  lists: PythonListView[];
  dictionaries: PythonDictView[];
  isRecursion: boolean;
  recursionDepth: number;
}

export interface PythonCodeTraceData {
  language: 'python';
  source: string;
  steps: PythonTraceStep[];
  truncated?: boolean;
  error?: string | null;
  durationMs?: number;
}

export interface PythonTraceRequest {
  sourceCode: string;
  maxSteps?: number;
  stdin?: string;
}

export const PYTHON_TRACE_PANELS = [
  'variables',
  'memory',
  'objects',
  'loops',
  'functions',
  'stack',
  'heap',
  'recursion',
  'lists',
  'dictionaries',
  'execution-flow',
  'errors',
  'exceptions',
  'function-calls',
] as const;

export type PythonTracePanel = (typeof PYTHON_TRACE_PANELS)[number];

export const PYTHON_TRACE_PANEL_LABELS: Record<PythonTracePanel, string> = {
  variables: 'Variables',
  memory: 'Memory',
  objects: 'Objects',
  loops: 'Loops',
  functions: 'Functions',
  stack: 'Stack',
  heap: 'Heap',
  recursion: 'Recursion',
  lists: 'Lists',
  dictionaries: 'Dictionaries',
  'execution-flow': 'Execution Flow',
  errors: 'Errors',
  exceptions: 'Exceptions',
  'function-calls': 'Function Calls',
};
