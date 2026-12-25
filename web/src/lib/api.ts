const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export { API_URL };

export type Role = 'parent' | 'tutor' | 'admin';

export interface User {
  id: string;
  email: string;
  role: Role;
  fullName: string;
  country: string;
  timezone: string;
  emailVerified: boolean;
}

export function getToken(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('accessToken') || '';
}

export function getStoredUser(): User | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function storeSession(user: User, accessToken: string) {
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('user', JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('user');
}

let refreshing: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshing) {
    refreshing = fetch(`${API_URL}/auth/refresh`, { method: 'POST', credentials: 'include' })
      .then(async (res) => {
        if (!res.ok) return null;
        const data = (await res.json()) as { accessToken?: string };
        if (data.accessToken) localStorage.setItem('accessToken', data.accessToken);
        return data.accessToken || null;
      })
      .catch(() => null)
      .finally(() => {
        setTimeout(() => (refreshing = null), 0);
      });
  }
  return refreshing;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/**
 * Fetch wrapper. Uses the stored access token automatically (or an explicit one),
 * transparently refreshes an expired session once, and surfaces API error messages.
 */
export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string; auth?: boolean } = {}
): Promise<T> {
  const { token: explicit, auth = true, headers, ...rest } = options;

  const send = (token: string) =>
    fetch(`${API_URL}${path}`, {
      ...rest,
      credentials: 'include',
      headers: {
        ...(rest.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });

  const token = explicit ?? (auth ? getToken() : '');
  let res = await send(token);

  if (res.status === 401 && auth && token && !path.startsWith('/auth/')) {
    const fresh = await refreshAccessToken();
    if (fresh) {
      res = await send(fresh);
    } else if (typeof window !== 'undefined') {
      clearSession();
      window.location.href = '/login?expired=1';
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new ApiError(err.error || `Request failed (${res.status})`, res.status);
  }

  const text = await res.text();
  return (text ? JSON.parse(text) : {}) as T;
}
