'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Award, BookOpenCheck, Check, CheckCircle2, ClipboardList, Lightbulb, Loader2, RefreshCcw, ShieldCheck, Sparkles, Target, XCircle } from 'lucide-react';
import { useToast } from '@/components/Toast';
import { post } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { TopicMasteryQuestion, TrackLang, UiLang } from '@/lib/tracks';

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
  canComplete?: boolean;
  results: { index: number; kind: string; prompt: { en: string; kn: string }; options: string[]; yourAnswer: number; correctAnswer: number; correct: boolean; explain: { en: string; kn: string }; tag: string }[];
};

const KIND_LABEL: Record<string, { en: string; kn: string }> = { MCQ: { en: 'Multiple choice', kn: 'ಬಹು ಆಯ್ಕೆ' }, OUTPUT: { en: 'Find the output', kn: 'ಔಟ್‌ಪುಟ್ ಕಂಡುಹಿಡಿಯಿರಿ' }, ERROR: { en: 'Find the error', kn: 'ದೋಷ ಕಂಡುಹಿಡಿಯಿರಿ' } };

/** Stage 7 — topic mastery test. Answers are graded on the server; explanations unlock after submission. */
export function MasteryStage({
  langKey,
  topicSlug,
  mastery,
  uiLang,
  passed: passedProp,
  bestScore: bestProp,
  attempts: attemptsProp,
  completed,
  completing,
  onPassed,
  onComplete,
}: {
  langKey: TrackLang;
  topicSlug: string;
  mastery: { passPercent: number; questions: TopicMasteryQuestion[] };
  uiLang: UiLang;
  passed: boolean;
  bestScore: number;
  attempts: number;
  completed: boolean;
  completing: boolean;
  onPassed: () => Promise<void> | void;
  onComplete: () => void;
}) {
  const kn = uiLang === 'kn';
  const { toast } = useToast();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [passed, setPassed] = useState(passedProp);

  useEffect(() => {
    setPassed(passedProp);
  }, [passedProp]);

  const questions = mastery?.questions || [];
  const passPercent = mastery?.passPercent ?? 80;
  const answered = Object.keys(answers).length;

  const submit = async () => {
    if (busy) return;
    if (answered < questions.length) {
      toast('error', kn ? 'ಎಲ್ಲಾ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ' : 'Answer every question first');
      return;
    }
    setBusy(true);
    try {
      const res = await post<AttemptResult>(`/tracks/${langKey}/topics/${topicSlug}/mastery/attempt`, { answers: questions.map((_, i) => answers[i] ?? -1) });
      setResult(res);
      if (res.passed) {
        setPassed(true);
        toast('success', kn ? 'ಪ್ರಾವೀಣ್ಯ ಪರೀಕ್ಷೆ ಉತ್ತೀರ್ಣ!' : 'Mastery test passed!', `${res.score}%`);
        await onPassed();
      } else {
        setAnswers({});
        toast('error', kn ? 'ಇನ್ನೂ ಉತ್ತೀರ್ಣವಾಗಿಲ್ಲ' : 'Not passed yet', `${res.score}% · ${kn ? 'ಅಗತ್ಯ' : 'need'} ${res.passPercent}%`);
      }
    } catch (e: any) {
      toast('error', kn ? 'ಪ್ರಯತ್ನ ವಿಫಲ' : 'Attempt failed', e?.message || '');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber/15 text-amber"><ClipboardList className="h-4 w-4" /></span>
          <div>
            <p className={cn('text-sm font-semibold', kn && 'font-kn')}>{kn ? 'ವಿಷಯ ಪ್ರಾವೀಣ್ಯ ಪರೀಕ್ಷೆ' : 'Topic mastery test'}</p>
            <p className="text-xs text-muted">{kn ? `ಉತ್ತೀರ್ಣಕ್ಕೆ ${passPercent}% ಬೇಕು · ಉತ್ತಮ ಅಂಕ ${bestProp}% · ಪ್ರಯತ್ನಗಳು ${attemptsProp}` : `Pass mark ${passPercent}% · best ${bestProp}% · attempts ${attemptsProp}`}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip"><Target className="h-3 w-3" /> {kn ? 'ಉತ್ತೀರ್ಣಕ್ಕೆ' : 'Pass'} {passPercent}%</span>
          {passed && <span className="chip-lime"><CheckCircle2 className="h-3 w-3" /> {kn ? 'ಉತ್ತೀರ್ಣ' : 'Passed'}</span>}
        </div>
      </div>

      {passed && !result && (
        <div className="card relative overflow-hidden border-lime/30 p-6">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-lime/10 blur-3xl" />
          <div className="relative flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-lime/15 text-lime"><Award className="h-7 w-7" /></span>
            <div className="min-w-0 flex-1">
              <h3 className={cn('font-display text-xl font-bold', kn && 'font-kn')}>{kn ? 'ನೀವು ಈ ವಿಷಯದಲ್ಲಿ ಪ್ರಾವೀಣ್ಯ ಸಾಧಿಸಿದ್ದೀರಿ!' : 'You have mastered this topic!'}</h3>
              <p className="mt-1 text-sm text-muted">{kn ? `ಅತ್ಯುತ್ತಮ ಅಂಕ ${bestProp}%. ಈಗ ವಿಷಯವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ ಬಹುಮಾನ ಪಡೆಯಿರಿ.` : `Best score ${bestProp}%. Complete the topic to claim XP, evolution points and unlock the next topic.`}</p>
            </div>
            {!completed ? (
              <button type="button" onClick={onComplete} disabled={completing} className="btn-primary btn-sm shrink-0">
                {completing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />} {kn ? 'ವಿಷಯ ಪೂರ್ಣಗೊಳಿಸಿ' : 'Complete topic & claim reward'} <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <span className="chip-lime shrink-0"><Check className="h-3 w-3" /> {kn ? 'ಪೂರ್ಣಗೊಂಡಿದೆ' : 'Completed'}</span>
            )}
          </div>
        </div>
      )}

      {result && (
        <div className={cn('card p-5', result.passed ? 'border-lime/30' : 'border-amber/30')}>
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className={cn('flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl border font-display', result.passed ? 'border-lime/40 bg-lime/10 text-lime' : 'border-amber/40 bg-amber/10 text-amber')}>
              <span className="text-3xl font-bold leading-none">{result.score}%</span>
              <span className="mt-1 text-[10px] uppercase tracking-wider">{result.correct}/{result.total}</span>
            </div>
            <div className="min-w-0 flex-1">
              <h3 className={cn('font-display text-xl font-bold', kn && 'font-kn')}>{result.passed ? (kn ? 'ಪ್ರಾವೀಣ್ಯ ಪರೀಕ್ಷೆ ಉತ್ತೀರ್ಣ!' : 'Mastery test passed!') : kn ? 'ಇನ್ನೂ ಸಾಧಿಸಿಲ್ಲ' : 'Not yet — you are close'}</h3>
              <p className={cn('mt-1 text-sm leading-relaxed text-muted', kn && 'font-kn')}>{result.message}</p>
              {result.weakTags?.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-muted">{kn ? 'ಪುನರಾವಲೋಕನ ಮಾಡಿ:' : 'Revise:'}</span>
                  {result.weakTags.map((t) => <span key={t} className="chip border-amber/30 text-amber !px-2 !py-0.5 !text-[10px]">{t}</span>)}
                </div>
              )}
            </div>
            {result.passed ? (
              !completed ? (
                <button type="button" onClick={onComplete} disabled={completing} className="btn-primary btn-sm shrink-0">
                  {completing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />} {kn ? 'ವಿಷಯ ಪೂರ್ಣಗೊಳಿಸಿ' : 'Complete topic'} <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : null
            ) : (
              <button type="button" onClick={() => { setResult(null); setAnswers({}); }} className="btn-primary btn-sm shrink-0"><RefreshCcw className="h-3.5 w-3.5" /> {kn ? 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ' : 'Try again'}</button>
            )}
          </div>

          <div className="mt-5 space-y-3">
            {result.results.map((r) => (
              <div key={r.index} className={cn('rounded-xl border p-3.5', r.correct ? 'border-lime/20 bg-lime/[0.04]' : 'border-danger/25 bg-danger/[0.05]')}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">{(KIND_LABEL[r.kind]?.[kn ? 'kn' : 'en'] || r.kind)} · {r.tag}</span>
                  {r.correct ? <span className="chip-lime !px-2 !py-0.5 !text-[10px]"><Check className="h-3 w-3" /> {kn ? 'ಸರಿ' : 'Correct'}</span> : <span className="chip border-danger/30 text-danger !px-2 !py-0.5 !text-[10px]"><XCircle className="h-3 w-3" /> {kn ? 'ತಪ್ಪು' : 'Incorrect'}</span>}
                </div>
                <p className={cn('mt-1.5 text-sm font-medium leading-relaxed', kn && 'font-kn')}>{r.prompt[kn ? 'kn' : 'en'] || r.prompt.en}</p>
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
                <p className={cn('mt-2 flex items-start gap-1.5 text-sm leading-relaxed text-frost/80', kn && 'font-kn')}><Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber" /><span>{r.explain?.[kn ? 'kn' : 'en'] || r.explain?.en}</span></p>
              </div>
            ))}
          </div>
        </div>
      )}

      {!passed && !result && (
        <div className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber/15 text-amber"><ShieldCheck className="h-4 w-4" /></span>
              <div>
                <h3 className={cn('font-display text-lg font-bold', kn && 'font-kn')}>{kn ? 'ಪ್ರಾವೀಣ್ಯ ಪರೀಕ್ಷೆ' : 'Mastery test'}</h3>
                <p className="text-xs text-muted">{kn ? 'ಪ್ರತಿ ಪ್ರಶ್ನೆಗೆ ಒಂದೇ ಸರಿಯಾದ ಉತ್ತರ. ಎಲ್ಲಾ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ.' : 'One correct option per question. Answer all of them, then submit.'}</p>
              </div>
            </div>
            <span className="chip">{answered}/{questions.length} {kn ? 'ಉತ್ತರಿಸಲಾಗಿದೆ' : 'answered'}</span>
          </div>

          <div className="mt-5 space-y-5">
            {questions.map((q, qi) => (
              <div key={qi}>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">{qi + 1} · {KIND_LABEL[q.kind]?.[kn ? 'kn' : 'en'] || q.kind}</p>
                <p className={cn('mt-1 text-sm font-medium leading-relaxed', kn && 'font-kn')}>{q.prompt[kn ? 'kn' : 'en'] || q.prompt.en}</p>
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
                        <span className="font-mono text-[13px]">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => void submit()} disabled={busy || answered < questions.length} className="btn-primary btn-sm">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />} {kn ? 'ಪರೀಕ್ಷೆ ಸಲ್ಲಿಸಿ' : 'Submit mastery test'}
            </button>
            <span className="inline-flex items-start gap-1.5 text-xs text-muted"><BookOpenCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {kn ? `${passPercent}% ಅಥವಾ ಹೆಚ್ಚು ಅಂಕ ಗಳಿಸಿದರೆ ಉತ್ತೀರ್ಣ. ತಪ್ಪಾದರೆ ವಿವರಣೆ ಸಿಗುತ್ತದೆ ಮತ್ತು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಬಹುದು.` : `Score ${passPercent}% or more to pass. If you miss, every question is explained and you can try again.`}</span>
          </div>
        </div>
      )}
    </div>
  );
}
