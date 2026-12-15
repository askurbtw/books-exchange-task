import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Pagination } from '../components/Pagination';
import { UserFormModal } from '../components/UserFormModal';
import { deleteUser, fetchUsers, type ManagedUser } from '../lib/users';
import type { Paginated } from '../lib/books';

const LIMIT = 10;
type Result = { key: string; data: Paginated<ManagedUser> | null; error: string | null };

export function AdminUsersPage() {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const search = params.get('search') ?? '';

  const [searchInput, setSearchInput] = useState(search);
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [editing, setEditing] = useState<ManagedUser | 'new' | null>(null);

  const requestKey = `${page}|${search}|${reloadKey}`;
  const settled = result?.key === requestKey;
  const data = result?.data ?? null;
  const loading = !settled;
  const error = (settled ? result.error : null) ?? actionError;

  function update(patch: Record<string, string | null>) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(patch)) {
          if (value === null || value === '') next.delete(key);
          else next.set(key, value);
        }
        if (!('page' in patch)) next.delete('page');
        return next;
      },
      { replace: true },
    );
  }

  useEffect(() => {
    const controller = new AbortController();
    fetchUsers({ page, limit: LIMIT, search }, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ key: requestKey, data, error: null });
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        const message = err instanceof Error ? err.message : 'Failed to load users';
        setResult((prev) => ({ key: requestKey, data: prev?.data ?? null, error: message }));
      });
    return () => controller.abort();
  }, [page, search, requestKey]);

  // debounce пошуку
  useEffect(() => {
    const timer = setTimeout(() => {
      const value = searchInput.trim();
      if (value !== search) update({ search: value });
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  // після видалення останнього елемента сторінки переходимо на останню наявну
  useEffect(() => {
    if (data && data.totalPages > 0 && page > data.totalPages) {
      update({ page: String(data.totalPages) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  async function onDelete(user: ManagedUser) {
    if (!window.confirm(`Delete user "${user.name}" and all their books?`)) return;
    setActionError(null);
    try {
      await deleteUser(user.id);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete the user');
    }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Users</h1>
        <button
          onClick={() => setEditing('new')}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          + Add user
        </button>
      </div>

      <div className="mb-4 flex items-center gap-3">
        <input
          type="search"
          placeholder="Search by name or email"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          maxLength={100}
          className="w-72 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        {data && <span className="ml-auto text-sm text-gray-500">{data.total} total</span>}
      </div>

      {error && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {loading && !data ? (
        <p className="text-gray-500">Loading…</p>
      ) : data && data.items.length === 0 ? (
        <p className="text-gray-500">{search ? 'Nothing found.' : 'No users yet.'}</p>
      ) : (
        <div className={`overflow-x-auto rounded-xl border border-gray-200 bg-white ${loading ? 'opacity-60' : ''}`}>
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data?.items.map((user) => (
                <tr key={user.id}>
                  <td className="px-4 py-3">{user.name}</td>
                  <td className="px-4 py-3 text-gray-600">{user.email}</td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="space-x-2 px-4 py-3 text-right">
                    <button onClick={() => setEditing(user)} className="text-indigo-600 hover:underline">
                      Edit
                    </button>
                    <button onClick={() => onDelete(user)} className="text-red-600 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && (
        <Pagination page={page} totalPages={data.totalPages} onChange={(p) => update({ page: String(p) })} />
      )}

      {editing !== null && (
        <UserFormModal
          user={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            setReloadKey((k) => k + 1);
          }}
        />
      )}
    </div>
  );
}