const BASE = '/api';

let authToken = localStorage.getItem('token') || '';

export function setToken(token: string): void {
  authToken = token;
  localStorage.setItem('token', token);
}

export function clearToken(): void {
  authToken = '';
  localStorage.removeItem('token');
}

export function getToken(): string {
  return authToken;
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error || `HTTP ${res.status}`);
  }

  return res.json();
}

export const api = {
  auth: {
    login: (username: string, password: string) =>
      request<{ token: string; user: any }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      }),
    register: (username: string, password: string) =>
      request<{ token: string; user: any }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      }),
    me: () => request<any>('/auth/me'),
  },

  posts: {
    list: () => request<any[]>('/posts'),
    get: (id: string) => request<any>(`/posts/${id}`),
    create: (data: { title: string; content: string; status?: string }) =>
      request<any>('/posts', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: string, data: { title?: string; content?: string; status?: string }) =>
      request<any>(`/posts/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      request<any>(`/posts/${id}`, { method: 'DELETE' }),
    analyze: (id: string) =>
      request<any>(`/posts/${id}/analyze`, { method: 'POST' }),
  },

  comments: {
    listByPost: (postId: string) => request<any[]>(`/comments/post/${postId}`),
    listAll: () => request<any[]>('/comments/pending'),
    create: (postId: string, data: { author_name: string; author_email?: string; content: string }) =>
      request<any>(`/comments/post/${postId}`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    moderate: (id: string) =>
      request<any>(`/comments/${id}/moderate`, { method: 'POST' }),
    delete: (id: string) =>
      request<any>(`/comments/${id}`, { method: 'DELETE' }),
    reply: (id: string, reply: string) =>
      request<any>(`/comments/${id}/reply`, {
        method: 'POST',
        body: JSON.stringify({ reply }),
      }),
  },

  agents: {
    categorize: (postId: string) =>
      request<any>(`/agents/categorize/${postId}`, { method: 'POST' }),
    seo: (postId: string) =>
      request<any>(`/agents/seo/${postId}`, { method: 'POST' }),
    processAll: (postId: string) =>
      request<any>(`/agents/process-all/${postId}`, { method: 'POST' }),
    logs: () => request<any[]>('/agents/logs'),
  },
};
