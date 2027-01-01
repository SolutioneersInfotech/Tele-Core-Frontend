import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import { teleCoreApi } from '../../lib/api';

const STATE_STYLES = {
  ready: 'bg-emerald-100 text-emerald-900',
  verification_pending: 'bg-amber-100 text-amber-900',
  configuration_required: 'bg-slate-100 text-slate-800',
  degraded: 'bg-orange-100 text-orange-900',
  failed: 'bg-red-100 text-red-900',
  disabled: 'bg-muted text-muted-foreground',
};

const ReadinessCenterPage = () => {
  const [tab, setTab] = useState('readiness');
  const [center, setCenter] = useState(null);
  const [guide, setGuide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiedUrl, setCopiedUrl] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [g, c] = await Promise.all([
        teleCoreApi.getTelephonyProvidersGuide().catch((err) => ({ _err: err?.message || 'Telephony guide unavailable.' })),
        teleCoreApi.getReadinessCenter().catch((err) => ({ _err: err?.message || 'Readiness Center requires Administrator privileges.' })),
      ]);
      const errs = [];
      if (g?._err) {
        setGuide(null);
        errs.push(g._err);
      } else {
        setGuide(g);
      }
      if (c?._err) {
        setCenter(null);
        errs.push(c._err);
      } else {
        setCenter(c);
      }
      if (errs.length > 0) setError(errs.join(' • '));
    } catch (err) {
      setError(err?.message || 'Failed to load readiness data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const copyUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Helmet><title>Readiness Center &amp; Telephony Setup — TeleAI</title></Helmet>
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Readiness Center &amp; Telephony Setup</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Honest operational status across all 17 platform subsystems plus Twilio, Plivo, and Exotel setup guides with copyable webhook URLs.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>Refresh Checks</Button>
        </div>

        <div className="flex gap-2 border-b border-border pb-2">
          <button type="button" onClick={() => setTab('readiness')} className={`px-3 py-1.5 rounded-lg text-sm font-medium ${tab === 'readiness' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
            Readiness Center ({center?.totalChecks || 17})
          </button>
          <button type="button" onClick={() => setTab('telephony')} className={`px-3 py-1.5 rounded-lg text-sm font-medium ${tab === 'telephony' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
            Telephony Comparison &amp; Webhooks
          </button>
        </div>

        {error && <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm">{error}</div>}

        {loading ? (
          <div className="h-40 bg-muted animate-pulse rounded-xl" />
        ) : tab === 'readiness' && center ? (
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-muted/60 text-xs text-muted-foreground">{center.notice}</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {center.items.map((item) => (
                <div key={item.id} className="bg-card border border-border rounded-xl p-4 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-semibold text-sm text-foreground">{item.label}</h2>
                      <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${STATE_STYLES[item.state] || 'bg-muted'}`}>
                        {item.state.replaceAll('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{item.explanation}</p>
                    <div className="text-[11px] text-muted-foreground">
                      Required: {(item.requiredConfig || []).join(', ')}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
                    <span className="text-muted-foreground">
                      {item.lastVerifiedAt ? `Checked ${new Date(item.lastVerifiedAt).toLocaleTimeString()}` : 'Live verification pending'}
                    </span>
                    <Link to={item.actionPath} className="text-primary font-medium hover:underline">Open Settings →</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {(guide?.providers || []).map((p) => (
              <section key={p.id} className="bg-card border border-border rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                      {p.name}
                      {p.recommended && <span className="text-[11px] px-2 py-0.5 rounded-full bg-primary/10 text-primary">Recommended</span>}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">{p.estimatedCostHint}</p>
                  </div>
                  <div className="flex gap-2">
                    <a href={p.signupUrl} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-lg border border-border text-xs hover:bg-muted">
                      Create Account ↗
                    </a>
                    <Link to="/start-call-campaign" className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs">
                      Connect Credentials
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <div><strong>Required Credentials:</strong> {p.requiredCredentials.join(', ')}</div>
                    <div><strong>Number Requirements:</strong> {p.numberRequirements}</div>
                    <div><strong>Geography &amp; India Notes:</strong> {p.geographicNotes}</div>
                    <div><strong>Trial Limitations:</strong> {p.trialLimitations}</div>
                    <div className="text-amber-800"><strong>Limitations:</strong> {p.knownLimitations}</div>
                  </div>
                  <div className="space-y-2">
                    <div className="font-semibold text-foreground">Copyable Webhook Callback URLs</div>
                    {Object.entries(p.callbackUrls || {}).map(([key, url]) => (
                      <div key={key} className="flex items-center justify-between gap-2 bg-muted/60 px-2.5 py-1.5 rounded-lg">
                        <div className="truncate">
                          <span className="font-medium">{key}: </span>
                          <code className="text-[11px]">{url}</code>
                        </div>
                        <button type="button" onClick={() => copyUrl(url)} className="text-primary font-medium shrink-0">
                          {copiedUrl === url ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default ReadinessCenterPage;
