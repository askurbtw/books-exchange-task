import { useEffect, useState } from 'react';
import { createUser, updateUser, type ManagedUser, type UserInput } from '../lib/users';

type Props = { user: ManagedUser | null; onClose: () => void; onSaved: () => void };

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200';

export function UserFormModal({ user, onClose, onSaved }: Props) {
  const isEdit = user !== null;
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const values = { name: name.trim(), email: email.trim().toLowerCase() };
    try {
      if (isEdit) {
        const patch: Partial<UserInput> = {};
        if (values.name !== user.name) patch.name = values.name;
        if (values.email !== user.email) patch.email = values.email;
        if (password) patch.password = password;
        if (Object.keys(patch).length > 0) await updateUser(user.id, patch);
      } else {
        await createUser({ ...values, password });
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save the user');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <form
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl"
      >
        <h2 className="text-lg font-semibold">{isEdit ? 'Edit user' : 'Add user'}</h2>

        <label className="block text-sm">
          Name
          <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)}
            required minLength={2} maxLength={50} />
        </label>
        <label className="block text-sm">
          Email
          <input className={inputClass} type="email" value={email}
            onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="block text-sm">
          Password
          <input className={inputClass} type="password" value={password}
            onChange={(e) => setPassword(e.target.value)}
            required={!isEdit} minLength={8} maxLength={72} autoComplete="new-password"
            placeholder={isEdit ? 'Leave empty to keep the current one' : ''} />
        </label>

        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-100">
            Cancel
          </button>
          <button type="submit" disabled={submitting}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
            {submitting ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
}