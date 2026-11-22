import type { ErrorResponsePayload, ValidationProblemPayload } from '../types/api';

export const AUTH_TOKEN_STORAGE_KEY = 'gym_auth_token';
export const AUTH_REFRESH_TOKEN_STORAGE_KEY = 'gym_auth_refresh_token';

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
export const API_BASE_URL = (
  rawBaseUrl !== undefined ? rawBaseUrl : 'http://localhost:5089'
).replace(/\/+$/, '');

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly traceId?: string;
  public readonly detail?: string | null;
  public readonly fieldErrors?: Record<string, string[]>;

  constructor(
    statusCode: number,
    message: string,
    options?: {
      traceId?: string;
      detail?: string | null;
      fieldErrors?: Record<string, string[]>;
    }
  ) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.traceId = options?.traceId;
    this.detail = options?.detail;
    this.fieldErrors = options?.fieldErrors;
  }
}

function toCamelKey(key: string): string {
  if (!key) return key;
  return key.charAt(0).toLowerCase() + key.slice(1);
}

function defaultStatusMessage(status: number): string {
  switch (status) {
    case 400:
      return 'Bad request. Please verify your input.';
    case 401:
      return 'Unauthorized. Please sign in first.';
    case 403:
      return 'Forbidden. Higher permission required for this action.';
    case 404:
      return 'Requested resource was not found.';
    case 429:
      return 'Too many requests. Please slow down and try again shortly.';
    default:
      return `Request failed with HTTP ${status}.`;
  }
}

export async function parseApiErrorResponse(response: Response): Promise<ApiError> {
  const status = response.status || 500;
  let text = '';
  try {
    text = await response.text();
  } catch {
    return new ApiError(status, defaultStatusMessage(status));
  }

  if (!text.trim()) {
    return new ApiError(status, defaultStatusMessage(status));
  }

  try {
    const data = JSON.parse(text) as ErrorResponsePayload & ValidationProblemPayload;

    if (data.errors && typeof data.errors === 'object') {
      const normalizedFields: Record<string, string[]> = {};
      const flatMessages: string[] = [];

      for (const [key, msgs] of Object.entries(data.errors)) {
        if (Array.isArray(msgs) && msgs.length > 0) {
          normalizedFields[toCamelKey(key)] = msgs;
          flatMessages.push(...msgs);
        }
      }

      const combinedMsg = flatMessages.join(' | ') || data.title || defaultStatusMessage(status);
      return new ApiError(data.status ?? status, combinedMsg, {
        traceId: data.traceId,
        fieldErrors: normalizedFields,
      });
    }

    if (data.message) {
      return new ApiError(data.statusCode ?? status, data.message, {
        traceId: data.traceId,
        detail: data.detail,
      });
    }

    return new ApiError(status, data.title ?? defaultStatusMessage(status), {
      traceId: data.traceId,
    });
  } catch {
    return new ApiError(status, text);
  }
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage error
  }
}

export function getStoredRefreshToken(): string | null {
  try {
    return localStorage.getItem(AUTH_REFRESH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredRefreshToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(AUTH_REFRESH_TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(AUTH_REFRESH_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage error
  }
}

export function buildApiUrl(path: string, query?: Record<string, unknown>): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const base = API_BASE_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5089');
  const url = new URL(`${base}${normalizedPath}`);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== '') {
        url.searchParams.set(k, String(v));
      }
    }
  }
  return url.toString();
}

let refreshPromise: Promise<string | null> | null = null;

async function attemptTokenRefresh(): Promise<string | null> {
  const rt = getStoredRefreshToken();
  if (!rt) return null;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(buildApiUrl('/api/Auth/refresh'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: rt }),
        });
        if (!res.ok) {
          setStoredToken(null);
          setStoredRefreshToken(null);
          return null;
        }
        const data = (await res.json()) as { token?: string; refreshToken?: string };
        if (data.token) {
          setStoredToken(data.token);
          if (data.refreshToken) setStoredRefreshToken(data.refreshToken);
          return data.token;
        }
        return null;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

export async function apiRequest<T>(
  path: string,
  options?: RequestInit & { query?: Record<string, unknown>; _retried?: boolean }
): Promise<T> {
  const { query, headers: customHeaders, body, _retried, ...rest } = options ?? {};
  const headers = new Headers(customHeaders);

  const token = getStoredToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (body && !(body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(buildApiUrl(path, query), {
    ...rest,
    headers,
    body,
  });

  if (
    response.status === 401 &&
    !_retried &&
    !path.includes('/login') &&
    !path.includes('/Auth/refresh') &&
    getStoredRefreshToken()
  ) {
    const newToken = await attemptTokenRefresh();
    if (newToken) {
      const retryHeaders = new Headers(customHeaders);
      retryHeaders.set('Authorization', `Bearer ${newToken}`);
      return apiRequest<T>(path, { ...options, headers: retryHeaders, _retried: true });
    }
  }

  if (!response.ok) {
    throw await parseApiErrorResponse(response);
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (response.status === 204 || !contentType.includes('application/json')) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
