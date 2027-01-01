import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useNavigate } from 'react-router-dom';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { teleCoreApi } from '../../lib/api';

const STEPS = [
  '1. Welcome & Business Profile',
  '2. Industry & Primary Use Case',
  '3. Preferred Language',
  '4. Create Your First AI Agent',
  '5. Knowledge & Greeting',
  '6. AI Model & Speech Provider',
  '7. Connect Telephony Provider (Optional)',
  '8. Add a Consented Test Contact',
  '9. Run Simulation or Authorized Test',
  '10. Review Readiness & Open Dashboard',
];

const OnboardingPage = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [step, setStep] = useState(1);
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('sales-qualification');
  const [language, setLanguage] = useState('en-IN');
  const [agentName, setAgentName] = useState('');
  const [greeting, setGreeting] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [ttsProvider, setTtsProvider] = useState('google');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactConsent, setContactConsent] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await teleCoreApi.getOnboarding();
      setData(res);
      setStep(res.state?.currentStep || 1);
      setCompanyName(res.state?.businessProfile?.companyName || '');
      const ind = res.state?.businessProfile?.industry || 'sales-qualification';
      setIndustry(ind);
      setLanguage(res.state?.businessProfile?.preferredLanguage || 'en-IN');
      const tpl = (res.templates || []).find((t) => t.id === ind) || (res.templates || [])[0];
      let savedDraft = null;
      try { savedDraft = JSON.parse(localStorage.getItem('teleai_onboarding_agent_draft') || 'null'); } catch { savedDraft = null; }
      if (savedDraft) {
        if (savedDraft.agentName) setAgentName(savedDraft.agentName);
        if (savedDraft.greeting) setGreeting(savedDraft.greeting);
        if (savedDraft.systemPrompt) setSystemPrompt(savedDraft.systemPrompt);
        if (savedDraft.ttsProvider) setTtsProvider(savedDraft.ttsProvider);
      } else if (tpl) {
        setAgentName((prev) => prev || tpl.name);
        setGreeting((prev) => prev || tpl.greeting.replace('{{company}}', res.state?.businessProfile?.companyName || 'our team'));
        setSystemPrompt((prev) => prev || tpl.systemPrompt);
      }
    } catch (err) {
      setError(err?.message || 'Failed to load onboarding progress.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveProgress = async (nextStep, extra = {}) => {
    setBusy(true);
    setError(null);
    try {
      try {
        localStorage.setItem(
          'teleai_onboarding_agent_draft',
          JSON.stringify({ agentName, greeting, systemPrompt, ttsProvider }),
        );
      } catch { /* ignore storage quota */ }
      const completed = [...new Set([...(data?.state?.completedSteps || []), step])];
      const updated = await teleCoreApi.updateOnboarding({
        currentStep: nextStep,
        completedSteps: completed,
        businessProfile: { companyName, industry, preferredLanguage: language },
        ...extra,
      });
      setData(updated);
      setStep(nextStep);
    } catch (err) {
      setError(err?.message || 'Failed to save progress.');
    } finally {
      setBusy(false);
    }
  };

  const applyTemplate = (tpl) => {
    setIndustry(tpl.id);
    setAgentName(tpl.name);
    setGreeting(tpl.greeting.replace('{{company}}', companyName || 'our team'));
    setSystemPrompt(tpl.systemPrompt);
    setLanguage(tpl.language || 'en-IN');
  };

  const handleCreateFirstAgent = async () => {
    setBusy(true);
    setError(null);
    try {
      const created = await teleCoreApi.createAgent({
        name: agentName.trim() || 'My First Voice Agent',
        systemPrompt: systemPrompt.trim() || 'Be polite and concise.',
        greeting: greeting.trim() || 'Hello! How can I help you today?',
        language,
        ttsProvider,
      });
      setMessage(`Created agent "${created.name}".`);
      try { localStorage.removeItem('teleai_onboarding_agent_draft'); } catch { /* noop */ }
      await teleCoreApi.recordProductEvent({ eventType: 'first_agent_created' }).catch(() => {});
      await saveProgress(7, { firstAgentId: created.agentId });
    } catch (err) {
      setError(err?.message || 'Failed to create agent.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddContact = async () => {
    setBusy(true);
    setError(null);
    try {
      const created = await teleCoreApi.createContact({
        name: contactName.trim() || 'Test Contact',
        phone: contactPhone.trim(),
        consentStatus: contactConsent ? 'granted' : 'pending',
        optedOut: false,
      });
      setMessage(`Added contact "${created.name}".`);
      await saveProgress(9, { firstContactId: created.contactId });
    } catch (err) {
      setError(err?.message || 'Failed to add contact (use E.164 format like +919876543210).');
    } finally {
      setBusy(false);
    }
  };

  const handleDismiss = async () => {
    await teleCoreApi.updateOnboarding({ dismissed: true }).catch(() => {});
    navigate('/dashboard');
  };

  const handleFinish = async () => {
    await teleCoreApi.updateOnboarding({ currentStep: 10, completedSteps: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], dismissed: true }).catch(() => {});
    await teleCoreApi.recordProductEvent({ eventType: 'onboarding_completed' }).catch(() => {});
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Helmet><title>Guided Onboarding — TeleAI</title></Helmet>
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 lg:p-8 max-w-5xl mx-auto w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Guided Setup Wizard</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Progress saves automatically. You can skip optional steps and explore with browser simulation without paid credentials.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={handleDismiss}>Don&apos;t show again</Button>
        </div>

        {/* Step Indicator */}
        <div className="bg-card border border-border rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{STEPS[step - 1]}</span>
            <span>Step {step} of 10 • Checklist {data?.progressPct ?? 0}%</span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div className="h-full bg-primary transition-all" style={{ width: `${(step / 10) * 100}%` }} />
          </div>
        </div>

        {message && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">{message}</div>}
        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>}

        <section className="bg-card border border-border rounded-xl p-6 space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Welcome to TeleAI</h2>
              <p className="text-sm text-muted-foreground">Tell us your business name so we can personalize your first AI voice agent template.</p>
              <Input label="Business / Organization Name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="e.g., Acme Solutions" />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Select Industry Template</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(data?.templates || []).map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => applyTemplate(tpl)}
                    className={`text-left p-3.5 rounded-lg border text-sm ${industry === tpl.id ? 'border-primary bg-primary/10' : 'border-border hover:bg-muted'}`}
                  >
                    <div className="font-semibold text-foreground">{tpl.industry}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{tpl.name}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Select Preferred Language</h2>
              <select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full max-w-sm px-3 py-2 rounded-lg border border-border bg-background text-sm">
                <option value="en-IN">Indian English (en-IN)</option>
                <option value="hi-IN">Hindi (hi-IN)</option>
                <option value="en-US">English US (en-US)</option>
              </select>
            </div>
          )}

          {(step === 4 || step === 5 || step === 6) && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Configure Your First AI Agent</h2>
              <Input label="Agent Name" value={agentName} onChange={(e) => setAgentName(e.target.value)} />
              <Input label="Opening Greeting" value={greeting} onChange={(e) => setGreeting(e.target.value)} />
              <div>
                <label className="block text-sm font-medium mb-1">System Prompt &amp; Knowledge Instructions</label>
                <textarea rows={3} value={systemPrompt} onChange={(e) => setSystemPrompt(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Speech Synthesis Provider</label>
                <select value={ttsProvider} onChange={(e) => setTtsProvider(e.target.value)} className="w-full max-w-sm px-3 py-2 rounded-lg border border-border bg-background text-sm">
                  <option value="google">Google Cloud TTS (Default)</option>
                  <option value="sarvam">Sarvam AI (Indian Languages)</option>
                </select>
              </div>
              <Button disabled={busy} onClick={handleCreateFirstAgent}>Save Agent &amp; Continue</Button>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Connect Telephony Provider (Optional)</h2>
              <p className="text-sm text-muted-foreground">
                You can connect Twilio, Plivo, or Exotel anytime to place real PSTN calls. Skip this step to test immediately in your browser at zero cost.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/readiness"><Button variant="outline" size="sm">Open Provider Comparison &amp; Webhook Guide</Button></Link>
                <Link to="/start-call-campaign"><Button variant="outline" size="sm">Connect Carrier Account</Button></Link>
              </div>
            </div>
          )}

          {step === 8 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Add a Consented Test Contact</h2>
              <p className="text-xs text-muted-foreground">TeleAI enforces explicit consent before any outbound call. TeleAI never places a real call automatically.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Contact Name" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Riya Sharma" />
                <Input label="E.164 Phone Number" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="+919876543210" />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={contactConsent} onChange={(e) => setContactConsent(e.target.checked)} />
                Explicit calling consent granted
              </label>
              <Button disabled={busy || !contactPhone.trim()} onClick={handleAddContact}>Save Contact &amp; Continue</Button>
            </div>
          )}

          {step === 9 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Run a Safe Simulation or Authorized Phone Test</h2>
              <div className="p-3.5 rounded-lg bg-muted/60 text-xs text-muted-foreground space-y-1">
                <div><strong>Browser Simulation:</strong> {data?.estimatedCosts?.browserSimulation || 'Zero carrier cost'}</div>
                <div><strong>Phone Calls:</strong> {data?.estimatedCosts?.outboundPhoneNote}</div>
              </div>
              <Link to="/start-call-campaign"><Button size="sm">Open Test &amp; Outbound Call Console</Button></Link>
            </div>
          )}

          {step === 10 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Setup Readiness Summary</h2>
              <div className="space-y-2">
                {(data?.checklist || []).map((item) => (
                  <div key={item.id} className="flex items-center justify-between border border-border rounded-lg p-3 text-sm">
                    <div>
                      <div className="font-medium text-foreground">{item.done ? '✓ ' : '○ '}{item.title}</div>
                      <div className="text-xs text-muted-foreground">{item.explanation}</div>
                    </div>
                    <Link to={item.actionPath} className="text-xs text-primary hover:underline">Configure</Link>
                  </div>
                ))}
              </div>
              <Button onClick={handleFinish}>Open Dashboard</Button>
            </div>
          )}

          <div className="pt-4 border-t border-border flex items-center justify-between">
            <Button variant="outline" size="sm" disabled={step <= 1 || busy} onClick={() => saveProgress(Math.max(1, step - 1))}>Back</Button>
            <div className="flex gap-2">
              {step < 10 && (
                <Button variant="outline" size="sm" disabled={busy} onClick={() => saveProgress(step + 1, { skippedSteps: [...new Set([...(data?.state?.skippedSteps || []), step])] })}>
                  Skip Step
                </Button>
              )}
              {step < 10 && (
                <Button size="sm" disabled={busy} onClick={() => saveProgress(step + 1)}>Next Step</Button>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default OnboardingPage;
