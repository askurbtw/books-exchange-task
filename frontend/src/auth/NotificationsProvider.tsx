import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { fetchUnreadCount } from '../lib/exchange';
import { useAuth } from './AuthContext';
import { NotificationsContext, type NotificationsState } from './NotificationsContext';

const POLL_MS = 30_000;

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id;
  const [state, setState] = useState<{ userId: string; count: number } | null>(null);
  const [tick, setTick] = useState(0);

  const unread = userId && state?.userId === userId ? state.count : 0;

  const refresh = useCallback(() => setTick((t) => t + 1), []);
  const decrease = useCallback(
    (by: number) => setState((s) => (s ? { ...s, count: Math.max(0, s.count - by) } : s)),
    [],
  );

  useEffect(() => {
    if (!userId) return;
    const ctrl = new AbortController();

    const poll = () => {
      if (document.visibilityState !== 'visible') return;
      fetchUnreadCount(ctrl.signal)
        .then((r) => setState({ userId, count: r.count }))
        .catch(() => {}); // збої мережі й abort ігноруємо, спробуємо на наступному тіку
    };

    poll();
    const id = setInterval(poll, POLL_MS);
    document.addEventListener('visibilitychange', poll);

    return () => {
      ctrl.abort();
      clearInterval(id);
      document.removeEventListener('visibilitychange', poll);
    };
  }, [userId, tick]);

  const value = useMemo<NotificationsState>(
    () => ({ unread, refresh, decrease }),
    [unread, refresh, decrease],
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}