import { Navigate, Route, Routes } from 'react-router-dom';
import { GuestRoute, ProtectedRoute } from './auth/RouteGuards';
import { Layout } from './components/Layout';
import { BooksPage } from './pages/BooksPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { BookDetailsPage } from './pages/BookDetailsPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import IncomingRequestsPage from './pages/IncomingRequests';

export default function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/books" replace />} />
          <Route path="/books" element={<BooksPage key="all" scope="all" />} />
          <Route path="/me/books" element={<BooksPage key="mine" scope="mine" />} />
          <Route path="/me/requests" element={<IncomingRequestsPage />} />
          <Route path="/books/:id" element={<BookDetailsPage />} />

          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminUsersPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}