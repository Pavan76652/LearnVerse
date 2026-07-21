export interface ApiMeta {
  requestId: string;
  timestamp: string;
  pagination?: {
    cursor: string | null;
    hasMore: boolean;
    total?: number;
  };
}

export interface ApiResponse<T> {
  data: T;
  meta: ApiMeta;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: unknown;
    requestId: string;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: ApiMeta;
}
