import { useState, type FormEvent } from 'react';
import { createBook, uploadPhoto } from '../lib/books';
import { Field } from './Field';

const MAX_FILE = 5 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function AddBookForm({ onCreated, onCancel }: { onCreated: () => void; onCancel: () => void }) {
  const [name, setName] = useState('');
  const [author, setAuthor] = useState('');
  const [mode, setMode] = useState<'url' | 'file'>('url');
  const [url, setUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function onFileChange(f: File | null) {
    setError(null);
    if (f && !TYPES.includes(f.type)) return setError('Only JPEG, PNG or WebP images are allowed');
    if (f && f.size > MAX_FILE) return setError('The image must be up to 5 MB');
    setFile(f);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      let photoUrl: string | undefined;
      if (mode === 'url' && url.trim()) photoUrl = url.trim();
      if (mode === 'file' && file) photoUrl = await uploadPhoto(file);

      await createBook({ name: name.trim(), author: author.trim(), photoUrl });
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add the book');
      setSubmitting(false);
    }
  }

  const tab = (active: boolean) =>
    `rounded-lg px-3 py-1.5 text-sm ${active ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`;

  return (
    <form onSubmit={onSubmit} className="mb-6 space-y-4 rounded-2xl border bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Add a book</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" required maxLength={150} value={name} onChange={(e) => setName(e.target.value)} />
        <Field label="Author" required maxLength={100} value={author} onChange={(e) => setAuthor(e.target.value)} />
      </div>

      <div>
        <div className="mb-2 flex items-center gap-1">
          <span className="mr-2 text-sm font-medium text-gray-700">Photo</span>
          <button type="button" className={tab(mode === 'url')} onClick={() => setMode('url')}>
            URL
          </button>
          <button type="button" className={tab(mode === 'file')} onClick={() => setMode('file')}>
            File
          </button>
        </div>
        {mode === 'url' ? (
          <input
            type="url"
            placeholder="https://example.com/cover.jpg"
            maxLength={2048}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
          />
        ) : (
          <input
            type="file"
            accept={TYPES.join(',')}
            onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
            className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-2 hover:file:bg-gray-200"
          />
        )}
        <p className="mt-1 text-xs text-gray-400">Optional. JPEG, PNG or WebP, up to 5 MB.</p>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <div className="flex gap-3">
        <button
          disabled={submitting}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? 'Adding…' : 'Add book'}
        </button>
        <button type="button" onClick={onCancel} className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-100">
          Cancel
        </button>
      </div>
    </form>
  );
}