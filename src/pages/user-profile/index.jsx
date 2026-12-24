import React, { useEffect, useState } from 'react';
import { User, LogOut, ShieldCheck, Loader2, AlertCircle } from 'lucide-react';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import { teleCoreApi } from '../../lib/api';
import { logout } from '../../lib/auth';

const UserProfile = () => {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await teleCoreApi.getMe();
        if (active) setMe(data);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load account session.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:ml-64 p-4 sm:p-6 pt-16 lg:pt-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Account &amp; Session</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Centralized identity &amp; tenant context from Secureflow by Solutioneers.
            </p>
          </div>
          <Button variant="outline" onClick={logout} className="gap-2">
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </Button>
        </div>

        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="bg-card border border-border rounded-xl p-10 text-center text-muted-foreground">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
            Loading identity...
          </div>
        ) : me ? (
          <div className="bg-card border border-border rounded-xl p-6 max-w-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                <User className="w-6 h-6" />
              </div>
              <div>
                <div className="font-semibold text-foreground">{me.email || me.userId}</div>
                <div className="text-xs text-muted-foreground">Application: {me.appId} &bull; Tenant: {me.orgId || 'Personal / Default'}</div>
              </div>
            </div>
            <div className="border-t border-border pt-4 space-y-2 text-sm">
              <div className="flex items-center gap-2 text-foreground font-medium">
                <ShieldCheck className="w-4 h-4 text-primary" />
                <span>Verified Claims</span>
              </div>
              <div>User ID: <code className="text-xs">{me.userId}</code></div>
              <div>Client ID: <code className="text-xs">{me.clientId}</code></div>
              <div>Roles: <code className="text-xs">{(me.roles || []).join(', ') || 'none'}</code></div>
              <div>Permissions: <code className="text-xs">{(me.permissions || []).join(', ') || 'none'}</code></div>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
};

export default UserProfile;
