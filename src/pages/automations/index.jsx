import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { teleCoreApi } from '../../lib/api';

const AutomationsPage = () => {
  const [meta, setMeta] = useState({ triggers: [], actions: [] });
  const [workflows, setWorkflows] = useState([]);
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  // Builder form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [triggerType, setTriggerType] = useState('lead.qualified');
  const [condField, setCondField] = useState('disposition');
  const [condValue, setCondValue] = useState('qualified');
  const [actionType, setActionType] = useState('schedule_callback');
  const [requireApproval, setRequireApproval] = useState(false);
  const [publishNow, setPublishNow] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [m, w, ex] = await Promise.all([
        teleCoreApi.getWorkflowMeta(),
        teleCoreApi.listWorkflows(),
        teleCoreApi.listWorkflowExecutions(),
      ]);
      setMeta(m || { triggers: [], actions: [] });
      setWorkflows(w?.items || []);
      setExecutions(ex?.items || []);
    } catch (err) {
      setError(err?.message || 'Failed to load automations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await teleCoreApi.createWorkflow({
        name: name.trim() || 'Follow-up Automation',
        description,
        publish: publishNow,
        trigger: { type: triggerType },
        conditions: condValue.trim() ? [{ field: condField, operator: 'eq', value: condValue.trim() }] : [],
        actions: [{ type: actionType, requireApproval, config: { offsetMinutes: 30 } }],
      });
      setName('');
      setDescription('');
      setMessage('Workflow created.');
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to create workflow.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async (wf) => {
    setBusy(true);
    try {
      const nextEnabled = !wf.enabled;
      await teleCoreApi.updateWorkflow(wf.workflowId, {
        enabled: nextEnabled,
        status: nextEnabled ? 'published' : 'paused',
      });
      setMessage(`Workflow "${wf.name}" ${nextEnabled ? 'enabled' : 'paused'}.`);
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to update workflow.');
    } finally {
      setBusy(false);
    }
  };

  const handleDuplicate = async (wfId) => {
    setBusy(true);
    try {
      await teleCoreApi.duplicateWorkflow(wfId);
      setMessage('Workflow duplicated as draft.');
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to duplicate workflow.');
    } finally {
      setBusy(false);
    }
  };

  const handleTest = async (wf) => {
    setBusy(true);
    try {
      const samplePayload = { phone: '+919876543210' };
      for (const cond of wf.conditions || []) {
        if (cond?.field && cond.value !== undefined) {
          samplePayload[cond.field] = cond.value;
        }
      }
      const res = await teleCoreApi.testWorkflow(wf.workflowId, samplePayload);
      setMessage(`Dry-run test (${wf.name}): conditions ${res.matched ? 'matched' : 'did not match'}, ${res.actionResults?.length || 0} action(s) simulated.`);
      await load();
    } catch (err) {
      setError(err?.message || 'Dry-run test failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleExecAction = async (execId, act) => {
    setBusy(true);
    try {
      if (act === 'approve') await teleCoreApi.approveWorkflowExecution(execId);
      if (act === 'retry') await teleCoreApi.retryWorkflowExecution(execId);
      if (act === 'cancel') await teleCoreApi.cancelWorkflowExecution(execId);
      setMessage(`Execution ${act}d.`);
      await load();
    } catch (err) {
      setError(err?.message || `Failed to ${act} execution.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Helmet>
        <title>Workflow Automations — TeleAI</title>
      </Helmet>
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Workflow Automations</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Build event-driven post-call automations with conditions, dry-run testing, human approval gates, and dead-letter recovery.
          </p>
        </div>

        {message && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">{message}</div>}
        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>}

        {/* Trigger-Condition-Action Builder */}
        <form onSubmit={handleCreate} className="bg-card border border-border rounded-xl p-5 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Create Automation</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Input label="Workflow Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Qualified Lead Callback" required />
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">1. Trigger Event</label>
              <select value={triggerType} onChange={(e) => setTriggerType(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm">
                {(meta.triggers.length ? meta.triggers : ['lead.qualified', 'call.completed', 'callback.requested']).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">2. Condition (field = value)</label>
              <div className="flex gap-2">
                <input value={condField} onChange={(e) => setCondField(e.target.value)} className="w-1/2 px-2 py-2 rounded-lg border border-border bg-background text-sm" placeholder="disposition" />
                <input value={condValue} onChange={(e) => setCondValue(e.target.value)} className="w-1/2 px-2 py-2 rounded-lg border border-border bg-background text-sm" placeholder="qualified" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">3. Action</label>
              <select value={actionType} onChange={(e) => setActionType(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm">
                {(meta.actions.length ? meta.actions : ['schedule_callback', 'crm_upsert_lead', 'add_contact_tags']).map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
            <Input label="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What this automation does" />
            <div className="flex flex-col justify-end gap-2 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={requireApproval} onChange={(e) => setRequireApproval(e.target.checked)} />
                Require human approval before running
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={publishNow} onChange={(e) => setPublishNow(e.target.checked)} />
                Publish &amp; enable immediately
              </label>
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={busy}>Create Workflow</Button>
          </div>
        </form>

        {/* Workflows List */}
        <section className="bg-card border border-border rounded-xl p-5 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Workflows ({workflows.length})</h2>
          {loading ? (
            <div className="h-24 bg-muted animate-pulse rounded-lg" />
          ) : workflows.length === 0 ? (
            <p className="text-sm text-muted-foreground">No workflows created yet.</p>
          ) : (
            <div className="space-y-3">
              {workflows.map((wf) => (
                <div key={wf.workflowId} className="border border-border rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-foreground flex items-center gap-2">
                      {wf.name}
                      <span className={`text-xs px-2 py-0.5 rounded-full ${wf.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-muted text-muted-foreground'}`}>
                        {wf.status} (v{wf.version || 1})
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      When <strong>{wf.trigger?.type}</strong> → {(wf.actions || []).map((a) => a.type).join(', ')}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => handleTest(wf)}>Test Dry-Run</Button>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => handleToggle(wf)}>{wf.enabled ? 'Pause' : 'Resume'}</Button>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => handleDuplicate(wf.workflowId)}>Duplicate</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Execution History */}
        <section className="bg-card border border-border rounded-xl p-5 space-y-3">
          <h2 className="text-lg font-semibold text-foreground">Execution History ({executions.length})</h2>
          {executions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No workflow executions recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="py-2 pr-3">Event</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Attempts</th>
                    <th className="py-2 pr-3">Created</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {executions.map((ex) => (
                    <tr key={ex.executionId} className="border-b border-border/60">
                      <td className="py-2 pr-3 font-medium">{ex.triggerEvent}</td>
                      <td className="py-2 pr-3">{ex.status}</td>
                      <td className="py-2 pr-3">{ex.attempts}/{ex.maxAttempts}</td>
                      <td className="py-2 pr-3 text-muted-foreground">{ex.createdAt ? new Date(ex.createdAt).toLocaleString() : ''}</td>
                      <td className="py-2 text-right space-x-2">
                        {ex.status === 'awaiting_approval' && (
                          <Button size="sm" disabled={busy} onClick={() => handleExecAction(ex.executionId, 'approve')}>Approve</Button>
                        )}
                        {['failed', 'dead_letter'].includes(ex.status) && (
                          <Button size="sm" variant="outline" disabled={busy} onClick={() => handleExecAction(ex.executionId, 'retry')}>Retry</Button>
                        )}
                        {['pending', 'awaiting_approval'].includes(ex.status) && (
                          <Button size="sm" variant="outline" disabled={busy} onClick={() => handleExecAction(ex.executionId, 'cancel')}>Cancel</Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default AutomationsPage;
