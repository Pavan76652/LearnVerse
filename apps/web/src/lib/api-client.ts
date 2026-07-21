import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';

// Prefer same-origin (Vite proxy → API) so browser login works without CORS issues.
const API_BASE_URL = (import.meta.env.VITE_API_URL as string | undefined)?.trim() || '';

let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retryAfterRefresh?: boolean;
};

const AUTH_ENDPOINTS_WITHOUT_REFRESH = [
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/verify-email',
  '/auth/refresh',
] as const;

function isRefreshEligible(url?: string): boolean {
  return !AUTH_ENDPOINTS_WITHOUT_REFRESH.some((endpoint) => url?.includes(endpoint));
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

function attachAuthHeader(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
}

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<{ data: { accessToken: string } }>(
        `${API_BASE_URL}/api/v1/auth/refresh`,
        {},
        { withCredentials: true },
      )
      .then((res) => {
        const token = res.data.data.accessToken;
        setAccessToken(token);
        return token;
      })
      .catch(() => {
        setAccessToken(null);
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

apiClient.interceptors.request.use(attachAuthHeader);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as RetryableRequestConfig | undefined;
    if (
      !originalRequest ||
      originalRequest._retryAfterRefresh ||
      !isRefreshEligible(originalRequest.url)
    ) {
      setAccessToken(null);
      return Promise.reject(error);
    }

    originalRequest._retryAfterRefresh = true;
    const newToken = await refreshAccessToken();
    if (!newToken) {
      return Promise.reject(error);
    }

    originalRequest.headers.Authorization = `Bearer ${newToken}`;
    return apiClient(originalRequest);
  },
);

type ApiErrorBody = {
  error?: {
    code?: string;
    message?: string;
    retryAfterSeconds?: number;
  };
};

function formatRetryAfterMessage(retryAfterSeconds: number): string {
  const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));
  const unit = minutes === 1 ? 'minute' : 'minutes';
  return `Too many sign-in attempts. Please wait about ${minutes} ${unit} and try again.`;
}

function parseRetryAfterSeconds(
  data: ApiErrorBody | undefined,
  headers: Record<string, unknown> | undefined,
): number | null {
  const fromBody = data?.error?.retryAfterSeconds;
  if (typeof fromBody === 'number' && Number.isFinite(fromBody) && fromBody > 0) {
    return Math.ceil(fromBody);
  }

  const headerValue = headers?.['retry-after'] ?? headers?.['Retry-After'];
  const fromHeader = typeof headerValue === 'string' ? Number(headerValue) : Number(headerValue);
  if (Number.isFinite(fromHeader) && fromHeader > 0) {
    return Math.ceil(fromHeader);
  }

  return null;
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorBody | undefined;
    const status = error.response?.status;

    if (status === 429) {
      const apiMessage = data?.error?.message?.trim();
      if (apiMessage) return apiMessage;

      const retryAfter = parseRetryAfterSeconds(data, error.response?.headers);
      if (retryAfter != null) {
        return formatRetryAfterMessage(retryAfter);
      }
      return 'Too many attempts. Please wait a few minutes and try again.';
    }

    const apiMessage = data?.error?.message?.trim();
    if (apiMessage) {
      // Never surface stack traces / internal codes from unexpected payloads
      if (apiMessage.length > 280 || /at\s+\S+\s+\(/.test(apiMessage)) {
        return 'Something went wrong. Please try again.';
      }
      return apiMessage;
    }

    if (!error.response) {
      return 'Cannot reach the API. Make sure the server and database are running.';
    }
    if (status != null && status >= 500) {
      return 'Something went wrong on our side. Please try again in a moment.';
    }
    if (status === 401) {
      return 'Invalid email or password.';
    }
    return 'Request failed. Please try again.';
  }
  if (error instanceof Error) return error.message;
  return 'An unexpected error occurred';
}
