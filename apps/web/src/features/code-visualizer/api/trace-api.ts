import type { ApiResponse } from '@learnverse/types';
import type { PythonCodeTraceData } from '@learnverse/visualization';
import { apiClient } from '../../../lib/api-client';

export interface TraceCodeRequest {
  sourceCode: string;
  lessonId?: string;
  contentBlockId?: string;
  maxSteps?: number;
  timeoutMs?: number;
}

export async function tracePythonCode(input: TraceCodeRequest): Promise<PythonCodeTraceData> {
  const res = await apiClient.post<ApiResponse<PythonCodeTraceData>>('/ai-learning/code/trace', input);
  return res.data.data;
}
