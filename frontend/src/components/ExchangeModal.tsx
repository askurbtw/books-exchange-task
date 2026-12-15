import { useEffect, useState } from 'react';
import { ApiError } from '../lib/api';
import { fetchAllMyBooks, requestExchange, type BookDetails, type MyBookOption } from '../lib/books';
import { Modal } from './Modal';

type Loaded = { books: MyBookOption[]; error: string | null };

export function ExchangeModal({ book, onClose }: { book: BookDetails; onClose: () => void }) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchAllMyBooks(controller.signal)
      .then((books) => !controller.signal.aborted && setLoaded({ books, error: null }))
      .catch((err) => {
        if (controller.signal.aborted) return;
        setLoaded({ books: [], error: err instanceof Error ? err.message : 'Failed to load your books' });
      });
    return () => controller.abort();
  }, []);

  const books = loaded?.books ?? [];
  const allSelected = books.length > 0 && selected.size === books.length;

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(books.map((b) => b.id)));
  }

  async function onSubmit() {
    setError(null);
    setSubmitting(true);
    try {
      await requestExchange(book.id, [...selected]);
      setDone(true);
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 409
          ? 'You have already requested an exchange for this book'
          : err instanceof Error
            ? err.message
            : 'Failed to send the request',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal title={`Exchange for "${book.name}"`} onClose={onClose}>
      {done ? (
        <div className="space-y-4">
          <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
            Request sent to {book.owner.name}.
          </p>
          <button onClick={onClose} className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-100">
            Close
          </button>
        </div>
      ) : !loaded ? (
        <p className="text-gray-500">Loading…</p>
      ) : loaded.error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{loaded.error}</p>
      ) : books.length === 0 ? (
        <p className="text-sm text-gray-600">Add at least one of your own books before requesting an exchange.</p>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Choose the books you offer in exchange.</p>

          <label className="flex items-center gap-2 border-b pb-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={allSelected}
              ref={(el) => {
                if (el) el.indeterminate = selected.size > 0 && !allSelected;
              }}
              onChange={toggleAll}
            />
            Select all ({books.length})
          </label>

          <ul className="max-h-64 space-y-2 overflow-y-auto">
            {books.map((b) => (
              <li key={b.id}>
                <label className="flex items-start gap-2 text-sm">
                  <input type="checkbox" className="mt-1" checked={selected.has(b.id)} onChange={() => toggle(b.id)} />
                  <span>
                    {b.name} <span className="text-gray-500">— {b.author}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>

          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

          <div className="flex gap-3">
            <button
              onClick={onSubmit}
              disabled={selected.size === 0 || submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Sending…' : `Send request (${selected.size})`}
            </button>
            <button onClick={onClose} className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-100">
              Cancel
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}