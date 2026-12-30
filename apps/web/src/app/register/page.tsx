'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, AtSign, Building2, Check, Eye, EyeOff, Lock, Mail, UserRound } from 'lucide-react';
import { AuthShell } from '@/components/AuthShell';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/Toast';
import { post } from '@/lib/api';
import { Spinner } from '@/components/ui';
import { cn } from '@/lib/utils';

const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading, refresh } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', username: '', email: '', college: '', password: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [next, setNext] = useState('/dashboard');
  const [plan, setPlan] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const n = params.get('next');
    if (n && n.startsWith('/')) setNext(n);
    setPlan(params.get('plan') || '');
  }, []);

  useEffect(() => {
    if (!loading && user) router.replace(next);
  }, [loading, user, router, next]);

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setFieldErrors((fe) => ({ ...fe, [key]: '' }));
    setError('');
  };

  const strength = useMemo(() => {
    const p = form.password;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) score++;
    if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) score++;
    return score;
  }, [form.password]);

  const validate = () => {
    const fe: Record<string, string> = {};
    if (form.name.trim().length < 2) fe.name = 'Tell us what to call you (2+ characters).';
    if (!USERNAME_RE.test(form.username.trim())) fe.username = '3–20 characters: letters, numbers or underscore.';
    if (!EMAIL_RE.test(form.email.trim())) fe.email = 'Enter a valid email address.';
    if (form.password.length < 8) fe.password = 'At least 8 characters.';
    else if (!/[A-Z]/.test(form.password) || !/[a-z]/.test(form.password) || !/\d/.test(form.password)) fe.password = 'Add an uppercase letter, a lowercase letter and a number.';
    if (form.confirm !== form.password) fe.confirm = 'Passwords do not match.';
    setFieldErrors(fe);
    return Object.keys(fe).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      const data = await post<{ user: any }>('/auth/register', {
        name: form.name.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        college: form.college.trim() || undefined,
      });
      await refresh();
      toast('success', `Welcome to the universe, ${data.user.name.split(' ')[0]}!`, 'Your first world, Code Forest, is unlocked. Go say hello to Byte.');
      router.replace(next === '/dashboard' ? '/dashboard' : next);
    } catch (err: any) {
      setError(err?.message || 'Could not create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell mode="register">
      <div>
        <span className="eyebrow">Create your monster</span>
        <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-[42px]">Start your <span className="text-grad-lime">evolution.</span></h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">Free forever. No card. Your first lesson takes ten minutes.</p>
        {plan && plan !== 'rookie' && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-lime/25 bg-lime/[0.07] px-3.5 py-2.5 text-xs text-[#D9FFA0]">
            <Check className="h-3.5 w-3.5 text-lime" /> Season 01 early access: {plan.replace('-', ' ')} features are unlocked free for this cohort.
          </div>
        )}

        <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
          {error && <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-[#ff9caf]">{error}</div>}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="label">Your name</label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input id="name" value={form.name} onChange={update('name')} className={cn('input !pl-10', fieldErrors.name && '!border-danger/50')} placeholder="Arjun Rao" autoComplete="name" aria-invalid={Boolean(fieldErrors.name)} />
              </div>
              {fieldErrors.name && <p className="mt-1.5 text-[11px] text-[#ff9caf]">{fieldErrors.name}</p>}
            </div>
            <div>
              <label htmlFor="username" className="label">Username</label>
              <div className="relative">
                <AtSign className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input id="username" value={form.username} onChange={update('username')} className={cn('input !pl-10', fieldErrors.username && '!border-danger/50')} placeholder="monster_01" autoComplete="username" aria-invalid={Boolean(fieldErrors.username)} />
              </div>
              {fieldErrors.username && <p className="mt-1.5 text-[11px] text-[#ff9caf]">{fieldErrors.username}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="email" className="label">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input id="email" type="email" value={form.email} onChange={update('email')} className={cn('input !pl-10', fieldErrors.email && '!border-danger/50')} placeholder="you@example.com" autoComplete="email" aria-invalid={Boolean(fieldErrors.email)} />
            </div>
            {fieldErrors.email && <p className="mt-1.5 text-[11px] text-[#ff9caf]">{fieldErrors.email}</p>}
          </div>

          <div>
            <label htmlFor="college" className="label">College or organisation <span className="normal-case tracking-normal text-muted/60">(optional — powers college leaderboards)</span></label>
            <div className="relative">
              <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input id="college" value={form.college} onChange={update('college')} className="input !pl-10" placeholder="RV College of Engineering" autoComplete="organization" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="password" className="label">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input id="password" type={show ? 'text' : 'password'} value={form.password} onChange={update('password')} className={cn('input !pl-10 !pr-10', fieldErrors.password && '!border-danger/50')} placeholder="Min. 8 characters" autoComplete="new-password" aria-invalid={Boolean(fieldErrors.password)} />
                <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:text-frost" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              </div>
              <div className="mt-2 flex gap-1.5">
                {[0, 1, 2].map((i) => <span key={i} className={cn('h-1 flex-1 rounded-full transition', i < strength ? (strength === 1 ? 'bg-danger' : strength === 2 ? 'bg-amber' : 'bg-lime') : 'bg-white/10')} />)}
              </div>
              <p className="mt-1.5 text-[10.5px] text-muted">{form.password ? (strength <= 1 ? 'Weak — add upper/lowercase and a number' : strength === 2 ? 'Good — add a symbol for extra strength' : 'Strong password') : '8+ chars with upper, lower and a number.'}</p>
              {fieldErrors.password && <p className="mt-1 text-[11px] text-[#ff9caf]">{fieldErrors.password}</p>}
            </div>
            <div>
              <label htmlFor="confirm" className="label">Confirm password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input id="confirm" type={show ? 'text' : 'password'} value={form.confirm} onChange={update('confirm')} className={cn('input !pl-10', fieldErrors.confirm && '!border-danger/50')} placeholder="Repeat password" autoComplete="new-password" aria-invalid={Boolean(fieldErrors.confirm)} />
              </div>
              {fieldErrors.confirm && <p className="mt-1.5 text-[11px] text-[#ff9caf]">{fieldErrors.confirm}</p>}
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full !py-3.5">
            {submitting ? <><Spinner /> Awakening your monster…</> : <>Create free account <ArrowRight className="h-4 w-4" /></>}
          </button>
          <p className="text-center text-[11px] leading-relaxed text-muted">By creating an account you agree to learn honestly, test your code and ask for hints before solutions.</p>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{' '}
          <Link href={`/login${next !== '/dashboard' ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-bold text-lime hover:text-[#d0ff7a]">Sign in</Link>
        </p>
      </div>
    </AuthShell>
  );
}
