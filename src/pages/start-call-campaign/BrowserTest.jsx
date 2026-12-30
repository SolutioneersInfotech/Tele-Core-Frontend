import React, { useEffect, useRef, useState } from 'react';
import { getApiBaseUrl, teleCoreApi } from '../../lib/api';
import { startBrowserTest } from '../../lib/browserTest';

export default function BrowserTest({ agents }) {
  const [selected, select] = useState('');
  const [consent, agree] = useState(false);
  const [phase, setPhase] = useState('Idle');
  const [turns, setTurns] = useState([]);
  const [draft, setDraft] = useState('');
  const [notice, notify] = useState('');
  const [demo, setDemo] = useState(false);
  const [listening, listen] = useState(false);
  const call = useRef(null);
  const mic = useRef(null);
  const log = useRef(null);
  const available = agents.filter(a => a.status !== 'archived');
  const agent = available.find(a => a.agentId === selected) || available[0];
  const speechLocale = agent?.language === 'hinglish' ? 'hi-IN' : (agent?.language || 'en-IN');
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const active = ['Connecting', 'Ready', 'Thinking'].includes(phase);
  const ready = phase === 'Ready';
  const button = 'rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium disabled:opacity-50';
  const field = 'rounded-lg border border-border bg-background px-3 py-2 text-sm min-w-0';

  function stopMic() {
    const current = mic.current;
    mic.current = null;
    current?.abort();
    listen(false);
  }
  function end() {
    stopMic();
    window.speechSynthesis?.cancel();
    call.current?.end();
  }
  useEffect(() => () => {
    const current = mic.current;
    mic.current = null;
    current?.abort();
    window.speechSynthesis?.cancel();
    call.current?.end();
  }, []);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns]);

  function start() {
    if (!consent || !agent || active) return;
    end();
    setTurns([]);
    setDraft('');
    notify('');
    setDemo(false);
    setPhase('Connecting');
    call.current = startBrowserTest({
      api: teleCoreApi, base: getApiBaseUrl(), agent,
      onEnd(message) {
        stopMic();
        setPhase('Ended');
        notify(message);
      },
      onReply(data) {
        if (data.modelConfigured === false) setDemo(true);
        setTurns(t => [...t, [agent.name, data.reply]]);
        setPhase('Ready');
        if (data.intent === 'fallback') notify('AI reply unavailable. Using a fallback response.');
        if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
          const speech = new SpeechSynthesisUtterance(data.reply);
          speech.lang = speechLocale;
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(speech);
        }
      },
    });
  }
  function send(text) {
    if (!text.trim()) return;
    if (!call.current?.send(text)) {
      notify('Wait for the agent or shorten your message to 1,000 characters.');
      return;
    }
    window.speechSynthesis?.cancel();
    notify('');
    setTurns(t => [...t, ['You', text]]);
    setPhase('Thinking');
    setDraft('');
  }
  function speak() {
    if (listening) return stopMic();
    window.speechSynthesis?.cancel();
    notify('');
    try {
      const rec = new Recognition();
      mic.current = rec;
      rec.lang = speechLocale;
      rec.onresult = e => {
        if (mic.current !== rec) return;
        stopMic();
        send(e.results[0][0].transcript);
      };
      rec.onerror = event => {
        if (mic.current !== rec) return;
        mic.current = null;
        listen(false);
        notify(({
          'not-allowed': 'Allow microphone access in site settings, then try Speak again.',
          'service-not-allowed': 'Speech recognition is blocked by this browser. Try another supported browser.',
          'audio-capture': 'No microphone available. Check your input device and system permissions.',
          'no-speech': 'No speech detected. Tap Speak and try again.',
          network: 'Speech service unreachable. Check your connection or type a reply.',
          'language-not-supported': 'This speech service does not support the selected language.',
        })[event.error] || 'Speech unavailable. Try again or type a reply.');
      };
      rec.onend = () => {
        if (mic.current === rec) { mic.current = null; listen(false); }
      };
      listen(true);
      rec.start();
    } catch {
      mic.current = null;
      listen(false);
      notify('Microphone unavailable. Type below.');
    }
  }

  return (
    <section className="bg-card border border-border rounded-xl p-5 space-y-4">
      <h2 className="font-semibold text-lg">Test in browser · {phase}</h2>
      <p className="text-sm text-muted-foreground">Talk or type for up to five minutes. No phone number or telephony fees. AI usage may cost money.</p>
      <select aria-label="AI agent" className={field + ' w-full'} disabled={active}
        value={agent?.agentId || ''} onChange={e => { select(e.target.value); setTurns([]); setDemo(false); }}>
        {available.map(a => <option key={a.agentId} value={a.agentId}>{a.name} · {a.language}</option>)}
      </select>
      {!agent && <a className="text-primary" href="/agents">Create an active agent first</a>}
      <label className="flex gap-2 items-start text-sm">
        <input type="checkbox" checked={consent} disabled={active} onChange={e => agree(e.target.checked)} />
        I agree to transcript storage and AI processing. My browser may send speech to its recognition service.
      </label>
      {active ? <button className={button} onClick={end}>End test</button> :
        <button className={button} disabled={!agent || !consent} onClick={start}>Start browser test</button>}
      {demo && <p className="text-sm">Demo mode · Scripted replies. No AI key configured.</p>}
      {turns.length > 0 && <div ref={log} role="log" className="space-y-3 max-h-72 overflow-auto bg-background rounded-lg p-4 text-sm">
        {turns.map(([who, text], i) => <p key={i} className="break-words"><strong>{who}</strong> {text}</p>)}
      </div>}
      {notice && <p role="alert" className="text-sm">{notice}</p>}
      {active && <form className="flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); send(draft); }}>
        {Recognition && <button type="button" className={button} disabled={!ready || !!draft} onClick={speak}>{listening ? 'Cancel listening' : 'Speak'}</button>}
        <input aria-label="Message" className={field + ' flex-1'} disabled={!ready || listening} value={draft} maxLength={1000}
          placeholder="Type a reply" onChange={e => setDraft(e.target.value)} />
        <button className={button} disabled={!ready || listening || !draft.trim()}>Send</button>
      </form>}
      {!Recognition && <p className="text-sm">Speech recognition unavailable in this browser. You can still type.</p>}
    </section>
  );
}
