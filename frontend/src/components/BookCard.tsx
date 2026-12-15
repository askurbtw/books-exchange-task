import { Link } from 'react-router-dom';
import type { Book } from '../lib/books';

type Props = { book: Book; onDelete?: (book: Book) => void };

export function BookCard({ book, onDelete }: Props) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm">
      <Link to={`/books/${book.id}`} className="block">
        {book.photoUrl ? (
          <img src={book.photoUrl} alt={book.name} loading="lazy" className="h-48 w-full object-cover" />
        ) : (
          <div className="grid h-48 place-items-center bg-gray-100 text-4xl">📚</div>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <Link to={`/books/${book.id}`} className="font-medium hover:text-indigo-600">
          {book.name}
        </Link>
        <p className="text-sm text-gray-500">{book.author}</p>
        {onDelete && (
          <button
            onClick={() => onDelete(book)}
            className="mt-auto self-start pt-3 text-sm text-red-600 hover:underline"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}