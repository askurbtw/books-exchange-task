import { createContext, useContext } from 'react';

export type NotificationsState = {
  unread: number;
  refresh: () => void;
  decrease: (by: number) => void;
};

export const NotificationsContext = createContext<NotificationsState | null>(null);

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error('useNotifications must be used inside <NotificationsProvider>');
  return ctx;
}