'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Brain, Check, CheckCircle2, ClipboardCheck, GraduationCap, Lightbulb, Loader2, Quote, ShieldCheck, XCircle } from 'lucide-react';
import { CodeBlock } from '@/components/CodeBlock';
import { post } from '@/lib/api';
import { cn } from '@/lib/utils';
import { LANG_META, type TopicTeacher, type TrackLang, type UiLang } from '@/lib/tracks';

type CheckResponse = { passed: boolean; correctAnswer: number; explain: { en: string; kn: string }; message: string };

/** Stage 4 — the teacher solves one complete problem and explains the thinking before the student tries one. */
export function TeacherStage({
  langKey,
  topicSlug,
  teacher,
  uiLang,
  done,
  busy,
  onPassed,
  onNext,
  nextLabel,
}: {
  langKey: TrackLang;
  topicSlug: string;
  teacher: TopicTeacher;
  uiLang: UiLang;
  done: boolean;
  busy: boolean;
  onPassed: () => Promise<void> | void;
  onNext: () => void;
  nextLabel: string;
}) {
  const kn = uiLang === 'kn';
  const meta = LANG_META[langKey];
  const [answer, setAnswer] = useState<number | null>(null);
  const [result, setResult] = useState<CheckResponse | null>(null);
  const [sending, setSending] = useState(false);
  const [passed, setPassed] = useState(done);

  useEffect(() => {
    setPassed(done);
  }, [done]);

  const T = (b: { en: string; kn: string } | undefined) => (b ? (kn ? b.kn || b.en : b.en) : '');
  const options = (kn && teacher.check.optionsKn?.length ? teacher.check.optionsKn : teacher.check.options) || [];

  const submit = async () => {
    if (sending || answer === null) return;
    setSending(true);
    try {
      const res = await post<CheckResponse>(`/tracks/${langKey}/topics/${topicSlug}/teacher/check`, { answer });
      setResult(res);
      if (res.passed) {
        setPassed(true);
        await onPassed();
      } else {
        setAnswer(null);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="card relative overflow-hidden border-cyan/20 p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan/10 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan/15 text-cyan"><GraduationCap className="h-4 w-4" /></span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-cyan">Stage 4 · {meta.label} teacher</p>
              <h3 className={cn('font-display text-lg font-bold', kn && 'font-kn')}>{kn ? 'ಶಿಕ್ಷಕರು ಒಂದು ಪೂರ್ಣ ಸಮಸ್ಯೆ ಪರಿಹರಿಸುತ್ತಾರೆ' : 'Your teacher solves one complete problem'}</h3>
            </div>
          </div>
          {passed && <span className="chip-lime"><CheckCircle2 className="h-3 w-3" /> {kn ? 'ಅರ್ಥವಾಯಿತು' : 'Understood'}</span>}
        </div>
        <p className={cn('relative mt-4 whitespace-pre-line text-[15px] leading-relaxed text-frost', kn && 'font-kn')}>{T(teacher.problem)}</p>
        <div className="relative mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted">{kn ? 'ಉದಾಹರಣೆ ಇನ್‌ಪುಟ್' : 'Example input'}</p>
            <pre className="overflow-x-auto rounded-xl border border-white/[0.07] bg-[#0A0F14] p-3 font-mono text-[13px] text-frost/90">{teacher.inputExample || '(no input)'}</pre>
          </div>
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted">{kn ? 'ಉದಾಹರಣೆ ಔಟ್‌ಪುಟ್' : 'Example output'}</p>
            <pre className="overflow-x-auto rounded-xl border border-white/[0.07] bg-[#0A0F14] p-3 font-mono text-[13px] text-lime/90">{teacher.outputExample}</pre>
          </div>
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <div className="flex items-center gap-2"><Brain className="h-4 w-4 text-purple" /><h3 className={cn('text-sm font-semibold', kn && 'font-kn')}>{kn ? 'ಹೇಗೆ ಯೋಚಿಸಬೇಕು — ಹಂತ ಹಂತವಾಗಿ' : 'How to think — step by step'}</h3></div>
        <ol className="mt-4 space-y-4">
          {teacher.thinking.map((s, i) => (
            <li key={i} className="flex gap-3.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-purple/30 bg-purple/10 text-xs font-bold text-purple">{i + 1}</span>
              <div className="min-w-0 border-b border-white/[0.05] pb-4 last:border-0 last:pb-0">
                <p className={cn('text-sm font-semibold text-frost', kn && 'font-kn')}>{kn ? s.titleKn || s.title : s.title}</p>
                <p className={cn('mt-1 text-sm leading-relaxed text-frost/80', kn && 'font-kn')}>{kn ? s.kn || s.en : s.en}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="grid gap-4 xl:grid-cols-5">
        <div className="card p-5 xl:col-span-3">
          <div className="mb-3 flex items-center gap-2"><Quote className="h-4 w-4 text-lime" /><h3 className={cn('text-sm font-semibold', kn && 'font-kn')}>{kn ? 'ಪರಿಹಾರ ಮತ್ತು ಪ್ರತಿ ಸಾಲಿನ ವಿವರಣೆ' : 'The solution, explained line by line'}</h3></div>
          <CodeBlock code={teacher.code} language={meta.monaco} />
          <ul className="mt-4 space-y-2.5">
            {teacher.explain.map((e) => (
              <li key={e.line} className="flex gap-3 text-sm leading-relaxed">
                <span className="mt-0.5 shrink-0 rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px] text-muted">{kn ? 'ಸಾಲು' : 'line'} {e.line}</span>
                <span className={cn('text-frost/85', kn && 'font-kn')}>{kn ? e.kn || e.en : e.en}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4 xl:col-span-2">
          <div className="card p-5">
            <div className="flex items-center gap-2"><ClipboardCheck className="h-4 w-4 text-lime" /><h3 className={cn('text-sm font-semibold', kn && 'font-kn')}>{kn ? 'ಔಟ್‌ಪುಟ್ ಪರಿಶೀಲಿಸಿ' : 'Verify the output'}</h3></div>
            <pre className="mt-3 overflow-x-auto rounded-xl border border-lime/20 bg-lime/[0.04] p-3 font-mono text-[13px] leading-relaxed text-lime">{teacher.expected}</pre>
            <p className={cn('mt-3 text-sm leading-relaxed text-frost/85', kn && 'font-kn')}>{T(teacher.verify)}</p>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-cyan" /><h3 className={cn('text-sm font-semibold', kn && 'font-kn')}>{kn ? 'ಇದು ಏಕೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ' : 'Why this solution works'}</h3></div>
            <p className={cn('mt-2 text-sm leading-relaxed text-frost/85', kn && 'font-kn')}>{T(teacher.why)}</p>
          </div>
        </div>
      </div>

      <div className="card border-lime/20 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-lime/15 text-lime"><Lightbulb className="h-4 w-4" /></span>
            <div>
              <h3 className={cn('font-display text-lg font-bold', kn && 'font-kn')}>{kn ? 'ಶಿಕ್ಷಕರ ಪರಿಹಾರ ಅರ್ಥವಾಯಿತೇ?' : 'Did you follow the teacher’s solution?'}</h3>
              <p className="text-xs text-muted">{kn ? 'ಸರಿಯಾದ ಉತ್ತರ ಕೊಟ್ಟರೆ “ನೀವು ಪರಿಹರಿಸಿ” ಹಂತ ತೆರೆಯುತ್ತದೆ' : 'Answer correctly to unlock “You solve one”'}</p>
            </div>
          </div>
          {passed && <span className="chip-lime"><CheckCircle2 className="h-3 w-3" /> {kn ? 'ಉತ್ತೀರ್ಣ' : 'Passed'}</span>}
        </div>
        <p className={cn('mt-4 text-sm font-medium leading-relaxed', kn && 'font-kn')}>{T(teacher.check.question)}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {options.map((opt, i) => {
            const selected = answer === i;
            const showCorrect = !!result && result.correctAnswer === i;
            const showWrong = !!result && selected && !result.passed;
            return (
              <button
                key={i}
                type="button"
                disabled={passed}
                onClick={() => setAnswer(i)}
                className={cn(
                  'flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm leading-snug transition',
                  selected ? 'border-lime/50 bg-lime/10 text-frost' : 'border-white/[0.08] bg-white/[0.02] text-frost/80 hover:border-white/20',
                  showCorrect && 'border-lime/60 bg-lime/10',
                  showWrong && 'border-danger/60 bg-danger/10',
                  passed && 'cursor-default opacity-90',
                )}
              >
                <span className={cn('mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[10px]', selected || showCorrect ? 'border-lime bg-lime text-[#07090D]' : 'border-white/25 text-transparent')}>
                  {showCorrect ? <Check className="h-3 w-3" /> : showWrong ? <XCircle className="h-3 w-3 text-danger" /> : '•'}
                </span>
                <span className={cn(kn && 'font-kn')}>{opt}</span>
              </button>
            );
          })}
        </div>
        {result && (
          <p className={cn('mt-3 flex items-start gap-1.5 text-sm leading-relaxed', result.passed ? 'text-lime' : 'text-amber', kn && 'font-kn')}>
            {result.passed ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />}
            <span>{T(result.explain) || result.message}</span>
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {!passed ? (
            <>
              <button type="button" onClick={() => void submit()} disabled={sending || busy || answer === null} className="btn-primary btn-sm">
                {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />} {kn ? 'ಉತ್ತರ ಸಲ್ಲಿಸಿ' : 'Submit answer'}
              </button>
              {result && !result.passed && <span className="text-sm text-amber">{kn ? 'ಮೇಲಿನ ಯೋಚನಾ ಹಂತಗಳನ್ನು ಮತ್ತೆ ಓದಿ.' : 'Read the thinking steps above again and retry.'}</span>}
            </>
          ) : (
            <button type="button" onClick={onNext} className="btn-primary btn-sm">{nextLabel} <ArrowRight className="h-3.5 w-3.5" /></button>
          )}
        </div>
      </div>
    </div>
  );
}
