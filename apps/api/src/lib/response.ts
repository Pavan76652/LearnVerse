import type { ApiMeta, ApiResponse } from '@learnverse/types';

export function buildMeta(requestId: string): ApiMeta {
  return {
    requestId,
    timestamp: new Date().toISOString(),
  };
}

export function successResponse<T>(data: T, requestId: string): ApiResponse<T> {
  return {
    data,
    meta: buildMeta(requestId),
  };
}
