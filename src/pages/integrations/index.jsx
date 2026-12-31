import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { teleCoreApi } from '../../lib/api';

const CATEGORIES = [
  { id: 'all', label: 'All Integrations' },
  { id: 'crm', label: 'CRM' },
  { id: 'spreadsheet', label: 'Spreadsheets' },
  { id: 'communication', label: 'Communication' },
  { id: 'rest', label: 'Custom REST' },
];

const IntegrationsCatalogPage = () => {
  const [catalog, setCatalog] = useState([]);
  const [connections, setConnections] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const [setupProvider, setSetupProvider] = useState(null);
  const [connName, setConnName] = useState('');
  const [syncDirection, setSyncDirection] = useState('bidirectional');
  const [sourceOfTruth, setSourceOfTruth] = useState('telecore');
  const [baseUrl, setBaseUrl] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [extraId, setExtraId] = useState('');
  const [selectedRuns, setSelectedRuns] = useState({ connectionId: null, items: [] });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [catRes, connRes] = await Promise.all([
        teleCoreApi.getIntegrationCatalog(),
        teleCoreApi.listIntegrationConnections(),
      ]);
      setCatalog(catRes?.items || []);
      setConnections(connRes?.items || []);
    } catch (err) {
      setError(err?.message || 'Failed to load integrations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openSetup = (item) => {
    setSetupProvider(item);
    setConnName(item.name);
    setSyncDirection('bidirectional');
    setSourceOfTruth('telecore');
    setBaseUrl('');
    setAccessToken('');
    setExtraId('');
    setMessage(null);
    setError(null);
  };

  const handleConnect = async (e) => {
    e.preventDefault();
    if (!setupProvider) return;
    setBusy(true);
    setError(null);
    try {
      const config = {};
      const credentials = {};
      if (setupProvider.provider === 'generic_rest') {
        config.baseUrl = baseUrl;
        if (accessToken) credentials.bearerToken = accessToken;
      } else if (setupProvider.provider === 'email_smtp') {
        config.host = baseUrl || 'smtp.example.com';
        config.fromEmail = extraId || 'noreply@example.com';
        if (accessToken) credentials.password = accessToken;
      } else if (setupProvider.provider === 'whatsapp_cloud') {
        config.phoneNumberId = extraId;
        if (accessToken) credentials.accessToken = accessToken;
      } else {
        if (extraId) config.externalAccountId = extraId;
        if (accessToken) credentials.accessToken = accessToken;
      }

      await teleCoreApi.createIntegrationConnection({
        provider: setupProvider.provider,
        name: connName || setupProvider.name,
        syncDirection,
        sourceOfTruth,
        config,
        credentials,
      });
      setMessage(`Connected ${connName || setupProvider.name}. Credentials stored encrypted on the backend.`);
      setSetupProvider(null);
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to connect integration.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async (connId) => {
    setBusy(true);
    setError(null);
    try {
      const res = await teleCoreApi.verifyIntegrationConnection(connId);
      setMessage(`${res.healthy ? 'Healthy' : 'Needs attention'}: ${res.message}`);
      await load();
    } catch (err) {
      setError(err?.message || 'Verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDryRunSync = async (conn) => {
    setBusy(true);
    setError(null);
    try {
      const dir = conn.syncDirection || 'bidirectional';
      const run = await teleCoreApi.syncIntegrationConnection(conn.connectionId, { direction: dir, dryRun: true });
      setMessage(`Dry-run sync (${dir}) completed: ${run.importedCount} imported, ${run.exportedCount} exported, ${run.skippedCount} skipped.`);
      const runs = await teleCoreApi.listIntegrationSyncRuns(conn.connectionId);
      setSelectedRuns({ connectionId: conn.connectionId, items: runs?.items || [] });
      await load();
    } catch (err) {
      setError(err?.message || 'Sync failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDisconnect = async (connId) => {
    setBusy(true);
    setError(null);
    try {
      await teleCoreApi.deleteIntegrationConnection(connId);
      setMessage('Integration disconnected and removed.');
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to disconnect integration.');
    } finally {
      setBusy(false);
    }
  };

  const filteredCatalog = catalog.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-background flex">
      <Helmet>
        <title>Integrations Catalog — TeleAI</title>
      </Helmet>
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Integrations Catalog</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Connect CRMs, spreadsheets, email, and WhatsApp Business Cloud API with encrypted tenant credentials and channel-specific consent.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/automations" className="px-3 py-2 text-sm rounded-lg border border-border hover:bg-muted text-foreground">
              Workflow Automations
            </Link>
            <Link to="/developer-api" className="px-3 py-2 text-sm rounded-lg border border-border hover:bg-muted text-foreground">
              Webhooks &amp; API Keys
            </Link>
          </div>
        </div>

        {message && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">{message}</div>}
        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>}

        {/* Active Connections */}
        <section className="bg-card border border-border rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Active Connections ({connections.length})</h2>
          </div>
          {loading ? (
            <div className="h-20 bg-muted animate-pulse rounded-lg" />
          ) : connections.length === 0 ? (
            <p className="text-sm text-muted-foreground">No integrations connected yet. Choose a connector from the catalog below.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {connections.map((c) => (
                <div key={c.connectionId} className="border border-border rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-foreground">{c.name}</div>
                      <div className="text-xs text-muted-foreground uppercase">{c.provider} • {c.syncDirection} • truth: {c.sourceOfTruth}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c.status === 'connected' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {c.status}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Credentials: {c.hasCredentials ? 'Encrypted on backend' : 'Pending setup'} • Last sync: {c.lastSyncedAt ? new Date(c.lastSyncedAt).toLocaleString() : 'Never'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => handleVerify(c.connectionId)}>Verify</Button>
                    {c.category !== 'communication' && (
                      <Button size="sm" variant="outline" disabled={busy} onClick={() => handleDryRunSync(c)}>Dry-Run Sync</Button>
                    )}
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => handleDisconnect(c.connectionId)}>Disconnect</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Sync History Drawer */}
        {selectedRuns.connectionId && (
          <section className="bg-card border border-border rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Recent Sync Runs</h3>
            <div className="space-y-2 text-xs">
              {selectedRuns.items.map((r) => (
                <div key={r.syncRunId} className="flex items-center justify-between border-b border-border pb-2">
                  <span>{r.direction} ({r.status}) — imported: {r.importedCount}, exported: {r.exportedCount}, skipped: {r.skippedCount}</span>
                  <span className="text-muted-foreground">{r.createdAt ? new Date(r.createdAt).toLocaleString() : ''}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Guided Setup Form */}
        {setupProvider && (
          <form onSubmit={handleConnect} className="bg-card border-2 border-primary/40 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Configure {setupProvider.name}</h2>
              <button type="button" onClick={() => setSetupProvider(null)} className="text-sm text-muted-foreground hover:text-foreground">Close</button>
            </div>
            <p className="text-xs text-muted-foreground">{setupProvider.description}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Connection Name" value={connName} onChange={(e) => setConnName(e.target.value)} required />
              <Input
                label={setupProvider.provider === 'email_smtp' ? 'SMTP Password / API Secret' : 'OAuth Access Token / API Key'}
                type="password"
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                placeholder="Stored encrypted on backend only"
              />
              {(setupProvider.provider === 'generic_rest' || setupProvider.provider === 'email_smtp') && (
                <Input
                  label={setupProvider.provider === 'email_smtp' ? 'SMTP Host' : 'HTTPS Base URL (SSRF-checked)'}
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder={setupProvider.provider === 'email_smtp' ? 'smtp.example.com' : 'https://api.example.com/v1'}
                />
              )}
              <Input
                label={
                  setupProvider.provider === 'whatsapp_cloud'
                    ? 'WhatsApp Phone Number ID'
                    : setupProvider.provider === 'email_smtp'
                    ? 'Sender Email Address'
                    : 'Spreadsheet / Account ID (optional)'
                }
                value={extraId}
                onChange={(e) => setExtraId(e.target.value)}
              />
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Sync Direction</label>
                <select value={syncDirection} onChange={(e) => setSyncDirection(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm">
                  <option value="bidirectional">Bidirectional</option>
                  <option value="import">Import Only</option>
                  <option value="export">Export Only</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Source of Truth</label>
                <select value={sourceOfTruth} onChange={(e) => setSourceOfTruth(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm">
                  <option value="telecore">TeleAI (preserve local changes)</option>
                  <option value="external">External CRM (never clears opt-out)</option>
                  <option value="newest">Newest Timestamp</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setSetupProvider(null)}>Cancel</Button>
              <Button type="submit" disabled={busy}>Save Encrypted Connection</Button>
            </div>
          </form>
        )}

        {/* Catalog Search & Filter */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium ${category === cat.id ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-foreground hover:bg-muted'}`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <div className="w-full sm:w-64">
              <Input placeholder="Search integrations..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCatalog.map((item) => (
              <div key={item.provider} className="bg-card border border-border rounded-xl p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">{item.name}</h3>
                    <span className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground uppercase">{item.category}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {(item.capabilities || []).slice(0, 4).map((cap) => (
                      <span key={cap} className="text-[11px] px-2 py-0.5 rounded bg-primary/10 text-primary">{cap}</span>
                    ))}
                  </div>
                </div>
                <Button size="sm" onClick={() => openSetup(item)}>Configure</Button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default IntegrationsCatalogPage;
