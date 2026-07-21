export type {
  PythonCodeTraceData,
  PythonDictView,
  PythonHeapObject,
  PythonListView,
  PythonStackFrame,
  PythonTraceEvent,
  PythonTracePanel,
  PythonTraceRequest,
  PythonTraceStep,
  PythonTraceVariable,
} from './types.js';

export { PYTHON_TRACE_PANELS, PYTHON_TRACE_PANEL_LABELS } from './types.js';

export function getStepPanelData(step: import('./types.js').PythonTraceStep) {
  return {
    variables: step.variables,
    memory: { stack: step.stack, heap: step.heap },
    objects: step.objects,
    loops: step.loopInfo,
    functions: step.callStack,
    stack: step.stack,
    heap: step.heap,
    recursion: { isRecursion: step.isRecursion, depth: step.recursionDepth },
    lists: step.lists,
    dictionaries: step.dictionaries,
    executionFlow: step.executionFlow,
    errors: step.event === 'error' ? step.exception : null,
    exceptions: step.exception,
    functionCalls: step.functionCalls,
  };
}
