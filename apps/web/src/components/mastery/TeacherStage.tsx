'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Brain, Check, CheckCircle2, ClipboardCheck, GraduationCap, Lightbulb, Loader2, Quote, ShieldCheck, XCircle } from 'lucide-react';
import { CodeBlock } from '@/components/CodeBlock';
import { post } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { UiLang } from '@/lib/mastery';

type Bi = { en: string; kn: string };
type Data = {
  teacher: {
    problem: Bi; inputExample: string; outputExample: string;
    thinking: { title: string; titleKn: string; en: string; kn: string }[];
    code: string; stdin: string; expected: string;
    explain: { line: number; en: string; kn: string }[];
    verify: Bi; why: Bi;
    check: { question: Bi; options: string[]; optionsKn?: string[] } | null;
  };
  progress: { teacherDone: boolean };
  status: string;
};

export function TeacherStage({ slug, data, lang, onDone }: { slug: string; data: Data; lang: UiLang; onDone: (next?: string) => void }) {
  const kn = lang === 'kn';
  const t = data.teacher;
  const [answer, setAnswer] = useState<number | null>(null);
  const [result, setResult] = useState<{ passed: boolean; correctAnswer: number; explain: Bi; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [passed, setPassed] = useState(data.progress?.teacherDone === true);

  useEffect(() => {
    setAnswer(null);
    setResult(null);
    setPassed(data.progress?.teacherDone === true);
  }, [slug]);

  const T = (b: Bi | undefined) => (b ? b[lang] || b.en : '');
  const options = (kn && t.check?.optionsKn?.length ? t.check.optionsKn : t.check?.options) || [];

  const submit = async () => {
    if (busy || answer === null) return;
    setBusy(true);
    try {
      const res = await post(`/mastery/topics/${slug}/teacher/check`, { answer });
      setResult(res);
      if (res.passed) setPassed(true);
      else setAnswer(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="card relative overflow-hidden border-cyan/20 p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan/10 blur-3xl" />
        <div className="relative flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan/15 text-cyan"><GraduationCap className="h-4 w-4" /></span>
          <div>
            <h3 className="font-display text-lg font-bold">{kn ? 'ಶಿಕ್ಷಕರು ಈ ಸಮಸ್ಯೆಯನ್ನು ಪರಿಹರಿಸುತ್ತಾರೆ' : 'The problem your teacher will solve'}</h3>
            <p className="text-xs text-muted">{kn ? 'ಯೋಚನೆಯ ಪ್ರತಿ ಹೆಜ್ಜೆಯನ್ನೂ ಗಮನಿಸಿ — ಕೇವಲ ಉತ್ತರವನ್ನಲ್ಲ' : 'Follow every thinking step — not just the final code'}</p>
          </div>
        </div>
        <p className="relative mt-4 whitespace-pre-line text-[15px] leading-relaxed text-frost">{T(t.problem)}</p>
        <div className="relative mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted">{kn ? 'ಉದಾಹರಣೆ ಇನ್‌ಪುಟ್' : 'Example input'}</p>
            <pre className="overflow-x-auto rounded-xl border border-white/[0.07] bg-[#0A0F14] p-3 font-mono text-[13px] text-frost/90">{t.inputExample || '(no input)'}</pre>
          </div>
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted">{kn ? 'ಉದಾಹರಣೆ ಔಟ್‌ಪುಟ್' : 'Example output'}</p>
            <pre className="overflow-x-auto rounded-xl border border-white/[0.07] bg-[#0A0F14] p-3 font-mono text-[13px] text-lime/90">{t.outputExample}</pre>
          </div>
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <div className="flex items-center gap-2"><Brain className="h-4 w-4 text-purple" /><h3 className="text-sm font-semibold">{kn ? 'ಹೇಗೆ ಯೋಚಿಸಬೇಕು — ಹಂತ ಹಂತವಾಗಿ' : 'How to think — step by step'}</h3></div>
        <ol className="mt-4 space-y-4">
          {t.thinking.map((s, i) => (
            <li key={i} className="relative flex gap-3.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-purple/30 bg-purple/10 text-xs font-bold text-purple">{i + 1}</span>
              <div className="min-w-0 border-b border-white/[0.05] pb-4 last:border-0 last:pb-0">
                <p className="text-sm font-semibold text-frost">{kn ? s.titleKn || s.title : s.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-frost/80">{kn ? s.kn || s.en : s.en}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="grid gap-4 xl:grid-cols-5">
        <div className="card p-5 xl:col-span-3">
          <div className="mb-3 flex items-center gap-2"><Quote className="h-4 w-4 text-lime" /><h3 className="text-sm font-semibold">{kn ? 'ಪರಿಹಾರ ಮತ್ತು ಪ್ರತಿ ಸಾಲಿನ ವಿವರಣೆ' : 'The solution, explained line by line'}</h3></div>
          <CodeBlock code={t.code} language="python" />
          <ul className="mt-4 space-y-2.5">
            {t.explain.map((e) => (
              <li key={e.line} className="flex gap-3 text-sm leading-relaxed">
                <span className="mt-0.5 shrink-0 rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px] text-muted">{kn ? 'ಸಾಲು' : 'line'} {e.line}</span>
                <span className="text-frost/85">{kn ? e.kn || e.en : e.en}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4 xl:col-span-2">
          <div className="card p-5">
            <div className="flex items-center gap-2"><ClipboardCheck className="h-4 w-4 text-lime" /><h3 className="text-sm font-semibold">{kn ? 'ಔಟ್‌ಪುಟ್ ಪರಿಶೀಲಿಸಿ' : 'Verify the output'}</h3></div>
            <p className="mb-2 mt-2 text-xs text-muted">{kn ? 'ಈ ಕೋಡ್ ಓಡಿಸಿದಾಗ ಸಿಗಬೇಕಾದ ಫಲಿತಾಂಶ' : 'What the program prints when it runs'}</p>
            <pre className="overflow-x-auto rounded-xl border border-lime/20 bg-lime/[0.04] p-3 font-mono text-[13px] leading-relaxed text-lime">{t.expected}</pre>
            <p className="mt-3 text-sm leading-relaxed text-frost/85">{T(t.verify)}</p>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-cyan" /><h3 className="text-sm font-semibold">{kn ? 'ಇದು ಏಕೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ' : 'Why this solution works'}</h3></div>
            <p className="mt-2 text-sm leading-relaxed text-frost/85">{T(t.why)}</p>
          </div>
        </div>
      </div>

      {t.check && (
        <div className="card border-lime/20 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-lime/15 text-lime"><Lightbulb className="h-4 w-4" /></span>
              <div>
                <h3 className="font-display text-lg font-bold">{kn ? 'ಶಿಕ್ಷಕರ ಪರಿಹಾರ ಅರ್ಥವಾಯಿತೇ?' : 'Did you understand the teacher’s solution?'}</h3>
                <p className="text-xs text-muted">{kn ? 'ಸರಿಯಾದ ಉತ್ತರ ಕೊಟ್ಟರೆ ಸ್ವತಂತ್ರ ಕೋಡಿಂಗ್ ತೆರೆಯುತ್ತದೆ' : 'Answer correctly to unlock independent coding'}</p>
              </div>
            </div>
            {passed && <span className="chip border-lime/30 text-lime"><CheckCircle2 className="h-3 w-3" /> {kn ? 'ಉತ್ತೀರ್ಣ' : 'Passed'}</span>}
          </div>
          <p className="mt-4 text-sm font-medium leading-relaxed">{T(t.check.question)}</p>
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
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
          {result && (
            <p className={cn('mt-3 flex items-start gap-1.5 text-sm leading-relaxed', result.passed ? 'text-lime' : 'text-amber-300')}>
              {result.passed ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />}
              <span>{T(result.explain) || result.message}</span>
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {!passed ? (
              <>
                <button type="button" onClick={() => void submit()} disabled={busy || answer === null} className="btn-primary">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} {kn ? 'ಉತ್ತರ ಸಲ್ಲಿಸಿ' : 'Submit answer'}
                </button>
                {result && !result.passed && <span className="text-sm text-amber-300">{kn ? 'ಮೇಲಿನ ಥಿಂಕಿಂಗ್ ಹಂತಗಳನ್ನು ಮತ್ತೆ ಓದಿ.' : 'Read the thinking steps above again and retry.'}</span>}
              </>
            ) : (
              <button type="button" onClick={() => onDone('independent')} className="btn-primary">
                {kn ? 'ಮುಂದೆ: ಸ್ವತಂತ್ರವಾಗಿ ಕೋಡ್ ಬರೆಯಿರಿ' : 'Next: Write code independently'} <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
