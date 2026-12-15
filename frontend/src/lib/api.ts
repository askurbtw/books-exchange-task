const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

export type Role = 'USER' | 'ADMIN';
export type User = { id: string; email: string; name: string; role: Role; createdAt: string };
export type Session = { accessToken: string; user: User };

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

let accessToken: string | null = null;
let onAuthLost: (() => void) | null = null;

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};
export const setAuthLostHandler = (handler: (() => void) | null) => {
  onAuthLost = handler;
};

async function readMessage(res: Response): Promise<string> {
  try {
    const data = await res.json();
    return Array.isArray(data.message) ? data.message.join(', ') : (data.message ?? res.statusText);
  } catch {
    return res.statusText;
  }
}

// один спільний refresh для всіх одночасних викликів
let refreshPromise: Promise<Session | null> | null = null;

export function refreshSession(): Promise<Session | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_URL}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
        });
        if (!res.ok) return null;
        const session = (await res.json()) as Session;
        accessToken = session.accessToken;
        return session;
      } catch {
        return null;
      }
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

type Options = Omit<RequestInit, 'body' | 'headers'> & {
  body?: unknown;
  headers?: Record<string, string>;
  auth?: boolean; // false для login/register
};

export async function api<T>(
  path: string,
  { body, auth = true, headers, ...init }: Options = {},
): Promise<T> {
  const send = () =>
    fetch(`${API_URL}${path}`, {
      ...init,
      credentials: 'include',
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(auth && accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

  let res = await send();

  if (res.status === 401 && auth) {
    const session = await refreshSession();
    if (session) res = await send();
    else onAuthLost?.();
  }

  if (!res.ok) throw new ApiError(res.status, await readMessage(res));
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}