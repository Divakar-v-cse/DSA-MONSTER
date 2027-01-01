'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import { AuthShell } from '@/components/AuthShell';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/Toast';
import { post } from '@/lib/api';
import { Spinner } from '@/components/ui';

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, refresh } = useAuth();
  const { toast } = useToast();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [next, setNext] = useState('/dashboard');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const n = params.get('next');
    if (n && n.startsWith('/')) setNext(n);
  }, []);

  useEffect(() => {
    if (!loading && user) router.replace(next);
  }, [loading, user, router, next]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Enter your email or username and your password.');
      return;
    }
    setSubmitting(true);
    try {
      const data = await post<{ user: any }>('/auth/login', { identifier: identifier.trim(), password });
      await refresh();
      toast('success', `Welcome back, ${data.user.name.split(' ')[0]}!`, 'Your universe is exactly where you left it.');
      router.replace(next);
    } catch (err: any) {
      setError(err?.message || 'Could not sign you in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (kind: 'student' | 'admin') => {
    setIdentifier(kind === 'student' ? 'student@dsamonster.in' : 'admin@dsamonster.in');
    setPassword(kind === 'student' ? 'Student@123' : 'Admin@123');
    setError('');
  };

  return (
    <AuthShell mode="login">
      <div>
        <span className="eyebrow">Welcome back</span>
        <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-[42px]">Sign in to your <span className="text-grad-lime">universe.</span></h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">Continue your streak, face your next boss and keep evolving.</p>

        <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
          {error && (
            <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-[#ff9caf]">{error}</div>
          )}
          <div>
            <label htmlFor="identifier" className="label">Email or username</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input id="identifier" name="identifier" autoComplete="username" value={identifier} onChange={(e) => setIdentifier(e.target.value)} className="input !pl-10" placeholder="you@example.com" aria-invalid={Boolean(error)} />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center justify-between"><label htmlFor="password" className="label">Password</label><Link href="/forgot-password" className="text-[11px] font-semibold text-lime hover:underline">Forgot password?</Link></div>
              <span className="text-[11px] text-muted/70">At least 8 characters</span>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input id="password" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input !pl-10 !pr-11" placeholder="Enter your password" aria-invalid={Boolean(error)} />
              <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted transition hover:text-frost" aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full !py-3.5">
            {submitting ? <><Spinner /> Signing in…</> : <>Enter the universe <ArrowRight className="h-4 w-4" /></>}
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-frost"><ShieldCheck className="h-3.5 w-3.5 text-cyan" /> Explore with a demo account</div>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">These are seeded accounts for this build. One click fills the form.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => fillDemo('student')} className="btn-ghost btn-sm !justify-start">Student · Arjun</button>
            <button type="button" onClick={() => fillDemo('admin')} className="btn-ghost btn-sm !justify-start">Admin · Monster HQ</button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          New to DSA MONSTER?{' '}
          <Link href={`/register${next !== '/dashboard' ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-bold text-lime hover:text-[#d0ff7a]">Create a free account</Link>
        </p>
        <div className="mt-8 flex items-center justify-center gap-2 text-[11px] text-muted/70"><Sparkles className="h-3 w-3 text-purple" /> 14 worlds · 42 lessons · 231 real test cases</div>
      </div>
    </AuthShell>
  );
}
