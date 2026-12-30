'use client';

import { useState } from 'react';
import { AlertTriangle, ArrowRight, BookOpen, Check, CheckCircle2, CircleHelp, Globe2, Layers, Lightbulb, ListChecks, Loader2, PlayCircle, RefreshCcw, Target, XCircle } from 'lucide-react';
import { post } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { UiLang } from '@/lib/mastery';
import type { ProgressFlags } from '@/lib/mastery';

type ReadingSide = {
  what: string; why: string; how: string; when: string; real: string; internal: string;
  rules: string[]; mistakes: string[]; example: string; analogy: string;
};
type CheckQuestion = { index: number; question: string; options: string[] };
type Data = { reading: Record<UiLang, ReadingSide>; check: { questions: CheckQuestion[] }; progress: ProgressFlags; status: string };
type ReadResult = { passed: boolean; correct: number; total: number; results: { index: number; question: string; options: string[]; yourAnswer: number; correct: boolean; correctAnswer: number; explain: string }[]; message: string };

export function ReadStage({ slug, data, lang, onDone }: { slug: string; data: Data; lang: UiLang; onDone: (next?: string) => void }) {
  const kn = lang === 'kn';
  const side: ReadingSide = data.reading?.[lang] || data.reading?.en;
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<ReadResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [passed, setPassed] = useState(data.progress?.readDone === true);

  const questions = data.check?.questions || [];

  const submit = async () => {
    if (busy) return;
    if (questions.some((q) => answers[q.index] === undefined)) return;
    setBusy(true);
    try {
      const res = await post<ReadResult>(`/mastery/topics/${slug}/read/check`, {
        answers: questions.map((q) => answers[q.index]),
        lang,
      });
      setResult(res);
      if (res.passed) setPassed(true);
      else setAnswers({});
    } finally {
      setBusy(false);
    }
  };

  const cards: { label: string; labelKn: string; text: string; icon: any; accent: string }[] = [
    { label: 'What is it?', labelKn: 'ಇದು ಏನು?', text: side?.what, icon: BookOpen, accent: 'text-cyan' },
    { label: 'Why do we need it?', labelKn: 'ಇದು ಏಕೆ ಬೇಕು?', text: side?.why, icon: Target, accent: 'text-lime' },
    { label: 'How does it work?', labelKn: 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ?', text: side?.how, icon: Layers, accent: 'text-purple' },
    { label: 'When should we use it?', labelKn: 'ಯಾವಾಗ ಬಳಸಬೇಕು?', text: side?.when, icon: PlayCircle, accent: 'text-amber' },
    { label: 'Where is it used in real applications?', labelKn: 'ನಿಜ ಜೀವನದಲ್ಲಿ ಎಲ್ಲಿ ಬಳಸಲಾಗುತ್ತದೆ?', text: side?.real, icon: Globe2, accent: 'text-cyan' },
    { label: 'What happens internally?', labelKn: 'ಒಳಗೆ ಏನಾಗುತ್ತದೆ?', text: side?.internal, icon: CircleHelp, accent: 'text-purple' },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        {cards.map((c) => (
          <div key={c.label} className="card p-5">
            <div className="flex items-center gap-2">
              <c.icon className={cn('h-4 w-4', c.accent)} />
              <h3 className="text-sm font-semibold">{kn ? c.labelKn : c.label}</h3>
            </div>
            <p className="mt-2.5 whitespace-pre-line text-[15px] leading-relaxed text-frost/85">{c.text}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card relative overflow-hidden p-5">
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-lime/10 blur-2xl" />
          <div className="relative flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-lime" />
            <h3 className="text-sm font-semibold">{kn ? 'ಸುಲಭ ಉಪಮೆ' : 'A simple analogy'}</h3>
          </div>
          <p className="relative mt-2.5 whitespace-pre-line text-[15px] leading-relaxed text-frost/85">{side?.analogy}</p>
        </div>
        <div className="card relative overflow-hidden p-5">
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan/10 blur-2xl" />
          <div className="relative flex items-center gap-2">
            <Sparkle />
            <h3 className="text-sm font-semibold">{kn ? 'ನಿಜ ಜೀವನದ ಉದಾಹರಣೆ' : 'Real-world example'}</h3>
          </div>
          <p className="relative mt-2.5 whitespace-pre-line text-[15px] leading-relaxed text-frost/85">{side?.example}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-lime" />
            <h3 className="text-sm font-semibold">{kn ? 'ಮುಖ್ಯ ನಿಯಮಗಳು' : 'Important rules'}</h3>
          </div>
          <ul className="mt-3 space-y-2.5">
            {(side?.rules || []).map((r, i) => (
              <li key={i} className="flex gap-2.5 text-[15px] leading-relaxed text-frost/85">
                <Check className="mt-1 h-4 w-4 shrink-0 text-lime" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <h3 className="text-sm font-semibold">{kn ? 'ಸಾಮಾನ್ಯ ತಪ್ಪುಗಳು' : 'Common mistakes'}</h3>
          </div>
          <ul className="mt-3 space-y-2.5">
            {(side?.mistakes || []).map((m, i) => (
              <li key={i} className="flex gap-2.5 text-[15px] leading-relaxed text-frost/85">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Short understanding check — required before the visual stage unlocks */}
      <div id="understanding-check" className="card border-lime/20 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-lime/15 text-lime"><CircleHelp className="h-4 w-4" /></span>
            <div>
              <h3 className="font-display text-lg font-bold">{kn ? 'ಅರ್ಥವಾಯಿತೇ? ಸಣ್ಣ ಪರಿಶೀಲನೆ' : 'Understanding check'}</h3>
              <p className="text-xs text-muted">{kn ? 'ಮುಂದುವರಿಯಲು ಎಲ್ಲಾ ಉತ್ತರಗಳು ಸರಿಯಾಗಿರಬೇಕು' : 'Answer every question correctly to unlock the visual explanation'}</p>
            </div>
          </div>
          {passed && (
            <span className="chip border-lime/30 text-lime"><CheckCircle2 className="h-3 w-3" /> {kn ? 'ಉತ್ತೀರ್ಣ' : 'Passed'}</span>
          )}
        </div>

        <div className="mt-5 space-y-5">
          {questions.map((q, qi) => {
            const r = result?.results.find((x) => x.index === q.index);
            const chosen = answers[q.index];
            return (
              <div key={q.index}>
                <p className="text-sm font-medium leading-relaxed"><span className="mr-2 text-muted">{qi + 1}.</span>{q.question}</p>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oi) => {
                    const selected = chosen === oi;
                    const showCorrect = !!r && r.correctAnswer === oi;
                    const showWrong = !!r && selected && !r.correct;
                    return (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => !passed && setAnswers((a) => ({ ...a, [q.index]: oi }))}
                        disabled={passed}
                        className={cn(
                          'flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm leading-snug transition',
                          selected ? 'border-lime/50 bg-lime/10 text-frost' : 'border-white/[0.08] bg-white/[0.02] text-frost/80 hover:border-white/20',
                          showCorrect && 'border-lime/60 bg-lime/10',
                          showWrong && 'border-danger/60 bg-danger/10',
                          passed && 'cursor-default opacity-90',
                        )}
                      >
                        <span className={cn('mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[10px]', selected ? 'border-lime bg-lime text-[#07090D]' : 'border-white/25 text-transparent')}>
                          {showCorrect ? <Check className="h-3 w-3" /> : showWrong ? <XCircle className="h-3 w-3 text-danger" /> : '•'}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
                {r && (
                  <p className={cn('mt-2 flex items-start gap-1.5 text-xs leading-relaxed', r.correct ? 'text-lime' : 'text-amber-300')}>
                    {r.correct ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> : <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
                    <span>{r.explain}</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          {!passed ? (
            <>
              <button type="button" onClick={() => void submit()} disabled={busy || questions.some((q) => answers[q.index] === undefined)} className="btn-primary">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                {kn ? 'ಉತ್ತರ ಸಲ್ಲಿಸಿ' : 'Submit answers'}
              </button>
              {result && !result.passed && (
                <span className="text-sm text-amber-300">{kn ? 'ಎಲ್ಲಾ ಉತ್ತರ ಸರಿಯಿಲ್ಲ. ಮೇಲಿನ ವಿವರಣೆ ಓದಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' : 'Not all answers are right. Read the explanations above and try again.'}</span>
              )}
              {passed && <span className="text-sm text-lime">{kn ? 'ಉತ್ತೀರ್ಣ!' : 'Passed!'}</span>}
            </>
          ) : (
            <button type="button" onClick={() => onDone('visual')} className="btn-primary">
              {kn ? 'ಮುಂದೆ: ದೃಶ್ಯ ವಿವರಣೆ' : 'Next: Visual explanation'} <ArrowRight className="h-4 w-4" />
            </button>
          )}
          {passed && !result && <span className="text-xs text-muted">{kn ? 'ನೀವು ಈ ಪರಿಶೀಲನೆ ಈಗಾಗಲೇ ಉತ್ತೀರ್ಣಗೊಂಡಿದ್ದೀರಿ. ಮತ್ತೆ ಅಭ್ಯಾಸ ಮಾಡಬಹುದು.' : 'You already passed this check. You can retry it any time.'}</span>}
        </div>
        {passed && result?.passed && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-lime/25 bg-lime/[0.06] p-3 text-sm text-lime">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{kn ? 'ಅರ್ಥ ಪರಿಶೀಲನೆ ಉತ್ತೀರ್ಣ. ದೃಶ್ಯ ವಿವರಣೆ ಈಗ ತೆರೆದಿದೆ.' : 'Understanding check passed. The visual explanation is now unlocked.'}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function Sparkle() {
  return <RefreshCcw className="h-4 w-4 text-cyan" />;
}
