'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Clock, MailCheck, RefreshCcw, ShieldAlert } from 'lucide-react';
import { AuthCard, authButton, authLink } from '@/components/AuthCard';
import { ApiError, get, post } from '@/lib/api';

const codeOf = (e: any) => e?.code || e?.payload?.code || '';
const msgOf = (e: any, fallback: string) => {
  const m = e?.message;
  if (Array.isArray(m) && m.length) return String(m[0]);
  return typeof m === 'string' && m ? m : fallback;
};
const TOKEN_ERRORS: Record<string, string> = {
  TOKEN_EXPIRED: 'This verification link has expired. Sign in and request a new email from this page.',
  TOKEN_USED: 'This verification link was already used. If your email is not verified yet, request a new link below.',
  TOKEN_INVALID: 'This verification link is not valid. Check that you opened the complete link from the email, or request a new one.',
};

type Phase = 'loading' | 'verified' | 'failed' | 'unverified' | 'already' | 'signed-out';

export default function VerifyEmailPage() {
  const [phase, setPhase] = useState<Phase>('loading');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState('');
  const [sendError, setSendError] = useState('');

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('token');
    if (token) {
      post('/auth/verify-email/confirm', { token })
        .then(() => setPhase('verified'))
        .catch((e) => { setMessage(TOKEN_ERRORS[codeOf(e)] || msgOf(e, 'We could not verify this link.')); setPhase('failed'); });
      return;
    }
    get<any>('/auth/me')
      .then((d) => { if (d?.user?.emailVerified) setPhase('already'); else setPhase('unverified'); })
      .catch((e) => { if (e instanceof ApiError && e.status === 401) setPhase('signed-out'); else { setMessage('Could not check your verification status.'); setPhase('failed'); } });
  }, []);

  const resend = useCallback(async () => {
    setSending(true); setNotice(''); setSendError('');
    try {
      const r = await post<{ sent: boolean; message: string }>('/auth/verify-email/request', {});
      setNotice(r.message);
    } catch (e: any) {
      setSendError(codeOf(e) === 'TOO_MANY_REQUESTS' ? msgOf(e, 'Please wait a few minutes before requesting another email.') : msgOf(e, 'Could not send the verification email. Try again shortly.'));
    } finally { setSending(false); }
  }, []);

  return (
    <AuthCard title={phase === 'verified' ? 'Email verified' : 'Verify your email'} subtitle={phase === 'loading' ? 'Checking your link…' : undefined}>
      {phase === 'loading' && (
        <div className="space-y-3"><div className="h-10 w-10 animate-pulse rounded-full bg-white/10" /><div className="h-4 w-2/3 animate-pulse rounded bg-white/10" /></div>
      )}

      {phase === 'verified' && (
        <div className="text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[#B44CFF]" />
          <p className="mt-3 text-sm text-[#F4ECFF]">Your email address is confirmed. Your DSA MONSTER account is now fully verified.</p>
          <Link href="/dashboard" className={authButton + ' mt-5'}>Go to my dashboard</Link>
        </div>
      )}

      {phase === 'already' && (
        <div className="text-center">
          <MailCheck className="mx-auto h-12 w-12 text-lime" />
          <p className="mt-3 text-sm text-[#F4ECFF]">This email address is already verified. Nothing else to do.</p>
          <Link href="/dashboard" className={authButton + ' mt-5'}>Back to dashboard</Link>
        </div>
      )}

      {phase === 'failed' && (
        <div>
          <div className="flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-400/10 px-3 py-2.5 text-sm text-red-300"><ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" /><span>{message}</span></div>
          <p className="mt-4 text-xs text-[#B9A8D6]">Signed in? You can request a fresh verification email below.</p>
          <Resend onResend={resend} sending={sending} notice={notice} error={sendError} />
          <Link href="/login" className={authLink + ' mt-4 inline-block text-xs'}>Go to sign in</Link>
        </div>
      )}

      {phase === 'unverified' && (
        <div>
          <div className="flex items-start gap-2 rounded-xl border border-amber/30 bg-amber/[0.06] px-3 py-2.5 text-sm text-amber"><Clock className="mt-0.5 h-4 w-4 shrink-0" /><span>Your email is not verified yet. Enter the inbox for this account and open the verification link we sent you.</span></div>
          <Resend onResend={resend} sending={sending} notice={notice} error={sendError} />
          <Link href="/dashboard" className={authLink + ' mt-4 inline-block text-xs'}>Continue to dashboard for now</Link>
        </div>
      )}

      {phase === 'signed-out' && (
        <div>
          <p className="text-sm text-[#B9A8D6]">Open the verification link from your email, or sign in and request a new email from your profile.</p>
          <Link href="/login" className={authButton + ' mt-5'}>Sign in</Link>
        </div>
      )}
    </AuthCard>
  );
}

function Resend({ onResend, sending, notice, error }: { onResend: () => void; sending: boolean; notice: string; error: string }) {
  return (
    <div className="mt-4">
      <button type="button" onClick={onResend} disabled={sending} className={authButton}>
        <RefreshCcw className="h-4 w-4" /> {sending ? 'Sending…' : 'Resend verification email'}
      </button>
      {notice && <p className="mt-2 rounded-lg border border-lime/30 bg-lime/5 px-3 py-2 text-xs text-lime">{notice}</p>}
      {error && <p className="mt-2 rounded-lg border border-red-400/30 bg-red-400/5 px-3 py-2 text-xs text-red-300">{error}</p>}
    </div>
  );
}
