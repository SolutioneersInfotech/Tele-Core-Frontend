import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { teleCoreApi } from '../../lib/api';

const BetaFeedbackPage = () => {
  const [tab, setTab] = useState('submit');
  const [myFeedback, setMyFeedback] = useState([]);
  const [adminFeedback, setAdminFeedback] = useState([]);
  const [betaConfig, setBetaConfig] = useState(null);
  const [invites, setInvites] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [category, setCategory] = useState('problem');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [rating, setRating] = useState('');
  const [voiceSessionId, setVoiceSessionId] = useState('');
  const [consentToShareContext, setConsentToShareContext] = useState(false);
  const [newInviteCode, setNewInviteCode] = useState('');

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      const [mine, cfg] = await Promise.all([
        teleCoreApi.listFeedback(),
        teleCoreApi.getBetaConfig().catch(() => null),
      ]);
      setMyFeedback(mine?.items || []);
      setBetaConfig(cfg);

      // Probe admin endpoints gracefully
      const [allFb, inv, sum] = await Promise.all([
        teleCoreApi.listFeedback({ scope: 'all' }).catch(() => null),
        teleCoreApi.listBetaInvites().catch(() => null),
        teleCoreApi.getProductAnalyticsSummary().catch(() => null),
      ]);
      if (allFb || inv || sum) {
        setIsAdmin(true);
        setAdminFeedback(allFb?.items || []);
        setInvites(inv?.items || []);
        setAnalytics(sum);
      }
    } catch (err) {
      setError(err?.message || 'Failed to load feedback module.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await teleCoreApi.submitFeedback({
        category,
        title,
        description,
        rating: rating ? Number(rating) : undefined,
        consentToShareContext,
        voiceSessionId: consentToShareContext ? voiceSessionId : undefined,
        pagePath: window.location.pathname,
      });
      setTitle('');
      setDescription('');
      setVoiceSessionId('');
      setConsentToShareContext(false);
      setMessage('Thank you! Your feedback has been submitted.');
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to submit feedback.');
    } finally {
      setBusy(false);
    }
  };

  const handleTriage = async (id, status) => {
    setBusy(true);
    try {
      await teleCoreApi.updateFeedbackAdmin(id, { status });
      setMessage(`Feedback status updated to ${status}.`);
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to update feedback.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateInvite = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const created = await teleCoreApi.createBetaInvite({ code: newInviteCode || undefined, maxUses: 10 });
      setNewInviteCode('');
      setMessage(`Created invite code: ${created.code}`);
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to create invite code.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleBetaFlag = async (field) => {
    if (!betaConfig) return;
    setBusy(true);
    try {
      await teleCoreApi.updateBetaConfig({ [field]: !betaConfig[field] });
      setMessage('Beta configuration updated.');
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to update beta config.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Helmet><title>Feedback &amp; Beta Program — TeleAI</title></Helmet>
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Feedback &amp; Beta Program</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Report issues, rate conversation quality, or request features. Credentials and conversation content are never attached without explicit opt-in.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-border pb-2">
          <button type="button" onClick={() => setTab('submit')} className={`px-3 py-1.5 rounded-lg text-sm font-medium ${tab === 'submit' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
            Submit Feedback ({myFeedback.length})
          </button>
          {isAdmin && (
            <>
              <button type="button" onClick={() => setTab('admin-feedback')} className={`px-3 py-1.5 rounded-lg text-sm font-medium ${tab === 'admin-feedback' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
                Admin Triage ({adminFeedback.length})
              </button>
              <button type="button" onClick={() => setTab('beta-admin')} className={`px-3 py-1.5 rounded-lg text-sm font-medium ${tab === 'beta-admin' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
                Beta Controls &amp; Funnel Analytics
              </button>
            </>
          )}
        </div>

        {message && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">{message}</div>}
        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>}

        {tab === 'submit' && (
          <div className="space-y-6">
            <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm">
                    <option value="problem">Report a Problem</option>
                    <option value="feature_request">Feature Request</option>
                    <option value="conversation_quality">Rate Conversation Quality</option>
                    <option value="incorrect_transcript">Incorrect Transcript</option>
                    <option value="incorrect_ai_response">Incorrect AI Response</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Quality Rating (optional, 1–5)</label>
                  <select value={rating} onChange={(e) => setRating(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm">
                    <option value="">No rating</option>
                    {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 5</option>)}
                  </select>
                </div>
              </div>
              <Input label="Summary Title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Brief description of the issue or idea" required />
              <div>
                <label className="block text-sm font-medium mb-1">Details</label>
                <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm" placeholder="Do not paste API keys or passwords." />
              </div>
              <div className="space-y-2 p-3 rounded-lg bg-muted/50 text-xs">
                <label className="flex items-center gap-2 font-medium">
                  <input type="checkbox" checked={consentToShareContext} onChange={(e) => setConsentToShareContext(e.target.checked)} />
                  I explicitly consent to attach a specific Voice Session ID for troubleshooting
                </label>
                {consentToShareContext && (
                  <Input label="Voice Session ID (optional)" value={voiceSessionId} onChange={(e) => setVoiceSessionId(e.target.value)} placeholder="vs_..." />
                )}
              </div>
              <Button type="submit" disabled={busy}>Submit Feedback</Button>
            </form>

            <section className="bg-card border border-border rounded-xl p-5 space-y-3">
              <h2 className="text-base font-semibold">Your Submitted Feedback</h2>
              {myFeedback.length === 0 ? (
                <p className="text-sm text-muted-foreground">No feedback submitted yet.</p>
              ) : (
                <div className="space-y-2 text-sm">
                  {myFeedback.map((f) => (
                    <div key={f.feedbackId} className="flex items-center justify-between border-b border-border/60 pb-2">
                      <div>
                        <span className="font-medium">{f.title}</span>
                        <span className="text-xs text-muted-foreground ml-2">({f.category})</span>
                      </div>
                      <span className="text-xs px-2 py-0.5 rounded bg-muted">{f.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {tab === 'admin-feedback' && isAdmin && (
          <section className="bg-card border border-border rounded-xl p-5 space-y-3">
            <h2 className="text-lg font-semibold">Administrator Feedback Triage</h2>
            {adminFeedback.length === 0 ? (
              <p className="text-sm text-muted-foreground">No feedback items to triage.</p>
            ) : (
              <div className="space-y-3">
                {adminFeedback.map((f) => (
                  <div key={f.feedbackId} className="border border-border rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-sm">{f.title} <span className="text-xs text-muted-foreground">({f.category})</span></div>
                      <p className="text-xs text-muted-foreground mt-1">{f.description || 'No additional description'}</p>
                    </div>
                    <select
                      value={f.status}
                      disabled={busy}
                      onChange={(e) => handleTriage(f.feedbackId, e.target.value)}
                      className="px-2 py-1 rounded border border-border bg-background text-xs"
                    >
                      {['open', 'in_review', 'planned', 'resolved', 'closed'].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === 'beta-admin' && isAdmin && (
          <div className="space-y-5">
            {betaConfig && (
              <section className="bg-card border border-border rounded-xl p-5 space-y-4">
                <h2 className="text-lg font-semibold">Beta Enrollment Policy</h2>
                <div className="flex flex-wrap gap-3 text-sm">
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => handleToggleBetaFlag('enrollmentRequired')}>
                    Invite-Only Enrollment: {betaConfig.enrollmentRequired ? 'ON' : 'OFF (Open Testing)'}
                  </Button>
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => handleToggleBetaFlag('waitlistEnabled')}>
                    Waitlist: {betaConfig.waitlistEnabled ? 'ON' : 'OFF'}
                  </Button>
                </div>
                <form onSubmit={handleCreateInvite} className="flex flex-wrap gap-2 items-end pt-2">
                  <Input label="New Invite Code (optional custom)" value={newInviteCode} onChange={(e) => setNewInviteCode(e.target.value)} placeholder="TELEAI-BETA1" />
                  <Button type="submit" size="sm" disabled={busy}>Generate Invite Code</Button>
                </form>
                <div className="text-xs text-muted-foreground">
                  Active invite codes ({invites.length}): {invites.map((i) => `${i.code} (${i.usedCount}/${i.maxUses})`).join(', ') || 'None'}
                </div>
              </section>
            )}

            {analytics && (
              <section className="bg-card border border-border rounded-xl p-5 space-y-3">
                <h2 className="text-lg font-semibold">Privacy-Conscious Product Funnel Analytics</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center text-xs">
                  {Object.entries(analytics.funnel || {}).map(([k, v]) => (
                    <div key={k} className="p-3 rounded-lg bg-muted/60">
                      <div className="text-muted-foreground capitalize">{k.replace(/([A-Z])/g, ' $1')}</div>
                      <div className="text-lg font-bold text-foreground mt-1">{v}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default BetaFeedbackPage;
