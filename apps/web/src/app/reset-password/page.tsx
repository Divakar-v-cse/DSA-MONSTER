'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Eye, EyeOff, KeyRound, ShieldAlert } from 'lucide-react';
import { AuthCard, authButton, authInput, authLink } from '@/components/AuthCard';
import { post } from '@/lib/api';

const codeOf = (e: any) => e?.code || e?.payload?.code || '';
const msgOf = (e: any, fallback: string) => {
  const m = e?.message;
  if (Array.isArray(m) && m.length) return String(m[0]);
  return typeof m === 'string' && m ? m : fallback;
};
const TOKEN_ERRORS: Record<string, string> = {
  TOKEN_EXPIRED: 'This reset link has expired. Request a new one from the Forgot password page.',
  TOKEN_USED: 'This reset link has already been used. If you still need to change your password, request a new link.',
  TOKEN_INVALID: 'This reset link is not valid. Check that you opened the complete link from the email, or request a new one.',
};

function strength(pw: string): string[] {
  const out: string[] = [];
  if (pw.length < 8) out.push('at least 8 characters');
  if (!/[A-Z]/.test(pw)) out.push('one uppercase letter');
  if (!/[a-z]/.test(pw)) out.push('one lowercase letter');
  if (!/\d/.test(pw)) out.push('one number');
  return out;
}

export default function ResetPasswordPage() {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fatal, setFatal] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('token');
    setToken(t);
    if (!t) setFatal('This page needs the reset link from your email. Request one from the Forgot password page.');
    setReady(true);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!token) return;
    const missing = strength(password);
    if (missing.length) { setError('Password needs ' + missing.join(', ') + '.'); return; }
    if (password !== confirm) { setError('The two passwords do not match.'); return; }
    setLoading(true);
    try {
      await post('/auth/reset-password', { token, password });
      setDone(true);
    } catch (err: any) {
      const code = codeOf(err);
      if (code === 'TOKEN_EXPIRED' || code === 'TOKEN_USED' || code === 'TOKEN_INVALID') setFatal(TOKEN_ERRORS[code]);
      else setError(msgOf(err, 'Could not reset the password. Please try again.'));
    } finally { setLoading(false); }
  };

  if (!ready) return <AuthCard title="Choose a new password"><div className="h-24 animate-pulse rounded-xl bg-white/5" /></AuthCard>;

  if (done) {
    return (
      <AuthCard title="Password updated">
        <div className="text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-lime" />
          <p className="mt-3 text-sm text-[#F4ECFF]">Your password has been changed and every older session was signed out.</p>
          <p className="mt-1 text-xs text-[#B9A8D6]">Sign in with your new password to continue.</p>
          <Link href="/login" className={authButton + ' mt-5'}>Sign in</Link>
        </div>
      </AuthCard>
    );
  }

  if (fatal) {
    return (
      <AuthCard title="Reset link unavailable">
        <div className="flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-400/10 px-3 py-2.5 text-sm text-red-300"><ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" /><span>{fatal}</span></div>
        <Link href="/forgot-password" className={authButton + ' mt-5'}>Request a new link</Link>
        <p className="mt-3 text-center text-xs"><Link href="/login" className={authLink}>Back to sign in</Link></p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Choose a new password" subtitle="Pick something strong that you have not used on DSA MONSTER before. All other sessions will be signed out.">
      <form onSubmit={submit} className="space-y-3">
        <label htmlFor="new-password" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#B9A8D6]">New password</label>
        <div className="relative">
          <input id="new-password" name="new-password" type={show ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" className={authInput + ' pr-11'} />
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#B9A8D6] hover:text-[#F4ECFF]">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
        </div>
        <p className="text-[11px] text-[#B9A8D6]">Use 8+ characters with uppercase, lowercase and a number. Avoid common passwords.</p>
        <label htmlFor="confirm-password" className="block pt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#B9A8D6]">Confirm new password</label>
        <input id="confirm-password" name="confirm-password" type={show ? 'text' : 'password'} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat the new password" className={authInput} />
        {error && <p className="rounded-lg border border-red-400/40 bg-red-400/10 px-3 py-2 text-xs text-red-300">{error}</p>}
        <button type="submit" disabled={loading} className={authButton}><KeyRound className="h-4 w-4" /> {loading ? 'Updating…' : 'Update password'}</button>
        <p className="pt-1 text-center text-xs text-[#B9A8D6]"><Link href="/login" className={authLink}>Back to sign in</Link></p>
      </form>
    </AuthCard>
  );
}
