'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { AlertTriangle, ArrowLeft, Award, CheckCircle2, Clock, Code2, FileDown, Lock, Play, Send, ShieldCheck, XCircle } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { ApiError, get, post } from '@/lib/api';
import { cn } from '@/lib/utils';

type Question = { id: string; order: number; kind: 'MCQ' | 'OUTPUT' | 'DEBUG' | 'CODING'; prompt: string; options?: string[]; points: number; language?: string; starterCode?: any; timeLimitMs?: number; problem?: any };
type Detail = {
  exam: { slug: string; kind: string; scope: string; languageKey: string | null; title: string; description: string; durationMin: number; passPercent: number; maxAttempts: number };
  questions: Question[];
  totalPoints: number;
  eligibility: { eligible: boolean; reasons: string[]; incompleteTracks: { lang: string; done: number; total: number }[]; missingCerts: string[]; attemptsUsed: number; attemptsLeft: number; maxAttempts: number; passed: boolean; bestPercent: number };
  activeAttempt: { id: string; expiresAt: string; remainingSec: number } | null;
};
type Answer = { answer?: string; sourceCode?: string; language?: string };
type Result = { score: number; totalPoints: number; percent: number; passed: boolean; passPercent: number; breakdown: { questionId: string; order: number; kind: string; verdict: string; awarded: number; points: number; passedTests?: number; totalTests?: number; status?: string; error?: string; explanation?: string }[]; certificate: { code: string; verifyUrl: string; pdfUrl: string; created: boolean } | null };
const LANGS = [{ k: 'python', l: 'Python 3' }, { k: 'javascript', l: 'JavaScript' }, { k: 'cpp', l: 'C++' }, { k: 'c', l: 'C' }, { k: 'java', l: 'Java' }];

const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const kindLabel: Record<string, string> = { MCQ: 'Multiple choice', OUTPUT: 'Predict output', DEBUG: 'Debug it', CODING: 'Coding task' };

export default function FinalExamPage() {
  const router = useRouter();
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const [data, setData] = useState<Detail | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState<{ id: string; expiresAt: string } | null>(null);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const submittedRef = useRef(false);

  const load = useCallback(() => {
    if (!slug) return;
    setError('');
    get<Detail>(`/exams/${slug}`)
      .then((d) => {
        setData(d);
        if (d.activeAttempt) {
          setAttempt({ id: d.activeAttempt.id, expiresAt: d.activeAttempt.expiresAt });
          setTimeLeft(d.activeAttempt.remainingSec);
        }
      })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) { router.replace('/login'); return; }
        setError(e?.message || 'Could not load this examination.');
      });
  }, [slug, router]);
  useEffect(load, [load]);

  const submit = useCallback(async () => {
    if (!slug || !attempt || submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const list = (data?.questions || []).map((q) => ({ questionId: q.id, ...(answers[q.id] || {}) }));
      const res = await post<Result>(`/exams/${slug}/submit`, { attemptId: attempt.id, answers: list });
      setResult(res);
      setAttempt(null);
    } catch (e: any) {
      const code = e instanceof ApiError ? e.code : '';
      if (code === 'EXAM_EXPIRED' || code === 'EXAM_ATTEMPT_CLOSED') {
        setAttempt(null);
        setError(e.message || 'This attempt is closed.');
        load();
      } else {
        setError(e?.message || 'Submission failed. Try again.');
        submittedRef.current = false;
      }
    } finally {
      setSubmitting(false);
    }
  }, [slug, attempt, data, answers, load]);

  // countdown + auto-submit when the server deadline passes
  useEffect(() => {
    if (!attempt || result) return;
    const tick = () => {
      const left = Math.max(0, Math.floor((new Date(attempt.expiresAt).getTime() - Date.now()) / 1000));
      setTimeLeft(left);
      if (left <= 0) submit();
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [attempt, result, submit]);

  const start = async () => {
    if (!slug) return;
    setStarting(true);
    setError('');
    try {
      const r = await post<{ attemptId: string; expiresAt: string; remainingSec: number }>(`/exams/${slug}/start`);
      setAttempt({ id: r.attemptId, expiresAt: r.expiresAt });
      setTimeLeft(r.remainingSec);
      setAnswers({});
      submittedRef.current = false;
    } catch (e: any) {
      setError(e?.message || 'Could not start the examination.');
      load();
    } finally {
      setStarting(false);
    }
  };

  const setAnswer = (qid: string, patch: Answer) => setAnswers((a) => ({ ...a, [qid]: { ...(a[qid] || {}), ...patch } }));
  const answeredCount = useMemo(() => (data?.questions || []).filter((q) => {
    const a = answers[q.id];
    if (!a) return false;
    return q.kind === 'CODING' ? !!(a.sourceCode || '').trim() : !!(a.answer || '').trim();
  }).length, [answers, data]);

  if (!data && !error) {
    return <AppShell><div className="mx-auto max-w-4xl space-y-4 px-1 py-10">{[0, 1, 2].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl border border-white/5 bg-white/[0.02]" />)}</div></AppShell>;
  }

  const exam = data?.exam;
  const el = data?.eligibility;

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6 px-1 pb-24">
        <Link href="/certificates" className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-frost"><ArrowLeft className="h-3.5 w-3.5" /> Certificates &amp; final exams</Link>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> <span>{error}</span>
          </div>
        )}

        {/* ── result ─────────────────────────────────────────────── */}
        {result && exam ? (
          <section className="space-y-5">
            <div className={cn('rounded-2xl border p-6 text-center', result.passed ? 'border-gold/40 bg-gold/[0.06]' : 'border-danger/40 bg-danger/[0.06]')}>
              {result.passed ? <Award className="mx-auto h-10 w-10 text-gold" /> : <XCircle className="mx-auto h-10 w-10 text-danger" />}
              <h1 className="mt-3 font-display text-2xl font-bold text-frost">{result.passed ? 'Final examination passed' : 'Final examination not passed'}</h1>
              <p className="mt-1 text-sm text-muted">{exam.title}</p>
              <p className="mt-4 font-mono text-4xl font-bold text-frost">{result.percent}%</p>
              <p className="mt-1 text-xs text-muted">{result.score} / {result.totalPoints} points · pass mark {result.passPercent}%</p>
              {!result.passed && el && <p className="mt-3 text-xs text-amber">Attempts left: {Math.max(0, el.maxAttempts - el.attemptsUsed - 1)} / {el.maxAttempts}. Review the breakdown below and try again.</p>}
            </div>

            {result.certificate && (
              <div className="rounded-2xl border border-gold/40 bg-gradient-to-br from-gold/[0.08] to-transparent p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">Certificate issued</p>
                <h2 className="mt-1 font-display text-lg font-semibold text-frost">{exam.kind === 'DSA' ? 'DSA MONSTER Master Certificate' : `${(exam.languageKey || '').toUpperCase()} Track Certificate`}</h2>
                <p className="mt-2 font-mono text-sm text-cyan">{result.certificate.code}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a href={result.certificate.pdfUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-3.5 py-2 text-xs font-semibold text-[#1a1204] hover:brightness-110"><FileDown className="h-3.5 w-3.5" /> Download PDF</a>
                  <Link href={`/verify/${result.certificate.code}`} className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3.5 py-2 text-xs text-frost hover:border-cyan/50"><ShieldCheck className="h-3.5 w-3.5" /> Public verification page</Link>
                </div>
              </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/[0.03] font-mono text-[10px] uppercase tracking-wider text-muted"><tr><th className="px-4 py-2.5">#</th><th className="px-2 py-2.5">Type</th><th className="px-2 py-2.5">Verdict</th><th className="px-4 py-2.5 text-right">Points</th></tr></thead>
                <tbody>
                  {result.breakdown.map((b) => (
                    <tr key={b.questionId} className="border-t border-white/5 align-top">
                      <td className="px-4 py-2.5 font-mono text-muted">{b.order + 1}</td>
                      <td className="px-2 py-2.5 text-frost">{kindLabel[b.kind] || b.kind}</td>
                      <td className="px-2 py-2.5">
                        <span className={cn('inline-flex items-center gap-1 font-medium', b.verdict === 'CORRECT' ? 'text-lime' : 'text-danger')}>
                          {b.verdict === 'CORRECT' ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}{b.verdict}
                        </span>
                        {b.kind === 'CODING' && typeof b.passedTests === 'number' && <span className="ml-2 font-mono text-[10px] text-muted">{b.passedTests}/{b.totalTests} tests</span>}
                        {b.error && <span className="ml-2 text-[10px] text-muted">{b.error}</span>}
                        {b.explanation && <p className="mt-1 max-w-md text-[11px] leading-relaxed text-muted">{b.explanation}</p>}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono"><span className={b.awarded > 0 ? 'text-lime' : 'text-muted'}>{b.awarded}</span><span className="text-muted">/{b.points}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex gap-2">
              <Link href="/certificates" className="inline-flex items-center gap-1.5 rounded-lg bg-lime px-4 py-2 text-sm font-semibold text-[#08110a]">Back to certificates</Link>
              {!result.passed && el && el.attemptsUsed + 1 < el.maxAttempts && (
                <button onClick={() => { setResult(null); setAnswers({}); start(); }} className="rounded-lg border border-white/15 px-4 py-2 text-sm text-frost hover:border-lime/50">Try again</button>
              )}
            </div>
          </section>

        /* ── in-exam ─────────────────────────────────────────────── */
        ) : attempt && exam && data ? (
          <section className="space-y-5">
            <div className="sticky top-2 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0a0714]/95 px-4 py-3 backdrop-blur">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-lime">Live final examination</p>
                <h1 className="font-display text-lg font-semibold text-frost">{exam.title}</h1>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted">{answeredCount}/{data.questions.length} answered</span>
                <span className={cn('inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-sm', timeLeft <= 300 ? 'border-danger/50 bg-danger/10 text-danger' : 'border-cyan/40 bg-cyan/10 text-cyan')}><Clock className="h-3.5 w-3.5" />{fmtTime(timeLeft)}</span>
              </div>
            </div>

            {data.questions.map((q) => (
              <article key={q.id} className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-muted">Q{q.order + 1}</span>
                  <span className="rounded-md border border-cyan/30 px-1.5 py-0.5 font-mono text-[10px] text-cyan">{kindLabel[q.kind]}</span>
                  <span className="rounded-md border border-gold/30 px-1.5 py-0.5 font-mono text-[10px] text-gold">{q.points} pts</span>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-frost">{q.prompt}</p>

                {q.kind === 'MCQ' && (
                  <div className="mt-4 grid gap-2">
                    {(q.options || []).map((opt, i) => {
                      const selected = answers[q.id]?.answer === String(i);
                      return (
                        <label key={i} className={cn('flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm transition', selected ? 'border-lime/60 bg-lime/10 text-frost' : 'border-white/10 text-muted hover:border-white/25')}>
                          <input type="radio" name={q.id} className="accent-lime" checked={selected} onChange={() => setAnswer(q.id, { answer: String(i) })} />
                          <span className="font-mono text-xs text-muted">{String.fromCharCode(65 + i)}.</span> {opt}
                        </label>
                      );
                    })}
                  </div>
                )}

                {(q.kind === 'OUTPUT' || q.kind === 'DEBUG') && (
                  <textarea value={answers[q.id]?.answer || ''} onChange={(e) => setAnswer(q.id, { answer: e.target.value })} rows={2}
                    placeholder={q.kind === 'OUTPUT' ? 'Type exactly what the program prints…' : 'Type the corrected fragment…'}
                    className="mt-4 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 font-mono text-[13px] text-frost outline-none focus:border-cyan/50" />
                )}

                {q.kind === 'CODING' && (
                  <div className="mt-4 space-y-3">
                    {q.problem && (
                      <details className="rounded-xl border border-white/10 bg-black/20 p-3 text-xs text-muted" open>
                        <summary className="cursor-pointer font-medium text-frost"><Code2 className="mr-1 inline h-3.5 w-3.5" /> {q.problem.title} · Level {q.problem.level} · {q.problem.testsCount} test cases (hidden)</summary>
                        <p className="mt-2 whitespace-pre-wrap leading-relaxed">{q.problem.statement}</p>
                        {q.problem.constraints && <p className="mt-2 whitespace-pre-wrap font-mono text-[11px]">Constraints: {q.problem.constraints}</p>}
                        {Array.isArray(q.problem.examples) && q.problem.examples[0] && (
                          <p className="mt-2 whitespace-pre-wrap font-mono text-[11px]">Example input: {q.problem.examples[0].input}{'\n'}Example output: {q.problem.examples[0].output}</p>
                        )}
                      </details>
                    )}
                    {q.language === 'any' && (
                      <div className="flex items-center gap-2 text-xs text-muted">Language:
                        <select value={answers[q.id]?.language || 'python'} onChange={(e) => { const lang = e.target.value; setAnswer(q.id, { language: lang, sourceCode: typeof q.starterCode === 'object' ? (q.starterCode?.[lang] || '') : '' }); }}
                          className="rounded-lg border border-white/15 bg-black/40 px-2 py-1 text-xs text-frost">
                          {LANGS.map((l) => <option key={l.k} value={l.k}>{l.l}</option>)}
                        </select>
                      </div>
                    )}
                    <textarea value={answers[q.id]?.sourceCode ?? ''} onChange={(e) => setAnswer(q.id, { sourceCode: e.target.value, language: answers[q.id]?.language || (q.language === 'any' ? 'python' : q.language) })}
                      rows={14} spellCheck={false} placeholder="Write your program here. It reads from stdin and prints to stdout, exactly like the Arena."
                      className="w-full rounded-xl border border-white/10 bg-black/40 p-3 font-mono text-[12.5px] leading-relaxed text-frost outline-none focus:border-cyan/50" />
                    <p className="text-[11px] text-muted">Your code is compiled and run in the isolated sandbox against every test case. All tests must pass for full points.</p>
                  </div>
                )}
              </article>
            ))}

            <button onClick={submit} disabled={submitting} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-lime px-4 py-3 text-sm font-bold text-[#08110a] transition hover:brightness-110 disabled:opacity-50">
              {submitting ? 'Grading…' : (<><Send className="h-4 w-4" /> Submit final examination</>)}
            </button>
            <p className="text-center text-[11px] text-muted">Submitting closes this attempt. Answers are graded on the server; the timer is enforced server-side.</p>
          </section>

        /* ── intro / lock ────────────────────────────────────────── */
        ) : exam && data ? (
          <section className="space-y-5">
            <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.05] to-transparent p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">{exam.kind === 'DSA' ? 'Comprehensive DSA final' : `${String(exam.languageKey).toUpperCase()} track final`}</p>
              <h1 className="mt-2 font-display text-3xl font-bold text-frost">{exam.title}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{exam.description}</p>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  ['Questions', String(data.questions.length)], ['Total points', String(data.totalPoints)], ['Duration', `${exam.durationMin} min`], ['Pass mark', `${exam.passPercent}%`],
                ].map(([k, v]) => <div key={k} className="rounded-xl border border-white/10 bg-black/20 px-3 py-2.5"><p className="font-mono text-[10px] uppercase tracking-wider text-muted">{k}</p><p className="mt-0.5 font-display text-lg font-semibold text-frost">{v}</p></div>)}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 p-5 text-sm">
              <p className="text-xs text-cyan">Get ready</p>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[13px] text-muted">
                <li>Multiple choice, output prediction, debugging and judged coding questions (all tests must pass for coding points).</li>
                <li>Your code runs in the isolated sandbox judge — the same engine as the Arena.</li>
                <li>The timer starts when you press Start and is enforced on the server. Closing the tab does not pause it.</li>
                <li>You have <span className="text-frost">{el?.attemptsLeft}</span> of {el?.maxAttempts} attempts left{el && el.bestPercent > 0 ? ` · best so far ${el.bestPercent}%` : ''}.</li>
              </ul>
            </div>

            {el?.eligible ? (
              <button onClick={start} disabled={starting} className="inline-flex items-center gap-2 rounded-xl bg-lime px-5 py-3 text-sm font-bold text-[#08110a] transition hover:brightness-110 disabled:opacity-60">
                <Play className="h-4 w-4" /> {starting ? 'Preparing…' : 'Start final examination'}
              </button>
            ) : (
              <div className="rounded-2xl border border-amber/30 bg-amber/[0.05] p-5">
                <p className="flex items-center gap-2 text-sm font-medium text-amber"><Lock className="h-4 w-4" /> You are not eligible yet</p>
                <ul className="mt-2 space-y-1 text-[13px] text-amber/90">
                  {(el?.incompleteTracks || []).map((t) => <li key={t.lang}>• Complete the {t.lang.toUpperCase()} track lessons ({t.done}/{t.total} done)</li>)}
                  {(el?.missingCerts || []).length > 0 && <li>• Earn these track certificates first: {el!.missingCerts.map((k) => k.toUpperCase()).join(', ')}</li>}
                  {el?.reasons.includes('ATTEMPTS_EXHAUSTED') && <li>• No attempts left ({el.maxAttempts}/{el.maxAttempts} used)</li>}
                </ul>
                <Link href="/tracks" className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-frost hover:border-amber/50">Go to Learning Tracks</Link>
              </div>
            )}
          </section>
        ) : null}
      </div>
    </AppShell>
  );
}
