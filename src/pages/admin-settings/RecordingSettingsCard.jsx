import React, { useState, useEffect } from 'react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { teleCoreApi } from '../../lib/api';

const RecordingSettingsCard = () => {
  const [settings, setSettings] = useState(null);
  const [stats, setStats] = useState({ availableCount: 0, totalBytes: 0 });
  const [storage, setStorage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await teleCoreApi.getRecordingSettings();
        setSettings(res.settings);
        setStats(res.stats || { availableCount: 0, totalBytes: 0 });
        setStorage(res.storage || null);
      } catch (err) {
        setError(err?.message || 'Failed to load recording settings.');
      }
    })();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const saved = await teleCoreApi.updateRecordingSettings(settings);
      setSettings(saved);
      setMessage('Recording settings saved.');
    } catch (err) {
      setError(err?.message || 'Failed to save recording settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleVerify = async () => {
    setError(null);
    setMessage(null);
    try {
      const res = await teleCoreApi.verifyRecordingStorage();
      setStorage(res);
      setMessage(res.ok ? `Storage verified (${res.provider}).` : res.reason || 'Storage unconfigured.');
    } catch (err) {
      setError(err?.message || 'Verification failed.');
    }
  };

  if (!settings) return null;

  return (
    <form onSubmit={handleSave} className="bg-card border border-border rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-foreground">Call Recordings &amp; Private Media Storage</h2>
          <p className="text-xs text-muted-foreground">
            Disabled by default. Storage credentials remain backend-only (Cloudflare R2 / AWS S3).
          </p>
        </div>
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${storage?.ok ? 'bg-emerald-500/10 text-emerald-700' : 'bg-amber-500/10 text-amber-700'}`}>
          Storage: {storage?.ok ? `${storage.provider} ready` : 'Unconfigured'}
        </span>
      </div>

      {error && <div className="rounded-lg bg-destructive/10 border border-destructive/30 px-3 py-2 text-xs text-destructive">{error}</div>}
      {message && <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-700">{message}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={Boolean(settings.enabled)}
            onChange={(e) => setSettings((s) => ({ ...s, enabled: e.target.checked }))}
          />
          <span>Enable Consent-Gated Recording</span>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={Boolean(settings.allowDownload)}
            onChange={(e) => setSettings((s) => ({ ...s, allowDownload: e.target.checked }))}
          />
          <span>Allow Authorized Downloads</span>
        </label>
        <div className="text-xs text-muted-foreground flex items-center">
          Consumed: <strong className="text-foreground ml-1">{stats.availableCount} files ({(stats.totalBytes / (1024 * 1024)).toFixed(2)} MB)</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Storage Provider</label>
          <select
            value={settings.storageProvider}
            onChange={(e) => setSettings((s) => ({ ...s, storageProvider: e.target.value }))}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
          >
            <option value="none">None (Disabled)</option>
            <option value="r2">Cloudflare R2 (Private)</option>
            <option value="s3">AWS S3 (Private)</option>
          </select>
        </div>
        <Input
          label="Retention Period (days)"
          type="number"
          min={1}
          max={365}
          value={settings.retentionDays}
          onChange={(e) => setSettings((s) => ({ ...s, retentionDays: Number(e.target.value) }))}
        />
        <Input
          label="Recording Disclosure Text"
          value={settings.disclosureText}
          onChange={(e) => setSettings((s) => ({ ...s, disclosureText: e.target.value }))}
        />
      </div>

      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={saving}>{saving ? 'Saving...' : 'Save Recording Settings'}</Button>
        <Button type="button" size="sm" variant="outline" onClick={handleVerify}>Verify Storage Connection</Button>
      </div>
    </form>
  );
};

export default RecordingSettingsCard;
