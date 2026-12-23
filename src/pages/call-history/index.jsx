import React, { useEffect, useState } from 'react';
import { Clock, FileText, AlertCircle, Loader2, X, Lock } from 'lucide-react';
import Sidebar from '../../components/ui/Sidebar';
import { teleCoreApi } from '../../lib/api';

const CallHistory = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTranscript, setSelectedTranscript] = useState(null);
  const [transcriptLoading, setTranscriptLoading] = useState(false);

  async function loadSessions() {
    setLoading(true);
    setError(null);
    try {
      const res = await teleCoreApi.listSessions({ limit: 50 });
      setSessions(res.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load call history.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSessions();
  }, []);

  async function openTranscript(voiceSessionId) {
    setTranscriptLoading(true);
    setError(null);
    try {
      const data = await teleCoreApi.getTranscript(voiceSessionId);
      setSelectedTranscript(data);
    } catch (err) {
      setError(err.message || 'Failed to load transcript.');
    } finally {
      setTranscriptLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:ml-64 p-4 sm:p-6 pt-16 lg:pt-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Call History &amp; Transcripts</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Tenant-isolated call outcomes and per-session transcripts. Call recordings are disabled by default.
          </p>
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
          ) : sessions.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">
              <Clock className="w-10 h-10 mx-auto mb-3 opacity-50" />
              <p>No calls or voice sessions recorded yet.</p>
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
                    <th className="py-2 pr-4">Recording</th>
                    <th className="py-2">Transcript</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((s) => (
                    <tr key={s.voiceSessionId} className="border-b border-border last:border-0">
                      <td className="py-2.5 pr-4 font-mono text-xs">{s.voiceSessionId.slice(0, 14)}...</td>
                      <td className="py-2.5 pr-4">{s.direction}{s.isTestCall ? ' (test)' : ''}</td>
                      <td className="py-2.5 pr-4">{s.toNumber || 'Browser WS'}</td>
                      <td className="py-2.5 pr-4">{s.callStatus}</td>
                      <td className="py-2.5 pr-4">{s.outcome || '-'}</td>
                      <td className="py-2.5 pr-4">{s.durationSeconds}s</td>
                      <td className="py-2.5 pr-4">
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Lock className="w-3 h-3" /> Disabled
                        </span>
                      </td>
                      <td className="py-2.5">
                        <button
                          type="button"
                          onClick={() => openTranscript(s.voiceSessionId)}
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

        {/* Transcript Modal */}
        {(selectedTranscript || transcriptLoading) && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-card border border-border rounded-xl max-w-2xl w-full p-6 space-y-4 max-h-[85vh] flex flex-col">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-foreground">
                  Session Transcript {selectedTranscript ? `(${selectedTranscript.voiceSessionId.slice(0, 12)}...)` : ''}
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedTranscript(null)}
                  className="p-1.5 rounded-md hover:bg-muted text-muted-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {transcriptLoading ? (
                <div className="py-8 text-center text-muted-foreground">Loading transcript...</div>
              ) : (
                <div className="overflow-y-auto space-y-2.5">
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
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CallHistory;
