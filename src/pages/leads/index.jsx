import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import Sidebar from '../../components/ui/Sidebar';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import { teleCoreApi } from '../../lib/api';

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

const QUALIFICATIONS = [
  'new',
  'interested',
  'qualified',
  'callback_requested',
  'not_interested',
  'do_not_call',
  'converted',
  'disqualified',
];

function toLocalDateTimeInput(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const LeadsPage = ({ mode = 'leads' }) => {
  const isFollowUps = mode === 'follow-ups';
  const [leads, setLeads] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [search, setSearch] = useState('');
  const [qualFilter, setQualFilter] = useState('');
  const [noteText, setNoteText] = useState('');
  const [followUpInput, setFollowUpInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = isFollowUps
        ? await teleCoreApi.listFollowUps(false)
        : await teleCoreApi.listLeads({
            search: search.trim() || undefined,
            qualificationStatus: qualFilter || undefined,
            limit: 100,
          });
      setLeads(res.items || []);
    } catch (err) {
      setError(err?.message || 'Failed to load leads.');
    } finally {
      setLoading(false);
    }
  }, [isFollowUps, search, qualFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const openLead = async (leadId) => {
    try {
      const full = await teleCoreApi.getLead(leadId);
      setSelectedLead(full);
      setFollowUpInput(toLocalDateTimeInput(full.followUpDate));
    } catch (err) {
      setError(err?.message || 'Failed to load lead details.');
    }
  };

  const updateLeadField = async (leadId, patch) => {
    setSaving(true);
    setError(null);
    try {
      const updated = await teleCoreApi.updateLead(leadId, patch);
      setSelectedLead((prev) => (prev && prev.leadId === leadId ? { ...prev, ...updated } : prev));
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to update lead.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!selectedLead || !noteText.trim()) return;
    const targetLeadId = selectedLead.leadId;
    setSaving(true);
    try {
      const res = await teleCoreApi.addLeadNote(targetLeadId, noteText.trim());
      setSelectedLead((prev) => (prev && prev.leadId === targetLeadId ? { ...prev, notes: res.lead.notes } : prev));
      setNoteText('');
    } catch (err) {
      setError(err?.message || 'Failed to add note.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Helmet>
        <title>{isFollowUps ? 'Follow-ups' : 'Leads'} — TeleAI</title>
      </Helmet>
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            {isFollowUps ? 'Follow-ups & Callback Reminders' : 'Leads & Qualification'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isFollowUps
              ? 'Upcoming and overdue callback reminders extracted from voice calls or scheduled manually.'
              : 'Review AI-extracted lead intelligence, correct dispositions, manage notes, and schedule callbacks.'}
          </p>
        </div>

        {error && (
          <div role="alert" className="rounded-lg bg-destructive/10 border border-destructive/30 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {!isFollowUps && (
          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="Search lead name, phone, company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 min-w-[220px] rounded-lg border border-border bg-card px-3.5 py-2 text-sm text-foreground"
            />
            <select
              value={qualFilter}
              onChange={(e) => setQualFilter(e.target.value)}
              className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground"
            >
              <option value="">All statuses</option>
              {QUALIFICATIONS.map((q) => <option key={q} value={q}>{q}</option>)}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-card border border-border rounded-xl overflow-hidden">
            {loading ? (
              <div className="p-8 space-y-3">
                {[1, 2, 3].map((n) => <div key={n} className="h-12 rounded-lg bg-muted/40 animate-pulse" />)}
              </div>
            ) : leads.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <Icon name={isFollowUps ? 'CalendarClock' : 'Target'} size={28} className="mx-auto text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">
                  {isFollowUps ? 'No pending follow-ups' : 'No leads captured yet'}
                </p>
                <p className="text-xs text-muted-foreground">
                  Completed voice calls automatically populate post-call intelligence and leads here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {leads.map((lead) => (
                  <div
                    key={lead.leadId}
                    onClick={() => openLead(lead.leadId)}
                    className={`p-4 cursor-pointer hover:bg-muted/30 transition-colors flex flex-wrap items-center justify-between gap-3 ${
                      selectedLead?.leadId === lead.leadId ? 'bg-primary/5' : ''
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-sm text-foreground">{lead.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {lead.phone}{lead.company ? ` · ${lead.company}` : ''}
                      </p>
                      {lead.lastSummary && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{lead.lastSummary}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                        {lead.qualificationStatus}
                      </span>
                      {lead.followUpDate && !lead.followUpCompleted && (
                        <span className="px-2 py-0.5 rounded-full text-xs bg-amber-500/15 text-amber-700">
                          Callback: {new Date(lead.followUpDate).toLocaleDateString()}
                        </span>
                      )}
                      {isFollowUps && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateLeadField(lead.leadId, { followUpCompleted: true });
                          }}
                        >
                          Done
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Detail Panel */}
          <div className="bg-card border border-border rounded-xl p-5 space-y-4">
            {!selectedLead ? (
              <p className="text-xs text-muted-foreground text-center py-12">
                Select a lead to inspect intelligence, update disposition, schedule a callback, or add notes.
              </p>
            ) : (
              <>
                <div>
                  <h2 className="font-semibold text-foreground">{selectedLead.name}</h2>
                  <p className="text-xs text-muted-foreground">{selectedLead.phone}</p>
                </div>

                <div className="space-y-2 text-xs">
                  <label className="block font-medium text-foreground">Disposition (Manual Override)</label>
                  <select
                    value={selectedLead.disposition || 'inconclusive'}
                    disabled={saving}
                    onChange={(e) => updateLeadField(selectedLead.leadId, { disposition: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground"
                  >
                    {DISPOSITIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <p className="text-[11px] text-muted-foreground">
                    Setting <strong>do_not_call</strong> immediately suppresses this number from all future calls.
                  </p>
                </div>

                <div className="space-y-2 text-xs">
                  <label className="block font-medium text-foreground">Follow-up Callback</label>
                  <div className="flex gap-2">
                    <input
                      type="datetime-local"
                      value={followUpInput}
                      onChange={(e) => setFollowUpInput(e.target.value)}
                      className="flex-1 rounded-lg border border-border bg-background px-2 py-1.5 text-xs text-foreground"
                    />
                    <Button
                      size="sm"
                      disabled={saving}
                      onClick={() =>
                        updateLeadField(selectedLead.leadId, {
                          followUpDate: followUpInput ? new Date(followUpInput).toISOString() : null,
                          followUpCompleted: false,
                        })
                      }
                    >
                      Save
                    </Button>
                  </div>
                </div>

                {selectedLead.extractedFields && Object.keys(selectedLead.extractedFields).length > 0 && (
                  <div className="rounded-lg bg-muted/40 p-3 space-y-1 text-xs">
                    <p className="font-medium text-foreground">Extracted Fields</p>
                    {Object.entries(selectedLead.extractedFields).map(([k, v]) => (
                      <div key={k} className="flex justify-between">
                        <span className="text-muted-foreground">{k}</span>
                        <span className="font-medium text-foreground">{v == null ? '—' : String(v)}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-2">
                  <p className="text-xs font-medium text-foreground">Notes ({selectedLead.notes?.length || 0})</p>
                  <div className="max-h-36 overflow-y-auto space-y-1.5">
                    {(selectedLead.notes || []).map((n) => (
                      <div key={n.noteId} className="p-2 rounded bg-muted/40 text-xs">
                        <p className="text-foreground">{n.text}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{new Date(n.createdAt).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleAddNote} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add a note..."
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      className="flex-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground"
                    />
                    <Button type="submit" size="sm" disabled={saving || !noteText.trim()}>Add</Button>
                  </form>
                </div>

                {Array.isArray(selectedLead.interactions) && selectedLead.interactions.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-foreground">Interaction History ({selectedLead.interactions.length})</p>
                    <div className="max-h-32 overflow-y-auto space-y-1">
                      {selectedLead.interactions.slice(0, 10).map((s) => (
                        <div key={s.voiceSessionId} className="flex justify-between text-[11px] text-muted-foreground py-1 border-b border-border last:border-0">
                          <span>{new Date(s.createdAt).toLocaleDateString()} · {s.callStatus}</span>
                          <span>{s.durationSeconds || 0}s</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default LeadsPage;
