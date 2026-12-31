import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Clock, FileText, AlertCircle, Loader2, X, Lock, Download, Sparkles, Trash2, Volume2 } from 'lucide-react';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import { teleCoreApi, getApiBaseUrl } from '../../lib/api';

const DISPOSITIONS = [
  'interested',
  'not_interested',
  'qualified',
  'callback_requested',
  'wrong_number',
  'unreachable',
  'do_not_call',
  'inconclusive',
];

const CallHistory = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [directionFilter, setDirectionFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedSession, setSelectedSession] = useState(null);
  const [selectedTranscript, setSelectedTranscript] = useState(null);
  const [selectedIntel, setSelectedIntel] = useState(null);
  const [selectedRecording, setSelectedRecording] = useState(null);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const audioRef = useRef(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await teleCoreApi.listSessions({
        limit: 100,
        direction: directionFilter || undefined,
        callStatus: statusFilter || undefined,
      });
      setSessions(res.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load call history.');
    } finally {
      setLoading(false);
    }
  }, [directionFilter, statusFilter]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  async function openDetail(session) {
    setSelectedSession(session);
    setSelectedRecording(null);
    setPlaybackSpeed(1);
    setDetailLoading(true);
    setError(null);
    try {
      const [transcript, intel, rec] = await Promise.all([
        teleCoreApi.getTranscript(session.voiceSessionId),
        teleCoreApi.getSessionIntelligence(session.voiceSessionId).catch(() => null),
        teleCoreApi.getSessionRecording(session.voiceSessionId).catch(() => null),
      ]);
      setSelectedTranscript(transcript);
      setSelectedIntel(intel);
      setSelectedRecording(rec);
    } catch (err) {
      setError(err.message || 'Failed to load call detail.');
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleDeleteRecording() {
    if (!selectedSession) return;
    try {
      const deleted = await teleCoreApi.deleteSessionRecording(selectedSession.voiceSessionId);
      setSelectedRecording(deleted);
    } catch (err) {
      setError(err.message || 'Failed to delete recording.');
    }
  }

  async function handleDispositionChange(disposition) {
    if (!selectedSession) return;
    try {
      const updated = await teleCoreApi.updateSessionIntelligence(selectedSession.voiceSessionId, { disposition });
      setSelectedIntel(updated);
    } catch (err) {
      setError(err.message || 'Failed to update disposition.');
    }
  }

  async function handleExportCsv() {
    try {
      const csv = await teleCoreApi.exportCallHistoryCsv({
        direction: directionFilter || undefined,
        callStatus: statusFilter || undefined,
      });
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'call-history.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || 'Failed to export CSV.');
    }
  }

  const filteredSessions = sessions.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.voiceSessionId.toLowerCase().includes(q) ||
      (s.toNumber || '').toLowerCase().includes(q) ||
      (s.outcome || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:ml-64 p-4 sm:p-6 pt-16 lg:pt-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Call History &amp; Intelligence</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Inspect transcripts, AI summaries, sentiment, dispositions, extracted fields, and cost breakdowns.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={handleExportCsv} className="gap-2">
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search session ID, phone, outcome..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-[200px] rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground"
          />
          <select value={directionFilter} onChange={(e) => setDirectionFilter(e.target.value)} className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground">
            <option value="">All directions</option>
            <option value="outbound">Outbound</option>
            <option value="browser">Browser Test</option>
            <option value="inbound">Inbound</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground">
            <option value="">All statuses</option>
            {['completed', 'failed', 'busy', 'no-answer', 'canceled', 'in-progress', 'ended'].map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>

        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="bg-card border border-border rounded-xl p-5">
          {loading ? (
            <div className="py-10 text-center text-muted-foreground">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
              Loading call history...
            </div>
          ) : filteredSessions.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">
              <Clock className="w-10 h-10 mx-auto mb-3 opacity-50" />
              <p>No calls or voice sessions match your filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="py-2 pr-4">Session ID</th>
                    <th className="py-2 pr-4">Direction</th>
                    <th className="py-2 pr-4">To</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 pr-4">Outcome</th>
                    <th className="py-2 pr-4">Duration</th>
                    <th className="py-2 pr-4">Cost</th>
                    <th className="py-2 pr-4">Recording</th>
                    <th className="py-2">Inspect</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSessions.map((s) => (
                    <tr key={s.voiceSessionId} className="border-b border-border last:border-0">
                      <td className="py-2.5 pr-4 font-mono text-xs">{s.voiceSessionId.slice(0, 14)}...</td>
                      <td className="py-2.5 pr-4">{s.direction}{s.isTestCall ? ' (test)' : ''}</td>
                      <td className="py-2.5 pr-4">{s.toNumber || 'Browser WS'}</td>
                      <td className="py-2.5 pr-4">{s.callStatus}</td>
                      <td className="py-2.5 pr-4">{s.outcome || '-'}</td>
                      <td className="py-2.5 pr-4">{s.durationSeconds}s</td>
                      <td className="py-2.5 pr-4 text-xs">
                        {s.carrierCost?.amount != null
                          ? `${s.carrierCost.currency || 'USD'} ${Number(s.carrierCost.amount).toFixed(4)}`
                          : 'Est. only'}
                      </td>
                      <td className="py-2.5 pr-4">
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Lock className="w-3 h-3" /> Disabled
                        </span>
                      </td>
                      <td className="py-2.5">
                        <button
                          type="button"
                          onClick={() => openDetail(s)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                        >
                          <FileText className="w-3.5 h-3.5" /> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Transcript & Intelligence Modal */}
        {selectedSession && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-card border border-border rounded-xl max-w-3xl w-full p-6 space-y-4 max-h-[88vh] flex flex-col">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-semibold text-foreground">
                    Call Intelligence &amp; Transcript ({selectedSession.voiceSessionId.slice(0, 12)}...)
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {selectedSession.toNumber || 'Browser Session'} · {selectedSession.callStatus} · {selectedSession.durationSeconds || 0}s
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => { setSelectedSession(null); setSelectedTranscript(null); setSelectedIntel(null); }}
                  className="p-1.5 rounded-md hover:bg-muted text-muted-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {detailLoading ? (
                <div className="py-8 text-center text-muted-foreground">Loading intelligence &amp; transcript...</div>
              ) : (
                <div className="overflow-y-auto space-y-4 pr-1">
                  {selectedRecording && (
                    <div className="rounded-xl bg-muted/30 border border-border p-4 space-y-2.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 font-semibold text-foreground">
                          <Volume2 className="w-4 h-4 text-primary" />
                          <span>Call Recording ({selectedRecording.status})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            aria-label="Playback speed"
                            value={playbackSpeed}
                            onChange={(e) => {
                              const spd = Number(e.target.value);
                              setPlaybackSpeed(spd);
                              if (audioRef.current) audioRef.current.playbackRate = spd;
                            }}
                            className="rounded border border-border bg-background px-2 py-0.5 text-xs"
                          >
                            {[0.75, 1, 1.25, 1.5, 2].map((s) => <option key={s} value={s}>{s}x</option>)}
                          </select>
                          {selectedRecording.downloadUrl && (
                            <a
                              href={`${getApiBaseUrl()}${selectedRecording.downloadUrl}`}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-border hover:bg-muted text-foreground"
                            >
                              <Download className="w-3 h-3" /> Download
                            </a>
                          )}
                          {selectedRecording.status === 'available' && (
                            <button
                              type="button"
                              onClick={handleDeleteRecording}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-destructive/40 text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="w-3 h-3" /> Delete
                            </button>
                          )}
                        </div>
                      </div>
                      {selectedRecording.playbackUrl && (
                        <audio
                          ref={audioRef}
                          controls
                          className="w-full h-9"
                          onLoadedMetadata={(e) => { e.currentTarget.playbackRate = playbackSpeed; }}
                          src={`${getApiBaseUrl()}${selectedRecording.playbackUrl}`}
                        />
                      )}
                      <p className="text-muted-foreground">
                        Consent: <strong>{selectedRecording.consentGranted ? 'Granted' : 'Not granted'}</strong>
                        {selectedRecording.consentEvidence ? ` (${selectedRecording.consentEvidence})` : ''}
                        {selectedRecording.expiresAt ? ` · Retains until ${new Date(selectedRecording.expiresAt).toLocaleDateString()}` : ''}
                      </p>
                    </div>
                  )}

                  {selectedIntel && (
                    <div className="rounded-xl bg-muted/30 border border-border p-4 space-y-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 font-semibold text-foreground">
                          <Sparkles className="w-4 h-4 text-primary" />
                          <span>Post-Call Intelligence</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary capitalize">
                            Sentiment: {selectedIntel.sentiment}
                          </span>
                          <select
                            aria-label="Disposition"
                            value={selectedIntel.disposition}
                            onChange={(e) => handleDispositionChange(e.target.value)}
                            className="rounded border border-border bg-background px-2 py-0.5 text-xs text-foreground"
                          >
                            {DISPOSITIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                          </select>
                        </div>
                      </div>
                      <p className="text-sm text-foreground">{selectedIntel.summary}</p>
                      {selectedIntel.objections?.length > 0 && (
                        <p className="text-muted-foreground"><strong>Objections:</strong> {selectedIntel.objections.join(', ')}</p>
                      )}
                      {selectedIntel.actionItems?.length > 0 && (
                        <p className="text-muted-foreground"><strong>Action Items:</strong> {selectedIntel.actionItems.join(' • ')}</p>
                      )}
                      {selectedIntel.extractedFields && Object.keys(selectedIntel.extractedFields).length > 0 && (
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          {Object.entries(selectedIntel.extractedFields).map(([k, v]) => (
                            <div key={k} className="bg-background rounded px-2.5 py-1.5 border border-border">
                              <span className="text-muted-foreground">{k}: </span>
                              <strong className="text-foreground">{v == null ? '—' : String(v)}</strong>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase text-muted-foreground">Transcript Timeline</h3>
                    {(selectedTranscript?.turns || []).length === 0 ? (
                      <p className="text-sm text-muted-foreground">No transcript turns recorded for this session.</p>
                    ) : (
                      selectedTranscript.turns.map((turn) => (
                        <div key={turn.turnId} className="p-3 rounded-lg bg-muted/40 text-sm">
                          <div className="text-xs font-semibold uppercase text-muted-foreground mb-1">
                            #{turn.sequence} &bull; {turn.role} {turn.intent ? `• ${turn.intent}` : ''}
                          </div>
                          <div className="text-foreground">{turn.text}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CallHistory;
