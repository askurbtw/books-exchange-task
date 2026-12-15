import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { Pagination } from '../components/Pagination';
import {

    deleteAnyBook,
  deleteMyBook,
  fetchBooks,
  type Book,
  type BooksScope,
  type Paginated,
  type Sort,
} from '../lib/books';
import { AddBookForm } from '../components/AddBookForm';
import { useAuth } from '../auth/AuthContext';
import { useNotifications } from '../auth/NotificationsContext';

const MAX_LIMIT = 50;
type Result = { key: string; data: Paginated<Book> | null; error: string | null };
export function BooksPage({ scope }: { scope: BooksScope }) {
  const [params, setParams] = useSearchParams();
const [showForm, setShowForm] = useState(false);
  const page = Math.max(1, Number(params.get('page')) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number(params.get('limit')) || 12));
  const search = params.get('search') ?? '';
  const sort: Sort = params.get('sort') === 'desc' ? 'desc' : 'asc';

  const [searchInput, setSearchInput] = useState(search);
  const [limitInput, setLimitInput] = useState(String(limit));
  const [reloadKey, setReloadKey] = useState(0);
const [result, setResult] = useState<Result | null>(null);
const [actionError, setActionError] = useState<string | null>(null);
const { user } = useAuth();
const { unread } = useNotifications();
const requestKey = `${scope}|${page}|${limit}|${search}|${sort}|${reloadKey}`;
const settled = result?.key === requestKey;
const data = result?.data ?? null; // лишається попередня сторінка, поки вантажиться нова
const loading = !settled;
const error = (settled ? result.error : null) ?? actionError;
const canDelete = scope === 'mine' || user?.role === 'ADMIN';

  // оновлення параметрів URL; зміна фільтрів скидає сторінку на першу
  function update(patch: Record<string, string | null>, keepPage = false) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(patch)) {
          if (value === null || value === '') next.delete(key);
          else next.set(key, value);
        }
        if (!keepPage && !('page' in patch)) next.delete('page');
        return next;
      },
      { replace: true },
    );
  }

  useEffect(() => {
  const controller = new AbortController();

  fetchBooks(scope, { page, limit, search, sort }, controller.signal)
    .then((data) => {
      if (controller.signal.aborted) return;
      setResult({ key: requestKey, data, error: null });
    })
    .catch((err) => {
      if (controller.signal.aborted) return;
      const message = err instanceof Error ? err.message : 'Failed to load books';
      setResult((prev) => ({ key: requestKey, data: prev?.data ?? null, error: message }));
    });

  return () => controller.abort();
}, [scope, page, limit, search, sort, reloadKey, requestKey]);

  // якщо після видалення поточна сторінка зникла, переходимо на останню
  useEffect(() => {
    if (data && data.totalPages > 0 && page > data.totalPages) {
      update({ page: String(data.totalPages) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  function onLimitChange(value: string) {
    setLimitInput(value);
    const n = Number(value);
    if (Number.isInteger(n) && n >= 1 && n <= MAX_LIMIT) update({ limit: String(n) });
  }

 async function onDelete(book: Book) {
  if (!window.confirm(`Delete "${book.name}"?`)) return;
  setActionError(null);
  try {
    await (scope === 'mine' ? deleteMyBook(book.id) : deleteAnyBook(book.id));
    setReloadKey((k) => k + 1);
  } catch (err) {
    setActionError(err instanceof Error ? err.message : 'Failed to delete the book');
  }
}


  const inputClass =
    'rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200';

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
  <h1 className="text-2xl font-semibold">{scope === 'all' ? 'All books' : 'My books'}</h1>
  {scope === 'mine' && !showForm && (
    <button
      onClick={() => setShowForm(true)}
      className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
    >
      + Add book
    </button>
    
  )}
  <Link to="/me/requests" className="relative text-sm font-medium">
  Requests
  {unread > 0 && (
    <span className="absolute -right-3 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-xs text-white">
      {unread > 9 ? '9+' : unread}
    </span>
  )}
</Link>
  {user?.role === 'ADMIN' && (
  <Link
    to="/admin"
    className="rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-600"
  >
    Admin panel
  </Link>
)}
</div>

{showForm && (
  <AddBookForm
    onCancel={() => setShowForm(false)}
    onCreated={() => {
      setShowForm(false);
      setReloadKey((k) => k + 1);
    }}
  />
)}

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input
          type="search"
          placeholder="Search by name or author"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          maxLength={100}
          className={`${inputClass} w-64`}
        />
        <select
          value={sort}
          onChange={(e) => update({ sort: e.target.value })}
          className={inputClass}
          aria-label="Sort"
        >
          <option value="asc">A → Z</option>
          <option value="desc">Z → A</option>
        </select>
        <label className="flex items-center gap-2 text-sm text-gray-600">
          Per page
          <input
            type="number"
            min={1}
            max={MAX_LIMIT}
            value={limitInput}
            onChange={(e) => onLimitChange(e.target.value)}
            onBlur={() => setLimitInput(String(limit))}
            className={`${inputClass} w-20`}
          />
        </label>
        {data && <span className="ml-auto text-sm text-gray-500">{data.total} total</span>}
      </div>

      {error && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {loading && !data ? (
        <p className="text-gray-500">Loading…</p>
      ) : data && data.items.length === 0 ? (
        <p className="text-gray-500">{search ? 'Nothing found.' : 'No books yet.'}</p>
      ) : (
        <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${loading ? 'opacity-60' : ''}`}>
          {data?.items.map((book) => (
            <BookCard key={book.id} book={book} onDelete={canDelete ? onDelete : undefined} />
          ))}
        </div>
      )}

      {data && (
        <Pagination
          page={page}
          totalPages={data.totalPages}
          onChange={(p) => update({ page: String(p) })}
        />
      )}
    </div>
  );
}