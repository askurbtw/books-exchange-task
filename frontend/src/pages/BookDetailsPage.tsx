import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { deleteAnyBook, deleteMyBook, fetchBook, type BookDetails } from '../lib/books';
import { ExchangeModal } from '../components/ExchangeModal';

type Result = { id: string; book: BookDetails | null; error: string | null };

export function BookDetailsPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
    const [exchangeOpen, setExchangeOpen] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchBook(id, controller.signal)
      .then((book) => {
        if (!controller.signal.aborted) setResult({ id, book, error: null });
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setResult({ id, book: null, error: err instanceof Error ? err.message : 'Failed to load the book' });
      });
    return () => controller.abort();
  }, [id]);

  const settled = result?.id === id;
  const book = settled ? result.book : null;
  const error = (settled ? result.error : null) ?? actionError;

  const isOwner = !!book && user?.id === book.ownerId;
  const isAdmin = user?.role === 'ADMIN';

  async function onDelete() {
    if (!book || !window.confirm(`Delete "${book.name}"?`)) return;
    setActionError(null);
    try {
      await (isAdmin ? deleteAnyBook(book.id) : deleteMyBook(book.id));
      navigate(isOwner && !isAdmin ? '/me/books' : '/books', { replace: true });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete the book');
    }
  }

  if (!settled) return <p className="text-gray-500">Loading…</p>;

  return (
    <div>
      <Link to="/books" className="text-sm text-indigo-600 hover:underline">
        ← Back to books
      </Link>

      {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {book && (
        <div className="mt-4 grid gap-6 rounded-2xl border bg-white p-6 shadow-sm md:grid-cols-[320px_1fr]">
          {book.photoUrl && !imageFailed ? (
            <img
              src={book.photoUrl}
              alt={book.name}
              onError={() => setImageFailed(true)}
              className="h-80 w-full rounded-xl object-cover"
            />
          ) : (
            <div className="grid h-80 place-items-center rounded-xl bg-gray-100 text-6xl">📚</div>
          )}

          <div className="space-y-3">
            <h1 className="text-3xl font-semibold">{book.name}</h1>
            <p className="text-lg text-gray-600">{book.author}</p>
            <p className="text-sm text-gray-500">
              Owner: <span className="font-medium text-gray-700">{book.owner.name}</span>
              {isOwner && ' (you)'}
            </p>
            <p className="text-sm text-gray-500">Added {new Date(book.createdAt).toLocaleDateString()}</p>

            <div className="flex gap-3 pt-4">
              {!isOwner && (
  <button
    onClick={() => setExchangeOpen(true)}
    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
  >
    Request exchange
  </button>
)}
              {(isOwner || isAdmin) && (
                <button
                  onClick={onDelete}
                  className="rounded-lg border border-red-300 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      {book && exchangeOpen && <ExchangeModal book={book} onClose={() => setExchangeOpen(false)} />}
    </div>
  );
}