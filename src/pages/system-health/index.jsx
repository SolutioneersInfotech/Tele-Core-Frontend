import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { teleCoreApi } from '../../lib/api';

const SystemHealthPage = () => {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await teleCoreApi.getSystemHealthDetails();
      setHealth(data);
    } catch (err) {
      setError(err?.message || 'System health diagnostics require Administrator or Owner access.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleExport = async () => {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const data = await teleCoreApi.exportPrivacyData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `teleai-tenant-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage(`Exported ${data.counts?.contacts ?? 0} contacts, ${data.counts?.agents ?? 0} agents, and ${data.counts?.sessions ?? 0} sessions.`);
    } catch (err) {
      setError(err?.message || 'Data export failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const res = await teleCoreApi.deletePrivacyData(deleteConfirm.trim());
      setDeleteConfirm('');
      setMessage(`Deleted ${res.deleted?.contacts ?? 0} contact(s). ${res.retentionNote || ''}`);
    } catch (err) {
      setError(err?.message || 'Data deletion failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Helmet>
        <title>System Health &amp; Privacy — TeleAI</title>
      </Helmet>
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">System Health &amp; Privacy</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Administrator diagnostics for runtime readiness, latency, worker heartbeats, circuit breakers, and tenant data governance.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>Refresh</Button>
        </div>

        {message && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">{message}</div>}
        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>}

        {loading ? (
          <div className="h-40 bg-muted animate-pulse rounded-xl" />
        ) : health ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-card border border-border rounded-xl p-4">
                <div className="text-xs text-muted-foreground">Runtime &amp; Uptime</div>
                <div className="text-xl font-bold text-foreground mt-1">{health.nodeVersion}</div>
                <div className="text-xs text-muted-foreground mt-1">Uptime: {health.uptimeSeconds}s • RSS {health.memory?.rssMb} MB</div>
              </div>
              <div className="bg-card border border-border rounded-xl p-4">
                <div className="text-xs text-muted-foreground">HTTP Latency (p50 / p95)</div>
                <div className="text-xl font-bold text-foreground mt-1">{health.http?.p50Ms}ms / {health.http?.p95Ms}ms</div>
                <div className="text-xs text-muted-foreground mt-1">{health.http?.totalRequests} reqs • {health.http?.errorRatePct}% errors</div>
              </div>
              <div className="bg-card border border-border rounded-xl p-4">
                <div className="text-xs text-muted-foreground">Database &amp; Storage</div>
                <div className="text-xl font-bold text-foreground mt-1 capitalize">{health.readiness?.mongodb}</div>
                <div className="text-xs text-muted-foreground mt-1">Recordings: {health.readiness?.recordingStorage}</div>
              </div>
              <div className="bg-card border border-border rounded-xl p-4">
                <div className="text-xs text-muted-foreground">Active Calls &amp; Workers</div>
                <div className="text-xl font-bold text-foreground mt-1">{health.workload?.activeCalls ?? 0} active</div>
                <div className="text-xs text-muted-foreground mt-1">{health.workload?.workers?.length || 0} worker heartbeat(s)</div>
              </div>
            </div>

            <section className="bg-card border border-border rounded-xl p-5 space-y-3">
              <h2 className="text-lg font-semibold text-foreground">Quick Diagnostic Links</h2>
              <div className="flex flex-wrap gap-3 text-sm">
                <Link to="/admin-settings" className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted">AI &amp; Recording Settings</Link>
                <Link to="/integrations" className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted">Integrations Health</Link>
                <Link to="/organization" className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted">RBAC &amp; Audit Logs</Link>
                <Link to="/billing" className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted">Billing &amp; Usage Ledger</Link>
              </div>
            </section>
          </>
        ) : null}

        {/* Customer Privacy Data Export & Deletion */}
        <section className="bg-card border border-border rounded-xl p-5 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Tenant Data Privacy &amp; Governance</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Export your tenant operational records (agents, contacts, leads, sessions — credentials are never exported) or purge contact data with explicit confirmation.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" disabled={busy} onClick={handleExport}>Export Tenant Data (JSON)</Button>
          </div>
          <form onSubmit={handleDelete} className="pt-3 border-t border-border grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <div className="md:col-span-2">
              <Input
                label='Type "CONFIRM_DELETE_TENANT_DATA" to purge tenant contacts'
                value={deleteConfirm}
                onChange={(e) => setDeleteConfirm(e.target.value)}
                placeholder="CONFIRM_DELETE_TENANT_DATA"
              />
            </div>
            <Button type="submit" variant="outline" disabled={busy || deleteConfirm.trim() !== 'CONFIRM_DELETE_TENANT_DATA'}>
              Delete Tenant Contacts
            </Button>
          </form>
        </section>
      </main>
    </div>
  );
};

export default SystemHealthPage;
