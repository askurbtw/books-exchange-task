import { useAuth } from '../auth/AuthContext';

export function HomePage() {
  const { user, logout } = useAuth();
  return (
    <div className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Hello, {user?.name}</h1>
      <p className="text-gray-600">
        {user?.email} · {user?.role}
      </p>
      <button onClick={logout} className="rounded-lg border px-4 py-2 hover:bg-gray-100">
        Log out
      </button>
    </div>
  );
}