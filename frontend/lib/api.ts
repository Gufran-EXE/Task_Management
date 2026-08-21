const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

// ─── Token helpers ────────────────────────────────────────────────────────────

export function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('pyramid-token')
}

export function setToken(token: string) {
  localStorage.setItem('pyramid-token', token)
}

export function clearToken() {
  localStorage.removeItem('pyramid-token')
}

// ─── Base fetch wrapper ───────────────────────────────────────────────────────

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }))
    throw new Error(error.message || 'Request failed')
  }

  if (res.status === 204) return undefined as T
  return res.json()
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    request<{ user: any; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    request<{ user: any; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  guestLogin: () =>
    request<{ user: any; token: string }>('/auth/guest', { method: 'POST' }),
}

// ─── Tasks ────────────────────────────────────────────────────────────────────

export const tasksApi = {
  getAll: (params?: { status?: string; priority?: string; projectId?: string; search?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params as any).toString() : ''
    return request<any[]>(`/tasks${qs}`)
  },

  getOne: (id: string) => request<any>(`/tasks/${id}`),

  create: (data: any) =>
    request<any>('/tasks', { method: 'POST', body: JSON.stringify(data) }),

  update: (id: string, data: any) =>
    request<any>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  delete: (id: string) => request<void>(`/tasks/${id}`, { method: 'DELETE' }),

  addComment: (id: string, content: string) =>
    request<any>(`/tasks/${id}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  addSubtask: (id: string, data: any) =>
    request<any>(`/tasks/${id}/subtasks`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
}

// ─── Projects ─────────────────────────────────────────────────────────────────

export const projectsApi = {
  getAll: () => request<any[]>('/projects'),

  getOne: (id: string) => request<any>(`/projects/${id}`),

  create: (data: any) =>
    request<any>('/projects', { method: 'POST', body: JSON.stringify(data) }),

  update: (id: string, data: any) =>
    request<any>(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  delete: (id: string) => request<void>(`/projects/${id}`, { method: 'DELETE' }),
}

// ─── Users ────────────────────────────────────────────────────────────────────

export const usersApi = {
  getAll: () => request<any[]>('/users'),

  getMe: () => request<any>('/users/me'),

  updateMe: (data: any) =>
    request<any>('/users/me', { method: 'PATCH', body: JSON.stringify(data) }),
}
