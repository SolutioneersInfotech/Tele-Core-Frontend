import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { teleCoreApi } from '../../lib/api';

function formatMoney(minor, currency = 'INR') {
  const val = Number(minor || 0) / 100;
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(val);
  } catch {
    return `${currency} ${val.toFixed(2)}`;
  }
}

const BillingPage = () => {
  const [summary, setSummary] = useState(null);
  const [cycle, setCycle] = useState('monthly');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [gstin, setGstin] = useState('');
  const [taxRatePct, setTaxRatePct] = useState('18');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await teleCoreApi.getBillingSummary();
      setSummary(res);
      setCycle(res.subscription?.billingCycle || 'monthly');
      const d = res.subscription?.billingDetails || {};
      setCompanyName(d.companyName || '');
      setEmail(d.email || '');
      setGstin(d.gstin || '');
      setTaxRatePct(String(d.taxRatePct ?? 18));
    } catch (err) {
      setError(err?.message || 'Failed to load billing summary.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handlePlanChange = async (planId, commercialModel) => {
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      await teleCoreApi.updateSubscription({ planId, billingCycle: cycle, commercialModel });
      setMessage(`Updated subscription to ${planId} (${cycle}). Draft test billing — no live charge created.`);
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to change plan.');
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    setBusy(true);
    setError(null);
    try {
      await teleCoreApi.cancelSubscription();
      setMessage('Subscription marked cancelled. Sandbox access remains available in test environments.');
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to cancel subscription.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await teleCoreApi.updateBillingDetails({ companyName, email, gstin, taxRatePct: Number(taxRatePct) });
      setMessage('Billing & GST details saved.');
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to save billing details.');
    } finally {
      setBusy(false);
    }
  };

  const downloadInvoiceJson = (inv) => {
    const blob = new Blob([JSON.stringify(inv, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inv.invoiceNumber || inv.invoiceId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sub = summary?.subscription;
  const plan = summary?.plan;
  const costs = summary?.costs || {};
  const cons = summary?.consumption || {};
  const ent = plan?.entitlements || {};

  return (
    <div className="min-h-screen bg-background flex">
      <Helmet>
        <title>Billing &amp; Usage — TeleAI</title>
      </Helmet>
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Billing, Plans &amp; Usage Ledger</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage draft subscription plans, BYOK vs platform-managed usage, invoices, and Razorpay test-mode integration.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-500/15 text-amber-800 border border-amber-500/30">
            Draft Test Pricing · No Live Charges
          </span>
        </div>

        {error && <div role="alert" className="rounded-lg bg-destructive/10 border border-destructive/30 px-4 py-3 text-sm text-destructive">{error}</div>}
        {message && <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-4 py-3 text-sm text-emerald-700">{message}</div>}

        {loading ? (
          <div className="h-40 bg-muted/40 animate-pulse rounded-xl" />
        ) : (
          <>
            {/* Current Plan & Cost Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-card border border-border rounded-xl p-4">
                <p className="text-xs text-muted-foreground">Current Plan</p>
                <p className="text-lg font-semibold text-foreground mt-1">{plan?.name}</p>
                <p className="text-xs text-muted-foreground capitalize mt-0.5">{sub?.status} · {sub?.billingCycle} · {sub?.commercialModel?.toUpperCase()}</p>
              </div>
              <div className="bg-card border border-border rounded-xl p-4">
                <p className="text-xs text-muted-foreground">Platform Subscription</p>
                <p className="text-lg font-semibold text-foreground mt-1">{formatMoney(costs.planMinor, costs.currency)}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Actual billed: {formatMoney(costs.actualBilledMinor, costs.currency)}</p>
              </div>
              <div className="bg-card border border-border rounded-xl p-4">
                <p className="text-xs text-muted-foreground">Est. Provider Costs (Separate)</p>
                <p className="text-lg font-semibold text-foreground mt-1">{formatMoney(costs.estimatedProviderMinor, costs.currency)}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {sub?.commercialModel === 'byok' ? 'Paid directly to your carrier/AI provider' : 'Managed under platform allowance'}
                </p>
              </div>
              <div className="bg-card border border-border rounded-xl p-4">
                <p className="text-xs text-muted-foreground">Razorpay Integration</p>
                <p className="text-lg font-semibold text-foreground mt-1">{summary?.razorpayTestModeReady ? 'Test Mode Ready' : 'Mock Mode'}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Live billing disabled for safety</p>
              </div>
            </div>

            {/* Commercial Model Toggle (BYOK vs Managed) */}
            <div className="bg-card border border-border rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-foreground">Commercial Model</h2>
                <p className="text-xs text-muted-foreground">
                  BYOK (Customer-Managed) never double-charges your own telephony/AI carrier bills. Switching requires explicit confirmation.
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={sub?.commercialModel === 'byok' ? 'default' : 'outline'}
                  disabled={busy}
                  onClick={() => handlePlanChange(sub.planId, 'byok')}
                >
                  Customer-Managed (BYOK)
                </Button>
                <Button
                  size="sm"
                  variant={sub?.commercialModel === 'managed' ? 'default' : 'outline'}
                  disabled={busy}
                  onClick={() => handlePlanChange(sub.planId, 'managed')}
                >
                  Platform-Managed
                </Button>
              </div>
            </div>

            {/* Consumption Progress */}
            <div className="bg-card border border-border rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-semibold text-foreground">Allowance Consumption ({summary?.periodKey})</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {[
                  { label: 'Outbound Minutes', used: cons.outbound_minutes || 0, limit: ent.includedOutboundMinutes || 60 },
                  { label: 'Inbound Minutes', used: cons.inbound_minutes || 0, limit: ent.includedInboundMinutes || 60 },
                  { label: 'TTS Characters', used: cons.tts_characters || 0, limit: ent.includedTtsChars || 250000 },
                ].map((bar) => {
                  const pct = Math.min(100, Math.round((bar.used / Math.max(1, bar.limit)) * 100));
                  return (
                    <div key={bar.label} className="space-y-1">
                      <div className="flex justify-between">
                        <span className="font-medium text-foreground">{bar.label}</span>
                        <span className="text-muted-foreground">{bar.used.toLocaleString()} / {bar.limit.toLocaleString()}</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div className={`h-full ${pct >= 90 ? 'bg-destructive' : 'bg-primary'}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Plan Comparison */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">Draft Test Plans</h2>
                <div className="flex gap-1.5">
                  {['monthly', 'annual'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCycle(c)}
                      className={`px-3 py-1 rounded-md text-xs capitalize border ${cycle === c ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-muted-foreground border-border'}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {(summary?.plans || []).map((p) => {
                  const active = p.planId === sub?.planId && cycle === (sub?.billingCycle || 'monthly');
                  const price = cycle === 'annual' ? p.annualMinor : p.monthlyMinor;
                  return (
                    <div key={p.planId} className={`bg-card border rounded-xl p-4 flex flex-col justify-between space-y-3 ${active ? 'border-primary ring-1 ring-primary' : 'border-border'}`}>
                      <div className="space-y-1">
                        <p className="font-semibold text-sm text-foreground">{p.name}</p>
                        <p className="text-lg font-bold text-foreground">{formatMoney(price, p.currency)}<span className="text-xs font-normal text-muted-foreground">/{cycle === 'annual' ? 'yr' : 'mo'}</span></p>
                        <p className="text-[11px] text-muted-foreground">{p.entitlements.maxAgents} agents · {p.entitlements.maxConcurrentCalls} concurrent</p>
                      </div>
                      <Button size="sm" variant={active ? 'outline' : 'default'} disabled={busy || active} onClick={() => handlePlanChange(p.planId)}>
                        {active ? 'Current Plan' : 'Select Plan'}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Billing Details & Invoices */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form onSubmit={handleSaveDetails} className="bg-card border border-border rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-semibold text-foreground">Billing &amp; Configurable GST Details</h2>
                <Input label="Company / Legal Name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                <Input label="Billing Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="GSTIN (Optional)" value={gstin} onChange={(e) => setGstin(e.target.value)} />
                  <Input label="Tax Rate (%)" type="number" min={0} max={100} value={taxRatePct} onChange={(e) => setTaxRatePct(e.target.value)} />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" size="sm" disabled={busy}>Save Billing Details</Button>
                  {sub?.status !== 'cancelled' && sub?.planId !== 'free_sandbox' && (
                    <Button type="button" size="sm" variant="outline" disabled={busy} onClick={handleCancel}>Cancel Subscription</Button>
                  )}
                </div>
              </form>

              <div className="bg-card border border-border rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-semibold text-foreground">Invoices &amp; Receipts ({summary?.invoices?.length || 0})</h2>
                {(summary?.invoices || []).length === 0 ? (
                  <p className="text-xs text-muted-foreground">No invoices generated yet.</p>
                ) : (
                  <div className="divide-y divide-border text-xs">
                    {summary.invoices.map((inv) => (
                      <div key={inv.invoiceId} className="py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-foreground">{inv.invoiceNumber} · {formatMoney(inv.totalMinor, inv.currency)}</p>
                          <p className="text-muted-foreground capitalize">{inv.status} · {new Date(inv.issuedAt).toLocaleDateString()}</p>
                        </div>
                        <Button size="sm" variant="outline" onClick={() => downloadInvoiceJson(inv)}>Download</Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default BillingPage;
