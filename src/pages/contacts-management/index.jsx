import React, { useEffect, useState } from 'react';
import { Users, Plus, Trash2, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import { teleCoreApi } from '../../lib/api';

const EMPTY_CONTACT = {
  name: '',
  phone: '',
  email: '',
  company: '',
  consentStatus: 'granted',
  optedOut: false,
};

const ContactsManagement = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(EMPTY_CONTACT);

  async function loadContacts() {
    setLoading(true);
    setError(null);
    try {
      const res = await teleCoreApi.listContacts();
      setContacts(res.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load contacts.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadContacts();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const created = await teleCoreApi.createContact({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        company: form.company.trim() || null,
        consentStatus: form.consentStatus,
        optedOut: form.optedOut,
      });
      setSuccess(`Added contact "${created.name}".`);
      setForm(EMPTY_CONTACT);
      await loadContacts();
    } catch (err) {
      setError(err.message || 'Failed to create contact.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleOptOut(contact) {
    setError(null);
    try {
      await teleCoreApi.updateContact(contact.contactId, { optedOut: !contact.optedOut });
      await loadContacts();
    } catch (err) {
      setError(err.message || 'Failed to update opt-out status.');
    }
  }

  async function handleDelete(contactId) {
    setError(null);
    try {
      await teleCoreApi.deleteContact(contactId);
      await loadContacts();
    } catch (err) {
      setError(err.message || 'Failed to delete contact.');
    }
  }

  const filtered = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.toLowerCase().includes(search.toLowerCase()) ||
      (c.company || '').toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:ml-64 p-4 sm:p-6 pt-16 lg:pt-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Contacts &amp; Consent</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage E.164 phone contacts, explicit calling consent, and opt-out enforcement.
          </p>
        </div>

        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreate} className="lg:col-span-4 bg-card border border-border rounded-xl p-5 space-y-4">
            <h2 className="font-semibold text-foreground flex items-center gap-2">
              <Plus className="w-4 h-4 text-primary" />
              <span>Add Contact</span>
            </h2>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Riya Sharma"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Phone (E.164) *</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+919876543210"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="riya@company.com"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Company</label>
              <input
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Consent Status</label>
              <select
                value={form.consentStatus}
                onChange={(e) => setForm({ ...form, consentStatus: e.target.value })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              >
                <option value="granted">Granted (Permitted to Call)</option>
                <option value="pending">Pending (Blocked)</option>
                <option value="revoked">Revoked (Blocked)</option>
              </select>
            </div>
            <Button type="submit" variant="default" className="w-full" disabled={saving}>
              {saving ? 'Saving...' : 'Add Contact'}
            </Button>
          </form>

          <div className="lg:col-span-8 bg-card border border-border rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-semibold text-foreground flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                <span>Contacts ({filtered.length})</span>
              </h2>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, phone, company..."
                className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground w-full sm:w-64"
              />
            </div>

            {loading ? (
              <div className="py-10 text-center text-muted-foreground">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                Loading contacts...
              </div>
            ) : filtered.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">No contacts found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground">
                      <th className="py-2 pr-4">Name</th>
                      <th className="py-2 pr-4">Phone</th>
                      <th className="py-2 pr-4">Consent</th>
                      <th className="py-2 pr-4">Opt-Out</th>
                      <th className="py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((c) => (
                      <tr key={c.contactId} className="border-b border-border last:border-0">
                        <td className="py-2.5 pr-4 font-medium text-foreground">{c.name}</td>
                        <td className="py-2.5 pr-4 font-mono text-xs">{c.phone}</td>
                        <td className="py-2.5 pr-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              c.consentStatus === 'granted'
                                ? 'bg-emerald-500/10 text-emerald-600'
                                : 'bg-amber-500/10 text-amber-600'
                            }`}
                          >
                            {c.consentStatus}
                          </span>
                        </td>
                        <td className="py-2.5 pr-4">
                          <button
                            type="button"
                            onClick={() => toggleOptOut(c)}
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              c.optedOut
                                ? 'bg-destructive/10 text-destructive'
                                : 'bg-muted text-muted-foreground'
                            }`}
                          >
                            {c.optedOut ? 'Opted Out' : 'Active'}
                          </button>
                        </td>
                        <td className="py-2.5">
                          <button
                            type="button"
                            onClick={() => handleDelete(c.contactId)}
                            className="p-1.5 rounded-md hover:bg-destructive/10 text-destructive"
                            aria-label={`Delete ${c.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ContactsManagement;
