import React, { useEffect, useState } from 'react';
import pdfModule from 'pdfjs-dist/build/pdf.mjs?url';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

async function readSource(file) {
  if (file.size > 5 * 1024 * 1024) throw Error('Choose a file under 5 MB.');
  if (/\.pdf$/i.test(file.name)) {
    const pdf = await import(/* @vite-ignore */ pdfModule);
    pdf.GlobalWorkerOptions.workerSrc = pdfWorker;
    const task = pdf.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false });
    try {
      const doc = await task.promise;
      let result = '';
      for (let i = 1; i <= doc.numPages && i <= 40 && result.length <= 16000; i++) {
        const page = await doc.getPage(i);
        const { items } = await page.getTextContent();
        result += items.map(item => item.str).join(' ') + '\n';
      }
      if (doc.numPages > 40) throw Error('Split this PDF into files of up to 40 pages.');
      return result;
    } finally {
      await task.destroy();
    }
  }
  if (/\.html?$/i.test(file.name)) {
    // Detached template contents are inert. Never insert imported markup into the document.
    const template = document.createElement('template');
    template.innerHTML = await file.text();
    template.content.querySelectorAll('script,style,noscript,svg,nav,iframe,object').forEach(n => n.remove());
    template.content.querySelectorAll('p,div,h1,h2,h3,li,br').forEach(n => n.after(' '));
    return template.content.textContent.replace(/\s+/g, ' ');
  }
  if (!/\.(txt|md)$/i.test(file.name)) throw Error('Choose PDF, HTML, TXT or Markdown.');
  return file.text();
}

const field = 'block w-full rounded-lg border bg-background p-2 text-sm';

export default function Knowledge({ items, change, busy, setBusy }) {
  const [error, warn] = useState('');
  function edit(i, patch) {
    change(items.map((source, j) => i === j ? { ...source, ...patch } : source));
  }
  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true);
    warn('');
    try {
      const text = (await readSource(file)).trim();
      if (!text) throw Error('No readable text found. Paste the text manually.');
      if (text.length > 16000) throw Error('Split the document into sections of 16,000 characters or less.');
      change([...items, { title: file.name.slice(0, 180), text }]);
    } catch (e) {
      warn(e.message || 'Unable to import this document.');
    } finally {
      setBusy(false);
    }
  }
  return <section className="space-y-3 text-sm">
    <p>Paste approved material or import a document. For websites, save the page as HTML and upload it. Check the text before saving. Your AI provider may receive relevant excerpts.</p>
    <p className="text-xs text-muted-foreground">Up to 10 sources, 16,000 characters each. The entire configuration must fit in 64 KB. Previous versions retain earlier content.</p>
    {items.map(({ title, text }, i) => <div key={i} className="space-y-2 rounded-lg border p-3">
      <input className={field} aria-label="Source title" placeholder="Title or website URL" maxLength={180}
        value={title} onChange={e => edit(i, { title: e.target.value })} />
      <textarea className={field} aria-label="Source text" rows={5} maxLength={16000}
        value={text} onChange={e => edit(i, { text: e.target.value })} />
      <button className="text-destructive" type="button" onClick={() => change(items.filter((_, j) => i !== j))}>Remove source</button>
    </div>)}
    {items.length < 10 && <>
      <button className="text-primary font-medium" type="button" onClick={() => change([...items, { title: '', text: '' }])}>+ Add source</button>
      <label className="block">{busy ? 'Reading file…' : 'Import PDF, saved HTML, TXT or Markdown'}
        <input className={field} type="file" accept=".pdf,.html,.htm,.txt,.md" onChange={upload} />
      </label>
    </>}
    {error && <p className="text-destructive" role="alert">{error}</p>}
  </section>;
}

export function Preview({ form }) {
  const [message, set] = useState('');
  const synth = window.speechSynthesis;
  useEffect(() => () => synth?.cancel(), [synth]);
  function speak() {
    if (!synth || !window.SpeechSynthesisUtterance) return set('Voice preview is unavailable on this device.');
    const line = new SpeechSynthesisUtterance(form.greeting);
    line.lang = form.language === 'hinglish' ? 'hi-IN' : form.language;
    line.onerror = () => set('Preview stopped or voice unavailable.');
    synth.cancel();
    set('');
    synth.speak(line);
  }
  return <div className="text-sm">
    <button type="button" className="font-medium text-primary" disabled={!form.greeting} onClick={speak}>Preview greeting</button>
    <p className="text-xs text-muted-foreground">Uses your browser’s speech service. The phone provider voice may differ.</p>
    <p role="status">{message}</p>
  </div>;
}
