export interface PagedResult<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface ErrorResponsePayload {
  statusCode?: number;
  message?: string;
  detail?: string | null;
  traceId?: string;
  timestamp?: string;
}

export interface ValidationProblemPayload {
  type?: string;
  title?: string;
  status?: number;
  errors?: Record<string, string[]>;
  traceId?: string;
}
