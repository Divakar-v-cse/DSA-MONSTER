'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, MailCheck, Send } from 'lucide-react';
import { AuthCard, authButton, authInput, authLink } from '@/components/AuthCard';
import { post } from '@/lib/api';

const msgOf = (e: any, fallback: string) => {
  const m = e?.message;
  if (Array.isArray(m) && m.length) return String(m[0]);
  return typeof m === 'string' && m ? m : fallback;
};

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState('');
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError('Enter the email address of your DSA MONSTER account.'); return; }
    setLoading(true);
    try {
      const r = await post<{ message: string }>('/auth/forgot-password', { email: email.trim() });
      setSent(r.message || 'If an account exists for that email address, a password reset link is on its way.');
    } catch (e: any) {
      setError(msgOf(e, 'Could not send the request. Please try again shortly.'));
    } finally { setLoading(false); }
  };

  return (
    <AuthCard title="Forgot your password?" subtitle="Enter your account email and we will send you a single-use link to choose a new password.">
      {sent ? (
        <div>
          <div className="flex items-start gap-2 rounded-xl border border-lime/30 bg-lime/[0.06] px-3 py-3 text-sm text-lime"><MailCheck className="mt-0.5 h-4 w-4 shrink-0" /><span>{sent}</span></div>
          <p className="mt-3 text-xs leading-relaxed text-[#B9A8D6]">The link expires in 30 minutes and can be used once. Didn&apos;t get it? Check spam, or try again in a few minutes.</p>
          <Link href="/login" className={authButton + ' mt-5'}><ArrowLeft className="h-4 w-4" /> Back to sign in</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <label htmlFor="email" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#B9A8D6]">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={authInput} />
          {error && <p className="rounded-lg border border-red-400/40 bg-red-400/10 px-3 py-2 text-xs text-red-300">{error}</p>}
          <button type="submit" disabled={loading} className={authButton}><Send className="h-4 w-4" /> {loading ? 'Sending…' : 'Send reset link'}</button>
          <p className="pt-1 text-center text-xs text-[#B9A8D6]"><Link href="/login" className={authLink}>Back to sign in</Link></p>
        </form>
      )}
    </AuthCard>
  );
}
