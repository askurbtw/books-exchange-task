import { useEffect, useState } from 'react';
import { fetchIncoming, markRead, type IncomingRequest } from '../lib/exchange';
import { useNotifications } from '../auth/NotificationsContext';

export default function IncomingRequestsPage() {
  const { decrease } = useNotifications();
  const [items, setItems] = useState<IncomingRequest[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();

    fetchIncoming(ctrl.signal)
      .then(async (list) => {
        setItems(list);
        const ids = list.filter((r) => !r.readAt).map((r) => r.id);
        if (ids.length === 0) return;
        await markRead(ids);
        decrease(ids.length);
      })
      .catch((e) => {
        if (e instanceof DOMException && e.name === 'AbortError') return;
        setError(e instanceof Error ? e.message : 'Не вдалося завантажити запити');
      });

    return () => ctrl.abort();
  }, [decrease]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!items) return <p className="text-gray-500">Loading…</p>;
  if (items.length === 0) return <p className="text-gray-500">Запитів поки немає</p>;

  return (
    <ul className="space-y-3">
      {items.map((r) => (
        <li
          key={r.id}
          className={`rounded-lg border p-4 ${r.readAt ? 'bg-white' : 'border-amber-300 bg-amber-50'}`}
        >
          <p className="font-medium">
            {r.requester.name} ({r.requester.email}) хоче «{r.book.name}»
          </p>
          <p className="mt-1 text-sm text-gray-600">Пропонує:</p>
          <ul className="list-disc pl-5 text-sm">
            {r.offeredBooks.map(({ book }) => (
              <li key={book.id}>
                {book.name} — {book.author}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-gray-400">{new Date(r.createdAt).toLocaleString()}</p>
        </li>
      ))}
    </ul>
  );
}