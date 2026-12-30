'use client';

import { useCallback, useEffect, useState } from 'react';
import { KeyRound, Plus, RefreshCcw, Save, ShieldAlert, UserPlus } from 'lucide-react';
import { adminGet, adminPatch, adminPost, adminPut } from '@/lib/adminApi';
import { btnDanger, btnGhost, btnPrimary, ErrorBox, Field, inputCls, Loading, ModalBox, Panel, StatusBadge } from './portalUi';

export function Settings() {
  const [me, setMe] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [admins, setAdmins] = useState<any[]>([]);
  const [audit, setAudit] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [newAdmin, setNewAdmin] = useState<any>(null);
  const [resetFor, setResetFor] = useState<any>(null);

  const load = useCallback(() => {
    setError('');
    adminGet('/me').then(setMe).catch(() => undefined);
    adminGet('/settings').then(setSettings).catch((e) => setError(e.message));
  }, []);
  const loadOwner = useCallback(() => {
    adminGet('/admins').then(setAdmins).catch(() => undefined);
    adminGet('/audit?limit=80').then(setAudit).catch(() => undefined);
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (me?.isOwner) loadOwner(); }, [me, loadOwner]);

  const flash = (t: string) => { setMsg(t); setTimeout(() => setMsg(''), 4000); };

  const saveSettings = async () => {
    setBusy(true); setError('');
    try { setSettings(await adminPut('/settings', { registrationOpen: settings.registrationOpen, arenaEnabled: settings.arenaEnabled })); flash('Platform settings saved. They apply immediately on the student side.'); }
    catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };

  const createAdmin = async () => {
    setBusy(true); setError('');
    try { await adminPost('/admins', newAdmin); setNewAdmin(null); flash('Admin created.'); loadOwner(); }
    catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };

  const toggleAdmin = async (a: any) => {
    setBusy(true); setError('');
    try { await adminPatch(`/admins/${a.id}`, { active: !a.active }); flash(a.active ? 'Admin deactivated and sessions revoked.' : 'Admin reactivated.'); loadOwner(); }
    catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };

  const resetPin = async () => {
    setBusy(true); setError('');
    try { await adminPost(`/admins/${resetFor.id}/reset-pin`, { pin: resetFor.pin }); setResetFor(null); flash('PIN reset. That admin must sign in again.'); loadOwner(); }
    catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };

  if (!settings) return error ? <ErrorBox message={error} onRetry={load} /> : <Loading />;

  return (
    <div className="space-y-4">
      {msg && <div className="rounded-xl border border-lime/30 bg-lime/10 px-4 py-2.5 text-[12.5px] text-lime">{msg}</div>}
      {error && <ErrorBox message={error} onRetry={load} />}

      <Panel title="Platform settings" subtitle="Stored in the database (Setting key “portal”). Both switches are enforced by the API on the student side.">
        {!me?.isOwner && <p className="mb-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[12px] text-muted">Read-only: only the owner account can change platform settings.</p>}
        <div className="space-y-3">
          <label className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
            <input type="checkbox" className="mt-1" disabled={!me?.isOwner || busy} checked={settings.registrationOpen} onChange={(e) => setSettings({ ...settings, registrationOpen: e.target.checked })} />
            <span><span className="block text-[13px] font-medium text-frost">Student registration open</span><span className="block text-[11.5px] text-muted">When off, POST /auth/register is rejected with REGISTRATION_CLOSED. Existing students are unaffected.</span></span>
          </label>
          <label className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
            <input type="checkbox" className="mt-1" disabled={!me?.isOwner || busy} checked={settings.arenaEnabled} onChange={(e) => setSettings({ ...settings, arenaEnabled: e.target.checked })} />
            <span><span className="block text-[13px] font-medium text-frost">Problem Solving Arena enabled</span><span className="block text-[11.5px] text-muted">When off, the Arena catalog, problem pages, run and submit return ARENA_DISABLED. Learning tracks keep working.</span></span>
          </label>
          {me?.isOwner && <div className="flex justify-end"><button className={btnPrimary} disabled={busy} onClick={saveSettings}><Save className="h-4 w-4" /> Save platform settings</button></div>}
          {settings.updatedAt && <p className="font-mono text-[10.5px] text-muted">last updated {new Date(settings.updatedAt).toLocaleString()}</p>}
        </div>
      </Panel>

      <Panel title="Your admin PIN" subtitle="Change it from the “PIN” button in the sidebar. The PIN is hashed with Argon2id; a successful change revokes every admin session and asks you to sign in again.">
        <p className="font-mono text-[11px] text-muted">signed in as {me?.admin?.name} · role {me?.admin?.role} · session expires {me?.expiresAt ? new Date(me.expiresAt).toLocaleString() : '—'}</p>
      </Panel>

      {me?.isOwner && (
        <>
          <Panel title="Administrators" subtitle="Owner only. Additional admins sign in with the PIN you set here; they cannot manage admins or change platform settings." action={<button className={btnPrimary} onClick={() => setNewAdmin({ name: '', pin: '' })}><UserPlus className="h-4 w-4" /> New admin</button>}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-[12.5px]">
                <thead className="font-mono text-[10px] uppercase tracking-wider text-muted"><tr><th className="py-2">Name</th><th className="py-2">Role</th><th className="py-2">State</th><th className="py-2">Last sign-in</th><th className="py-2">Created</th><th className="py-2 text-right">Actions</th></tr></thead>
                <tbody>
                  {admins.map((a) => (
                    <tr key={a.id} className="border-t border-white/[0.05]">
                      <td className="py-2 pr-2 text-frost/90">{a.name}{a.id === me?.admin?.id && <span className="ml-1.5 font-mono text-[10px] text-cyan">(you)</span>}</td>
                      <td className="py-2 pr-2"><StatusBadge status={a.role} /></td>
                      <td className="py-2 pr-2"><StatusBadge status={a.active ? 'ACTIVE' : 'SUSPENDED'} /></td>
                      <td className="py-2 pr-2 font-mono text-[10.5px] text-muted">{a.lastLoginAt ? new Date(a.lastLoginAt).toLocaleString() : 'never'}</td>
                      <td className="py-2 pr-2 font-mono text-[10.5px] text-muted">{new Date(a.createdAt).toLocaleDateString()}</td>
                      <td className="py-2 text-right">
                        {a.id !== me?.admin?.id && (
                          <div className="inline-flex gap-1.5">
                            <button className={btnGhost + ' px-2 py-1 text-[11px]'} disabled={busy} onClick={() => setResetFor({ ...a, pin: '' })}><KeyRound className="h-3.5 w-3.5" /> Reset PIN</button>
                            <button className={(a.active ? btnDanger : btnGhost) + ' px-2 py-1 text-[11px]'} disabled={busy} onClick={() => toggleAdmin(a)}><RefreshCcw className="h-3.5 w-3.5" /> {a.active ? 'Deactivate' : 'Activate'}</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel title="Admin activity (audit log)" subtitle="Every login, failed attempt, PIN change and content mutation is recorded here with the admin, target and time.">
            <div className="max-h-[420px] overflow-auto">
              <table className="w-full min-w-[760px] text-left text-[12px]">
                <thead className="sticky top-0 bg-[#070C12] font-mono text-[10px] uppercase tracking-wider text-muted"><tr><th className="py-2">When</th><th className="py-2">Admin</th><th className="py-2">Action</th><th className="py-2">Target</th><th className="py-2">IP</th></tr></thead>
                <tbody>
                  {audit.map((l) => (
                    <tr key={l.id} className="border-t border-white/[0.05]"><td className="py-1.5 pr-2 font-mono text-[10.5px] text-muted">{new Date(l.createdAt).toLocaleString()}</td><td className="py-1.5 pr-2 text-frost/80">{l.adminName || '—'}</td><td className="py-1.5 pr-2 font-mono text-[11px] text-cyan">{l.action}</td><td className="py-1.5 pr-2 font-mono text-[10.5px] text-muted">{l.target || '—'}</td><td className="py-1.5 font-mono text-[10.5px] text-muted">{l.ip || '—'}</td></tr>
                  ))}
                  {audit.length === 0 && <tr><td colSpan={5} className="py-6 text-center text-muted">No audit entries yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </Panel>
        </>
      )}

      {!me?.isOwner && <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-[12px] text-muted"><ShieldAlert className="h-4 w-4" /> Administrator management and the audit log are visible to the owner account only.</div>}

      <ModalBox open={!!newAdmin} title="Create administrator" onClose={() => setNewAdmin(null)}>
        {newAdmin && (
          <div className="space-y-3">
            <p className="text-[12px] text-muted">The new admin signs in with this PIN on /admin/login. Choose a strong one and share it securely — it is stored only as an Argon2id hash and cannot be read back.</p>
            <Field label="Name"><input className={inputCls} value={newAdmin.name} onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })} /></Field>
            <Field label="PIN / passphrase" hint="min 8 characters, two character classes"><input className={inputCls} value={newAdmin.pin} onChange={(e) => setNewAdmin({ ...newAdmin, pin: e.target.value })} autoComplete="new-password" /></Field>
            <div className="flex justify-end gap-2"><button className={btnGhost} onClick={() => setNewAdmin(null)}>Cancel</button><button className={btnPrimary} disabled={busy} onClick={createAdmin}><Plus className="h-4 w-4" /> Create admin</button></div>
          </div>
        )}
      </ModalBox>

      <ModalBox open={!!resetFor} title={`Reset PIN · ${resetFor?.name || ''}`} onClose={() => setResetFor(null)}>
        {resetFor && (
          <div className="space-y-3">
            <p className="text-[12px] text-muted">All sessions of this admin are revoked immediately.</p>
            <Field label="New PIN"><input className={inputCls} value={resetFor.pin} onChange={(e) => setResetFor({ ...resetFor, pin: e.target.value })} autoComplete="new-password" /></Field>
            <div className="flex justify-end gap-2"><button className={btnGhost} onClick={() => setResetFor(null)}>Cancel</button><button className={btnPrimary} disabled={busy} onClick={resetPin}>Reset PIN</button></div>
          </div>
        )}
      </ModalBox>
    </div>
  );
}
