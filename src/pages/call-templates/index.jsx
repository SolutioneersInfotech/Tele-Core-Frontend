import React, { useEffect, useState } from 'react';
import { FileText, Plus, Trash2, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import { teleCoreApi } from '../../lib/api';

const EMPTY_TEMPLATE = {
  title: '',
  type: 'lead_qualification',
  description: '',
  callContext: '',
  questionsText: 'Are you currently evaluating a solution?\nWhat timeline are you aiming for?',
  desiredOutcome: 'Book a 15-minute consultation',
};

const CallTemplates = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [form, setForm] = useState(EMPTY_TEMPLATE);

  async function loadTemplates() {
    setLoading(true);
    setError(null);
    try {
      const res = await teleCoreApi.listTemplates();
      setTemplates(res.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load templates.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTemplates();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const created = await teleCoreApi.createTemplate({
        title: form.title.trim(),
        type: form.type,
        description: form.description.trim(),
        callContext: form.callContext.trim(),
        questions: form.questionsText
          .split('\n')
          .map((q) => q.trim())
          .filter(Boolean),
        desiredOutcome: form.desiredOutcome.trim(),
      });
      setSuccess(`Created template "${created.title}".`);
      setForm(EMPTY_TEMPLATE);
      await loadTemplates();
    } catch (err) {
      setError(err.message || 'Failed to create template.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(templateId) {
    setError(null);
    try {
      await teleCoreApi.deleteTemplate(templateId);
      await loadTemplates();
    } catch (err) {
      setError(err.message || 'Failed to delete template.');
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:ml-64 p-4 sm:p-6 pt-16 lg:pt-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Call Templates</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Reusable scripts and objectives for lead qualification, appointment reminders, and follow-ups.
          </p>
        </div>

        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreate} className="lg:col-span-5 bg-card border border-border rounded-xl p-5 space-y-4">
            <h2 className="font-semibold text-foreground flex items-center gap-2">
              <Plus className="w-4 h-4 text-primary" />
              <span>Create Call Template</span>
            </h2>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Title *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Demo Reminder"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              >
                <option value="lead_qualification">Lead Qualification</option>
                <option value="appointment_reminder">Appointment Reminder</option>
                <option value="customer_followup">Customer Follow-up</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Call Context</label>
              <textarea
                rows={3}
                value={form.callContext}
                onChange={(e) => setForm({ ...form, callContext: e.target.value })}
                placeholder="Background context for the AI voice agent..."
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Key Questions (one per line)</label>
              <textarea
                rows={3}
                value={form.questionsText}
                onChange={(e) => setForm({ ...form, questionsText: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Desired Outcome</label>
              <input
                value={form.desiredOutcome}
                onChange={(e) => setForm({ ...form, desiredOutcome: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>
            <Button type="submit" variant="default" className="w-full" disabled={saving}>
              {saving ? 'Saving...' : 'Create Template'}
            </Button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {loading ? (
              <div className="bg-card border border-border rounded-xl p-10 text-center text-muted-foreground">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                Loading templates...
              </div>
            ) : templates.length === 0 ? (
              <div className="bg-card border border-border rounded-xl p-10 text-center text-muted-foreground">
                <FileText className="w-10 h-10 mx-auto mb-3 opacity-50" />
                <p>No call templates yet.</p>
              </div>
            ) : (
              templates.map((tpl) => (
                <div key={tpl.templateId} className="bg-card border border-border rounded-xl p-5 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-foreground">{tpl.title}</h3>
                      <p className="text-xs text-muted-foreground">{tpl.type}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(tpl.templateId)}
                      className="p-1.5 rounded-md hover:bg-destructive/10 text-destructive"
                      aria-label={`Delete ${tpl.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {tpl.callContext && <p className="text-sm text-muted-foreground">{tpl.callContext}</p>}
                  {tpl.desiredOutcome && (
                    <p className="text-xs text-primary font-medium">Outcome: {tpl.desiredOutcome}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default CallTemplates;
