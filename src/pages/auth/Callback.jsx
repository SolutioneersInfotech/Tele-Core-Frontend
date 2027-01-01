import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { clearSession, getAuthGeneration, handleOidcCallback } from '../../lib/auth';
import { teleCoreApi } from '../../lib/api';

const OidcCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    let establishedGeneration = null;
    (async () => {
      try {
        await handleOidcCallback(searchParams);
        establishedGeneration = getAuthGeneration();
        if (!active) return;
        await teleCoreApi.getMe();
        if (active && establishedGeneration === getAuthGeneration()) {
          navigate('/dashboard', { replace: true });
        }
      } catch (err) {
        if (establishedGeneration !== null && establishedGeneration === getAuthGeneration()) clearSession();
        if (active) {
          setError(err?.message || 'Authentication callback failed.');
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [searchParams, navigate]);

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-card border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-destructive font-semibold">
            <AlertCircle className="w-5 h-5" />
            <span>Sign-in Failed</span>
          </div>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Link
            to="/login"
            className="inline-block text-sm font-medium text-primary hover:underline"
          >
            Return to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="text-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
        <p className="text-sm text-muted-foreground">Completing secure sign-in...</p>
      </div>
    </div>
  );
};

export default OidcCallback;
