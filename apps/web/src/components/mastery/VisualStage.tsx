'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Eye, Lightbulb, Loader2, MousePointerClick, RotateCcw, XCircle } from 'lucide-react';
import { StepVisual } from '@/components/tracks/StepVisual';
import { post } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { UiLang } from '@/lib/mastery';

type Data = {
  visual: {
    type: string; title: string; titleKn: string;
    steps: { label: string; labelKn: string; detail: string; detailKn: string; values?: string[]; highlight?: number[] }[];
    check: { question: Record<UiLang, string> | null; options: string[]; optionsKn?: string[] } | null;
  };
  progress: { visualDone: boolean };
  status: string;
};

export function VisualStage({ slug, data, lang, accent, onDone }: { slug: string; data: Data; lang: UiLang; accent: string; onDone: (next?: string) => void }) {
  const kn = lang === 'kn';
  const v = data.visual;
  const [reachedEnd, setReachedEnd] = useState(data.progress?.visualDone === true);
  const [replayKey, setReplayKey] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [result, setResult] = useState<{ passed: boolean; correctAnswer: number; explain: Record<UiLang, string>; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [passed, setPassed] = useState(data.progress?.visualDone === true);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  const options = (kn && v.check?.optionsKn?.length ? v.check.optionsKn : v.check?.options) || [];
  const question = v.check?.question ? (v.check.question[lang] || v.check.question.en) : '';

  useEffect(() => {
    setReachedEnd(data.progress?.visualDone === true);
    setPassed(data.progress?.visualDone === true);
    setResult(null);
    setAnswer(null);
  }, [slug, data.progress?.visualDone]);

  const submit = async () => {
    if (busy || answer === null) return;
    setBusy(true);
    try {
      const res = await post(`/mastery/topics/${slug}/visual/check`, { answer });
      setResult(res);
      if (res.passed) setPassed(true);
      else setAnswer(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="card overflow-hidden p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: `${accent}1f`, color: accent }}><Eye className="h-4 w-4" /></span>
            <div>
              <h3 className="font-display text-lg font-bold">{kn ? v.titleKn || v.title : v.title}</h3>
              <p className="text-xs text-muted">{kn ? 'ಹಂತಗಳ ನಡುವೆ Next / Previous ಒತ್ತಿ, ಅಥವಾ Play / Pause ಬಳಸಿ' : 'Use Next / Previous or Play / Pause to step through the demonstration'}</p>
            </div>
          </div>
          <button type="button" onClick={() => { setReplayKey((k) => k + 1); setReachedEnd(false); }} className="btn btn-ghost btn-sm">
            <RotateCcw className="h-3.5 w-3.5" /> {kn ? 'ಮತ್ತೆ ವೀಕ್ಷಿಸಿ' : 'Replay'}
          </button>
        </div>
        <StepVisual
          key={`${slug}-${replayKey}`}
          visual={{ type: v.type, title: v.title, titleKn: v.titleKn, steps: v.steps as any }}
          lang={lang}
          accent={accent}
          onReachedEnd={() => setReachedEnd(true)}
        />
      </div>

      {v.check && (
        <div className={cn('card p-5 sm:p-6 transition', !reachedEnd && 'opacity-70')}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan/15 text-cyan"><MousePointerClick className="h-4 w-4" /></span>
              <div>
                <h3 className="font-display text-lg font-bold">{kn ? 'ದೃಶ್ಯ ಪ್ರಶ್ನೆ' : 'Visual comprehension check'}</h3>
                <p className="text-xs text-muted">{kn ? 'ಚಿತ್ರದ ಹಂತಗಳನ್ನು ಅರ್ಥ ಮಾಡಿಕೊಂಡಿದ್ದೀರಾ ಎಂದು ಪರಿಶೀಲಿಸಿ' : 'Show that you followed what the animation demonstrated'}</p>
              </div>
            </div>
            {passed && <span className="chip border-lime/30 text-lime"><CheckCircle2 className="h-3 w-3" /> {kn ? 'ಉತ್ತೀರ್ಣ' : 'Passed'}</span>}
          </div>

          {!reachedEnd && !passed ? (
            <div className="mt-4 flex flex-col items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted">{kn ? 'ಪ್ರಶ್ನೆ ತೆರೆಯಲು ಮೊದಲು ದೃಶ್ಯ ವಿವರಣೆಯನ್ನು ಕೊನೆಯವರೆಗೆ ನೋಡಿ.' : 'Watch the visual explanation to the end to open the question.'}</p>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setReplayKey((k) => k + 1); }}>
                <RotateCcw className="h-3.5 w-3.5" /> {kn ? 'ಆರಂಭದಿಂದ ನೋಡಿ' : 'Watch from start'}
              </button>
            </div>
          ) : (
            <>
              <p className="mt-4 text-sm font-medium leading-relaxed">{question}</p>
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
                  <span>{(result.explain?.[lang] || result.explain?.en) ?? result.message}</span>
                </p>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                {!passed ? (
                  <>
                    <button type="button" onClick={() => void submit()} disabled={busy || answer === null} className="btn-primary">
                      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} {kn ? 'ಉತ್ತರ ಸಲ್ಲಿಸಿ' : 'Submit answer'}
                    </button>
                    {result && !result.passed && <span className="text-sm text-amber-300">{kn ? 'ಮತ್ತೆ ದೃಶ್ಯ ನೋಡಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' : 'Replay the visual above and try again.'}</span>}
                  </>
                ) : (
                  <button type="button" onClick={() => onDone('code')} className="btn-primary">
                    {kn ? 'ಮುಂದೆ: ಕೋಡ್ ಬರೆಯುವುದು' : 'Next: How to write the code'} <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
      {!v.check && passed && (
        <button type="button" onClick={() => onDone('code')} className="btn-primary">{kn ? 'ಮುಂದೆ: ಕೋಡ್ ಬರೆಯುವುದು' : 'Next: How to write the code'} <ArrowRight className="h-4 w-4" /></button>
      )}
    </div>
  );
}
