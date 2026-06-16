const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export interface ApiResult<T> {
  data: T;
  message?: string;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<ApiResult<T>> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'Request failed');
  return {
    data: json.data as T,
    message: json.message,
  };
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
};

export default api;
