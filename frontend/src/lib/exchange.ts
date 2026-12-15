import { api } from './api';

type BookRef = { id: string; name: string; author: string };

export type IncomingRequest = {
  id: string;
  createdAt: string;
  readAt: string | null;
  book: BookRef;
  requester: { id: string; name: string; email: string };
  offeredBooks: { book: BookRef }[];
};

export const fetchUnreadCount = (signal?: AbortSignal) =>
  api<{ count: number }>('/exchange/requests/incoming/unread-count', { signal });

export const fetchIncoming = (signal?: AbortSignal) =>
  api<IncomingRequest[]>('/exchange/requests/incoming', { signal });

export const markRead = (ids: string[]) =>
  api<void>('/exchange/requests/incoming/read', { method: 'POST', body: { ids } });