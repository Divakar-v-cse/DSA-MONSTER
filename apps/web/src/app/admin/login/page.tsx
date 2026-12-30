'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowRight, Eye, EyeOff, Fingerprint, KeyRound, Loader2, ShieldCheck, Terminal } from 'lucide-react';
import { AdminApiError, adminGet, adminPost } from '@/lib/adminApi';

type Status = { setupRequired: boolean; setupEnabled: boolean; ownerExists: boolean } | null;

const Frame = ({ children }: { children: React.ReactNode }) => (
  <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#04070B] px-4 py-10 text-frost">
    <div className="pointer-events-none absolute inset-0 opacity-[0.16]" style={{ backgroundImage: 'linear-gradient(rgba(57,230,210,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(57,230,210,0.5) 1px, transparent 1px)', backgroundSize: '44px 44px', maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 75%)', WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)' }} />
    <div className="pointer-events-none absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-cyan/20 blur-[130px]" />
    <div className="pointer-events-none absolute -right-40 bottom-0 h-[420px] w-[420px] rounded-full bg-lime/15 blur-[130px]" />
    <div className="relative z-10 w-full max-w-[460px]">{children}</div>
  </main>
);

const Brand = () => (
  <div className="mb-7 flex items-center justify-between">
    <div className="flex items-center gap-3">
      <div className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-lime/40 bg-lime/10 shadow-[0_0_30px_rgba(182,255,59,0.25)]">
        <ShieldCheck className="h-6 w-6 text-lime" />
      </div>
      <div>
        <p className="font-display text-[19px] font-bold leading-none tracking-tight">DSA MONSTER</p>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.28em] text-cyan/80">admin portal · restricted</p>
      </div>
    </div>
    <span className="rounded-md border border-danger/40 bg-danger/10 px-2 py-1 font-mono text-[9.5px] uppercase tracking-widest text-[#ff9caf]">no public access</span>
  </div>
);

export default function AdminLoginPage() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>(null);
  const [next, setNext] = useState('/admin');

  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // setup form
  const [ownerName, setOwnerName] = useState('Owner');
  const [setupSecret, setSetupSecret] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showNewPin, setShowNewPin] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const n = params.get('next');
    if (n && n.startsWith('/admin') && !n.startsWith('/admin/login')) setNext(n);
    adminGet<Status>('/setup/status').then(setStatus).catch(() => setStatus({ setupRequired: false, setupEnabled: false, ownerExists: true }));
    adminGet('/me').then(() => router.replace(next)).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!pin.trim()) { setError('Enter your admin PIN.'); return; }
    setLoading(true);
    try {
      await adminPost('/login', { pin });
      setPin('');
      router.replace(next);
    } catch (err: any) {
      const e2 = err as AdminApiError;
      setError(e2?.message || 'Invalid PIN.');
      if (e2?.code === 'SETUP_REQUIRED') setStatus({ setupRequired: true, setupEnabled: true, ownerExists: false });
    } finally {
      setLoading(false);
    }
  };

  const setup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPin.length < 8) { setError('Use a PIN of at least 8 characters.'); return; }
    if (newPin !== confirmPin) { setError('The two PIN entries do not match.'); return; }
    setLoading(true);
    try {
      await adminPost('/setup', { setupSecret, pin: newPin, name: ownerName });
      setNotice('Owner account created. Opening the portal…');
      router.replace('/admin');
    } catch (err: any) {
      const e2 = err as AdminApiError;
      setError(e2?.message || 'Setup failed.');
      if (e2?.code === 'SETUP_ALREADY_COMPLETED') setStatus({ setupRequired: false, setupEnabled: true, ownerExists: true });
    } finally {
      setLoading(false);
    }
  };

  const inputCls = 'w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-frost placeholder:text-muted/50 outline-none transition focus:border-lime/50 focus:bg-lime/[0.04] focus:shadow-[0_0_0_3px_rgba(182,255,59,0.08)]';
  const btnCls = 'group flex w-full items-center justify-center gap-2 rounded-xl bg-lime px-4 py-3 font-semibold text-[#08110a] transition hover:bg-[#c8ff5a] disabled:cursor-not-allowed disabled:opacity-60';

  return (
    <Frame>
      <Brand />
      <div className="rounded-2xl border border-white/10 bg-[#070C12]/90 p-6 shadow-[0_30px_80px_rgba(0,0,0,0.6)] backdrop-blur">
        {status === null ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" /> Checking portal state…</div>
        ) : status.setupRequired ? (
          status.setupEnabled ? (
            <>
              <div className="mb-4 flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.22em] text-cyan"><Fingerprint className="h-3.5 w-3.5" /> first-time owner setup</div>
              <h1 className="font-display text-2xl font-bold tracking-tight">Create the <span className="text-grad-lime">owner account.</span></h1>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">This one-time step is authorised by the deployment setup secret configured on the server (ADMIN_SETUP_SECRET). It disappears as soon as the owner exists.</p>
              <form onSubmit={setup} className="mt-5 space-y-3" noValidate>
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-muted">Owner name</label>
                    <input className={inputCls} value={ownerName} onChange={(e) => setOwnerName(e.target.value)} maxLength={60} />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-muted">Setup secret</label>
                    <input className={inputCls} type="password" value={setupSecret} onChange={(e) => setSetupSecret(e.target.value)} placeholder="from server env" autoComplete="off" />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-muted">New PIN / passphrase</label>
                  <div className="relative">
                    <input className={inputCls + ' pr-12 font-mono tracking-[0.2em]'} type={showNewPin ? 'text' : 'password'} value={newPin} onChange={(e) => setNewPin(e.target.value)} placeholder="min 8 characters" autoComplete="new-password" />
                    <button type="button" onClick={() => setShowNewPin((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted transition hover:text-frost" aria-label={showNewPin ? 'Hide PIN' : 'Show PIN'}>{showNewPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[9.5px] uppercase tracking-wider">
                    {[
                      ['8+ chars', newPin.length >= 8],
                      ['mixed classes', [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(newPin)).length >= 2],
                      ['not common', newPin.length >= 8 && !/^(.)\1+$/.test(newPin)],
                    ].map(([label, ok]: any) => (
                      <span key={label} className={`rounded border px-1.5 py-0.5 ${ok ? 'border-lime/40 bg-lime/10 text-lime' : 'border-white/10 text-muted/60'}`}>{label}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-muted">Confirm PIN</label>
                  <input className={inputCls + ' font-mono tracking-[0.2em]'} type={showNewPin ? 'text' : 'password'} value={confirmPin} onChange={(e) => setConfirmPin(e.target.value)} autoComplete="new-password" />
                </div>
                {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2.5 text-[13px] text-[#ff9caf]"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}</div>}
                <button className={btnCls} disabled={loading}>{loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating owner…</> : <><KeyRound className="h-4 w-4" /> Create owner account <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></>}</button>
              </form>
            </>
          ) : (
            <div className="py-2">
              <div className="mb-3 flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.22em] text-amber"><Terminal className="h-3.5 w-3.5" /> setup locked</div>
              <h1 className="font-display text-2xl font-bold tracking-tight">Owner setup is disabled.</h1>
              <p className="mt-3 text-[13px] leading-relaxed text-muted">No admin exists yet, and this server has no <code className="rounded bg-white/5 px-1 py-0.5 font-mono text-[11.5px] text-cyan">ADMIN_SETUP_SECRET</code> configured.</p>
              <div className="mt-4 rounded-xl border border-white/10 bg-black/40 p-3 font-mono text-[11px] leading-relaxed text-muted">
                <p className="text-lime"># on the API host (apps/api/.env)</p>
                <p>ADMIN_SETUP_SECRET=&lt;random 32+ characters&gt;</p>
                <p className="text-lime"># restart the API, then reload this page</p>
              </div>
              <p className="mt-3 text-[12px] text-muted">The secret is read only from the server environment. It is never shipped to the browser.</p>
            </div>
          )
        ) : (
          <>
            <div className="mb-1 flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.22em] text-cyan"><KeyRound className="h-3.5 w-3.5" /> admin authentication</div>
            <h1 className="mt-2 font-display text-[30px] font-bold leading-tight tracking-tight">Enter the <span className="text-grad-lime">control deck.</span></h1>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">This door is separate from the student app. Only administrators with the configured PIN get in.</p>
            <form onSubmit={login} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="admin-pin" className="mb-1.5 block font-mono text-[10px] uppercase tracking-widest text-muted">Secret PIN</label>
                <div className="relative">
                  <input id="admin-pin" className={inputCls + ' pr-12 font-mono text-[15px] tracking-[0.3em]'} type={showPin ? 'text' : 'password'} value={pin} onChange={(e) => { setPin(e.target.value); setError(''); }} placeholder="••••••••" autoComplete="off" autoFocus spellCheck={false} />
                  <button type="button" data-testid="toggle-pin" onClick={() => setShowPin((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted transition hover:bg-white/5 hover:text-frost" aria-label={showPin ? 'Hide PIN' : 'Show PIN'} title={showPin ? 'Hide PIN' : 'Show PIN'}>
                    {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              {error && <div role="alert" data-testid="admin-login-error" className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2.5 text-[13px] text-[#ff9caf]"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> <span>{error}</span></div>}
              {notice && <div className="rounded-xl border border-lime/30 bg-lime/10 px-3 py-2.5 text-[13px] text-lime">{notice}</div>}
              <button type="submit" data-testid="admin-login-submit" className={btnCls} disabled={loading}>
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Verifying…</> : <>Unlock admin portal <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></>}
              </button>
            </form>
            <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4 text-[11.5px] text-muted">
              <span className="font-mono">session · HttpOnly · 8h</span>
              <Link href="/login" className="text-muted/80 underline-offset-4 transition hover:text-frost hover:underline">Student sign in →</Link>
            </div>
          </>
        )}
      </div>
      <p className="mt-5 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-muted/60">dsa monster · separate admin portal · all actions audited</p>
    </Frame>
  );
}
