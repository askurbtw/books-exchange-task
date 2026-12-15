import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function AdminLayout() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-amber-200 bg-amber-50">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="rounded bg-amber-500 px-2 py-0.5 text-xs font-semibold uppercase text-white">
              Admin
            </span>
            <span className="font-semibold">Admin panel</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-gray-600">{user?.name}</span>
            <Link
              to="/books"
              className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-medium hover:bg-gray-100"
            >
              Exit admin
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}