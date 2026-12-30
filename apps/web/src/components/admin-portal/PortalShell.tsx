'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3, BookOpen, Code2, Eye, EyeOff, FileCheck2, FolderKanban, GraduationCap, KeyRound, LayoutDashboard,
  ListChecks, LogOut, Loader2, Settings, ShieldCheck, Users,
} from 'lucide-react';
import { AdminApiError, adminGet, adminPost, goAdminLogin } from '@/lib/adminApi';
import { btnGhost, btnPrimary, Field, inputCls, ModalBox } from './portalUi';
import { cn } from '@/lib/utils';

type Me = { id: string; name: string; role: string; isOwner: boolean };

const NAV: { href: string; label: string; icon: any; exact?: boolean }[] = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/students', label: 'Students', icon: Users },
  { href: '/admin/courses', label: 'Language courses', icon: GraduationCap },
  { href: '/admin/topics', label: 'Lessons', icon: BookOpen },
  { href: '/admin/problems', label: 'Arena problems', icon: Code2 },
  { href: '/admin/submissions', label: 'Submissions', icon: ListChecks },
  { href: '/admin/exams', label: 'Examinations', icon: FileCheck2 },
  { href: '/admin/projects', label: 'Projects & certificates', icon: FolderKanban },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/settings', label: 'Settings & owner', icon: Settings },
];

export function PortalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [me, setMe] = useState<Me | null>(null);
  const [failed, setFailed] = useState('');
  const [pinOpen, setPinOpen] = useState(false);

  const load = useCallback(() => {
    setFailed('');
    adminGet('/me')
      .then((r) => setMe({ ...r.admin, isOwner: !!r.isOwner }))
      .catch((e: AdminApiError) => {
        if (e.status === 401 || e.code?.startsWith('ADMIN_') || e.code === 'ADMIN_AUTH_REQUIRED') goAdminLogin();
        else setFailed(e.message || 'Could not verify the admin session.');
      });
  }, []);

  useEffect(() => { load(); }, [load]);

  const logout = async () => {
    try { await adminPost('/logout'); } catch { /* cookie is cleared server-side when possible */ }
    window.location.replace('/admin/login');
  };

  if (failed) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#04070B] p-6 text-frost">
        <div className="max-w-md rounded-2xl border border-danger/30 bg-danger/10 p-5 text-center">
          <p className="text-[14px] text-[#ff9caf]">{failed}</p>
          <button className={btnPrimary + ' mt-4'} onClick={load}>Retry</button>
        </div>
      </main>
    );
  }
  if (!me) {
    return <main className="flex min-h-screen items-center justify-center bg-[#04070B] text-muted"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying admin session…</main>;
  }

  return (
    <div className="min-h-screen bg-[#04070B] text-frost">
      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-[236px] shrink-0 flex-col border-r border-white/[0.07] bg-[#060A0F]/95 lg:flex">
          <Link href="/admin" className="flex items-center gap-3 px-5 py-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-lime/40 bg-lime/10"><ShieldCheck className="h-5 w-5 text-lime" /></div>
            <div>
              <p className="font-display text-[15px] font-bold leading-none tracking-tight">DSA MONSTER</p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.25em] text-cyan/80">admin portal</p>
            </div>
          </Link>
          <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
            {NAV.map((item) => {
              const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + '/');
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className={cn('flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition', active ? 'bg-lime/10 text-lime shadow-[inset_2px_0_0_#B6FF3B]' : 'text-frost/70 hover:bg-white/[0.04] hover:text-frost')}>
                  <Icon className="h-[15px] w-[15px]" /> {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="border-t border-white/[0.07] p-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-cyan/30 bg-cyan/10 font-mono text-[12px] text-cyan">{me.name.slice(0, 1).toUpperCase()}</div>
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-medium text-frost">{me.name}</p>
                <p className="font-mono text-[9.5px] uppercase tracking-widest text-muted">{me.role}</p>
              </div>
            </div>
            <div className="mt-3 flex gap-1.5">
              <button className={btnGhost + ' flex-1 whitespace-nowrap px-2 py-1.5 text-[11.5px]'} onClick={() => setPinOpen(true)}><KeyRound className="h-3.5 w-3.5" /> PIN</button>
              <button className={btnGhost + ' flex-1 whitespace-nowrap px-2 py-1.5 text-[11.5px]'} onClick={logout}><LogOut className="h-3.5 w-3.5" /> Sign out</button>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/[0.07] bg-[#04070B]/85 px-4 py-3 backdrop-blur lg:px-7">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-lime/40 bg-lime/10 lg:hidden"><ShieldCheck className="h-4 w-4 text-lime" /></span>
              <div>
                <p className="font-mono text-[9.5px] uppercase tracking-[0.25em] text-cyan/80">DSA MONSTER · admin portal</p>
                <p className="font-display text-[15px] font-semibold tracking-tight">{NAV.find((n) => (n.exact ? pathname === n.href : pathname.startsWith(n.href)))?.label || 'Admin'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden rounded-md border border-purple/40 bg-purple/10 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-purple sm:inline-flex">{me.role}</span>
              <button className={btnGhost + ' px-2.5 py-1.5 text-[11.5px]'} onClick={logout}><LogOut className="h-3.5 w-3.5" /> Sign out</button>
            </div>
          </header>

          <div className="flex gap-1 overflow-x-auto border-b border-white/[0.05] px-3 py-2 lg:hidden">
            {NAV.map((item) => {
              const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              return <Link key={item.href} href={item.href} className={cn('whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11.5px]', active ? 'bg-lime/10 text-lime' : 'text-muted')}>{item.label}</Link>;
            })}
          </div>

          <main className="flex-1 px-4 py-5 lg:px-7">{children}</main>
        </div>
      </div>

      <PinModal open={pinOpen} onClose={() => setPinOpen(false)} />
    </div>
  );
}

function PinModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPin !== confirm) { setError('The two new PIN entries do not match.'); return; }
    setBusy(true);
    try {
      await adminPost('/change-pin', { currentPin, newPin });
      // The API revoked every session (including this one) and cleared the cookies.
      window.location.replace('/admin/login');
    } catch (err: any) {
      setError(err?.message || 'Could not change the PIN.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalBox open={open} title="Change admin PIN" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <p className="text-[12px] leading-relaxed text-muted">The PIN is hashed with Argon2id on the server. After a successful change every admin session is revoked and you sign in again with the new PIN.</p>
        <Field label="Current PIN">
          <input className={inputCls} type={show ? 'text' : 'password'} value={currentPin} onChange={(e) => setCurrentPin(e.target.value)} autoComplete="off" />
        </Field>
        <Field label="New PIN / passphrase" hint="At least 8 characters, mixing two kinds of characters.">
          <input className={inputCls} type={show ? 'text' : 'password'} value={newPin} onChange={(e) => setNewPin(e.target.value)} autoComplete="new-password" />
        </Field>
        <Field label="Confirm new PIN">
          <input className={inputCls} type={show ? 'text' : 'password'} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
        </Field>
        <button type="button" className="inline-flex items-center gap-1.5 text-[12px] text-muted hover:text-frost" onClick={() => setShow((v) => !v)}>{show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />} {show ? 'Hide' : 'Show'} PIN fields</button>
        {error && <div role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-[12.5px] text-[#ff9caf]">{error}</div>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className={btnGhost} onClick={onClose}>Cancel</button>
          <button type="submit" className={btnPrimary} disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />} Update PIN</button>
        </div>
      </form>
    </ModalBox>
  );
}
