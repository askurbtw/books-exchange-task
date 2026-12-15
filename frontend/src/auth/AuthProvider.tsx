import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, refreshSession, setAccessToken, setAuthLostHandler, type Session, type User } from '../lib/api';
import { AuthContext, type AuthState } from './AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // відновлення сесії при завантаженні сторінки
  useEffect(() => {
    let cancelled = false;
    refreshSession().then((session) => {
      if (cancelled) return;
      setUser(session?.user ?? null);
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // якщо refresh не вдався посеред роботи, скидаємо стан
  useEffect(() => {
    setAuthLostHandler(() => {
      setAccessToken(null);
      setUser(null);
    });
    return () => setAuthLostHandler(null);
  }, []);

  const startSession = useCallback((session: Session) => {
    setAccessToken(session.accessToken);
    setUser(session.user);
  }, []);

  const login = useCallback<AuthState['login']>(
    async (email, password) => {
      startSession(await api<Session>('/auth/login', { method: 'POST', body: { email, password }, auth: false }));
    },
    [startSession],
  );

  const register = useCallback<AuthState['register']>(
    async (name, email, password) => {
      startSession(
        await api<Session>('/auth/register', { method: 'POST', body: { name, email, password }, auth: false }),
      );
    },
    [startSession],
  );

  const logout = useCallback<AuthState['logout']>(async () => {
    try {
      await api<void>('/auth/logout', { method: 'POST' });
    } catch {
      // токен міг уже протухнути, локально виходимо в будь-якому разі
    }
    setAccessToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isLoading, login, register, logout }),
    [user, isLoading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}