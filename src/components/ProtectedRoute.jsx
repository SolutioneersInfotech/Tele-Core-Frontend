import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getSession, getValidAccessToken } from '../lib/auth';

const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const [version, setVersion] = useState(0);
  const session = getSession({ allowExpiredWithRefresh: true });
  const valid = Boolean(session?.accessToken && (!session.expiresAt || session.expiresAt > Date.now() + (session.refreshToken ? 0 : 30_000)));

  useEffect(() => {
    const changed = () => setVersion(v => v + 1);
    const restored = () => changed();
    window.addEventListener('telecore:session-change', changed);
    window.addEventListener('pageshow', restored);
    // Child effects can invalidate the session before this listener is installed.
    changed();
    return () => {
      window.removeEventListener('telecore:session-change', changed);
      window.removeEventListener('pageshow', restored);
    };
  }, []);

  useEffect(() => {
    if (!session || valid) return;
    let active = true;
    getValidAccessToken().then(() => { if (active) setVersion(v => v + 1); });
    return () => { active = false; };
  }, [session?.accessToken, valid, version]);

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (!valid) {
    return <div role="status" className="min-h-screen flex items-center justify-center">Restoring secure session…</div>;
  }
  return children;
};

export default ProtectedRoute;
