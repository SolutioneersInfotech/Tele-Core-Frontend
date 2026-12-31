import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import Sidebar from '../../components/ui/Sidebar';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import { teleCoreApi } from '../../lib/api';
import CampaignWizard from './CampaignWizard';
import CampaignDetail from './CampaignDetail';

const STATUS_BADGE = {
  draft: 'bg-muted text-muted-foreground',
  scheduled: 'bg-blue-500/10 text-blue-700',
  running: 'bg-primary/15 text-primary',
  paused: 'bg-amber-500/15 text-amber-700',
  completed: 'bg-emerald-500/15 text-emerald-700',
  cancelled: 'bg-muted text-muted-foreground',
  failed: 'bg-destructive/15 text-destructive',
};

const CampaignsPage = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [agents, setAgents] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showWizard, setShowWizard] = useState(false);
  const [selectedCampaignId, setSelectedCampaignId] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [campRes, agentsRes, contactsRes, templatesRes, accRes] = await Promise.all([
        teleCoreApi.listCampaigns({
          status: statusFilter || undefined,
          search: search.trim() || undefined,
          limit: 50,
        }),
        teleCoreApi.listAgents().catch(() => ({ items: [] })),
        teleCoreApi.listContacts().catch(() => ({ items: [] })),
        teleCoreApi.listTemplates().catch(() => ({ items: [] })),
        teleCoreApi.listTelephonyAccounts().catch(() => ({ accounts: [] })),
      ]);
      setCampaigns(campRes.items || []);
      setAgents(agentsRes.items || []);
      setContacts(contactsRes.items || []);
      setTemplates(templatesRes.items || []);
      setAccounts(accRes.accounts || []);
    } catch (err) {
      setError(err?.message || 'Failed to load campaigns.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  return (
    <div className="min-h-screen bg-background flex">
      <Helmet>
        <title>Campaigns — TeleAI</title>
      </Helmet>
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        {selectedCampaignId ? (
          <CampaignDetail
            campaignId={selectedCampaignId}
            onBack={() => setSelectedCampaignId(null)}
            onChanged={loadAll}
          />
        ) : showWizard ? (
          <CampaignWizard
            agents={agents}
            contacts={contacts}
            templates={templates}
            accounts={accounts}
            onClose={() => setShowWizard(false)}
            onCreated={(created) => {
              setShowWizard(false);
              setSelectedCampaignId(created.campaignId);
              loadAll();
            }}
          />
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold text-foreground">Campaigns</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Schedule, automate, and monitor multi-recipient AI voice campaigns with built-in consent and budget controls.
                </p>
              </div>
              <Button onClick={() => setShowWizard(true)} className="gap-2">
                <Icon name="Plus" size={16} />
                <span>New Campaign</span>
              </Button>
            </div>

            {error && (
              <div role="alert" className="rounded-lg bg-destructive/10 border border-destructive/30 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                placeholder="Search campaigns..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 min-w-[200px] rounded-lg border border-border bg-card px-3.5 py-2 text-sm text-foreground"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground"
              >
                <option value="">All statuses</option>
                {['draft', 'scheduled', 'running', 'paused', 'completed', 'cancelled', 'failed'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2].map((n) => (
                  <div key={n} className="h-36 rounded-xl bg-muted/40 animate-pulse border border-border" />
                ))}
              </div>
            ) : campaigns.length === 0 ? (
              <div className="bg-card border border-border rounded-xl p-10 text-center space-y-3">
                <Icon name="Megaphone" size={32} className="mx-auto text-muted-foreground" />
                <h2 className="text-base font-semibold text-foreground">No campaigns yet</h2>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Create your first outbound campaign with CSV/Excel import, calling windows, and safe dry-run verification.
                </p>
                <Button onClick={() => setShowWizard(true)}>Create Campaign</Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {campaigns.map((camp) => {
                  const m = camp.metrics || {};
                  const total = m.totalRecipients || 0;
                  const done = (m.completed || 0) + (m.failed || 0) + (m.skipped || 0) + (m.optedOut || 0) + (m.cancelled || 0);
                  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                  return (
                    <button
                      key={camp.campaignId}
                      type="button"
                      onClick={() => setSelectedCampaignId(camp.campaignId)}
                      className="text-left bg-card border border-border hover:border-primary/50 rounded-xl p-5 space-y-3 transition-colors shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-foreground">{camp.name}</h3>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {camp.agentSnapshot?.name || 'No agent'} · {camp.schedule?.timezone || 'Asia/Kolkata'}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {camp.dryRun && (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-sky-500/10 text-sky-700">
                              Dry-Run
                            </span>
                          )}
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_BADGE[camp.status] || ''}`}>
                            {camp.status}
                          </span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>{done}/{total} processed ({m.completed || 0} completed)</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                          <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default CampaignsPage;
