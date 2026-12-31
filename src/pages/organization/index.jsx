import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { teleCoreApi } from '../../lib/api';

const TABS = [
  { id: 'members', label: 'Members & Invitations' },
  { id: 'roles', label: 'Roles & Permissions' },
  { id: 'teams', label: 'Teams & Access' },
  { id: 'audit', label: 'Audit History' },
];

const OrganizationPage = () => {
  const [tab, setTab] = useState('members');
  const [profile, setProfile] = useState(null);
  const [myAccess, setMyAccess] = useState(null);
  const [rolesData, setRolesData] = useState({ domains: [], roles: [] });
  const [members, setMembers] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [teams, setTeams] = useState([]);
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  // Forms
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('viewer');
  const [createdToken, setCreatedToken] = useState(null);
  const [teamName, setTeamName] = useState('');
  const [teamDesc, setTeamDesc] = useState('');
  const [orgName, setOrgName] = useState('');
  const [defaultVisibility, setDefaultVisibility] = useState('organization');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [me, r, p] = await Promise.all([
        teleCoreApi.getMyRbacAccess(),
        teleCoreApi.getRbacRoles(),
        teleCoreApi.getOrgProfile(),
      ]);
      setMyAccess(me);
      setRolesData(r || { domains: [], roles: [] });
      setProfile(p);
      setOrgName(p?.name || '');
      setDefaultVisibility(p?.defaultVisibility || 'organization');

      const perms = new Set(me?.permissions || []);
      const sectionErrors = [];
      const safeFetch = (fn, label) =>
        fn().catch((err) => {
          sectionErrors.push(`${label}: ${err?.message || 'failed to load'}`);
          return { items: [] };
        });
      const [mRes, iRes, tRes, aRes] = await Promise.all([
        perms.has('team:read') ? safeFetch(() => teleCoreApi.listOrgMembers(), 'Members') : { items: [] },
        perms.has('team:read') ? safeFetch(() => teleCoreApi.listOrgInvitations(), 'Invitations') : { items: [] },
        perms.has('team:read') ? safeFetch(() => teleCoreApi.listTeams(), 'Teams') : { items: [] },
        perms.has('audit_logs:read') ? safeFetch(() => teleCoreApi.listAuditLogs(), 'Audit logs') : { items: [] },
      ]);
      if (sectionErrors.length > 0) {
        setError(`Some sections failed to load — ${sectionErrors.join('; ')}`);
      }
      setMembers(mRes?.items || []);
      setInvitations(iRes?.items || []);
      setTeams(tRes?.items || []);
      setAudits(aRes?.items || []);
    } catch (err) {
      setError(err?.message || 'Failed to load organization settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const canWriteTeam = (myAccess?.permissions || []).includes('team:write');

  const handleSaveOrg = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await teleCoreApi.updateOrgProfile({ name: orgName, defaultVisibility });
      setMessage('Organization profile updated.');
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to update organization.');
    } finally {
      setBusy(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setCreatedToken(null);
    try {
      const res = await teleCoreApi.createOrgInvitation({ email: inviteEmail, role: inviteRole });
      setCreatedToken(res.inviteToken);
      setInviteEmail('');
      setMessage(`Invitation created for ${res.email} (${res.role}).`);
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to invite member.');
    } finally {
      setBusy(false);
    }
  };

  const handleRoleChange = async (memberId, role) => {
    setBusy(true);
    setError(null);
    try {
      await teleCoreApi.updateOrgMember(memberId, { role });
      setMessage('Member role updated.');
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to update role.');
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async (memberId, status) => {
    setBusy(true);
    setError(null);
    try {
      await teleCoreApi.updateOrgMember(memberId, { status });
      setMessage(`Member status set to ${status}.`);
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to update member status.');
    } finally {
      setBusy(false);
    }
  };

  const handleRevokeInvite = async (id) => {
    setBusy(true);
    try {
      await teleCoreApi.revokeOrgInvitation(id);
      setMessage('Invitation revoked.');
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to revoke invitation.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await teleCoreApi.createTeam({ name: teamName, description: teamDesc });
      setTeamName('');
      setTeamDesc('');
      setMessage('Team created.');
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to create team.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteTeam = async (id) => {
    setBusy(true);
    try {
      await teleCoreApi.deleteTeam(id);
      setMessage('Team deleted.');
      await load();
    } catch (err) {
      setError(err?.message || 'Failed to delete team.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Helmet>
        <title>Organization &amp; Team — TeleAI</title>
      </Helmet>
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Organization &amp; Team</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage members, role-based access control, teams, resource sharing defaults, and append-only audit logs. Identity is federated via Secureflow by Solutioneers.
            </p>
          </div>
          {myAccess && (
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
              Your Role: {myAccess.role}
            </span>
          )}
        </div>

        {message && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">{message}</div>}
        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>}
        {createdToken && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 text-xs space-y-1">
            <div className="font-semibold">One-Time Invitation Token (shown once — stored hashed on backend):</div>
            <code className="block break-all bg-white/80 p-2 rounded border border-amber-200">{createdToken}</code>
          </div>
        )}

        {/* Org Profile Card */}
        {profile && (
          <form onSubmit={handleSaveOrg} className="bg-card border border-border rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <Input label="Organization Name" value={orgName} onChange={(e) => setOrgName(e.target.value)} disabled={!canWriteTeam} />
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Default Resource Sharing</label>
              <select
                value={defaultVisibility}
                onChange={(e) => setDefaultVisibility(e.target.value)}
                disabled={!canWriteTeam}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
              >
                <option value="organization">Organization-wide</option>
                <option value="team">Team-shared</option>
                <option value="private">Private (Owner only)</option>
              </select>
            </div>
            <div>
              <Button type="submit" disabled={!canWriteTeam || busy}>Save Organization Settings</Button>
            </div>
          </form>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-border pb-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${tab === t.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="h-32 bg-muted animate-pulse rounded-xl" />
        ) : tab === 'members' ? (
          <div className="space-y-6">
            {canWriteTeam && (
              <form onSubmit={handleInvite} className="bg-card border border-border rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <Input label="Invite Email" type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="colleague@company.com" required />
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Assigned Role</label>
                  <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm">
                    {rolesData.roles.map((r) => (
                      <option key={r.id} value={r.id}>{r.label}</option>
                    ))}
                  </select>
                </div>
                <Button type="submit" disabled={busy}>Send Invitation</Button>
              </form>
            )}

            <section className="bg-card border border-border rounded-xl p-5 space-y-3">
              <h2 className="text-lg font-semibold text-foreground">Members ({members.length})</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-2 pr-3">User</th>
                      <th className="py-2 pr-3">Role</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((m) => (
                      <tr key={m.memberId} className="border-b border-border/60">
                        <td className="py-2 pr-3">
                          <div className="font-medium text-foreground">{m.displayName || m.userId}</div>
                          <div className="text-xs text-muted-foreground">{m.email || m.userId}</div>
                        </td>
                        <td className="py-2 pr-3">
                          {canWriteTeam ? (
                            <select
                              value={m.role}
                              disabled={busy}
                              onChange={(e) => handleRoleChange(m.memberId, e.target.value)}
                              className="px-2 py-1 rounded border border-border bg-background text-xs"
                            >
                              {rolesData.roles.map((r) => (
                                <option key={r.id} value={r.id}>{r.label}</option>
                              ))}
                            </select>
                          ) : (
                            <span>{m.role}</span>
                          )}
                        </td>
                        <td className="py-2 pr-3">{m.status}</td>
                        <td className="py-2 text-right space-x-2">
                          {canWriteTeam && m.status === 'active' && (
                            <Button size="sm" variant="outline" disabled={busy} onClick={() => handleStatusChange(m.memberId, 'suspended')}>Suspend</Button>
                          )}
                          {canWriteTeam && m.status === 'suspended' && (
                            <Button size="sm" variant="outline" disabled={busy} onClick={() => handleStatusChange(m.memberId, 'active')}>Activate</Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="bg-card border border-border rounded-xl p-5 space-y-3">
              <h2 className="text-lg font-semibold text-foreground">Invitations ({invitations.length})</h2>
              {invitations.length === 0 ? (
                <p className="text-sm text-muted-foreground">No pending or historical invitations.</p>
              ) : (
                <div className="space-y-2 text-sm">
                  {invitations.map((inv) => (
                    <div key={inv.invitationId} className="flex items-center justify-between border-b border-border/60 pb-2">
                      <div>
                        <span className="font-medium">{inv.email}</span> • <span className="text-muted-foreground">{inv.role}</span> • <span>{inv.status}</span>
                      </div>
                      {canWriteTeam && inv.status === 'pending' && (
                        <Button size="sm" variant="outline" disabled={busy} onClick={() => handleRevokeInvite(inv.invitationId)}>Revoke</Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : tab === 'roles' ? (
          <section className="bg-card border border-border rounded-xl p-5 space-y-4 overflow-x-auto">
            <h2 className="text-lg font-semibold text-foreground">RBAC Permission Matrix ({rolesData.roles.length} Roles)</h2>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="py-2 pr-3">Domain</th>
                  {rolesData.roles.map((r) => (
                    <th key={r.id} className="py-2 px-2">{r.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rolesData.domains.map((dom) => (
                  <tr key={dom} className="border-b border-border/50">
                    <td className="py-2 pr-3 font-medium text-foreground capitalize">{dom.replace('_', ' ')}</td>
                    {rolesData.roles.map((r) => {
                      const canR = r.permissions.includes(`${dom}:read`);
                      const canW = r.permissions.includes(`${dom}:write`);
                      return (
                        <td key={r.id} className="py-2 px-2 text-muted-foreground">
                          {canW ? 'R/W' : canR ? 'Read' : '—'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ) : tab === 'teams' ? (
          <div className="space-y-4">
            {canWriteTeam && (
              <form onSubmit={handleCreateTeam} className="bg-card border border-border rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <Input label="Team Name" value={teamName} onChange={(e) => setTeamName(e.target.value)} placeholder="e.g., Outbound Sales" required />
                <Input label="Description" value={teamDesc} onChange={(e) => setTeamDesc(e.target.value)} placeholder="Team scope" />
                <Button type="submit" disabled={busy}>Create Team</Button>
              </form>
            )}
            <section className="bg-card border border-border rounded-xl p-5 space-y-3">
              <h2 className="text-lg font-semibold text-foreground">Teams ({teams.length})</h2>
              {teams.length === 0 ? (
                <p className="text-sm text-muted-foreground">No teams created yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {teams.map((t) => (
                    <div key={t.teamId} className="border border-border rounded-lg p-4 flex items-start justify-between">
                      <div>
                        <div className="font-semibold text-foreground">{t.name}</div>
                        <div className="text-xs text-muted-foreground mt-1">{t.description || 'No description'}</div>
                      </div>
                      {canWriteTeam && (
                        <Button size="sm" variant="outline" disabled={busy} onClick={() => handleDeleteTeam(t.teamId)}>Delete</Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          <section className="bg-card border border-border rounded-xl p-5 space-y-3">
            <h2 className="text-lg font-semibold text-foreground">Append-Only Governance Audit Log ({audits.length})</h2>
            {audits.length === 0 ? (
              <p className="text-sm text-muted-foreground">No audit events recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-2 pr-3">Timestamp</th>
                      <th className="py-2 pr-3">Actor</th>
                      <th className="py-2 pr-3">Action</th>
                      <th className="py-2 pr-3">Resource</th>
                      <th className="py-2 pr-3">Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {audits.map((a) => (
                      <tr key={a.auditId} className="border-b border-border/50">
                        <td className="py-2 pr-3 text-muted-foreground">{a.createdAt ? new Date(a.createdAt).toLocaleString() : ''}</td>
                        <td className="py-2 pr-3">{a.actorUserId}</td>
                        <td className="py-2 pr-3 font-medium">{a.action}</td>
                        <td className="py-2 pr-3">{a.resourceType}{a.resourceId ? ` (${a.resourceId})` : ''}</td>
                        <td className="py-2 pr-3">{a.result}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};

export default OrganizationPage;
