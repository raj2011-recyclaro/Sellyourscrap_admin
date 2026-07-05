import React, { useCallback, useRef, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { createRequest, authApi, ApiError } from './lib/api';
import { clearSession, loadSession, saveSession, updateSessionUser } from './lib/session';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import PickupsPage from './pages/PickupsPage';
import PickupDetailPage from './pages/PickupDetailPage';
import BuyersPage from './pages/BuyersPage';
import UsersPage from './pages/UsersPage';
import Layout from './components/Layout';

const ProtectedRoute = ({ session, children }) => {
  if (!session?.accessToken || session?.user?.userType !== 'admin') {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export default function App() {
  const navigate = useNavigate();
  const [session, setSession] = useState(() => loadSession());
  const sessionRef = useRef(session);

  const setSessionState = (next) => {
    sessionRef.current = next;
    setSession(next);
  };

  const handleLogout = useCallback(() => {
    clearSession();
    setSessionState(null);
    navigate('/login', { replace: true });
  }, [navigate]);

  const onRefreshed = useCallback((accessToken, refreshToken) => {
    const next = { ...sessionRef.current, accessToken, refreshToken };
    saveSession(accessToken, refreshToken, sessionRef.current?.user);
    setSessionState(next);
  }, []);

  const request = useCallback(
    createRequest(
      () => sessionRef.current,
      onRefreshed,
      handleLogout,
    ),
    [onRefreshed, handleLogout],
  );

  const handleLoginSuccess = (accessToken, refreshToken, user) => {
    saveSession(accessToken, refreshToken, user);
    setSessionState({ accessToken, refreshToken, user });
    navigate('/dashboard', { replace: true });
  };

  const handleUserUpdate = (user) => {
    updateSessionUser(user);
    setSessionState({ ...sessionRef.current, user });
  };

  return (
    <Routes>
      <Route
        path="/login"
        element={
          session?.user?.userType === 'admin'
            ? <Navigate to="/dashboard" replace />
            : <LoginPage onSuccess={handleLoginSuccess} />
        }
      />

      <Route
        path="/"
        element={
          <ProtectedRoute session={session}>
            <Layout session={session} onLogout={handleLogout}>
              <Navigate to="/dashboard" replace />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute session={session}>
            <Layout session={session} onLogout={handleLogout}>
              <DashboardPage request={request} />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/pickups"
        element={
          <ProtectedRoute session={session}>
            <Layout session={session} onLogout={handleLogout}>
              <PickupsPage request={request} />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/pickups/:id"
        element={
          <ProtectedRoute session={session}>
            <Layout session={session} onLogout={handleLogout}>
              <PickupDetailPage request={request} session={session} />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/buyers"
        element={
          <ProtectedRoute session={session}>
            <Layout session={session} onLogout={handleLogout}>
              <BuyersPage request={request} />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/users"
        element={
          <ProtectedRoute session={session}>
            <Layout session={session} onLogout={handleLogout}>
              <UsersPage request={request} />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to={session?.user?.userType === 'admin' ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}
