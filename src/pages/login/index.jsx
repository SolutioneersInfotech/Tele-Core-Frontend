import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import Button from '../../components/ui/Button';
import { getSession, getValidAccessToken, startOidcLogin } from '../../lib/auth';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const reason = searchParams.get('reason');
  const initialError =
    location.state?.error ||
    (reason === 'session_expired' ? 'Your session has expired. Please sign in again.' : null);
  const [error, setError] = useState(initialError);

  useEffect(() => {
    let active = true;
    const session = getSession({ allowExpiredWithRefresh: true });
    if (session) {
      getValidAccessToken().then(token => { if (active && token) navigate('/dashboard', { replace: true }); });
    }
    return () => { active = false; };
  }, [navigate]);

  const handleOidcLogin = async () => {
    setError(null);
    setIsRedirecting(true);
    try {
      await startOidcLogin();
    } catch (err) {
      setError(err?.message || 'Failed to initiate OIDC login.');
      setIsRedirecting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Sign In — TeleAI</title>
        <meta name="description" content="Sign in to TeleAI using Secureflow by Solutioneers (OIDC PKCE)." />
      </Helmet>

      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <Link to="/" className="inline-flex items-center justify-center mb-4">
              <img src="/logo.svg" alt="TeleAI" className="w-16 h-16 rounded-full" />
            </Link>
            <h1 className="text-2xl font-semibold text-foreground">Sign in to TeleAI</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Centralized authentication via Secureflow by Solutioneers
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl shadow-sm p-6 space-y-5">
            {error && (
              <div role="alert" className="flex items-start gap-2.5 rounded-lg bg-destructive/10 border border-destructive/30 p-3 text-sm text-destructive">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <Button
              type="button"
              variant="default"
              size="lg"
              className="w-full gap-2"
              disabled={isRedirecting}
              onClick={handleOidcLogin}
            >
              {isRedirecting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Redirecting to Auth Service...</span>
                </>
              ) : (
                <>
                  <span>Continue with Secureflow by Solutioneers</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>

            <div className="text-center text-xs text-muted-foreground">
              <Link to="/" className="hover:text-foreground underline">
                Back to TeleAI overview
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
