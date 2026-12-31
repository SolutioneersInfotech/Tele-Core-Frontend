import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import Sidebar from '../../components/ui/Sidebar';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { teleCoreApi } from '../../lib/api';

const InboundCallsPage = () => {
  const [numbers, setNumbers] = useState([]);
  const [capabilities, setCapabilities] = useState({});
  const [agents, setAgents] = useState([]);
  const [inboundCalls, setInboundCalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Create form
  const [phoneNumber, setPhoneNumber] = useState('');
  const [label, setLabel] = useState('');
  const [provider, setProvider] = useState('twilio');
  const [agentId, setAgentId] = useState('');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [windowStart, setWindowStart] = useState('09:00');
  const [windowEnd, setWindowEnd] = useState('18:00');
  const [ivrEnabled, setIvrEnabled] = useState(true);
  const [ivrOptions, setIvrOptions] = useState([
    { digit: '1', label: 'Sales', action: 'department', department: 'sales', speechKeywords: ['sales'] },
    { digit: '2', label: 'Human Support', action: 'transfer', transferDestinationId: 'dst_1', speechKeywords: ['support', 'human'] },
  ]);
  const [transferEnabled, setTransferEnabled] = useState(true);
  const [transferPhone, setTransferPhone] = useState('');
  const [transferLabel, setTransferLabel] = useState('Support Desk');

  // Simulator
  const [simNumberId, setSimNumberId] = useState('');
  const [simFrom, setSimFrom] = useState('+919876543210');
  const [simDigit, setSimDigit] = useState('1');
  const [simUtterance, setSimUtterance] = useState('Please transfer me to a human supervisor.');
  const [simResult, setSimResult] = useState(null);
  const [simBusy, setSimBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [numRes, agentsRes, callsRes] = await Promise.all([
        teleCoreApi.listInboundNumbers(),
        teleCoreApi.listAgents().catch(() => ({ items: [] })),
        teleCoreApi.listInboundCalls().catch(() => ({ items: [] })),
      ]);
      setNumbers(numRes.items || []);
      setCapabilities(numRes.capabilities || {});
      setAgents(agentsRes.items || []);
      setInboundCalls(callsRes.items || []);
      if (numRes.items?.length && !simNumberId) {
        setSimNumberId(numRes.items[0].numberId);
      }
    } catch (err) {
      setError(err?.message || 'Failed to load inbound calling configuration.');
    } finally {
      setLoading(false);
    }
  }, [simNumberId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreateNumber = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const approvedDestinations = transferEnabled && transferPhone.trim()
        ? [{ destinationId: 'dst_1', label: transferLabel.trim() || 'Support Desk', phone: transferPhone.trim(), supervisor: true }]
        : [];
      const usedDigits = new Set();
      for (const opt of ivrOptions) {
        const d = String(opt.digit || '').trim();
        if (ivrEnabled && (!d || usedDigits.has(d))) {
          setError(`Duplicate or empty IVR digit "${d}". Each IVR option must have a unique digit.`);
          return;
        }
        usedDigits.add(d);
      }
      const normalizedOptions = ivrOptions.map((opt) => ({
        ...opt,
        ...(opt.action === 'transfer' && !opt.transferDestinationId ? { transferDestinationId: 'dst_1' } : {}),
      }));
      const dynamicWelcome =
        normalizedOptions.length > 0
          ? `Welcome to TeleAI. ${normalizedOptions.map((o) => `Press ${o.digit} for ${o.label}`).join(', ')}.`
          : 'Welcome to TeleAI. How can I help you today?';

      const created = await teleCoreApi.createInboundNumber({
        phoneNumber: phoneNumber.trim(),
        label: label.trim() || phoneNumber.trim(),
        provider,
        agentId: agentId || undefined,
        timezone,
        businessHours: [{ days: [1, 2, 3, 4, 5, 6], startTime: windowStart, endTime: windowEnd }],
        ivr: {
          enabled: ivrEnabled && Boolean(capabilities[provider]?.dtmfIvr ?? true),
          welcomeGreeting: dynamicWelcome,
          speechEnabled: Boolean(capabilities[provider]?.speechIvr ?? true),
          options: normalizedOptions,
        },
        transferRules: {
          enabled: transferEnabled && approvedDestinations.length > 0 && Boolean(capabilities[provider]?.humanTransfer ?? true),
          allowCustomerRequest: true,
          supervisorEscalation: true,
          fallbackAction: 'callback_request',
          approvedDestinations,
        },
      });
      setPhoneNumber('');
      setLabel('');
      setSimNumberId(created.numberId);
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to register inbound number.');
    }
  };

  const handleSimulate = async (e) => {
    e.preventDefault();
    if (!simNumberId) return;
    setSimBusy(true);
    setError(null);
    try {
      const res = await teleCoreApi.simulateInboundCall({
        numberId: simNumberId,
        fromNumber: simFrom,
        ivrDigit: simDigit,
        callerUtterance: simUtterance,
      });
      setSimResult(res);
      await load();
    } catch (err) {
      setError(err?.message || 'Simulation failed.');
    } finally {
      setSimBusy(false);
    }
  };

  const addIvrOption = () => {
    const used = new Set(ivrOptions.map((o) => String(o.digit || '').trim()));
    const nextDigit = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].find((d) => !used.has(d));
    if (!nextDigit) {
      setError('All 10 DTMF digits (0-9) are already assigned.');
      return;
    }
    setIvrOptions((prev) => [...prev, { digit: nextDigit, label: `Option ${nextDigit}`, action: 'department', department: 'general', speechKeywords: [] }]);
  };

  const selectedCap = capabilities[provider] || {};

  return (
    <div className="min-h-screen bg-background flex">
      <Helmet>
        <title>Inbound Calls &amp; IVR — TeleAI</title>
      </Helmet>
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Inbound Calls, IVR &amp; Human Transfer</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure inbound phone numbers, business hours, ordered IVR routing, approved human transfer destinations, and test flows safely in the simulator.
          </p>
        </div>

        {error && (
          <div role="alert" className="rounded-lg bg-destructive/10 border border-destructive/30 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* Provider Capability Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.values(capabilities).map((cap) => (
            <div key={cap.provider} className="bg-card border border-border rounded-xl p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-foreground capitalize">{cap.provider}</span>
                <span className={`px-2 py-0.5 rounded-full ${cap.dtmfIvr ? 'bg-emerald-500/10 text-emerald-700' : 'bg-amber-500/10 text-amber-700'}`}>
                  {cap.dtmfIvr ? 'Full IVR + Transfer' : 'Hosted Flow Only'}
                </span>
              </div>
              <p className="text-muted-foreground">{cap.notes}</p>
            </div>
          ))}
        </div>

        {/* Register Inbound Number + Visual Routing Builder */}
        <form onSubmit={handleCreateNumber} className="bg-card border border-border rounded-xl p-5 space-y-5">
          <h2 className="text-sm font-semibold text-foreground">Assign Inbound Number &amp; Routing Flow</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Inbound Phone (E.164)" placeholder="+15551234567" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required />
            <Input label="Line Label" placeholder="Main Support Line" value={label} onChange={(e) => setLabel(e.target.value)} />
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Provider</label>
              <select value={provider} onChange={(e) => setProvider(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground">
                <option value="twilio">Twilio</option>
                <option value="plivo">Plivo</option>
                <option value="exotel">Exotel (Hosted Flow)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Default AI Agent</label>
              <select value={agentId} onChange={(e) => setAgentId(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground">
                <option value="">None</option>
                {agents.map((a) => <option key={a.agentId} value={a.agentId}>{a.name}</option>)}
              </select>
            </div>
            <Input label="Business Hours Start" type="time" value={windowStart} onChange={(e) => setWindowStart(e.target.value)} />
            <Input label="Business Hours End" type="time" value={windowEnd} onChange={(e) => setWindowEnd(e.target.value)} />
          </div>

          {/* Ordered IVR Routing Steps */}
          <div className="rounded-lg bg-muted/30 border border-border p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={ivrEnabled && selectedCap.dtmfIvr !== false}
                  disabled={selectedCap.dtmfIvr === false}
                  onChange={(e) => setIvrEnabled(e.target.checked)}
                />
                <span>IVR Menu Builder {selectedCap.dtmfIvr === false ? '(Unsupported on Exotel — configure in App Bazaar)' : ''}</span>
              </label>
              {selectedCap.dtmfIvr !== false && (
                <Button type="button" size="sm" variant="outline" onClick={addIvrOption}>Add Option</Button>
              )}
            </div>
            {ivrEnabled && selectedCap.dtmfIvr !== false && (
              <div className="space-y-2">
                {ivrOptions.map((opt, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                    <input value={opt.digit} onChange={(e) => setIvrOptions((prev) => prev.map((o, i) => i === idx ? { ...o, digit: e.target.value } : o))} placeholder="Digit" className="rounded border border-border bg-background px-2 py-1.5" />
                    <input value={opt.label} onChange={(e) => setIvrOptions((prev) => prev.map((o, i) => i === idx ? { ...o, label: e.target.value } : o))} placeholder="Label" className="rounded border border-border bg-background px-2 py-1.5" />
                    <select
                      value={opt.action}
                      onChange={(e) => {
                        const action = e.target.value;
                        setIvrOptions((prev) =>
                          prev.map((o, i) =>
                            i === idx
                              ? { ...o, action, ...(action === 'transfer' ? { transferDestinationId: o.transferDestinationId || 'dst_1' } : {}) }
                              : o,
                          ),
                        );
                      }}
                      className="rounded border border-border bg-background px-2 py-1.5"
                    >
                      <option value="department">Route Department</option>
                      <option value="agent">Route AI Agent</option>
                      <option value="transfer">Human Transfer</option>
                      <option value="voicemail">Voicemail</option>
                    </select>
                    <Button type="button" size="sm" variant="outline" onClick={() => setIvrOptions((prev) => prev.filter((_, i) => i !== idx))}>Remove</Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Human Transfer Destination */}
          <div className="rounded-lg bg-muted/30 border border-border p-4 space-y-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <input
                type="checkbox"
                checked={transferEnabled && selectedCap.humanTransfer !== false}
                disabled={selectedCap.humanTransfer === false}
                onChange={(e) => setTransferEnabled(e.target.checked)}
              />
              <span>Approved Human Transfer Destination {selectedCap.humanTransfer === false ? '(Unsupported on Exotel)' : ''}</span>
            </label>
            {transferEnabled && selectedCap.humanTransfer !== false && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Input label="Destination Label" value={transferLabel} onChange={(e) => setTransferLabel(e.target.value)} />
                <Input label="Approved Phone (E.164, loop-protected)" placeholder="+15559998888" value={transferPhone} onChange={(e) => setTransferPhone(e.target.value)} />
              </div>
            )}
          </div>

          <Button type="submit">Save Inbound Number</Button>
        </form>

        {/* Configured Numbers & Deterministic Simulator */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card border border-border rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-foreground">Configured Inbound Numbers ({numbers.length})</h2>
            {loading ? (
              <div className="h-20 bg-muted/40 animate-pulse rounded-lg" />
            ) : numbers.length === 0 ? (
              <p className="text-xs text-muted-foreground">No inbound numbers configured yet.</p>
            ) : (
              <div className="divide-y divide-border text-xs">
                {numbers.map((n) => (
                  <div key={n.numberId} className="py-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-foreground">{n.label} <span className="font-mono text-muted-foreground ml-1">{n.phoneNumber}</span></p>
                      <p className="text-muted-foreground capitalize">{n.provider} · {n.timezone} · IVR: {n.ivr?.enabled ? 'On' : 'Off'} · Transfer: {n.transferRules?.enabled ? 'On' : 'Off'}</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={async () => { await teleCoreApi.deleteInboundNumber(n.numberId); await load(); }}>
                      <Icon name="Trash2" size={14} />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleSimulate} className="bg-card border border-border rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-foreground">Deterministic Inbound Simulator (Zero Carrier / AI Cost)</h2>
            <select value={simNumberId} onChange={(e) => setSimNumberId(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground">
              <option value="">Select inbound number...</option>
              {numbers.map((n) => <option key={n.numberId} value={n.numberId}>{n.label} ({n.phoneNumber})</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <Input label="Caller Number" value={simFrom} onChange={(e) => setSimFrom(e.target.value)} />
              <Input label="IVR Digit" value={simDigit} onChange={(e) => setSimDigit(e.target.value)} />
            </div>
            <Input label="Caller Utterance" value={simUtterance} onChange={(e) => setSimUtterance(e.target.value)} />
            <Button type="submit" size="sm" disabled={simBusy || !simNumberId}>
              {simBusy ? 'Simulating...' : 'Run Inbound Simulation'}
            </Button>
            {simResult && (
              <div className="rounded-lg bg-muted/40 border border-border p-3 text-xs space-y-1">
                <p className="font-semibold text-foreground">Outcome: {simResult.outcome} (Paid requests: {simResult.paidRequests})</p>
                {(simResult.steps || []).map((st, idx) => (
                  <p key={idx} className="text-muted-foreground">• <strong>{st.stage}</strong>: {JSON.stringify(st)}</p>
                ))}
              </div>
            )}
          </form>
        </div>

        {/* Recent Inbound Calls */}
        <div className="bg-card border border-border rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-foreground">Recent Inbound Calls ({inboundCalls.length})</h2>
          {inboundCalls.length === 0 ? (
            <p className="text-xs text-muted-foreground">No inbound calls recorded yet. Run the simulator above to test your routing flow.</p>
          ) : (
            <div className="divide-y divide-border text-xs">
              {inboundCalls.slice(0, 10).map((c) => (
                <div key={c.voiceSessionId} className="py-2 flex items-center justify-between">
                  <span className="font-mono text-foreground">{c.fromNumber || 'Unknown'} → {c.toNumber}</span>
                  <span className="text-muted-foreground">{c.outcome || c.callStatus} · {c.transferStatus ? `Transfer: ${c.transferStatus}` : `${c.durationSeconds || 0}s`}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default InboundCallsPage;
