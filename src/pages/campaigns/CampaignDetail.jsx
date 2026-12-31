import React, { useState, useEffect, useCallback } from 'react';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import { teleCoreApi } from '../../lib/api';

const STATUS_BADGE = {
  draft: 'bg-muted text-muted-foreground',
  scheduled: 'bg-blue-500/10 text-blue-700',
  running: 'bg-primary/15 text-primary',
  paused: 'bg-amber-500/15 text-amber-700',
  completed: 'bg-emerald-500/15 text-emerald-700',
  cancelled: 'bg-muted text-muted-foreground',
  failed: 'bg-destructive/15 text-destructive',
  ambiguous: 'bg-amber-500/20 text-amber-800',
  opted_out: 'bg-destructive/10 text-destructive',
  skipped: 'bg-muted text-muted-foreground',
  calling: 'bg-primary/15 text-primary',
  queued: 'bg-blue-500/10 text-blue-700',
  retry_scheduled: 'bg-amber-500/10 text-amber-700',
  pending: 'bg-muted text-muted-foreground',
};

const CampaignDetail = ({ campaignId, onBack, onChanged }) => {
  const [campaign, setCampaign] = useState(null);
  const [recipients, setRecipients] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState(false);
  const [error, setError] = useState(null);

  const loadDetail = useCallback(async () => {
    try {
      const [camp, recs] = await Promise.all([
        teleCoreApi.getCampaign(campaignId),
        teleCoreApi.listCampaignRecipients(campaignId, {
          status: statusFilter || undefined,
          search: search.trim() || undefined,
          limit: 100,
        }),
      ]);
      setCampaign(camp);
      setRecipients(recs.items || []);
      setError(null);
    } catch (err) {
      setError(err?.message || 'Failed to load campaign details.');
    } finally {
      setLoading(false);
    }
  }, [campaignId, statusFilter, search]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  // Bounded live polling while campaign is running or scheduled
  useEffect(() => {
    if (!campaign || !['running', 'scheduled'].includes(campaign.status)) return undefined;
    const id = setInterval(loadDetail, 5000);
    return () => clearInterval(id);
  }, [campaign?.status, loadDetail]);

  const runAction = async (fn) => {
    setActionBusy(true);
    setError(null);
    try {
      await fn();
      await loadDetail();
      onChanged?.();
    } catch (err) {
      setError(err?.message || 'Campaign action failed.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      const csv = await teleCoreApi.exportCampaignCsv(campaignId);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `campaign-${campaignId}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err?.message || 'Failed to export CSV.');
    }
  };

  if (loading && !campaign) {
    return <div className="p-8 text-sm text-muted-foreground">Loading campaign...</div>;
  }

  if (!campaign) {
    return (
      <div className="p-6 space-y-3">
        <p className="text-sm text-destructive">{error || 'Campaign not found.'}</p>
        <Button variant="outline" onClick={onBack}>Back to Campaigns</Button>
      </div>
    );
  }

  const m = campaign.metrics || {};
  const total = m.totalRecipients || 0;
  const doneCount = (m.completed || 0) + (m.failed || 0) + (m.skipped || 0) + (m.optedOut || 0) + (m.cancelled || 0);
  const progressPct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={onBack}>
            <Icon name="ArrowLeft" size={16} />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold text-foreground">{campaign.name}</h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_BADGE[campaign.status] || ''}`}>
                {campaign.status}
              </span>
              {campaign.dryRun && (
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-sky-500/10 text-sky-700">
                  Dry-Run
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Agent: {campaign.agentSnapshot?.name || '—'} {campaign.agentVersion ? `(v${campaign.agentVersion})` : ''} · Timezone: {campaign.schedule?.timezone || 'Asia/Kolkata'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['draft', 'scheduled'].includes(campaign.status) && (
            <Button size="sm" disabled={actionBusy} onClick={() => runAction(() => teleCoreApi.startCampaign(campaignId))}>
              Start
            </Button>
          )}
          {['running', 'scheduled'].includes(campaign.status) && (
            <Button size="sm" variant="outline" disabled={actionBusy} onClick={() => runAction(() => teleCoreApi.pauseCampaign(campaignId))}>
              Pause
            </Button>
          )}
          {campaign.status === 'paused' && (
            <Button size="sm" disabled={actionBusy} onClick={() => runAction(() => teleCoreApi.resumeCampaign(campaignId))}>
              Resume
            </Button>
          )}
          {!['completed', 'cancelled'].includes(campaign.status) && (
            <Button size="sm" variant="outline" disabled={actionBusy} onClick={() => runAction(() => teleCoreApi.cancelCampaign(campaignId))}>
              Cancel
            </Button>
          )}
          <Button size="sm" variant="outline" disabled={actionBusy} onClick={() => runAction(() => teleCoreApi.duplicateCampaign(campaignId))}>
            Duplicate
          </Button>
          <Button size="sm" variant="outline" onClick={handleExportCsv}>
            Export CSV
          </Button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-lg bg-destructive/10 border border-destructive/30 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Progress & Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {[
          { label: 'Total', value: total },
          { label: 'Completed', value: m.completed || 0 },
          { label: 'In Progress', value: (m.calling || 0) + (m.queued || 0) },
          { label: 'Retry / Ambiguous', value: (m.retryScheduled || 0) + (m.ambiguous || 0) },
          { label: 'Skipped / Opt-Out', value: (m.skipped || 0) + (m.optedOut || 0) },
          { label: 'Est. Spend', value: `$${Number(m.estimatedSpendUsd || 0).toFixed(2)}` },
        ].map((card) => (
          <div key={card.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{card.label}</p>
            <p className="text-lg font-semibold text-foreground mt-1">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-4 space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Campaign Progress</span>
          <span>{progressPct}% ({doneCount}/{total})</span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <div className="h-full bg-primary transition-all" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {/* Preflight Checklist */}
      {campaign.preflight?.checks && (
        <div className="bg-card border border-border rounded-xl p-4 space-y-2">
          <h2 className="text-sm font-semibold text-foreground">Preflight Readiness Checklist</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {campaign.preflight.checks.map((c) => (
              <div key={c.id} className="flex items-start gap-2 text-xs p-2 rounded-lg bg-muted/30">
                <Icon name={c.ok ? 'CheckCircle2' : 'AlertTriangle'} size={15} className={c.ok ? 'text-emerald-600 mt-0.5' : 'text-amber-600 mt-0.5'} />
                <div>
                  <p className="font-medium text-foreground">{c.label}</p>
                  <p className="text-muted-foreground">{c.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recipients Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-foreground">Recipient Outcomes</h2>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Search name or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-foreground"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground"
            >
              <option value="">All statuses</option>
              {['pending', 'queued', 'calling', 'retry_scheduled', 'ambiguous', 'completed', 'failed', 'skipped', 'opted_out', 'cancelled'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs text-muted-foreground text-left">
              <tr>
                <th className="px-4 py-2.5">Recipient</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Attempts</th>
                <th className="px-4 py-2.5">Outcome / Reason</th>
                <th className="px-4 py-2.5">Duration</th>
                <th className="px-4 py-2.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recipients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-xs text-muted-foreground">
                    No recipients match the current filter.
                  </td>
                </tr>
              ) : (
                recipients.map((r) => (
                  <tr key={r.recipientId} className="hover:bg-muted/20">
                    <td className="px-4 py-2.5">
                      <p className="font-medium text-foreground">{r.name}</p>
                      <p className="text-xs text-muted-foreground">{r.phone}</p>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[r.status] || ''}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-foreground">{r.attemptsCount}</td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground">
                      {r.outcome || r.skipReason || r.lastError || '—'}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-foreground">{r.durationSeconds || 0}s</td>
                    <td className="px-4 py-2.5">
                      {r.status === 'ambiguous' && (
                        <div className="flex gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => runAction(() => teleCoreApi.reconcileCampaignRecipient(campaignId, r.recipientId, 'completed'))}
                          >
                            Mark Done
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => runAction(() => teleCoreApi.reconcileCampaignRecipient(campaignId, r.recipientId, 'retry'))}
                          >
                            Allow Retry
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CampaignDetail;
