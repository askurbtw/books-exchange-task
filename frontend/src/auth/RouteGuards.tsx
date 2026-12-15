import { Navigate, Outlet, useLocation, type Location } from 'react-router-dom';
import type { Role } from '../lib/api';
import { useAuth } from './AuthContext';

const Loader = () => <div className="grid min-h-screen place-items-center text-gray-500">Loading…</div>;

export function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <Loader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}

// /login і /register для вже залогіненого не потрібні
export function GuestRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <Loader />;
  if (user) {
    const from = (location.state as { from?: Location } | null)?.from?.pathname ?? '/';
    return <Navigate to={from} replace />;
  }
  return <Outlet />;
}