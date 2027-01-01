'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Laptop, LogOut, RefreshCcw, ShieldAlert, ShieldCheck, Smartphone, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/components/AuthProvider';
import { get, post } from '@/lib/api';

type Session = { id: string; ip: string | null; userAgent: string | null; createdAt: string; lastSeenAt: string; expiresAt: string; current: boolean };

function when(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function device(ua: string | null) {
  const s = ua || '';
  const mobile = /Mobile|Android|iPhone|iPad/i.test(s);
  const browser = /Edg\//.test(s) ? 'Edge' : /Chrome\//.test(s) ? 'Chrome' : /Firefox\//.test(s) ? 'Firefox' : /Safari\//.test(s) ? 'Safari' : /node|undici|fetch/i.test(s) ? 'API client' : 'Unknown browser';
  const os = /Windows/.test(s) ? 'Windows' : /Android/.test(s) ? 'Android' : /iPhone|iPad|iOS/.test(s) ? 'iOS' : /Mac OS X/.test(s) ? 'macOS' : /Linux/.test(s) ? 'Linux' : '';
  return { label: `${browser}${os ? ' · ' + os : ''}`, mobile };
}

export default function SecurityPage() {
  const { logout } = useAuth();
  const router = useRouter();
  const [sessions, setSessions] = useState<Session[] | null>(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(() => {
    setError('');
    get<Session[]>('/auth/sessions').then(setSessions).catch((e) => setError(e?.message || 'Could not load your sessions.'));
  }, []);
  useEffect(load, [load]);

  const revoke = async (s: Session) => {
    setBusy(s.id); setMsg(''); setError('');
    try {
      await post(`/auth/sessions/${s.id}/revoke`, {});
      if (s.current) { await logout(); router.replace('/login'); return; }
      setMsg('That session was signed out.');
      load();
    } catch (e: any) { setError(e?.message || 'Could not revoke the session.'); } finally { setBusy(''); }
  };

  const revokeOthers = async () => {
    setBusy('others'); setMsg(''); setError('');
    try {
      const r = await post<{ revoked: number }>('/auth/sessions/revoke-others', {});
      setMsg(r.revoked ? `${r.revoked} other session${r.revoked === 1 ? '' : 's'} signed out.` : 'No other sessions were active.');
      load();
    } catch (e: any) { setError(e?.message || 'Could not sign out other devices.'); } finally { setBusy(''); }
  };

  const everywhere = async () => {
    if (!window.confirm('Sign out everywhere? Every device, including this one, will need to sign in again.')) return;
    setBusy('all'); setMsg(''); setError('');
    try {
      await post('/auth/signout-everywhere', {});
      await logout();
      router.replace('/login');
    } catch (e: any) { setError(e?.message || 'Could not sign out everywhere.'); setBusy(''); }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-4 py-8">
        <Link href="/profile" className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-frost"><ArrowLeft className="h-3.5 w-3.5" /> Back to profile</Link>
        <div className="mt-3 flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-lime" />
          <h1 className="font-display text-2xl font-bold text-frost">Sessions &amp; security</h1>
        </div>
        <p className="mt-1 text-sm text-muted">These are the browsers and devices currently signed in to your account. Sign out anything you do not recognise, or sign out everywhere after changing your password.</p>

        {msg && <p className="mt-4 rounded-xl border border-lime/30 bg-lime/5 px-3 py-2 text-xs text-lime">{msg}</p>}
        {error && <p className="mt-4 rounded-xl border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p>}

        <div className="mt-5 flex flex-wrap gap-2">
          <button onClick={load} className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs text-frost hover:bg-white/5"><RefreshCcw className="h-3.5 w-3.5" /> Refresh</button>
          <button onClick={revokeOthers} disabled={!!busy} className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs text-frost hover:bg-white/5 disabled:opacity-50"><LogOut className="h-3.5 w-3.5" /> {busy === 'others' ? 'Working…' : 'Sign out other devices'}</button>
          <button onClick={everywhere} disabled={!!busy} className="inline-flex items-center gap-1.5 rounded-lg border border-danger/50 bg-danger/10 px-3 py-2 text-xs font-semibold text-danger hover:bg-danger/20 disabled:opacity-50"><ShieldAlert className="h-3.5 w-3.5" /> {busy === 'all' ? 'Working…' : 'Sign out everywhere'}</button>
        </div>

        <div className="mt-6 space-y-3">
          {!sessions && !error && <div className="h-24 animate-pulse rounded-2xl bg-white/5" />}
          {sessions && sessions.length === 0 && <p className="rounded-2xl border border-white/10 px-4 py-6 text-center text-sm text-muted">No active sessions.</p>}
          {sessions?.map((s) => {
            const d = device(s.userAgent);
            return (
              <div key={s.id} className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-lime">{d.mobile ? <Smartphone className="h-5 w-5" /> : <Laptop className="h-5 w-5" />}</div>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-frost">{d.label}{s.current && <span className="rounded-full border border-lime/40 bg-lime/10 px-2 py-0.5 text-[10px] font-mono text-lime">THIS DEVICE</span>}</p>
                  <p className="mt-0.5 text-xs text-muted">IP {s.ip || 'unknown'} · signed in {when(s.createdAt)} · last active {when(s.lastSeenAt)}</p>
                  <p className="mt-0.5 truncate text-[10.5px] text-muted/70" title={s.userAgent || ''}>{s.userAgent || 'Unknown client'}</p>
                </div>
                <button onClick={() => revoke(s)} disabled={!!busy} className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-frost hover:border-danger/50 hover:text-danger disabled:opacity-50"><Trash2 className="h-3.5 w-3.5" /> {s.current ? 'Sign out' : 'Revoke'}</button>
              </div>
            );
          })}
        </div>
        <p className="mt-6 text-[11px] text-muted">Changing your password signs out every session automatically. Signing out everywhere also invalidates every token issued before, so nothing stays signed in.</p>
      </div>
    </AppShell>
  );
}
