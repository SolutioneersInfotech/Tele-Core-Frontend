import React, { useEffect, useState } from 'react';
import { apiRequest, getApiBaseUrl } from '../../lib/api';

const tabKey = 'telecore.phone.reference';
const button = 'rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold disabled:opacity-50';
const link = 'text-sm font-semibold text-primary underline';
const fields = [
  ['accountSid', 'Account SID', 'AC…', true],
  ['authToken', 'Auth Token · required for signed callbacks', 'Twilio Auth Token', true],
  ['from', 'Voice-enabled Twilio number', '+1…', true],
  ['apiKey', 'API Key SID · optional', 'SK…', false],
  ['apiSecret', 'API Key Secret · required with API Key SID', 'Key secret', false],
];

function request(action, body) {
  const base = new URL(getApiBaseUrl());
  if (base.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(base.hostname)) {
    throw new Error('A secure API connection is required.');
  }
  return apiRequest('/api/v1/telephony/' + action, { method: 'POST', body });
}

function tabRef() {
  try { return sessionStorage.getItem(tabKey); } catch { return null; }
}

export default function PhoneSetup({ onChange, locked }) {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [retry, setRetry] = useState(0);

  function apply(next) {
    setStatus(next);
    setEditing(false);
    onChange(next.configured ? next : null);
  }

  useEffect(() => {
    let active = true;
    const ref = tabRef();
    onChange(null);
    setError('');
    setStatus(null);
    (async () => {
      try {
        const result = await request('status', { ref });
        if (active) apply({ ...result, ref });
      } catch (err) {
        if (!active) return;
        if (err.code === 'provider_expired' && ref) {
          sessionStorage.removeItem(tabKey);
          setRetry(n => n + 1);
        } else setError('Unable to check phone setup. Retry before calling.');
      }
    })();
    return () => { active = false; };
  }, [retry]);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    if (Boolean(values.apiKey) !== Boolean(values.apiSecret)) {
      setError('Enter both API key fields or leave both empty.');
      return;
    }
    setBusy(true);
    setError('');
    form.reset();
    try {
      const next = await request('connect', { ...values, provider: 'twilio' });
      try {
        if (next.mode === 'tab') sessionStorage.setItem(tabKey, next.ref);
        else sessionStorage.removeItem(tabKey);
      } catch {
        setError('Browser storage is unavailable. This temporary connection lasts until you leave this screen.');
      }
      apply(next);
    } catch (err) {
      setError(['verification_failed', 'invalid_provider', 'vault_unavailable'].includes(err.code)
        ? err.message : 'Could not connect. Check your account details and try again.');
    } finally { setBusy(false); }
  }

  async function disconnect() {
    setBusy(true);
    try {
      await request('disconnect', { ref: status.ref });
      if (status.ref) sessionStorage.removeItem(tabKey);
      onChange(null);
      setRetry(n => n + 1);
    } catch { setError('Could not disconnect. Try again.'); }
    finally { setBusy(false); }
  }

  if (!status) return <div className="text-sm" role="status">{error || 'Checking phone setup…'}{' '}
    {error && <button className={link} onClick={() => setRetry(n => n + 1)}>Retry</button>}</div>;

  return <section className="bg-card border border-border rounded-xl p-5 space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-semibold" role="status">{status.configured
        ? 'Twilio · ' + (status.masked || 'Server connection') : 'No Telephony Provider configured'}</h2>
      {status.configured && !editing && <div className="flex gap-4">
        <button className={link} disabled={locked || busy} onClick={() => { setEditing(true); onChange(null); }}>Change connection</button>
        {status.mode !== 'server' && <button className={link} disabled={locked || busy} onClick={disconnect}>
          {status.mode === 'database' ? 'Delete saved connection' : 'Disconnect'}</button>}
      </div>}
    </div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {status.configured && !editing ? <p className="text-sm text-muted-foreground">
      {status.ref ? 'Temporary connection · up to 30 minutes.' : 'Ready for phone calls.'} Test calls dial real numbers and may incur charges.
    </p> : <form method="post" autoComplete="off" onSubmit={submit} className="space-y-4">
      <p className="text-sm text-muted-foreground">Open the <a className={link} href="https://console.twilio.com/" target="_blank" rel="noreferrer">Twilio Console</a> and copy your account details. Use your Twilio number as the caller. Verify the destination separately on trial accounts.</p>
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map(([name, label, hint, required]) => <label key={name} className="text-sm font-medium">{label}
          <input required={required} name={name} autoComplete="off" spellCheck={false} maxLength={64}
            type={['apiSecret','authToken'].includes(name) ? 'password' : 'text'} placeholder={hint}
            className="mt-1 block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        </label>)}
        <label className="text-sm font-medium">Remember connection
          <select name="mode" className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
            <option value="memory">This screen · up to 30 min</option>
            <option value="tab">This tab · up to 30 min</option>
            <option value="database">My account · until removed</option>
          </select>
        </label>
      </fieldset>
      <p className="text-xs text-muted-foreground">Credentials are encrypted on the server. Temporary credentials expire after 30 minutes. This tab stores only a reference. A temporary connection overrides your saved connection. Active calls keep an encrypted verification token through the call limit plus one hour.</p>
      <div className="flex gap-4">
        <button className={button} disabled={busy || locked}>{busy ? 'Verifying…' : 'Verify and connect Twilio'}</button>
        {editing && <button type="button" className={link} disabled={busy} onClick={() => { setError(''); apply(status); }}>Cancel</button>}
      </div>
    </form>}
  </section>;
}
