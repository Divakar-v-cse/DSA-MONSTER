'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Award, BookOpenCheck, Check, CheckCircle2, ClipboardList, Lightbulb, Loader2, RefreshCcw, ShieldCheck, Sparkles, Target, XCircle } from 'lucide-react';
import { useToast } from '@/components/Toast';
import { post } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { UiLang } from '@/lib/mastery';

type Bi = { en: string; kn: string };
type Question = { kind: string; prompt: Bi; options: string[] };
type Data = {
  passPercent: number;
  questions: Question[];
  attempts: number;
  bestScore: number;
  remediationRequired: boolean;
  progress: { masteryPassed: boolean; bestMasteryScore: number; masteryAttempts: number };
};
type AttemptResult = {
  passed: boolean;
  score: number;
  correct: number;
  total: number;
  passPercent: number;
  bestScore: number;
  attempts: number;
  message: string;
  weakTags: string[];
  results: { index: number; kind: string; prompt: Bi; options: string[]; yourAnswer: number; correctAnswer: number; correct: boolean; explain: Bi; tag: string }[];
  remediation: null | { required: boolean; message: string; weakTags: string[]; review: { rules: string[]; mistakes: string[] } };
};

const KIND_LABEL: Record<string, string> = { MCQ: 'Multiple choice', OUTPUT: 'Find the output', ERROR: 'Find the error' };

export function MasteryStage({ slug, data, lang, onDone }: { slug: string; data: Data; lang: UiLang; onDone: (next?: string) => void }) {
  const kn = lang === 'kn';
  const { toast } = useToast();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [passed, setPassed] = useState(data.progress?.masteryPassed === true);
  const [needsReview, setNeedsReview] = useState(data.remediationRequired === true);
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    setAnswers({});
    setResult(null);
    setPassed(data.progress?.masteryPassed === true);
    setNeedsReview(data.remediationRequired === true);
  }, [slug]);

  const questions = data.questions || [];
  const answeredCount = Object.keys(answers).length;

  const submit = async () => {
    if (busy) return;
    if (answeredCount < questions.length) {
      toast('error', kn ? 'ಎಲ್ಲಾ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ' : 'Answer every question first');
      return;
    }
    setBusy(true);
    try {
      const res = await post<AttemptResult>(`/mastery/topics/${slug}/mastery/attempt`, { answers: questions.map((_, i) => answers[i] ?? -1) });
      setResult(res);
      if (res.passed) {
        setPassed(true);
        setNeedsReview(false);
        toast('success', kn ? 'ಪ್ರಾವೀಣ್ಯ ಪರೀಕ್ಷೆ ಉತ್ತೀರ್ಣ!' : 'Mastery test passed!', `${res.score}%`);
      } else {
        setNeedsReview(!!res.remediation?.required);
        setAnswers({});
        toast('error', kn ? 'ಇನ್ನೂ ಉತ್ತೀರ್ಣವಾಗಿಲ್ಲ' : 'Not passed yet', `${res.score}% · ${kn ? 'ಅಗತ್ಯ' : 'need'} ${res.passPercent}%`);
      }
    } catch (e: any) {
      if (e?.status === 409) setNeedsReview(true);
      toast('error', kn ? 'ಪ್ರಯತ್ನ ವಿಫಲ' : 'Attempt failed', e?.message || '');
    } finally {
      setBusy(false);
    }
  };

  const acknowledge = async () => {
    if (reviewing) return;
    setReviewing(true);
    try {
      await post(`/mastery/topics/${slug}/remediate`, {});
      setNeedsReview(false);
      toast('success', kn ? 'ಪುನರಾವಲೋಕನ ದಾಖಲಾಗಿದೆ' : 'Review recorded', kn ? 'ಈಗ ಮತ್ತೆ ಪರೀಕ್ಷೆ ಬರೆಯಬಹುದು.' : 'You can retry the mastery test now.');
    } catch (e: any) {
      toast('error', kn ? 'ವಿಫಲ' : 'Failed', e?.message || '');
    } finally {
      setReviewing(false);
    }
  };

  const retry = () => {
    setResult(null);
    setAnswers({});
  };

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300"><ClipboardList className="h-4 w-4" /></span>
          <div>
            <p className="text-sm font-semibold">{kn ? 'ವಿಷಯ ಪ್ರಾವೀಣ್ಯ ಪರೀಕ್ಷೆ' : 'Topic mastery test'}</p>
            <p className="text-xs text-muted">
              {kn ? `ಉತ್ತೀರ್ಣಕ್ಕೆ ${data.passPercent}% ಬೇಕು · ಉತ್ತಮ ಅಂಕ ${data.bestScore}% · ಪ್ರಯತ್ನಗಳು ${data.attempts}` : `Pass mark ${data.passPercent}% · best ${data.bestScore}% · attempts ${data.attempts}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip"><Target className="h-3 w-3" /> {kn ? 'ಉತ್ತೀರ್ಣಕ್ಕೆ' : 'Pass'} {data.passPercent}%</span>
          {passed && <span className="chip border-lime/30 text-lime"><CheckCircle2 className="h-3 w-3" /> {kn ? 'ಉತ್ತೀರ್ಣ' : 'Passed'}</span>}
        </div>
      </div>

      {passed && !result && (
        <div className="card relative overflow-hidden border-lime/30 p-6">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-lime/10 blur-3xl" />
          <div className="relative flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-lime/15 text-lime"><Award className="h-7 w-7" /></span>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-xl font-bold">{kn ? 'ನೀವು ಈ ವಿಷಯದಲ್ಲಿ ಪ್ರಾವೀಣ್ಯ ಸಾಧಿಸಿದ್ದೀರಿ!' : 'You have mastered this topic!'}</h3>
              <p className="mt-1 text-sm text-muted">{kn ? `ಅತ್ಯುತ್ತಮ ಅಂಕ ${data.bestScore}%. ಈಗ ವಿಷಯವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ ಬಹುಮಾನ ಪಡೆಯಿರಿ.` : `Best score ${data.bestScore}%. Complete the topic to claim your reward and unlock the next one.`}</p>
            </div>
            <button type="button" onClick={() => onDone('complete')} className="btn-primary shrink-0">{kn ? 'ವಿಷಯ ಪೂರ್ಣಗೊಳಿಸಿ' : 'Complete topic'} <ArrowRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {needsReview && (
        <div className="card border-amber-400/30 p-5">
          <div className="flex items-center gap-2">
            <BookOpenCheck className="h-4 w-4 text-amber-300" />
            <h3 className="font-display text-lg font-bold">{kn ? 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸುವ ಮೊದಲು ಪುನರಾವಲೋಕನ' : 'Review before your next attempt'}</h3>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            {kn ? 'ಸರಿಯಾಗದ ಪ್ರಶ್ನೆಗಳ ಪ್ರಾವೀಣ್ಯ ಗುರುತುಗಳನ್ನು ಗಮನಿಸಿ, ಕೆಳಗಿನ ನಿಯಮಗಳನ್ನು ಮತ್ತು ತಪ್ಪುಗಳನ್ನು ಮತ್ತೆ ಓದಿ. ನಂತರ ಮಾತ್ರ ಮತ್ತೆ ಪರೀಕ್ಷೆ ಬರೆಯಬಹುದು.' : 'Look at the concepts behind the questions you missed. Re-read the rules and common mistakes below — the retry unlocks only after you confirm the review.'}
          </p>
          {result?.weakTags && result.weakTags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="text-xs text-muted">{kn ? 'ದುರ್ಬಲ ವಿಷಯಗಳು:' : 'Weak concepts:'}</span>
              {result.weakTags.map((t) => <span key={t} className="chip border-amber-400/30 text-amber-300">{t}</span>)}
            </div>
          )}
          {result?.remediation?.review && (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-lime">{kn ? 'ನಿಯಮಗಳು' : 'Rules to remember'}</p>
                <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-frost/85">
                  {result.remediation.review.rules.map((r, i) => <li key={i} className="flex gap-2"><Check className="mt-1 h-3.5 w-3.5 shrink-0 text-lime" /><span>{r}</span></li>)}
                </ul>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">{kn ? 'ತಪ್ಪಿಸಬೇಕಾದ ತಪ್ಪುಗಳು' : 'Mistakes to avoid'}</p>
                <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-frost/85">
                  {result.remediation.review.mistakes.map((m, i) => <li key={i} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" /><span>{m}</span></li>)}
                </ul>
              </div>
            </div>
          )}
          {!passed && (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => void acknowledge()} disabled={reviewing} className="btn-primary">
                {reviewing ? <Loader2 className="h-4 w-4 animate-spin" /> : <BookOpenCheck className="h-4 w-4" />} {kn ? 'ನಾನು ಪುನರಾವಲೋಕನ ಮಾಡಿದ್ದೇನೆ — ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಲು ತೆರೆಯಿರಿ' : 'I have reviewed this — unlock retry'}
              </button>
              <button type="button" onClick={() => onDone('read')} className="btn btn-ghost">{kn ? 'ಪಾಠಕ್ಕೆ ಹಿಂತಿರುಗಿ' : 'Back to the lesson'}</button>
            </div>
          )}
        </div>
      )}

      {result && (
        <div className={cn('card p-5', result.passed ? 'border-lime/30' : 'border-amber-400/30')}>
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className={cn('flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl border font-display', result.passed ? 'border-lime/40 bg-lime/10 text-lime' : 'border-amber-400/40 bg-amber-400/10 text-amber-300')}>
              <span className="text-3xl font-bold leading-none">{result.score}%</span>
              <span className="mt-1 text-[10px] uppercase tracking-wider">{result.correct}/{result.total}</span>
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-xl font-bold">{result.passed ? (kn ? 'ಉತ್ತೀರ್ಣ!' : 'Mastery test passed!') : kn ? 'ಇನ್ನೂ ಸಾಧಿಸಿಲ್ಲ' : 'Not yet — you are close'}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{result.passed ? result.message : `${result.message} (${kn ? 'ಅಗತ್ಯ' : 'need'} ${result.passPercent}%).`}</p>
            </div>
            {result.passed ? (
              <button type="button" onClick={() => onDone('complete')} className="btn-primary shrink-0">{kn ? 'ವಿಷಯ ಪೂರ್ಣಗೊಳಿಸಿ' : 'Complete topic'} <ArrowRight className="h-4 w-4" /></button>
            ) : (
              !needsReview && (
                <button type="button" onClick={retry} className="btn-primary shrink-0"><RefreshCcw className="h-4 w-4" /> {kn ? 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ' : 'Try again'}</button>
              )
            )}
          </div>

          <div className="mt-5 space-y-3">
            {result.results.map((r) => (
              <div key={r.index} className={cn('rounded-xl border p-3.5', r.correct ? 'border-lime/20 bg-lime/[0.04]' : 'border-danger/25 bg-danger/[0.05]')}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">{KIND_LABEL[r.kind] || r.kind} · {r.tag}</span>
                  {r.correct ? <span className="chip border-lime/30 text-lime"><Check className="h-3 w-3" /> {kn ? 'ಸರಿ' : 'Correct'}</span> : <span className="chip border-danger/30 text-danger"><XCircle className="h-3 w-3" /> {kn ? 'ತಪ್ಪು' : 'Incorrect'}</span>}
                </div>
                <p className="mt-1.5 text-sm font-medium leading-relaxed">{r.prompt[lang] || r.prompt.en}</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <div className={cn('rounded-lg border px-3 py-2 text-sm', r.correct ? 'border-lime/25 text-lime' : 'border-danger/25 text-red-200')}>
                    <span className="mr-1.5 text-[10px] uppercase tracking-wider opacity-70">{kn ? 'ನಿಮ್ಮ ಉತ್ತರ' : 'Your answer'}:</span>{r.options[r.yourAnswer] ?? '—'}
                  </div>
                  {!r.correct && (
                    <div className="rounded-lg border border-lime/25 px-3 py-2 text-sm text-lime">
                      <span className="mr-1.5 text-[10px] uppercase tracking-wider opacity-70">{kn ? 'ಸರಿಯಾದ ಉತ್ತರ' : 'Correct answer'}:</span>{r.options[r.correctAnswer]}
                    </div>
                  )}
                </div>
                <p className="mt-2 flex items-start gap-1.5 text-sm leading-relaxed text-frost/80"><Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" /><span>{r.explain?.[lang] || r.explain?.en}</span></p>
              </div>
            ))}
          </div>
        </div>
      )}

      {!passed && !needsReview && (
        <div className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300"><ShieldCheck className="h-4 w-4" /></span>
              <div>
                <h3 className="font-display text-lg font-bold">{kn ? 'ಪ್ರಾವೀಣ್ಯ ಪರೀಕ್ಷೆ' : 'Mastery test'}</h3>
                <p className="text-xs text-muted">{kn ? 'ಪ್ರತಿ ಪ್ರಶ್ನೆಗೆ ಒಂದೇ ಸರಿಯಾದ ಉತ್ತರ. ಎಲ್ಲಾ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ.' : 'One correct option per question. Answer all of them, then submit.'}</p>
              </div>
            </div>
            <span className="chip">{answeredCount}/{questions.length} {kn ? 'ಉತ್ತರಿಸಲಾಗಿದೆ' : 'answered'}</span>
          </div>

          <div className="mt-5 space-y-5">
            {questions.map((q, qi) => (
              <div key={qi}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">{qi + 1} · {KIND_LABEL[q.kind] || q.kind}</span>
                </div>
                <p className="mt-1 text-sm font-medium leading-relaxed">{q.prompt[lang] || q.prompt.en}</p>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oi) => {
                    const selected = answers[qi] === oi;
                    return (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                        className={cn('flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm leading-snug transition', selected ? 'border-lime/50 bg-lime/10 text-frost' : 'border-white/[0.08] bg-white/[0.02] text-frost/80 hover:border-white/20')}
                      >
                        <span className={cn('mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[10px]', selected ? 'border-lime bg-lime text-[#07090D]' : 'border-white/25 text-transparent')}>{selected ? <Check className="h-3 w-3" /> : '•'}</span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => void submit()} disabled={busy || answeredCount < questions.length} className="btn-primary">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {kn ? 'ಪರೀಕ್ಷೆ ಸಲ್ಲಿಸಿ' : 'Submit mastery test'}
            </button>
            <span className="text-xs text-muted">{kn ? `${data.passPercent}% ಅಥವಾ ಹೆಚ್ಚು ಅಂಕ ಗಳಿಸಿದರೆ ಉತ್ತೀರ್ಣ. ತಪ್ಪಾದರೆ ವಿವರಣೆ ಸಿಗುತ್ತದೆ ಮತ್ತು ಪುನರಾವಲೋಕನದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಬಹುದು.` : `Score ${data.passPercent}% or more to pass. If you miss, you get full explanations and a guided review before retrying.`}</span>
          </div>
        </div>
      )}
    </div>
  );
}
