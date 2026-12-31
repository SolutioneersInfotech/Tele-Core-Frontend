import React, { useEffect, useState } from 'react';
import { Settings, AlertCircle, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import { teleCoreApi } from '../../lib/api';
import RecordingSettingsCard from './RecordingSettingsCard';

const AdminSettings = () => {
  const [readiness, setReadiness] = useState(null);
  const [ttsInfo, setTtsInfo] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function loadSettings() {
    setLoading(true);
    setError(null);
    try {
      const [readyRes, ttsRes, sumRes] = await Promise.all([
        teleCoreApi.getReadiness(),
        teleCoreApi.getTtsProviders(),
        teleCoreApi.getDashboardSummary(),
      ]);
      setReadiness(readyRes);
      setTtsInfo(ttsRes);
      setSummary(sumRes);
    } catch (err) {
      setError(err.message || 'Failed to load system & provider status.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

  const limits = summary?.usage?.limits || {};

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:ml-64 p-4 sm:p-6 pt-16 lg:pt-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">AI &amp; System Settings</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Live backend readiness, TTS provider capabilities, and tenant quota ceilings. Secrets remain strictly server-side.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={loadSettings} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            <span>Refresh Status</span>
          </Button>
        </div>

        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
            <div className="lg:col-span-2">
              <RecordingSettingsCard />
            </div>
          </div>
        )}

        {loading ? (
          <div className="bg-card border border-border rounded-xl p-10 text-center text-muted-foreground">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
            Checking backend readiness...
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-card border border-border rounded-xl p-5 space-y-3">
              <h2 className="font-semibold text-foreground flex items-center gap-2">
                <Settings className="w-4 h-4 text-primary" />
                <span>Backend Readiness</span>
              </h2>
              <div className="text-sm space-y-2">
                <div className="flex justify-between py-1 border-b border-border">
                  <span className="text-muted-foreground">Overall Ready</span>
                  <span className="font-medium text-foreground flex items-center gap-1">
                    {readiness?.ready ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-destructive" />}
                    {readiness?.ready ? 'Ready' : 'Not Ready'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-border">
                  <span className="text-muted-foreground">Storage (MongoDB)</span>
                  <span className="font-mono text-xs">{readiness?.checks?.mongodb}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Stream Signing Secret</span>
                  <span className="font-mono text-xs">{readiness?.checks?.streamSigningSecret}</span>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-5 space-y-3">
              <h2 className="font-semibold text-foreground">Quota &amp; Cost Ceilings</h2>
              <div className="text-sm space-y-2">
                <div className="flex justify-between py-1 border-b border-border">
                  <span className="text-muted-foreground">Max Concurrent Calls</span>
                  <span className="font-medium">{limits.maxConcurrentCallsPerTenant ?? '-'}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-border">
                  <span className="text-muted-foreground">Max Monthly Calls</span>
                  <span className="font-medium">{limits.maxMonthlyCallsPerTenant ?? '-'}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-border">
                  <span className="text-muted-foreground">Max Call Duration</span>
                  <span className="font-medium">{limits.maxCallDurationSeconds ?? '-'}s</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Monthly Cost Ceiling</span>
                  <span className="font-medium">${limits.maxMonthlyCostUsdPerTenant ?? '-'}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5 space-y-3">
              <h2 className="font-semibold text-foreground">Available TTS Voices ({ttsInfo?.voices?.length || 0})</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {(ttsInfo?.voices || []).map((v) => (
                  <div key={`${v.provider}-${v.id}`} className="border border-border rounded-lg p-3 text-xs space-y-1">
                    <div className="font-semibold text-foreground">{v.name}</div>
                    <div className="text-muted-foreground">
                      Provider: {v.provider} &bull; Tier: {v.modelTier}
                    </div>
                    <div className="text-muted-foreground">
                      Languages: {(v.languageCodes || []).join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-2">
              <RecordingSettingsCard />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminSettings;
