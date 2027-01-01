'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Award, BadgeCheck, Clock, ExternalLink, FileDown, Lock, ShieldCheck, Sparkles, Target, TriangleAlert } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { ApiError, get } from '@/lib/api';
import { cn } from '@/lib/utils';

type Eligibility = {
  eligible: boolean; reasons: string[]; topicsDone: number; topicsTotal: number;
  incompleteTracks: { lang: string; done: number; total: number }[]; missingCerts: string[];
  attemptsUsed: number; attemptsLeft: number; maxAttempts: number; passed: boolean; bestPercent: number;
  certificate: { code: string; status: string; verifyUrl: string } | null;
};
type ExamRow = { slug: string; kind: string; scope: string; languageKey: string | null; title: string; description: string; durationMin: number; passPercent: number; maxAttempts: number; eligibility: Eligibility };
type CertRow = { code: string; type: string; scope: string; languageKey: string | null; courseTitle: string; recipientName: string; scorePercent: number; issuedAt: string; status: string; verifyUrl: string; pdfUrl: string | null };

function reasonText(e: Eligibility): string[] {
  const out: string[] = [];
  for (const t of e.incompleteTracks || []) out.push(`Complete the ${t.lang.toUpperCase()} track lessons (${t.done}/${t.total} done)`);
  if ((e.missingCerts || []).length) out.push(`Earn these track certificates first: ${e.missingCerts.map((k) => k.toUpperCase()).join(', ')}`);
  if (e.reasons.includes('ATTEMPTS_EXHAUSTED')) out.push(`No attempts left (${e.maxAttempts}/${e.maxAttempts} used)`);
  return out;
}

export default function CertificatesPage() {
  const router = useRouter();
  const [exams, setExams] = useState<ExamRow[] | null>(null);
  const [certs, setCerts] = useState<CertRow[] | null>(null);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    Promise.all([get<ExamRow[]>('/exams'), get<CertRow[]>('/certificates')])
      .then(([e, c]) => { setExams(e); setCerts(c); })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) { router.replace('/login'); return; }
        setError(err?.message || 'Could not load your certificates.');
      });
  };
  useEffect(load, [router]);

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-8 px-1 pb-16">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-cyan">Certification</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-frost">Final Examinations &amp; Certificates</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted">
              Finish every lesson of a track, pass its final examination, and earn a verifiable DSA MONSTER certificate.
              Pass mark and attempt limits are enforced on the server.
            </p>
          </div>
          <Link href="/verify" className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-muted hover:border-gold/50 hover:text-gold">
            <ShieldCheck className="h-3.5 w-3.5" /> Verify a certificate
          </Link>
        </header>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
            <TriangleAlert className="h-4 w-4" /> {error}
            <button onClick={load} className="ml-auto underline">Retry</button>
          </div>
        )}

        {/* Final examinations */}
        <section>
          <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-frost"><Target className="h-4 w-4 text-lime" /> Final examinations</h2>
          {!exams ? (
            <div className="grid gap-4 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <div key={i} className="h-44 animate-pulse rounded-2xl border border-white/5 bg-white/[0.02]" />)}</div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {exams.map((e) => {
                const el = e.eligibility;
                const reasons = reasonText(el);
                return (
                  <article key={e.slug} className={cn('relative overflow-hidden rounded-2xl border bg-white/[0.02] p-5', el.passed ? 'border-gold/40' : el.eligible ? 'border-lime/40' : 'border-white/10')}>
                    <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-lime/10 blur-2xl" />
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className={cn('rounded-md border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider', e.kind === 'DSA' ? 'border-gold/40 text-gold' : 'border-cyan/40 text-cyan')}>
                          {e.kind === 'DSA' ? 'DSA Final' : `${String(e.languageKey).toUpperCase()} Track`}
                        </span>
                        <h3 className="mt-2 font-display text-lg font-semibold text-frost">{e.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-muted">{e.description}</p>
                      </div>
                      {el.passed ? <BadgeCheck className="h-7 w-7 shrink-0 text-gold" /> : el.eligible ? <Sparkles className="h-6 w-6 shrink-0 text-lime" /> : <Lock className="h-5 w-5 shrink-0 text-muted" />}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 font-mono text-[10.5px] text-muted">
                      <span className="rounded-md border border-white/10 px-2 py-0.5"><Clock className="mr-1 inline h-3 w-3" />{e.durationMin} min</span>
                      <span className="rounded-md border border-white/10 px-2 py-0.5">Pass {e.passPercent}%</span>
                      <span className="rounded-md border border-white/10 px-2 py-0.5">Attempts left {el.attemptsLeft}/{el.maxAttempts}</span>
                      {el.bestPercent > 0 && <span className="rounded-md border border-white/10 px-2 py-0.5">Best {el.bestPercent}%</span>}
                    </div>

                    {el.passed ? (
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold/40 bg-gold/10 px-3 py-1.5 text-xs font-medium text-gold"><Award className="h-3.5 w-3.5" /> Passed — certificate issued</span>
                        {el.certificate && <a href={`/verify/${el.certificate.code}`} className="text-xs text-cyan hover:underline">View certificate →</a>}
                      </div>
                    ) : el.eligible ? (
                      <div className="mt-4 flex items-center gap-3">
                        <Link href={`/exams/${e.slug}`} className="inline-flex items-center gap-1.5 rounded-lg bg-lime px-4 py-2 text-sm font-semibold text-[#08110a] transition hover:brightness-110">
                          Start final exam <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    ) : (
                      <ul className="mt-4 space-y-1 rounded-xl border border-amber/20 bg-amber/[0.04] p-3 text-xs text-amber">
                        {reasons.map((r) => <li key={r}>• {r}</li>)}
                      </ul>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* My certificates */}
        <section id="my-certificates">
          <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-frost"><Award className="h-4 w-4 text-gold" /> My certificates</h2>
          {!certs ? (
            <div className="h-28 animate-pulse rounded-2xl border border-white/5 bg-white/[0.02]" />
          ) : certs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">
              <Award className="mx-auto h-8 w-8 text-muted/50" />
              <p className="mt-3 text-sm text-frost">No certificate yet</p>
              <p className="mx-auto mt-1 max-w-md text-xs text-muted">Pass a final examination above to unlock your first verifiable DSA MONSTER certificate. Every issued certificate gets a public verification page and a QR-coded PDF.</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {certs.map((c) => (
                <article key={c.code} className={cn('rounded-2xl border bg-gradient-to-br from-white/[0.04] to-transparent p-5', c.status === 'VALID' ? 'border-gold/30' : 'border-danger/40 opacity-80')}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">{c.type === 'DSA' ? 'DSA MASTER CERTIFICATE' : `${String(c.languageKey).toUpperCase()} TRACK CERTIFICATE`}</p>
                      <h3 className="mt-1 font-display text-lg font-semibold text-frost">{c.courseTitle}</h3>
                      <p className="mt-0.5 text-xs text-muted">Awarded to {c.recipientName} · {new Date(c.issuedAt).toLocaleDateString()} · score {c.scorePercent}%</p>
                    </div>
                    <span className={cn('rounded-md border px-2 py-0.5 font-mono text-[10px]', c.status === 'VALID' ? 'border-lime/40 text-lime' : 'border-danger/40 text-danger')}>{c.status}</span>
                  </div>
                  <p className="mt-3 font-mono text-[11px] text-cyan">{c.code}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link href={`/verify/${c.code}`} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-frost hover:border-cyan/50"><ShieldCheck className="h-3.5 w-3.5" /> Verification page</Link>
                    {c.pdfUrl && <a href={c.pdfUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-gold/40 bg-gold/10 px-3 py-1.5 text-xs text-gold hover:bg-gold/20"><FileDown className="h-3.5 w-3.5" /> Download PDF</a>}
                    {c.status !== 'VALID' && <span className="text-xs text-danger">Revoked — PDF download disabled</span>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
