import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Phone, ShieldCheck, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import Button from '../../components/ui/Button';
import { getAuthConfig, getSession, startOidcLogin } from '../../lib/auth';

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
  const authConfig = getAuthConfig();

  useEffect(() => {
    if (getSession()) {
      navigate('/dashboard', { replace: true });
    }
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
        <title>Sign In — Tele-Core</title>
        <meta name="description" content="Sign in to Tele-Core using Solutioneers Auth Service (OIDC PKCE)." />
      </Helmet>

      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <Link to="/" className="inline-flex items-center justify-center w-14 h-14 bg-primary text-primary-foreground rounded-xl mb-4">
              <Phone className="w-7 h-7" />
            </Link>
            <h1 className="text-2xl font-semibold text-foreground">Sign in to Tele-Core</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Centralized authentication via Solutioneers Auth Service
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl shadow-sm p-6 space-y-5">
            {error && (
              <div role="alert" className="flex items-start gap-2.5 rounded-lg bg-destructive/10 border border-destructive/30 p-3 text-sm text-destructive">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="rounded-lg bg-muted/50 border border-border p-4 space-y-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-2 text-foreground font-medium text-sm">
                <ShieldCheck className="w-4 h-4 text-primary" />
                <span>OIDC Authorization Code + PKCE</span>
              </div>
              <p>Issuer: <code className="text-foreground">{authConfig.issuer}</code></p>
              <p>Client ID: <code className="text-foreground">{authConfig.clientId}</code></p>
            </div>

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
                  <span>Continue with Solutioneers ID</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>

            <div className="text-center text-xs text-muted-foreground">
              <Link to="/" className="hover:text-foreground underline">
                Back to Tele-Core overview
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
