import { api } from './api';
import type { Role, User } from './api';
import type { Paginated } from './books';

export type { Role };
export type ManagedUser = User;

export type UserInput = { email: string; name: string; password: string };

export function fetchUsers(
  params: { page: number; limit: number; search: string },
  signal?: AbortSignal,
) {
  const query = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
  });
  if (params.search) query.set('search', params.search);

  return api<Paginated<ManagedUser>>(`/users?${query}`, { signal });
}

export const createUser = (input: UserInput) =>
  api<ManagedUser>('/users', { method: 'POST', body: input });

export const updateUser = (id: string, patch: Partial<UserInput>) =>
  api<ManagedUser>(`/users/${id}`, { method: 'PATCH', body: patch });

export const deleteUser = (id: string) =>
  api<void>(`/users/${id}`, { method: 'DELETE' });