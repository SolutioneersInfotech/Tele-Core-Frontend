import PhoneCampaign from './PhoneCampaign';
import PhoneSetup from './PhoneSetup';
import BrowserTest from './BrowserTest';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, ShieldCheck, AlertCircle, CheckCircle2, RefreshCw, FileText, Loader2 } from 'lucide-react';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import { teleCoreApi } from '../../lib/api';

const StartCallGuidedWorkflow = () => {
  const [mode, setMode] = useState('Phone call');
  const browser = mode === 'Browser test';
  const [provider, setProvider] = useState(null);
  const [generation, reconnect] = useState(0);
  const [agents, setAgents] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [selectedContactId, setSelectedContactId] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [isTestCall, setIsTestCall] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [activeSession, setActiveSession] = useState(null);
  const [transcript, setTranscript] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const [agRes, ctRes, tplRes] = await Promise.all([
          teleCoreApi.listAgents(),
          browser ? {} : teleCoreApi.listContacts(),
          browser ? {} : teleCoreApi.listTemplates(),
        ]);
        if (!active) return;
        const agList = agRes.items || [];
        const ctList = ctRes.items || [];
        const tplList = tplRes.items || [];
        setAgents(agList);
        setContacts(ctList);
        setTemplates(tplList);
        if (agList[0]) setSelectedAgentId(agList[0].agentId);
        if (ctList[0]) setSelectedContactId(ctList[0].contactId);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load workflow prerequisites.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [browser]);

  const [refreshKey, refresh] = useState(0);
  const [transcriptError, setTranscriptError] = useState(false);
  const sessionId = activeSession?.voiceSessionId;

  useEffect(() => {
    if (!sessionId || activeSession.status === 'ended' || mode !== 'Phone call') return;
    let stopped = false;
    let timer;
    async function poll() {
      try {
        const current = await teleCoreApi.getSession(sessionId);
        if (stopped) return;
        setActiveSession(prev => prev?.voiceSessionId === sessionId && prev.status !== 'ended' ? current : prev);
        if (current.status !== 'ended') timer = setTimeout(poll, 5000);
      } catch {
        if (!stopped) setError('Automatic refresh paused. Refresh the session to check the outcome.');
      }
    }
    timer = setTimeout(poll, 5000);
    return () => { stopped = true; clearTimeout(timer); };
  }, [sessionId, activeSession?.status, mode, refreshKey]);

  useEffect(() => {
    if (!sessionId || mode !== 'Phone call') return;
    let stopped = false;
    setTranscriptError(false);
    teleCoreApi.getTranscript(sessionId).then(tr => {
      if (!stopped) setTranscript(tr);
    }).catch(() => {
      if (!stopped) setTranscriptError(true);
    });
    return () => { stopped = true; };
  }, [sessionId, activeSession?.status, mode, refreshKey]);

  const selectedContact = contacts.find((c) => c.contactId === selectedContactId) || null;
  const consentValid = Boolean(
    selectedContact && selectedContact.consentStatus === 'granted' && !selectedContact.optedOut,
  );

  async function handleInitiateCall() {
    if (!provider?.configured || submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      const payload = {
        providerRef: provider.ref || undefined,
        agentId: selectedAgentId || undefined,
        contactId: selectedContactId,
        expectedPhone: selectedContact.phone,
        templateId: selectedTemplateId || undefined,
        isTestCall,
      };
      const idempotencyKey = `ui_${selectedContactId}_${Date.now()}`;
      const session = isTestCall
        ? await teleCoreApi.initiateTestCall(payload, idempotencyKey)
        : await teleCoreApi.initiateCall(payload, idempotencyKey);
      setTranscript(null);
      setActiveSession(session);

    } catch (err) {
      if (['telephony_unconfigured', 'provider_expired'].includes(err.code)) {
        setProvider(null);
        reconnect(n => n + 1);
        setError('No Telephony Provider configured');
      } else setError(err.message || 'Failed to initiate call.');
    } finally {
      setSubmitting(false);
    }
  }

  async function refreshSessionAndTranscript() {
    if (!activeSession) return;
    setRefreshing(true);
    try {
      setError(null);
      const sess = await teleCoreApi.getSession(sessionId, true);
      setActiveSession(prev => prev?.voiceSessionId === sessionId && (prev.status !== 'ended' || sess.status === 'ended') ? sess : prev);
    } catch (err) {
      setError(err.message || 'Failed to refresh session.');
    } finally {
      refresh(n => n + 1);
      setRefreshing(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:ml-64 p-4 sm:p-6 pt-16 lg:pt-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Guided Call Workflow</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {browser ? 'Try your agent here without calling a contact.' : 'Select an agent and a consented contact to place a phone call.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['Phone call', 'Campaign', 'Browser test'].map((label) => (
            <button disabled={submitting} key={label} aria-pressed={mode === label}
              className={'rounded-lg px-4 py-2 text-sm ' + (mode === label ? 'bg-primary text-primary-foreground' : 'border border-border')}
              onClick={() => setMode(label)}>{label}</button>
          ))}
        </div>
        {!browser && <PhoneSetup key={generation} locked={submitting} onChange={setProvider} />}
        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="bg-card border border-border rounded-xl p-10 text-center text-muted-foreground">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
            {browser ? 'Loading agents…' : 'Loading agents, contacts, and templates…'}
          </div>
        ) : browser ? <BrowserTest agents={agents} /> : mode === 'Campaign' ? (
          <PhoneCampaign agents={agents} templates={templates} contacts={contacts} provider={provider} onBusy={setSubmitting} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-card border border-border rounded-xl p-5 space-y-5">
              {/* Step 1 */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-semibold text-foreground">1. Select AI Agent</label>
                  <Link to="/agents" className="text-xs text-primary hover:underline">
                    Manage Agents
                  </Link>
                </div>
                <select
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                >
                  <option value="">-- Select an AI Agent --</option>
                  {agents.map((a) => (
                    <option key={a.agentId} value={a.agentId}>
                      {a.name} (v{a.version} &bull; {a.language} &bull; {a.ttsProvider})
                    </option>
                  ))}
                </select>
              </div>

              {/* Step 2 */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-semibold text-foreground">2. Select Contact</label>
                  <Link to="/contacts-management" className="text-xs text-primary hover:underline">
                    Manage Contacts
                  </Link>
                </div>
                <select
                  value={selectedContactId}
                  onChange={(e) => setSelectedContactId(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                >
                  <option value="">-- Select a Contact --</option>
                  {contacts.map((c) => (
                    <option key={c.contactId} value={c.contactId}>
                      {c.name} ({c.phone}) — {c.optedOut ? 'OPTED OUT' : `consent: ${c.consentStatus}`}
                    </option>
                  ))}
                </select>
              </div>

              {/* Optional Template */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Call Template (Optional)
                </label>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                >
                  <option value="">-- None (use Agent prompt) --</option>
                  {templates.map((t) => (
                    <option key={t.templateId} value={t.templateId}>
                      {t.title} ({t.type})
                    </option>
                  ))}
                </select>
              </div>

              {/* Step 3: Consent Review */}
              <div className="rounded-lg border border-border p-4 bg-muted/30 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  <span>3. Consent &amp; Opt-Out Verification</span>
                </div>
                {!selectedContact ? (
                  <p className="text-xs text-muted-foreground">Select a contact to verify calling permission.</p>
                ) : consentValid ? (
                  <div className="flex items-center gap-2 text-xs text-emerald-600 font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Consent granted and contact is not opted out. Permitted to call {selectedContact.phone}.</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-destructive font-medium">
                    <AlertCircle className="w-4 h-4" />
                    <span>
                      Blocked: {selectedContact.optedOut ? 'Contact has opted out.' : `Consent status is "${selectedContact.consentStatus}" (must be "granted").`}
                    </span>
                  </div>
                )}
              </div>

              {/* Step 4: Call Mode & Initiate */}
              <div className="flex items-center gap-3 text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isTestCall}
                    onChange={(e) => setIsTestCall(e.target.checked)}
                  />
                  <span>Mark as single Test Call</span>
                </label>
              </div>

              <Button
                type="button"
                variant="default"
                size="lg"
                className="w-full gap-2"
                disabled={(activeSession && activeSession.status !== 'ended') || !provider?.configured || submitting || !consentValid || !selectedAgentId}
                onClick={handleInitiateCall}
              >
                <Phone className="w-4 h-4" />
                <span>{submitting ? 'Initiating Call...' : isTestCall ? 'Initiate Permitted Test Call' : 'Initiate Outbound Call'}</span>
              </Button>
            </div>

            {/* Step 5: Outcome & Transcript */}
            <div className="lg:col-span-6 bg-card border border-border rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-foreground flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  <span>5. Call Outcome &amp; Transcript</span>
                </h2>
                {activeSession && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={refreshSessionAndTranscript}
                    disabled={refreshing}
                    className="gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </Button>
                )}
              </div>

              {!activeSession ? (
                <p className="text-sm text-muted-foreground py-8 text-center">
                  Initiate a call on the left to monitor its live status and inspect the persistent transcript.
                </p>
              ) : (
                <div className="space-y-4">
                  {activeSession.carrier === 'exotel' && activeSession.failureReason &&
                    <p role="alert" className="text-sm text-destructive">{activeSession.failureReason}</p>}
                  {activeSession.carrier && <p className="text-sm">Carrier · {activeSession.carrier} · {activeSession.carrierCost
                    ? [activeSession.carrierCost.amount, activeSession.carrierCost.currency || 'account units'].join(' ')
                    : 'Cost unavailable. Refresh after the call to check.'}</p>}
                  <div className="grid grid-cols-2 gap-3 text-xs bg-muted/40 p-3 rounded-lg">
                    <div>
                      <span className="text-muted-foreground">Session ID:</span>
                      <div className="font-mono text-foreground">{activeSession.voiceSessionId}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Call Status:</span>
                      <div className="font-semibold text-foreground">{activeSession.callStatus}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Outcome:</span>
                      <div className="text-foreground">{activeSession.outcome || 'Pending'}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Duration:</span>
                      <div className="text-foreground">{activeSession.durationSeconds || 0}s</div>
                    </div>
                  </div>

                  <div className="space-y-2 max-h-80 overflow-y-auto">
                    {transcriptError && <p role="alert" className="text-sm text-destructive">Transcript unavailable. Use Refresh to retry.</p>}
                    {(transcript?.turns || []).length === 0 ? (
                      <p className="text-xs text-muted-foreground">{transcriptError ? '' : activeSession.status === 'ended' ? 'No conversation recorded.' : 'Waiting for conversation turns…'}</p>
                    ) : (
                      transcript.turns.map((turn) => (
                        <div
                          key={turn.turnId}
                          className={`p-3 rounded-lg text-sm ${
                            turn.role === 'assistant'
                              ? 'bg-primary/10 text-foreground'
                              : 'bg-muted text-foreground'
                          }`}
                        >
                          <div className="text-xs font-semibold uppercase text-muted-foreground mb-1">
                            {turn.role} {turn.intent ? `• ${turn.intent}` : ''}
                          </div>
                          <div>{turn.text}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default StartCallGuidedWorkflow;
