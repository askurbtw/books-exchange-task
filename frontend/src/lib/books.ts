import { api } from './api';

export type Book = {
  id: string;
  name: string;
  author: string;
  photoUrl: string | null;
  ownerId: string;
  createdAt: string;
};

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type Sort = 'asc' | 'desc';
export type BooksQuery = { page: number; limit: number; search: string; sort: Sort };
export type BooksScope = 'all' | 'mine';

export function fetchBooks(scope: BooksScope, q: BooksQuery, signal?: AbortSignal) {
  const params = new URLSearchParams({
    page: String(q.page),
    limit: String(q.limit),
    sort: q.sort,
  });
  if (q.search) params.set('search', q.search);
  const base = scope === 'all' ? '/books' : '/me/books';
  return api<Paginated<Book>>(`${base}?${params}`, { signal });
}

export const deleteMyBook = (id: string) => api<void>(`/me/books/${id}`, { method: 'DELETE' });

export type BookDetails = Book & { owner: { id: string; name: string } };

export const fetchBook = (id: string, signal?: AbortSignal) =>
  api<BookDetails>(`/books/${id}`, { signal });


export const deleteAnyBook = (id: string) => api<void>(`/books/${id}`, { method: 'DELETE' });

export type MyBookOption = { id: string; name: string; author: string };

export const fetchAllMyBooks = (signal?: AbortSignal) =>
  api<MyBookOption[]>('/me/books/all', { signal });

export async function uploadPhoto(file: File): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  const { url } = await api<{ url: string }>('/me/books/photo', { method: 'POST', body: form });
  return url;
}

export const createBook = (data: { name: string; author: string; photoUrl?: string }) =>
  api<Book>('/me/books', { method: 'POST', body: data });

export const requestExchange = (bookId: string, offeredBookIds: string[]) =>
  api<void>('/exchange/requests', { method: 'POST', body: { bookId, offeredBookIds } });
