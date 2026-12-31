import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import Sidebar from '../../components/ui/Sidebar';
import Icon from '../../components/AppIcon';
import { teleCoreApi } from '../../lib/api';

const AnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [agents, setAgents] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [agentId, setAgentId] = useState('');
  const [campaignId, setCampaignId] = useState('');
  const [provider, setProvider] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [analyticsRes, agentsRes, campsRes] = await Promise.all([
        teleCoreApi.getAnalytics({
          dateFrom: dateFrom ? new Date(dateFrom).toISOString() : undefined,
          dateTo: dateTo ? new Date(`${dateTo}T23:59:59Z`).toISOString() : undefined,
          agentId: agentId || undefined,
          campaignId: campaignId || undefined,
          provider: provider || undefined,
        }),
        teleCoreApi.listAgents().catch(() => ({ items: [] })),
        teleCoreApi.listCampaigns({ limit: 100 }).catch(() => ({ items: [] })),
      ]);
      setData(analyticsRes);
      setAgents(agentsRes.items || []);
      setCampaigns(campsRes.items || []);
    } catch (err) {
      setError(err?.message || 'Failed to load analytics.');
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo, agentId, campaignId, provider]);

  useEffect(() => {
    load();
  }, [load]);

  const s = data?.summary || {};
  const costs = data?.costs || {};
  const sentimentRows = Object.entries(data?.sentimentDistribution || {}).map(([name, value]) => ({ name, value }));

  return (
    <div className="min-h-screen bg-background flex">
      <Helmet>
        <title>Analytics — TeleAI</title>
      </Helmet>
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Voice &amp; Conversion Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor answer rates, lead qualification, agent/campaign/provider performance, and separate estimated vs actual carrier costs.
          </p>
        </div>

        {/* Filters */}
        <div className="bg-card border border-border rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs text-muted-foreground mb-1">From Date</label>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground" />
          </div>
          <div>
            <label className="block text-xs text-muted-foreground mb-1">To Date</label>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground" />
          </div>
          <div>
            <label className="block text-xs text-muted-foreground mb-1">AI Agent</label>
            <select value={agentId} onChange={(e) => setAgentId(e.target.value)} className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground">
              <option value="">All agents</option>
              {agents.map((a) => <option key={a.agentId} value={a.agentId}>{a.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-muted-foreground mb-1">Campaign</label>
            <select value={campaignId} onChange={(e) => setCampaignId(e.target.value)} className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground">
              <option value="">All campaigns</option>
              {campaigns.map((c) => <option key={c.campaignId} value={c.campaignId}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-muted-foreground mb-1">Provider</label>
            <select value={provider} onChange={(e) => setProvider(e.target.value)} className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground">
              <option value="">All providers</option>
              {['twilio', 'plivo', 'exotel', 'browser'].map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>

        {error && (
          <div role="alert" className="rounded-lg bg-destructive/10 border border-destructive/30 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => <div key={n} className="h-24 rounded-xl bg-muted/40 animate-pulse border border-border" />)}
          </div>
        ) : (
          <>
            {/* KPI Summary */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Calls Attempted / Connected', value: `${s.callsAttempted ?? 0} / ${s.callsConnected ?? 0}` },
                { label: 'Answer Rate', value: s.answerRatePct != null ? `${s.answerRatePct}%` : 'N/A' },
                { label: 'Completion Rate', value: s.completionRatePct != null ? `${s.completionRatePct}%` : 'N/A' },
                { label: 'Avg Connected Duration', value: s.avgConnectedDurationSeconds != null ? `${s.avgConnectedDurationSeconds}s` : 'N/A' },
                { label: 'Qualified Leads', value: s.qualifiedLeads ?? 0 },
                { label: 'Qualification Rate', value: s.qualificationRatePct != null ? `${s.qualificationRatePct}%` : 'N/A' },
                { label: 'Est. Cost (USD)', value: `$${Number(costs.estimated?.total || 0).toFixed(2)}` },
                { label: 'Est. Cost / Qualified Lead', value: costs.estimated?.costPerQualifiedLead != null ? `$${costs.estimated.costPerQualifiedLead.toFixed(2)}` : 'N/A' },
              ].map((card) => (
                <div key={card.label} className="bg-card border border-border rounded-xl p-4">
                  <p className="text-xs text-muted-foreground">{card.label}</p>
                  <p className="text-xl font-semibold text-foreground mt-1">{card.value}</p>
                </div>
              ))}
            </div>

            {/* Separate Actual Carrier Costs */}
            <div className="bg-card border border-border rounded-xl p-4">
              <h2 className="text-sm font-semibold text-foreground mb-2">Actual Carrier Costs (Preserved Original Currencies)</h2>
              {costs.hasActualCarrierCosts ? (
                <div className="flex flex-wrap gap-3">
                  {Object.entries(costs.actualByCurrency || {}).map(([curr, amt]) => (
                    <div key={curr} className="px-3.5 py-2 rounded-lg bg-muted/40 border border-border text-xs">
                      <span className="font-semibold text-foreground">{curr} {Number(amt).toFixed(4)}</span>
                      <span className="text-muted-foreground ml-2">
                        (per connected: {costs.actualCostPerConnectedCallByCurrency?.[curr] ?? 'N/A'})
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No actual carrier cost records returned by telephony providers for the selected filter yet. Estimated USD figures above are kept strictly separate.
                </p>
              )}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-card border border-border rounded-xl p-5">
                <h2 className="text-sm font-semibold text-foreground mb-4">Daily Call Volume</h2>
                {(data?.dailyUsage || []).length === 0 ? (
                  <p className="text-xs text-muted-foreground py-12 text-center">No call activity in this range.</p>
                ) : (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data.dailyUsage}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Area type="monotone" dataKey="attempted" stroke="#0b6e6c" fill="#5ce1e6" fillOpacity={0.25} name="Attempted" />
                        <Area type="monotone" dataKey="connected" stroke="#0f766e" fill="#0b6e6c" fillOpacity={0.35} name="Connected" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="bg-card border border-border rounded-xl p-5">
                <h2 className="text-sm font-semibold text-foreground mb-4">Sentiment Distribution</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={sentimentRows}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#0b6e6c" radius={[6, 6, 0, 0]} name="Calls" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Breakdowns */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-card border border-border rounded-xl p-4 space-y-2">
                <h3 className="text-sm font-semibold text-foreground">Agent Performance</h3>
                {(data?.agentPerformance || []).length === 0 ? (
                  <p className="text-xs text-muted-foreground">No agent call data.</p>
                ) : (
                  data.agentPerformance.map((a) => (
                    <div key={a.agentId} className="flex justify-between text-xs py-1.5 border-b border-border last:border-0">
                      <span className="font-medium text-foreground truncate">{a.name}</span>
                      <span className="text-muted-foreground">{a.connected}/{a.attempted} conn · {a.qualified} qual</span>
                    </div>
                  ))
                )}
              </div>

              <div className="bg-card border border-border rounded-xl p-4 space-y-2">
                <h3 className="text-sm font-semibold text-foreground">Provider Performance</h3>
                {(data?.providerPerformance || []).length === 0 ? (
                  <p className="text-xs text-muted-foreground">No provider data.</p>
                ) : (
                  data.providerPerformance.map((p) => (
                    <div key={p.provider} className="flex justify-between text-xs py-1.5 border-b border-border last:border-0">
                      <span className="font-medium text-foreground capitalize">{p.provider}</span>
                      <span className="text-muted-foreground">{p.completed} done · {p.failed} failed</span>
                    </div>
                  ))
                )}
              </div>

              <div className="bg-card border border-border rounded-xl p-4 space-y-2">
                <h3 className="text-sm font-semibold text-foreground">Top Failure Reasons</h3>
                {(data?.failureReasons || []).length === 0 ? (
                  <div className="flex items-center gap-2 text-xs text-emerald-700 py-2">
                    <Icon name="CheckCircle2" size={14} />
                    <span>No call failures recorded.</span>
                  </div>
                ) : (
                  data.failureReasons.slice(0, 6).map((f) => (
                    <div key={f.reason} className="flex justify-between text-xs py-1.5 border-b border-border last:border-0">
                      <span className="text-foreground truncate">{f.reason}</span>
                      <span className="font-semibold text-destructive">{f.count}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default AnalyticsPage;
