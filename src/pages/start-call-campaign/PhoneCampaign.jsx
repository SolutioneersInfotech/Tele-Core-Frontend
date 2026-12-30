import React, { useEffect, useRef, useState } from 'react';
import { teleCoreApi } from '../../lib/api';
import { eligibleContacts, runCampaign } from '../../lib/phoneCampaign';

export default function PhoneCampaign({ contacts, agents, templates, provider, onBusy }) {
  const available = eligibleContacts(contacts);
  const [ids, select] = useState([]);
  const [name, setName] = useState('');
  const [agentId, agent] = useState('');
  const [templateId, template] = useState('');
  const [review, setReview] = useState(false);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState({});
  const [message, notify] = useState('');
  const run = useRef(null);
  const selected = available.filter(c => ids.includes(c.contactId));
  const field = 'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm';
  const button = 'rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold disabled:opacity-50';
  const finished = Boolean(message) && !running;
  useEffect(() => () => { run.current?.abort(); }, []);

  function stop() {
    run.current?.abort();
  }
  async function start() {
    if (run.current || !provider?.configured || !review || !selected.length) return;
    const controller = new AbortController();
    run.current = controller;
    onBusy(true);
    setRunning(true);
    try {
      await runCampaign({
        api: teleCoreApi, selected, agentId, templateId, name: name.trim(),
        providerRef: provider.ref, signal: controller.signal,
        progress: (id, state) => setResults(old => ({ ...old, [id]: state })),
      });
      notify('Queue complete. Open Call History to review each conversation.');
    } catch (err) {
      notify(controller.signal.aborted ? 'Queue stopped. Any call already submitted may continue.'
        : 'Queue stopped. ' + (err.status ? err.message : 'Check Call History before placing more calls.'));
    } finally {
      run.current = null;
      onBusy(false);
      setRunning(false);
    }
  }
  return <section className="rounded-xl border border-border bg-card p-5 space-y-4">
    <h2 className="font-semibold">Phone campaign</h2>
    <p className="text-sm text-muted-foreground">Keep this tab open. Calls run one at a time. Only unique numbers with consent are listed. Closing this page stops future calls. No automatic retries.</p>
    <fieldset disabled={review} className="grid gap-3 sm:grid-cols-3">
      <input className={field} aria-label="Campaign name" placeholder="Campaign name" maxLength={80} value={name} onChange={e => setName(e.target.value)} />
      <select className={field} aria-label="Campaign agent" value={agentId} onChange={e => agent(e.target.value)}>
        <option value="">Choose an agent</option>
        {agents.filter(a => a.status !== 'archived').map(a => <option key={a.agentId} value={a.agentId}>{a.name}</option>)}
      </select>
      <select className={field} aria-label="Campaign template" value={templateId} onChange={e => template(e.target.value)}>
        <option value="">Use agent prompt</option>
        {templates.map(t => <option key={t.templateId} value={t.templateId}>{t.title}</option>)}
      </select>
    </fieldset>
    <div className="max-h-72 overflow-auto divide-y divide-border">
      {(review ? selected : available).map(c => <label key={c.contactId} className="flex items-center gap-3 py-3 text-sm">
        {!review && <input type="checkbox" checked={ids.includes(c.contactId)} onChange={e => select(e.target.checked ? [...ids, c.contactId] : ids.filter(id => id !== c.contactId))} />}
        <strong>{c.name}</strong> {c.phone}
        <span className="ml-auto">{results[c.contactId] || (finished ? 'Skipped' : 'Consented')}</span>
      </label>)}
      {!available.length && <p>No eligible contacts. Review contact consent first.</p>}
    </div>
    {message && <p role="status">{message}</p>}
    {!review ? <button className={button} disabled={!name.trim() || !agentId || !selected.length || !provider?.configured} onClick={() => setReview(true)}>Review {selected.length} calls</button>
      : running ? <button className={button} onClick={stop}>Stop after current call</button>
      : finished ? <button className={button} onClick={() => { select([]); notify(''); setResults({}); setReview(false); setName(''); }}>New campaign</button>
      : <div className="space-y-3">
        <p>Confirm that you have permission to call these contacts. Provider charges apply.</p>
        <button className={button} disabled={!provider?.configured} onClick={start}>Place {selected.length} real calls</button>
        <button className="ml-4 underline" onClick={() => setReview(false)}>Edit list</button>
      </div>}
  </section>;
}
