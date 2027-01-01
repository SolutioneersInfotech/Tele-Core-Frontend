import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, PhoneCall, Target, Clock, AlertCircle, ArrowRight, Loader2, ShieldCheck } from 'lucide-react';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import { teleCoreApi } from '../../lib/api';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [onboarding, setOnboarding] = useState(null);
  const [rangeDays, setRangeDays] = useState('30');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const dateFrom = rangeDays !== 'all'
          ? new Date(Date.now() - Number(rangeDays) * 86400000).toISOString()
          : undefined;
        const [data, analyticsData, onbData] = await Promise.all([
          teleCoreApi.getDashboardSummary(),
          teleCoreApi.getAnalytics({ dateFrom }).catch(() => null),
          teleCoreApi.getOnboarding().catch(() => null),
        ]);
        if (active) {
          setSummary(data);
          setAnalytics(analyticsData);
          setOnboarding(onbData);
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load dashboard summary.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [rangeDays]);

  const metrics = summary?.metrics || {};
  const usage = summary?.usage || {};
  const limits = usage.limits || {};
  const providers = summary?.providers || {};

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:ml-64 p-4 sm:p-6 pt-16 lg:pt-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Recent voice sessions, provider availability and usage.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Date range"
              value={rangeDays}
              onChange={(e) => setRangeDays(e.target.value)}
              className="rounded-lg border border-border bg-card px-3 py-2 text-xs text-foreground"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="all">All time</option>
            </select>
            <Link to="/analytics">
              <Button variant="outline" size="sm">Analytics</Button>
            </Link>
            <Link to="/campaigns">
              <Button variant="outline" size="sm">Campaigns</Button>
            </Link>
            <Link to="/start-call-campaign">
              <Button variant="default" className="gap-2">
                <Phone className="w-4 h-4" />
                <span>Phone call & setup</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>

        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* TC-13C Quick-Action Shortcuts */}
        <div className="flex flex-wrap gap-2 text-xs">
          <Link to="/agents" className="px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted font-medium">Create AI Agent</Link>
          <Link to="/start-call-campaign" className="px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted font-medium">Make Phone Call</Link>
          <Link to="/campaigns" className="px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted font-medium">Create Campaign</Link>
          <Link to="/call-history" className="px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted font-medium">Call History</Link>
          <Link to="/leads" className="px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted font-medium">Leads</Link>
          <Link to="/readiness" className="px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted font-medium">Configure Providers</Link>
        </div>

        {/* TC-13B Persistent Onboarding Checklist */}
        {onboarding && !onboarding.state?.dismissed && onboarding.progressPct < 100 && (
          <section className="bg-card border border-primary/30 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-foreground">Setup Checklist ({onboarding.progressPct}% complete)</h2>
                <p className="text-xs text-muted-foreground">Complete prerequisites below or continue the guided setup wizard.</p>
              </div>
              <div className="flex gap-2">
                <Link to="/onboarding"><Button size="sm">Continue Setup</Button></Link>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await teleCoreApi.updateOnboarding({ dismissed: true }).catch(() => {});
                    setOnboarding((prev) => (prev ? { ...prev, state: { ...prev.state, dismissed: true } } : prev));
                  }}
                >
                  Dismiss
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
              {(onboarding.checklist || []).map((item) => (
                <Link key={item.id} to={item.actionPath} className="flex items-center justify-between border border-border rounded-lg px-3 py-2 hover:bg-muted/50">
                  <span className={item.done ? 'line-through text-muted-foreground' : 'text-foreground font-medium'}>
                    {item.done ? '✓ ' : '○ '}{item.title}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {loading ? (
          <div className="bg-card border border-border rounded-xl p-12 text-center text-muted-foreground">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
            Loading live dashboard metrics...
          </div>
        ) : (
          <>
            {/* Real Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Calls', value: analytics?.summary?.callsAttempted ?? metrics.totalCalls ?? 0, icon: Phone },
                { label: 'Completed Calls', value: analytics?.summary?.callsCompleted ?? metrics.completedCalls ?? 0, icon: PhoneCall },
                { label: 'Qualified Leads', value: analytics?.summary?.qualifiedLeads ?? 0, icon: Target },
                { label: 'Avg Duration', value: `${analytics?.summary?.avgConnectedDurationSeconds ?? metrics.avgDurationSeconds ?? 0}s`, icon: Clock },
              ].map((card) => {
                const IconComp = card.icon;
                return (
                  <div key={card.label} className="bg-card border border-border rounded-xl p-5">
                    <div className="flex items-center justify-between text-muted-foreground text-xs font-medium">
                      <span>{card.label}</span>
                      <IconComp className="w-4 h-4 text-primary" />
                    </div>
                    <div className="text-2xl font-bold text-foreground mt-2">{card.value}</div>
                  </div>
                );
              })}
            </div>

            {/* Quotas & Provider Status */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-card border border-border rounded-xl p-5 space-y-3">
                <h2 className="font-semibold text-foreground flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  <span>Tenant Usage &amp; Quotas ({usage.periodKey || 'Current'})</span>
                </h2>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-3 rounded-lg bg-muted/40">
                    <div className="text-xs text-muted-foreground">Monthly Calls</div>
                    <div className="font-semibold text-foreground mt-0.5">
                      {usage.callsCount ?? 0} / {limits.maxMonthlyCallsPerTenant ?? '-'}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/40">
                    <div className="text-xs text-muted-foreground">Active Concurrency</div>
                    <div className="font-semibold text-foreground mt-0.5">
                      {usage.activeCallsCount ?? 0} / {limits.maxConcurrentCallsPerTenant ?? '-'}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/40">
                    <div className="text-xs text-muted-foreground">TTS Characters</div>
                    <div className="font-semibold text-foreground mt-0.5">
                      {(usage.ttsCharacters ?? 0).toLocaleString()}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/40">
                    <div className="text-xs text-muted-foreground">Est. Cost / Ceiling</div>
                    <div className="font-semibold text-foreground mt-0.5">
                      ${Number(usage.estimatedCostUsd ?? 0).toFixed(4)} / ${limits.maxMonthlyCostUsdPerTenant ?? '-'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-card border border-border rounded-xl p-5 space-y-3">
                <h2 className="font-semibold text-foreground">Provider Availability</h2>
                <div className="space-y-2 text-sm">
                  {[
                    { name: 'Google Cloud TTS (Default)', ok: providers.tts?.google?.configured },
                    { name: 'Sarvam AI Bulbul v4 Flash', ok: providers.tts?.sarvam?.configured },
                    { name: 'ElevenLabs TTS', ok: providers.tts?.elevenlabs?.configured, disabled: !providers.tts?.elevenlabs?.enabled },
                    ...['Twilio','Plivo','Exotel'].map(name => ({
                      name: 'Phone calls · ' + name,
                      ok: providers.telephony?.connected?.includes(name.toLowerCase()) ?? (name === 'Twilio' && providers.telephony?.twilioConfigured),
                    })),
                    { name: 'Gemini LLM', ok: providers.llm?.geminiConfigured },
                  ].map((p) => (
                    <div key={p.name} className="flex items-center justify-between py-1.5 border-b border-border last:border-0">
                      <span className="text-foreground">{p.name}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          p.disabled
                            ? 'bg-muted text-muted-foreground'
                            : p.ok
                              ? 'bg-emerald-500/10 text-emerald-600'
                              : 'bg-amber-500/10 text-amber-600'
                        }`}
                      >
                        {p.disabled ? 'Disabled' : p.ok ? 'Configured' : 'Unconfigured'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Sessions */}
            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-foreground">Recent Calls &amp; Sessions</h2>
                <Link to="/call-history" className="text-xs font-medium text-primary hover:underline">
                  View all history
                </Link>
              </div>
              {(summary?.recentCalls || []).length === 0 ? (
                <p className="text-sm text-muted-foreground py-4">
                  No calls recorded yet. Use the Phone call & setup workflow to initiate your first permitted call.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-border text-xs text-muted-foreground">
                        <th className="py-2 pr-4">Session ID</th>
                        <th className="py-2 pr-4">To</th>
                        <th className="py-2 pr-4">Status</th>
                        <th className="py-2 pr-4">Duration</th>
                        <th className="py-2 pr-4">Carrier cost</th>
                        <th className="py-2">Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.recentCalls.map((call) => (
                        <tr key={call.voiceSessionId} className="border-b border-border last:border-0">
                          <td className="py-2.5 pr-4 font-mono text-xs">{call.voiceSessionId.slice(0, 14)}...</td>
                          <td className="py-2.5 pr-4">{call.toNumber || 'Browser test'}</td>
                          <td className="py-2.5 pr-4">{call.callStatus}</td>
                          <td className="py-2.5 pr-4">{call.durationSeconds}s</td>
                          <td className="py-2.5 pr-4">{call.carrierCost ? [call.carrierCost.amount,call.carrierCost.currency || 'account units'].join(' ') : '—'}</td>
                          <td className="py-2.5 text-muted-foreground text-xs">
                            {new Date(call.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
