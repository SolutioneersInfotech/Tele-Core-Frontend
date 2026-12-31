import React, { useState, useMemo } from 'react';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { teleCoreApi } from '../../lib/api';

const TIMEZONES = [
  'Asia/Kolkata',
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Asia/Singapore',
  'Asia/Dubai',
];

const WEEKDAYS = [
  { id: 1, label: 'Mon' },
  { id: 2, label: 'Tue' },
  { id: 3, label: 'Wed' },
  { id: 4, label: 'Thu' },
  { id: 5, label: 'Fri' },
  { id: 6, label: 'Sat' },
  { id: 0, label: 'Sun' },
];

// Convert a timezone-less datetime-local value (YYYY-MM-DDTHH:mm) in the chosen IANA timezone to UTC ISO string.
function wallClockToUtcIso(localDateTime, timeZone) {
  if (!localDateTime) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(localDateTime);
  if (!m) return new Date(localDateTime).toISOString();
  const [, y, mo, d, h, mi] = m.map(Number);
  const utcGuess = Date.UTC(y, mo - 1, d, h, mi, 0);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(new Date(utcGuess));
  const get = (t) => Number(parts.find((p) => p.type === t)?.value || 0);
  const tzAsUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'));
  const offsetMs = tzAsUtc - utcGuess;
  return new Date(utcGuess - offsetMs).toISOString();
}

const CampaignWizard = ({ agents, contacts, templates, accounts, onClose, onCreated }) => {
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [createdCampaign, setCreatedCampaign] = useState(null);

  // Step 1: Basics, Agent, Template, Provider
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [agentId, setAgentId] = useState(agents[0]?.agentId || '');
  const [templateId, setTemplateId] = useState('');
  const [providerRef, setProviderRef] = useState('');
  const [dryRun, setDryRun] = useState(true);

  // Step 2: Recipients (existing contacts, tags, or CSV/XLSX import)
  const [recipientMode, setRecipientMode] = useState('contacts');
  const [selectedContactIds, setSelectedContactIds] = useState(
    contacts.filter((c) => c.consentStatus === 'granted' && !c.optedOut).map((c) => c.contactId),
  );
  const [contactGroup, setContactGroup] = useState('');
  const [importFormat, setImportFormat] = useState('csv');
  const [importContent, setImportContent] = useState('');
  const [defaultCountryCode, setDefaultCountryCode] = useState('+91');
  const [importPreview, setImportPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Step 3: Schedule, Calling Windows, Limits & Retries
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [startAt, setStartAt] = useState('');
  const [windowDays, setWindowDays] = useState([1, 2, 3, 4, 5, 6]);
  const [windowStart, setWindowStart] = useState('09:00');
  const [windowEnd, setWindowEnd] = useState('19:00');
  const [maxConcurrentCalls, setMaxConcurrentCalls] = useState(2);
  const [dailySpendLimitUsd, setDailySpendLimitUsd] = useState(25);
  const [campaignSpendLimitUsd, setCampaignSpendLimitUsd] = useState(50);
  const [maxCallDurationSeconds, setMaxCallDurationSeconds] = useState(300);
  const [maxRetries, setMaxRetries] = useState(1);
  const [retryDelaySeconds, setRetryDelaySeconds] = useState(300);
  const [retryOn, setRetryOn] = useState(['busy', 'no-answer', 'failed']);

  const selectedAgent = useMemo(() => agents.find((a) => a.agentId === agentId) || null, [agents, agentId]);

  const toggleContact = (id) => {
    setSelectedContactIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleDay = (d) => {
    setWindowDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  const toggleRetryOn = (status) => {
    setRetryOn((prev) => (prev.includes(status) ? prev.filter((x) => x !== status) : [...prev, status]));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setImportPreview(null);
    const isXlsx = file.name.toLowerCase().endsWith('.xlsx');
    setImportFormat(isXlsx ? 'xlsx' : 'csv');
    if (isXlsx) {
      const buf = await file.arrayBuffer();
      const bytes = new Uint8Array(buf);
      let binary = '';
      for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
      setImportContent(btoa(binary));
    } else {
      setImportContent(await file.text());
    }
  };

  const runImportPreview = async () => {
    if (!importContent.trim()) {
      setImportPreview(null);
      setError('Paste CSV rows or upload a CSV / XLSX file first.');
      return;
    }
    setPreviewLoading(true);
    setError(null);
    setImportPreview(null);
    try {
      const res = await teleCoreApi.previewContactImport({
        format: importFormat,
        content: importContent,
        defaultCountryCode,
        defaultConsentStatus: 'granted',
        group: contactGroup || undefined,
      });
      setImportPreview(res);
    } catch (err) {
      setImportPreview(null);
      setError(err?.message || 'Failed to preview contact import.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const recipientCount = useMemo(() => {
    if (recipientMode === 'import') return importPreview?.summary?.validCount || 0;
    if (recipientMode === 'tag') {
      const tag = contactGroup.trim();
      if (!tag) return 0;
      return contacts.filter((c) => Array.isArray(c.tags) && c.tags.includes(tag)).length;
    }
    return selectedContactIds.length;
  }, [recipientMode, importPreview, contactGroup, contacts, selectedContactIds]);

  const estimatedCostUsd = useMemo(() => {
    if (dryRun) return 0;
    const mins = recipientCount * Math.min(2, maxCallDurationSeconds / 60);
    return Number((mins * 0.03).toFixed(2));
  }, [dryRun, recipientCount, maxCallDurationSeconds]);

  const handleSubmit = async (startImmediately = false) => {
    setError(null);
    if (!name.trim()) {
      setError('Campaign name is required.');
      setStep(1);
      return;
    }
    if (!agentId) {
      setError('Select an AI agent for this campaign.');
      setStep(1);
      return;
    }
    if (recipientMode === 'import' && !importPreview?.validRows?.length) {
      setError('Validate and preview your current CSV / Excel import before creating the campaign.');
      setStep(2);
      return;
    }
    setSubmitting(true);
    try {
      let target = createdCampaign;
      if (!target) {
        const payload = {
          name: name.trim(),
          description: description.trim(),
          agentId,
          templateId: templateId || undefined,
          providerRef: providerRef || undefined,
          dryRun,
          contactGroup: contactGroup.trim() || undefined,
          tags: contactGroup.trim() ? [contactGroup.trim()] : [],
          schedule: {
            timezone,
            startAt: startAt ? wallClockToUtcIso(startAt, timezone) : null,
            callingWindows: windowDays.length
              ? [{ days: windowDays, startTime: windowStart, endTime: windowEnd }]
              : [],
          },
          limits: {
            maxConcurrentCalls: Number(maxConcurrentCalls),
            dailySpendLimitUsd: Number(dailySpendLimitUsd),
            campaignSpendLimitUsd: Number(campaignSpendLimitUsd),
            maxCallDurationSeconds: Number(maxCallDurationSeconds),
          },
          retryPolicy: {
            maxRetries: Number(maxRetries),
            retryDelaySeconds: Number(retryDelaySeconds),
            retryOn,
          },
        };

        if (recipientMode === 'contacts') {
          payload.contactIds = selectedContactIds;
        } else if (recipientMode === 'import' && importPreview?.validRows?.length) {
          payload.recipients = importPreview.validRows;
        }

        target = await teleCoreApi.createCampaign(payload);
        setCreatedCampaign(target);
      }

      if (startImmediately) {
        const started = await teleCoreApi.startCampaign(target.campaignId);
        onCreated(started);
      } else {
        onCreated(target);
      }
    } catch (err) {
      setError(
        createdCampaign
          ? `Campaign draft was created (${createdCampaign.campaignId}), but starting failed: ${err?.message || 'Unknown error'}`
          : err?.message || 'Failed to create campaign.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Create Outbound Campaign</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Step {step} of 4 — {['Basics & Agent', 'Recipients & Import', 'Schedule & Budget', 'Preflight Review'][step - 1]}
          </p>
        </div>
        <button type="button" onClick={onClose} className="p-1.5 rounded-md hover:bg-muted text-muted-foreground">
          <Icon name="X" size={18} />
        </button>
      </div>

      {/* Step Indicator */}
      <div className="grid grid-cols-4 gap-2">
        {['1. Setup', '2. Recipients', '3. Schedule', '4. Review'].map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(idx + 1)}
            className={`px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors border ${
              step === idx + 1
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-muted/40 text-muted-foreground border-border hover:text-foreground'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="rounded-lg bg-destructive/10 border border-destructive/30 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {step === 1 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <Input
              label="Campaign Name"
              placeholder="e.g. Q2 Inbound Lead Qualification"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional goal and notes for this campaign"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">AI Agent (version snapshotted)</label>
            <select
              value={agentId}
              onChange={(e) => setAgentId(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            >
              <option value="">Select agent...</option>
              {agents.map((a) => (
                <option key={a.agentId} value={a.agentId}>
                  {a.name} (v{a.version} · {a.language})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Call Template (optional)</label>
            <select
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            >
              <option value="">None</option>
              {templates.map((t) => (
                <option key={t.templateId} value={t.templateId}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Saved Telephony Account</label>
            <select
              value={providerRef}
              onChange={(e) => setProviderRef(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            >
              <option value="">Server default / workspace account</option>
              {accounts.map((acc) => (
                <option key={acc.ref || acc.masked} value={acc.ref || ''}>
                  {acc.label || acc.provider} ({acc.masked})
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-3 pt-6">
            <input
              id="dry-run-toggle"
              type="checkbox"
              checked={dryRun}
              onChange={(e) => setDryRun(e.target.checked)}
              className="h-4 w-4 rounded border-border text-primary"
            />
            <label htmlFor="dry-run-toggle" className="text-sm text-foreground">
              <span className="font-medium">Dry-Run Mode</span>
              <span className="block text-xs text-muted-foreground">Zero real calls and zero paid provider requests</span>
            </label>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'contacts', label: `Select Contacts (${selectedContactIds.length})` },
              { id: 'tag', label: 'By Group / Tag' },
              { id: 'import', label: 'Import CSV / Excel (.xlsx)' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setRecipientMode(m.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                  recipientMode === m.id
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background text-muted-foreground border-border'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {recipientMode === 'contacts' && (
            <div className="border border-border rounded-lg max-h-60 overflow-y-auto divide-y divide-border">
              {contacts.length === 0 ? (
                <p className="p-4 text-sm text-muted-foreground">No contacts yet. Use CSV/Excel import or add contacts first.</p>
              ) : (
                contacts.map((c) => (
                  <label key={c.contactId} className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-muted/40 cursor-pointer">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={selectedContactIds.includes(c.contactId)}
                        onChange={() => toggleContact(c.contactId)}
                        className="h-4 w-4 rounded border-border"
                      />
                      <div>
                        <p className="font-medium text-foreground">{c.name}</p>
                        <p className="text-xs text-muted-foreground">{c.phone}{c.company ? ` · ${c.company}` : ''}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      c.optedOut
                        ? 'bg-destructive/10 text-destructive'
                        : c.consentStatus === 'granted'
                          ? 'bg-emerald-500/10 text-emerald-700'
                          : 'bg-amber-500/10 text-amber-700'
                    }`}>
                      {c.optedOut ? 'Opted Out' : c.consentStatus}
                    </span>
                  </label>
                ))
              )}
            </div>
          )}

          {recipientMode === 'tag' && (
            <div className="space-y-2">
              <Input
                label="Contact Group or Tag"
                placeholder="e.g. q2-leads, vip"
                value={contactGroup}
                onChange={(e) => setContactGroup(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Matching contacts in workspace: <strong className="text-foreground">{recipientCount}</strong>
              </p>
            </div>
          )}

          {recipientMode === 'import' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Upload CSV or .xlsx</label>
                  <input type="file" accept=".csv,.xlsx" onChange={handleFileUpload} className="text-xs text-foreground" />
                </div>
                <Input
                  label="Default Country Code"
                  value={defaultCountryCode}
                  onChange={(e) => { setDefaultCountryCode(e.target.value); setImportPreview(null); }}
                />
                <Input
                  label="Assign Group Tag"
                  placeholder="optional"
                  value={contactGroup}
                  onChange={(e) => { setContactGroup(e.target.value); setImportPreview(null); }}
                />
              </div>
              {importFormat === 'csv' && (
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Or paste CSV rows</label>
                  <textarea
                    rows={4}
                    value={importContent}
                    onChange={(e) => { setImportContent(e.target.value); setImportPreview(null); }}
                    placeholder="name,phone,company,consent&#10;Aarav Sharma,9876543210,Acme,granted"
                    className="w-full rounded-lg border border-border bg-background p-2.5 text-xs font-mono text-foreground"
                  />
                </div>
              )}
              <Button type="button" variant="outline" size="sm" onClick={runImportPreview} disabled={previewLoading}>
                {previewLoading ? 'Validating...' : 'Validate & Preview Import'}
              </Button>
              {importPreview && (
                <div className="rounded-lg bg-muted/40 border border-border p-3 text-xs space-y-1">
                  <p className="font-medium text-foreground">
                    Import Preview: {importPreview.summary.validCount} valid · {importPreview.summary.duplicateCount} duplicates · {importPreview.summary.invalidCount} invalid
                  </p>
                  <p className="text-muted-foreground">
                    Mapped: Name={importPreview.mapping.name || '—'}, Phone={importPreview.mapping.phone || '—'}, Consent={importPreview.mapping.consentStatus || 'default'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {step === 3 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Timezone</label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            >
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>{tz}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Scheduled Start (leave blank for immediate)</label>
            <input
              type="datetime-local"
              value={startAt}
              onChange={(e) => setStartAt(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-1.5">Calling Window Days</label>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => toggleDay(d.id)}
                  className={`px-3 py-1 rounded-md text-xs font-medium border ${
                    windowDays.includes(d.id)
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-muted-foreground border-border'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
          <Input label="Window Start (HH:MM)" type="time" value={windowStart} onChange={(e) => setWindowStart(e.target.value)} />
          <Input label="Window End (HH:MM)" type="time" value={windowEnd} onChange={(e) => setWindowEnd(e.target.value)} />
          <Input label="Max Concurrent Calls" type="number" min={1} max={25} value={maxConcurrentCalls} onChange={(e) => setMaxConcurrentCalls(e.target.value)} />
          <Input label="Max Call Duration (sec)" type="number" min={30} max={1800} value={maxCallDurationSeconds} onChange={(e) => setMaxCallDurationSeconds(e.target.value)} />
          <Input label="Daily Spend Limit ($)" type="number" min={0} step="0.5" value={dailySpendLimitUsd} onChange={(e) => setDailySpendLimitUsd(e.target.value)} />
          <Input label="Campaign Spend Limit ($)" type="number" min={0} step="0.5" value={campaignSpendLimitUsd} onChange={(e) => setCampaignSpendLimitUsd(e.target.value)} />
          <Input label="Max Retries" type="number" min={0} max={5} value={maxRetries} onChange={(e) => setMaxRetries(e.target.value)} />
          <Input label="Retry Delay (sec)" type="number" min={30} value={retryDelaySeconds} onChange={(e) => setRetryDelaySeconds(e.target.value)} />
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-foreground mb-1">Retry On Outcomes (ambiguous calls are never auto-retried)</label>
            <div className="flex gap-2">
              {['busy', 'no-answer', 'failed'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => toggleRetryOn(st)}
                  className={`px-3 py-1 rounded-md text-xs border ${
                    retryOn.includes(st) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background text-muted-foreground border-border'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4">
          <div className="rounded-lg bg-muted/40 border border-border p-4 space-y-2 text-sm">
            <h3 className="font-semibold text-foreground">Preflight Readiness Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              <p><span className="text-muted-foreground">Campaign:</span> <strong>{name || '—'}</strong></p>
              <p><span className="text-muted-foreground">Agent Snapshot:</span> <strong>{selectedAgent ? `${selectedAgent.name} (v${selectedAgent.version})` : 'Missing'}</strong></p>
              <p><span className="text-muted-foreground">Selected Recipients:</span> <strong>{recipientCount}</strong></p>
              <p><span className="text-muted-foreground">Execution Mode:</span> <strong>{dryRun ? 'Dry-Run (Zero Cost)' : 'Live Outbound'}</strong></p>
              <p><span className="text-muted-foreground">Schedule:</span> <strong>{startAt ? new Date(startAt).toLocaleString() : 'Immediate'} ({timezone})</strong></p>
              <p><span className="text-muted-foreground">Estimated Cost:</span> <strong>${estimatedCostUsd.toFixed(2)} USD</strong></p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Consent, opt-outs, suppression lists, calling windows, quotas, and spend caps are re-checked immediately before every outbound dial.
          </p>
        </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-border">
        <Button type="button" variant="outline" onClick={() => (step > 1 ? setStep(step - 1) : onClose())}>
          {step > 1 ? 'Back' : 'Cancel'}
        </Button>
        <div className="flex items-center gap-2">
          {step < 4 ? (
            <Button type="button" onClick={() => setStep(step + 1)}>
              Next
            </Button>
          ) : (
            <>
              <Button type="button" variant="outline" disabled={submitting} onClick={() => handleSubmit(false)}>
                Save Draft
              </Button>
              <Button type="button" disabled={submitting} onClick={() => handleSubmit(true)}>
                {submitting ? 'Creating...' : startAt ? 'Schedule Campaign' : dryRun ? 'Run Dry-Run' : 'Create & Start'}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CampaignWizard;
