const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export interface ApiResult<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  status: number;
  error: string;
  data?: unknown;
}

export class ApiException extends Error {
  status: number;
  errorData?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.status = status;
    this.errorData = data;
    this.name = 'ApiException';
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<ApiResult<T>> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const json = await res.json();
  if (!json.success) {
    throw new ApiException(json.error || '操作失败', res.status, json);
  }
  return {
    data: json.data as T,
    message: json.message,
  };
}

export async function tryCatch<T, E = unknown>(
  fn: () => Promise<T>,
  errorHandler?: (err: ApiException) => E
): Promise<{ success: true; data: T } | { success: false; error: string; status: number; errorData: unknown }> {
  try {
    const data = await fn();
    return { success: true, data };
  } catch (e) {
    if (e instanceof ApiException) {
      if (errorHandler) errorHandler(e);
      return { success: false, error: e.message, status: e.status, errorData: e.errorData };
    }
    const msg = e instanceof Error ? e.message : '未知错误';
    return { success: false, error: msg, status: 500, errorData: null };
  }
}

export const api = {
  get: async <T>(path: string) => {
    const result = await request<T>(path);
    return result.data;
  },
  post: async <T>(path: string, body: unknown) => {
    const result = await request<T>(path, { method: 'POST', body: JSON.stringify(body) });
    return result.data;
  },
  put: async <T>(path: string, body: unknown) => {
    const result = await request<T>(path, { method: 'PUT', body: JSON.stringify(body) });
    return result;
  },
  postRaw: async <T>(path: string, body: unknown) => {
    return request<T>(path, { method: 'POST', body: JSON.stringify(body) });
  },
  putRaw: async <T>(path: string, body: unknown) => {
    return request<T>(path, { method: 'PUT', body: JSON.stringify(body) });
  },
};

export default api;
