import React, { useEffect, useState } from 'react';
import { apiRequest, getApiBaseUrl } from '../../lib/api';

const tabKey = 'telecore.phone.reference';
const button = 'rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold disabled:opacity-50';
const link = 'text-sm font-semibold text-primary underline';
const names = { twilio: 'Twilio', plivo: 'Plivo', exotel: 'Exotel' };
const carrierFields = {
  plivo: [['accountSid','Auth ID','Plivo Auth ID',true],['authToken','Auth Token','Plivo token',true],['from','Approved caller number','+1…',true]],
  exotel: [['accountSid','Account SID','Exotel SID',true],['apiKey','API key','Exotel key',true],['authToken','API token','Exotel token',true],['from','ExoPhone','Assigned number, e.g. +91…',true],['flowId','Hosted flow ID','ID only, not the flow URL',true]],
};
const fields = [
  ['accountSid', 'Account SID', 'AC…', true],
  ['authToken', 'Auth Token · required for signed callbacks', 'Twilio Auth Token', true],
  ['from', 'Voice-enabled Twilio number', '+1…', true],
  ['apiKey', 'API Key SID · optional', 'SK…', false],
  ['apiSecret', 'API Key Secret · required with API Key SID', 'Key secret', false],
];

async function request(action, body) {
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
  const [streamPassword, setStreamPassword] = useState('');
  const [installed, setInstalled] = useState(false);
  function resetStream() {
    setStreamPassword('');
    setInstalled(false);
  }
  async function copyStream() {
    try {
      const api = new URL(getApiBaseUrl());
      if (api.protocol !== 'https:') throw Error();
      const url = new URL('/exotel/voicebot', api);
      url.protocol = 'wss:';
      url.username = 'teleai';
      url.password = streamPassword;
      await navigator.clipboard.writeText(url.href);
      setError('');
      inform('Private URL copied. Paste it into the Exotel Voicebot applet, then clear the clipboard.');
    } catch { setError('A secure HTTPS API and clipboard access are required.'); }
  }
  const [provider, choose] = useState('twilio');
  const [accounts, list] = useState([]);
  const [notice, inform] = useState('');
  const [mode, remember] = useState('memory');
  const [status, setStatus] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [retry, setRetry] = useState(0);

  function apply(next) {
    resetStream();
    setStatus(next);
    inform('');
    remember('memory');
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

  useEffect(() => {
    let active = true;
    request('accounts', {}).then(data => { if (active) list(data.accounts || []); }).catch(() => { if (active) list([]); });
    return () => { active = false; };
  }, [status]);

  async function check() {
    setBusy(true);
    inform('');
    setError('');
    try {
      const result = await request('check', { ref:status.ref });
      inform(!result.configured ? 'Reconnect this account.' : result.callbackReady
        ? (result.mode === 'server' ? 'Server settings present.' : 'Provider credentials verified.') + ' HTTPS callback URL configured. No call placed.'
        : 'Ask your administrator to configure the public HTTPS callback URL.');
    } catch { setError('Check credentials and provider permissions before calling.'); }
    finally { setBusy(false); }
  }

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    if (provider === 'twilio' && Boolean(values.apiKey) !== Boolean(values.apiSecret)) {
      setError('Enter both API key fields or leave both empty.');
      return;
    }
    setBusy(true);
    setError('');
    inform('');
    try {
      const next = await request('connect', { ...values, provider,
        ...(provider === 'exotel' && streamPassword ? { streamPassword } : {}),
      });
      if (streamPassword && !next.voicebot) {
        setError('The server did not confirm Voicebot mode. Update the backend before calling.');
        return;
      }
      try {
        if (next.mode === 'tab' || (next.mode === 'database' && next.ref)) sessionStorage.setItem(tabKey, next.ref);
        else sessionStorage.removeItem(tabKey);
      } catch {
        setError('Browser storage is unavailable. This temporary connection lasts until you leave this screen.');
      }
      // Keep inputs only in the current form on a failed validation/verification.
      // Clear credentials as soon as a confirmed connection is accepted.
      form.reset();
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
        ? (names[status.provider] || 'Twilio') + ' · ' + (status.masked || 'Server connection') : 'No Telephony Provider configured'}</h2>
      {status.configured && !editing && <div className="flex gap-4">
        <button className={link} disabled={locked || busy} onClick={check}>Check connection</button>
        <button className={link} disabled={locked || busy} onClick={() => { setEditing(true); onChange(null); }}>Change connection</button>
        {status.mode !== 'server' && <button className={link} disabled={locked || busy} onClick={disconnect}>
          {status.mode === 'database' ? 'Delete saved connection' : 'Disconnect'}</button>}
      </div>}
    </div>
    {notice && <p role="status" className="text-sm">{notice}</p>}
    {accounts.filter(a => !status.configured || a.ref !== status.ref).map(a =>
      <button type="button" key={a.ref || 'default'} disabled={busy || locked} className={link + ' mr-4'} onClick={() => {
        try { if (a.ref) sessionStorage.setItem(tabKey,a.ref); else sessionStorage.removeItem(tabKey); } catch { /* current screen only */ }
        setError('');
        apply(a);
      }}>Use {a.label || 'default'} · {names[a.provider]} {a.masked}</button>)}
    {status.configured && status.provider === 'exotel' && <p className="text-sm">{status.voicebot ? 'Exotel Voicebot · Google speech. A live call is needed to verify audio.' : 'Exotel hosted flow only. The selected TeleAI agent will not speak.'}</p>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {status.configured && !editing ? <p className="text-sm text-muted-foreground">
      {['tab','memory'].includes(status.mode) ? 'Temporary connection · up to 30 minutes.' : 'Connection selected.'} Test calls dial real numbers and may incur charges.
    </p> : <form method="post" autoComplete="off" onSubmit={submit} className="space-y-4">
      <label className="block text-sm font-medium">Telephony provider
        <select className="ml-3 rounded-lg border p-2 bg-background" disabled={busy} value={provider} onChange={e=>{ resetStream(); inform(''); choose(e.target.value); remember('memory'); setError(''); }}>
          {Object.entries(names).map(([id,label])=><option value={id} key={id}>{label}</option>)}
        </select>
      </label>
      {provider === 'twilio' ? <p className="text-sm text-muted-foreground">Open the <a className={link} href="https://console.twilio.com/" target="_blank" rel="noreferrer">Twilio Console</a> and copy your account details. Use your Twilio number as the caller. Verify the destination separately on trial accounts.</p> :
        <p className="text-sm">{provider === 'exotel' ? 'Use the API key and token from Exotel, the matching region, ExoPhone and App Bazaar flow ID.' : 'Use Plivo Voice credentials and a caller ID approved for your destination.'} Verification checks account access only.</p>}
      {provider === 'exotel' && <div className="space-y-3 rounded-lg border border-border p-4 text-sm">
        <label className="flex gap-2 items-center">
          <input type="checkbox" disabled={busy} checked={Boolean(streamPassword)} onChange={e=>{
            resetStream();
            inform('');
            if (e.target.checked) setStreamPassword(Array.from(crypto.getRandomValues(new Uint8Array(32)), b=>b.toString(16).padStart(2,'0')).join(''));
          }} />
          Use the selected TeleAI agent via Exotel Voicebot
        </label>
        {streamPassword ? <>
          <ol className="list-decimal pl-5 space-y-1">
            <li>Ask Exotel to enable bidirectional Voicebot streaming. Additional fees may apply.</li>
            <li>In App Bazaar create a dedicated flow with a Voicebot applet. Set static WSS, Basic authentication and 8 kHz mono PCM.</li>
            <li>Paste this private URL into the applet, save the flow and enter its ID below. Set the next step to hang up.</li>
            <li>Choose a Google voice agent. TeleAI needs Google Speech-to-Text and Text-to-Speech enabled.</li>
          </ol>
          <button type="button" className={link} disabled={busy} onClick={copyStream}>Copy private Voicebot URL</button>
          <p>Keep this URL secret. Leaving setup discards it. To rotate it, reconnect and update the flow.</p>
          <label className="flex gap-2"><input type="checkbox" required checked={installed} onChange={e=>setInstalled(e.target.checked)} />I saved this URL in my Exotel flow</label>
        </> : <p>Hosted flow only. Enable Voicebot above for a two-way conversation with your TeleAI agent.</p>}
      </div>}
      <fieldset key={provider} disabled={busy} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
         {provider === 'exotel' && <label>Region<select name="region"><option value="in">India</option><option value="sg">Singapore</option></select></label>}
        {(carrierFields[provider] || fields).map(([name, label, hint, required]) => <label key={name} className="text-sm font-medium">{label}
          <input required={required} name={name} autoComplete="off" spellCheck={false} maxLength={160}
            type={['apiSecret','authToken','apiKey'].includes(name) ? 'password' : 'text'} placeholder={hint}
            className="mt-1 block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        </label>)}
        <label className="text-sm font-medium">Remember connection
          <select name="mode" value={mode} onChange={e=>remember(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
            <option value="memory">This screen · up to 30 min</option>
            <option value="tab">This tab · up to 30 min</option>
            <option value="database">My account · until removed</option>
          </select>
        </label>
        {mode === 'database' && <label className="text-sm">Connection name<input className="block rounded-lg border p-2 bg-background" required name="label" maxLength={40} placeholder="Support line" /></label>}
      </fieldset>
      <p className="text-xs text-muted-foreground">Credentials are encrypted on the server. Temporary credentials expire after 30 minutes. This tab stores only a reference. A temporary connection overrides your saved connection. Active calls keep encrypted callback credentials through the call limit plus one hour.</p>
      <div className="flex gap-4">
        <button className={button} disabled={busy || locked || Boolean(streamPassword && !installed)}>{busy ? 'Verifying…' : 'Verify and connect ' + names[provider]}</button>
        {editing && <button type="button" className={link} disabled={busy} onClick={() => { setError(''); apply(status); }}>Cancel</button>}
      </div>
    </form>}
  </section>;
}
