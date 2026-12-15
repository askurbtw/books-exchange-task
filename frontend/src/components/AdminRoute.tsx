import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function AdminRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <p className="p-6 text-gray-500">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'ADMIN') return <Navigate to="/books" replace />;
  return <Outlet />;
}