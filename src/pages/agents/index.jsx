import React, { useEffect, useState } from 'react';
import { Bot, Plus, Trash2, Edit2, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import { teleCoreApi } from '../../lib/api';

const EMPTY_FORM = {
  name: '',
  useCase: 'lead_qualification',
  systemPrompt: '',
  greeting: 'Hello! I am calling to follow up with you. Is now a good time to talk?',
  language: 'en-IN',
  ttsProvider: 'google',
  voiceId: '',
  modelTier: 'wavenet',
  objectivesText: 'Confirm interest\nSchedule next step',
  maxTurns: 12,
};

const AgentsPage = () => {
  const [agents, setAgents] = useState([]);
  const [providers, setProviders] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [agentsRes, providersRes] = await Promise.all([
        teleCoreApi.listAgents(),
        teleCoreApi.getTtsProviders(),
      ]);
      setAgents(agentsRes.items || []);
      setProviders(providersRes);
    } catch (err) {
      setError(err.message || 'Failed to load AI agents.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function startEdit(agent) {
    setEditingId(agent.agentId);
    setForm({
      name: agent.name || '',
      useCase: agent.useCase || 'lead_qualification',
      systemPrompt: agent.systemPrompt || '',
      greeting: agent.greeting || '',
      language: agent.language || 'en-IN',
      ttsProvider: agent.ttsProvider || 'google',
      voiceId: agent.voiceId || '',
      modelTier: agent.modelTier || 'wavenet',
      objectivesText: (agent.objectives || []).join('\n'),
      maxTurns: agent.maxTurns || 12,
    });
    setSuccess(null);
    setError(null);
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    const payload = {
      name: form.name.trim(),
      useCase: form.useCase,
      systemPrompt: form.systemPrompt.trim(),
      greeting: form.greeting.trim(),
      language: form.language,
      ttsProvider: form.ttsProvider,
      voiceId: form.voiceId.trim() || null,
      modelTier: form.modelTier.trim() || null,
      objectives: form.objectivesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      maxTurns: Number(form.maxTurns) || 12,
    };

    try {
      if (editingId) {
        const updated = await teleCoreApi.updateAgent(editingId, payload);
        setSuccess(`Updated "${updated.name}" (v${updated.version}).`);
      } else {
        const created = await teleCoreApi.createAgent(payload);
        setSuccess(`Created agent "${created.name}" (v${created.version}).`);
      }
      resetForm();
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to save agent.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(agentId) {
    setError(null);
    setSuccess(null);
    try {
      await teleCoreApi.deleteAgent(agentId);
      setSuccess('Agent deleted.');
      if (editingId === agentId) resetForm();
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to delete agent.');
    }
  }

  const elevenEnabled = Boolean(providers?.tts?.elevenlabs?.enabled);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:ml-64 p-4 sm:p-6 pt-16 lg:pt-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">AI Voice Agents</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Configure prompts, greetings, languages, objectives, and TTS providers. Updates auto-increment agent versions.
            </p>
          </div>
          {editingId && (
            <Button variant="outline" onClick={resetForm}>
              Cancel Edit
            </Button>
          )}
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
          {/* Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-5 bg-card border border-border rounded-xl p-5 space-y-4">
            <h2 className="font-semibold text-foreground flex items-center gap-2">
              <Plus className="w-4 h-4 text-primary" />
              <span>{editingId ? 'Edit Agent' : 'Create AI Agent'}</span>
            </h2>

            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Agent Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Inbound Lead Qualifier"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Use Case</label>
                <select
                  value={form.useCase}
                  onChange={(e) => setForm({ ...form, useCase: e.target.value })}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                >
                  <option value="lead_qualification">Lead Qualification</option>
                  <option value="appointment_reminder">Appointment Reminder</option>
                  <option value="customer_followup">Customer Follow-up</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Language</label>
                <select
                  value={form.language}
                  onChange={(e) => setForm({ ...form, language: e.target.value })}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                >
                  <option value="en-IN">English (India) — en-IN</option>
                  <option value="hi-IN">Hindi — hi-IN</option>
                  <option value="hinglish">Hinglish</option>
                  <option value="en-US">English (US) — en-US</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">TTS Provider</label>
                <select
                  value={form.ttsProvider}
                  onChange={(e) => setForm({ ...form, ttsProvider: e.target.value })}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                >
                  <option value="google">Google Cloud (Default)</option>
                  <option value="sarvam">Sarvam AI Bulbul v4 Flash</option>
                  <option value="elevenlabs" disabled={!elevenEnabled}>
                    ElevenLabs {elevenEnabled ? '(Enabled)' : '(Disabled)'}
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Voice / Speaker ID</label>
                <input
                  value={form.voiceId}
                  onChange={(e) => setForm({ ...form, voiceId: e.target.value })}
                  placeholder={form.ttsProvider === 'sarvam' ? 'e.g. anushka' : 'e.g. en-IN-Wavenet-C'}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Opening Greeting</label>
              <input
                value={form.greeting}
                onChange={(e) => setForm({ ...form, greeting: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">System Prompt *</label>
              <textarea
                required
                rows={4}
                value={form.systemPrompt}
                onChange={(e) => setForm({ ...form, systemPrompt: e.target.value })}
                placeholder="Describe persona, tone, qualification questions, and escalation rules..."
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Objectives (one per line)</label>
              <textarea
                rows={2}
                value={form.objectivesText}
                onChange={(e) => setForm({ ...form, objectivesText: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>

            <Button type="submit" variant="default" className="w-full" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Agent (New Version)' : 'Create Agent'}
            </Button>
          </form>

          {/* List */}
          <div className="lg:col-span-7 space-y-4">
            {loading ? (
              <div className="bg-card border border-border rounded-xl p-10 text-center text-muted-foreground">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                Loading agents...
              </div>
            ) : agents.length === 0 ? (
              <div className="bg-card border border-border rounded-xl p-10 text-center text-muted-foreground">
                <Bot className="w-10 h-10 mx-auto mb-3 opacity-50" />
                <p className="font-medium text-foreground">No AI agents yet</p>
                <p className="text-sm mt-1">Create your first voice agent using the form on the left.</p>
              </div>
            ) : (
              agents.map((agent) => (
                <div key={agent.agentId} className="bg-card border border-border rounded-xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-foreground">{agent.name}</h3>
                        <span className="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary font-medium">
                          v{agent.version}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {agent.useCase} &bull; {agent.language} &bull; TTS: {agent.ttsProvider}
                        {agent.voiceId ? ` (${agent.voiceId})` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(agent)}
                        className="p-2 rounded-lg border border-border hover:bg-muted text-foreground"
                        aria-label={`Edit ${agent.name}`}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(agent.agentId)}
                        className="p-2 rounded-lg border border-border hover:bg-destructive/10 text-destructive"
                        aria-label={`Delete ${agent.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{agent.systemPrompt}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AgentsPage;
