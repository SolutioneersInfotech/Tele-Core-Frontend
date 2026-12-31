import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import Sidebar from '../../components/ui/Sidebar';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { teleCoreApi, getApiBaseUrl } from '../../lib/api';

const AVAILABLE_SCOPES = [
  'telecore:calls.read',
  'telecore:calls.write',
  'telecore:messages.write',
  'telecore:webhooks.manage',
];

const ALL_EVENTS = [
  'call.initiated',
  'call.answered',
  'call.completed',
  'call.failed',
  'transcript.ready',
  'analysis.completed',
  'lead.qualified',
  'callback.requested',
  'contact.opted_out',
  'campaign.started',
  'campaign.completed',
];

const DeveloperPage = ({ mode = 'api' }) => {
  const isIntegrations = mode === 'integrations';
  const apiBase = `${getApiBaseUrl()}/api/v1`;

  const [keys, setKeys] = useState([]);
  const [webhooks, setWebhooks] = useState([]);
  const [readiness, setReadiness] = useState(null);
  const [openapi, setOpenapi] = useState(null);
  const [selectedWebhookId, setSelectedWebhookId] = useState(null);
  const [deliveries, setDeliveries] = useState([]);
  const [snippetTab, setSnippetTab] = useState('curl');
  const [copiedId, setCopiedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // API Key creation state
  const [keyName, setKeyName] = useState('');
  const [keyScopes, setKeyScopes] = useState(['telecore:calls.read', 'telecore:calls.write']);
  const [keyExpiryDays, setKeyExpiryDays] = useState('90');
  const [oneTimeKeySecret, setOneTimeKeySecret] = useState(null);

  // Webhook creation state
  const [whName, setWhName] = useState('');
  const [whUrl, setWhUrl] = useState('');
  const [whEvents, setWhEvents] = useState(['call.completed', 'analysis.completed', 'lead.qualified']);
  const [oneTimeWhSecret, setOneTimeWhSecret] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [keysRes, whRes, readyRes, specRes] = await Promise.all([
        teleCoreApi.listApiKeys().catch(() => ({ items: [] })),
        teleCoreApi.listWebhooks().catch(() => ({ items: [] })),
        teleCoreApi.getReadiness().catch(() => null),
        teleCoreApi.getOpenApiSpec().catch(() => null),
      ]);
      setKeys(keysRes.items || []);
      setWebhooks(whRes.items || []);
      setReadiness(readyRes);
      setOpenapi(specRes);
    } catch (err) {
      setError(err?.message || 'Failed to load developer settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const loadDeliveries = async (webhookId) => {
    setSelectedWebhookId(webhookId);
    try {
      const res = await teleCoreApi.listWebhookDeliveries(webhookId);
      setDeliveries(res.items || []);
    } catch (err) {
      setError(err?.message || 'Failed to load deliveries.');
    }
  };

  const copyText = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleCreateKey = async (e) => {
    e.preventDefault();
    if (!keyName.trim()) return;
    setError(null);
    try {
      const res = await teleCoreApi.createApiKey({
        name: keyName.trim(),
        scopes: keyScopes,
        expiresInDays: keyExpiryDays ? Number(keyExpiryDays) : undefined,
      });
      setOneTimeKeySecret(res.secret);
      setKeyName('');
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to create API key.');
    }
  };

  const handleRotateKey = async (keyId) => {
    setError(null);
    try {
      const res = await teleCoreApi.rotateApiKey(keyId);
      setOneTimeKeySecret(res.secret);
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to rotate API key.');
    }
  };

  const handleRevokeKey = async (keyId) => {
    setError(null);
    try {
      await teleCoreApi.revokeApiKey(keyId);
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to revoke API key.');
    }
  };

  const handleCreateWebhook = async (e) => {
    e.preventDefault();
    if (!whName.trim() || !whUrl.trim()) return;
    setError(null);
    try {
      const res = await teleCoreApi.createWebhook({
        name: whName.trim(),
        url: whUrl.trim(),
        events: whEvents,
      });
      setOneTimeWhSecret(res.signingSecret);
      setWhName('');
      setWhUrl('');
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to create webhook.');
    }
  };

  const handleTestWebhook = async (webhookId) => {
    setError(null);
    try {
      await teleCoreApi.testWebhook(webhookId, 'call.completed');
      await loadDeliveries(webhookId);
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to send test webhook.');
    }
  };

  const handleRotateWhSecret = async (webhookId) => {
    setError(null);
    try {
      const res = await teleCoreApi.rotateWebhookSecret(webhookId);
      setOneTimeWhSecret(res.signingSecret);
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to rotate webhook secret.');
    }
  };

  const handleReplayDelivery = async (deliveryId) => {
    setError(null);
    try {
      await teleCoreApi.replayWebhookDelivery(deliveryId);
      if (selectedWebhookId) await loadDeliveries(selectedWebhookId);
    } catch (err) {
      setError(err?.message || 'Failed to replay delivery.');
    }
  };

  const snippets = {
    curl: `curl -sS ${apiBase}/campaigns \\\n  -H "X-API-Key: $TELECORE_API_KEY"`,
    javascript: `const res = await fetch("${apiBase}/analytics", {\n  headers: { "X-API-Key": process.env.TELECORE_API_KEY }\n});\nconst data = await res.json();\nconsole.log(data.summary);`,
    python: `import os, requests\nresp = requests.get(\n    "${apiBase}/leads",\n    headers={"X-API-Key": os.environ["TELECORE_API_KEY"]},\n    timeout=10,\n)\nprint(resp.json()["items"])`,
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Helmet>
        <title>{isIntegrations ? 'Integrations & Webhooks' : 'Developer API'} — TeleAI</title>
      </Helmet>
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              {isIntegrations ? 'Integrations & Outbound Webhooks' : 'Developer API & Keys'}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {isIntegrations
                ? 'Subscribe external CRMs and automation platforms to signed TeleAI lifecycle events.'
                : 'Manage tenant-scoped API keys, inspect the versioned OpenAPI 3.1 contract, and copy integration examples.'}
            </p>
          </div>
          {readiness && (
            <div className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
              readiness.ready ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30' : 'bg-amber-500/10 text-amber-700 border-amber-500/30'
            }`}>
              API Health: {readiness.ready ? 'Ready' : 'Degraded'}
            </div>
          )}
        </div>

        {error && (
          <div role="alert" className="rounded-lg bg-destructive/10 border border-destructive/30 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {oneTimeKeySecret && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-4 space-y-2">
            <p className="text-xs font-semibold text-amber-900">Copy your API key secret now — it will not be shown again:</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 bg-background border border-border rounded px-3 py-1.5 text-xs font-mono break-all">{oneTimeKeySecret}</code>
              <Button size="sm" variant="outline" onClick={() => copyText('api-secret', oneTimeKeySecret)}>
                {copiedId === 'api-secret' ? 'Copied' : 'Copy'}
              </Button>
              <Button size="sm" variant="outline" onClick={() => setOneTimeKeySecret(null)}>Dismiss</Button>
            </div>
          </div>
        )}

        {oneTimeWhSecret && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-4 space-y-2">
            <p className="text-xs font-semibold text-amber-900">Copy your webhook signing secret now (HMAC-SHA256):</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 bg-background border border-border rounded px-3 py-1.5 text-xs font-mono break-all">{oneTimeWhSecret}</code>
              <Button size="sm" variant="outline" onClick={() => copyText('wh-secret', oneTimeWhSecret)}>
                {copiedId === 'wh-secret' ? 'Copied' : 'Copy'}
              </Button>
              <Button size="sm" variant="outline" onClick={() => setOneTimeWhSecret(null)}>Dismiss</Button>
            </div>
          </div>
        )}

        {!isIntegrations ? (
          <>
            {/* API Key Creation */}
            <form onSubmit={handleCreateKey} className="bg-card border border-border rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-semibold text-foreground">Create Tenant API Key</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input label="Key Name" placeholder="e.g. CRM Production Sync" value={keyName} onChange={(e) => setKeyName(e.target.value)} required />
                <Input label="Expires in (days)" type="number" min={1} max={365} value={keyExpiryDays} onChange={(e) => setKeyExpiryDays(e.target.value)} />
                <div className="flex items-end">
                  <Button type="submit" className="w-full">Generate Key</Button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_SCOPES.map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => setKeyScopes((prev) => prev.includes(sc) ? prev.filter((x) => x !== sc) : [...prev, sc])}
                    className={`px-2.5 py-1 rounded-md text-xs border ${
                      keyScopes.includes(sc) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background text-muted-foreground border-border'
                    }`}
                  >
                    {sc}
                  </button>
                ))}
              </div>
            </form>

            {/* Existing Keys */}
            <div className="bg-card border border-border rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-semibold text-foreground">Active &amp; Revoked Keys</h2>
              {loading ? (
                <div className="h-20 bg-muted/40 animate-pulse rounded-lg" />
              ) : keys.length === 0 ? (
                <p className="text-xs text-muted-foreground">No API keys created yet.</p>
              ) : (
                <div className="divide-y divide-border">
                  {keys.map((k) => (
                    <div key={k.keyId} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-semibold text-foreground">{k.name} <code className="text-muted-foreground font-mono ml-1">{k.prefix}••••</code></p>
                        <p className="text-muted-foreground mt-0.5">
                          Scopes: {k.scopes.join(', ')} · Last used: {k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleString() : 'Never'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {k.revokedAt ? (
                          <span className="px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">Revoked</span>
                        ) : (
                          <>
                            <Button size="sm" variant="outline" onClick={() => handleRotateKey(k.keyId)}>Rotate</Button>
                            <Button size="sm" variant="outline" onClick={() => handleRevokeKey(k.keyId)}>Revoke</Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Code Snippets & OpenAPI Contract */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-card border border-border rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-foreground">Quickstart Code Snippets</h2>
                  <div className="flex gap-1.5">
                    {['curl', 'javascript', 'python'].map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setSnippetTab(lang)}
                        className={`px-2.5 py-1 rounded text-xs capitalize ${
                          snippetTab === lang ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>
                <pre className="bg-muted/50 border border-border rounded-lg p-3 text-xs font-mono overflow-x-auto text-foreground">
                  {snippets[snippetTab]}
                </pre>
                <Button size="sm" variant="outline" onClick={() => copyText('snippet', snippets[snippetTab])}>
                  {copiedId === 'snippet' ? 'Copied' : 'Copy Snippet'}
                </Button>
              </div>

              <div className="bg-card border border-border rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-foreground">
                    OpenAPI Contract {openapi?.info?.version ? `(v${openapi.info.version})` : ''}
                  </h2>
                  <a href={`${apiBase}/openapi.json`} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">
                    Open JSON
                  </a>
                </div>
                <div className="max-h-48 overflow-y-auto divide-y divide-border text-xs">
                  {Object.entries(openapi?.paths || {}).map(([path, ops]) => (
                    <div key={path} className="py-1.5 flex items-center justify-between gap-2">
                      <code className="font-mono text-foreground">{path}</code>
                      <span className="text-muted-foreground uppercase">{Object.keys(ops).join(', ')}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Webhook Configuration */}
            <form onSubmit={handleCreateWebhook} className="bg-card border border-border rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-semibold text-foreground">Register Outbound Webhook (HTTPS Only, SSRF-Protected)</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input label="Endpoint Name" placeholder="e.g. HubSpot / Zapier Listener" value={whName} onChange={(e) => setWhName(e.target.value)} required />
                <Input label="Destination HTTPS URL" placeholder="https://hooks.example.com/teleai" value={whUrl} onChange={(e) => setWhUrl(e.target.value)} required />
                <div className="flex items-end">
                  <Button type="submit" className="w-full">Add Webhook</Button>
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-foreground mb-1.5">Subscribed Events</p>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_EVENTS.map((ev) => (
                    <button
                      key={ev}
                      type="button"
                      onClick={() => setWhEvents((prev) => prev.includes(ev) ? prev.filter((x) => x !== ev) : [...prev, ev])}
                      className={`px-2 py-1 rounded text-[11px] border ${
                        whEvents.includes(ev) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background text-muted-foreground border-border'
                      }`}
                    >
                      {ev}
                    </button>
                  ))}
                </div>
              </div>
            </form>

            {/* Configured Webhooks */}
            <div className="bg-card border border-border rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-semibold text-foreground">Configured Webhooks</h2>
              {webhooks.length === 0 ? (
                <p className="text-xs text-muted-foreground">No webhook endpoints configured yet.</p>
              ) : (
                <div className="divide-y divide-border">
                  {webhooks.map((wh) => (
                    <div key={wh.webhookId} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-semibold text-foreground">{wh.name}</p>
                        <p className="font-mono text-muted-foreground">{wh.url}</p>
                        <p className="text-muted-foreground mt-0.5">{wh.events.length} event(s) subscribed</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleTestWebhook(wh.webhookId)}>Send Test</Button>
                        <Button size="sm" variant="outline" onClick={() => loadDeliveries(wh.webhookId)}>Deliveries</Button>
                        <Button size="sm" variant="outline" onClick={() => handleRotateWhSecret(wh.webhookId)}>Rotate Secret</Button>
                        <Button size="sm" variant="outline" onClick={async () => { await teleCoreApi.deleteWebhook(wh.webhookId); await load(); }}>
                          <Icon name="Trash2" size={14} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Delivery Logs */}
            {selectedWebhookId && (
              <div className="bg-card border border-border rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-semibold text-foreground">Delivery History</h2>
                {deliveries.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No deliveries recorded yet.</p>
                ) : (
                  <div className="divide-y divide-border text-xs">
                    {deliveries.map((d) => (
                      <div key={d.deliveryId} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono font-medium text-foreground">{d.eventType}</span>
                          {d.isSynthetic && <span className="ml-2 px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-700 text-[10px]">synthetic</span>}
                          <p className="text-muted-foreground">
                            Status: <strong>{d.status}</strong> · HTTP {d.responseStatus || '—'} · Attempts: {d.attempts} {d.lastError ? `· ${d.lastError}` : ''}
                          </p>
                        </div>
                        <Button size="sm" variant="outline" onClick={() => handleReplayDelivery(d.deliveryId)}>Replay</Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default DeveloperPage;
