'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Eye, Lightbulb, Loader2, PenLine, ShieldQuestion } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LANG_META, type Exercise, type TrackLang, type UiLang } from '@/lib/tracks';

export function PracticeStage({
  topicSlug,
  exercises,
  langKey,
  uiLang,
  initialAttempts,
  done,
  busy,
  onComplete,
  onNext,
}: {
  topicSlug: string;
  exercises: Exercise[];
  langKey: TrackLang;
  uiLang: UiLang;
  initialAttempts: { exercise: number; text: string }[];
  done: boolean;
  busy: boolean;
  onComplete: (attempts: { exercise: number; text: string }[]) => void;
  onNext: () => void;
}) {
  const kn = uiLang === 'kn';
  const meta = LANG_META[langKey];
  const [attempts, setAttempts] = useState<string[]>(() => {
    const base = ['', ''];
    for (const a of initialAttempts || []) {
      if (typeof a?.exercise === 'number' && base[a.exercise] !== undefined) base[a.exercise] = a.text || '';
    }
    return base;
  });
  const [hintsShown, setHintsShown] = useState<number[]>([0, 0]);
  const [revealed, setRevealed] = useState<boolean[]>([false, false]);
  const [marked, setMarked] = useState<boolean[]>([done, done]);
  const [hydrated, setHydrated] = useState(false);

  // Restore unsaved attempts typed before leaving the page.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(`dsa:track:practice:${topicSlug}:${langKey}`);
      if (raw) {
        const saved = JSON.parse(raw) as string[];
        setAttempts((prev) => prev.map((v, i) => v || saved[i] || ''));
      }
    } catch {
      /* ignore corrupted drafts */
    }
    setHydrated(true);
  }, [topicSlug, langKey]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(`dsa:track:practice:${topicSlug}:${langKey}`, JSON.stringify(attempts));
    } catch {
      /* storage may be unavailable */
    }
  }, [attempts, topicSlug, langKey, hydrated]);

  useEffect(() => {
    if (done) setMarked([true, true]);
  }, [done]);

  const setAttempt = (i: number, value: string) => setAttempts((prev) => prev.map((v, idx) => (idx === i ? value : v)));
  const showHint = (i: number) => setHintsShown((prev) => prev.map((v, idx) => (idx === i ? Math.min(exercises[i].hints.length, v + 1) : v)));
  const reveal = (i: number) => setRevealed((prev) => prev.map((v, idx) => (idx === i ? true : v)));
  const toggleMark = (i: number) => setMarked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));
  const allMarked = marked.every(Boolean);

  return (
    <div className="space-y-4">
      <div className="card relative overflow-hidden p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip-amber"><PenLine className="h-3 w-3" /> Stage 4 · {kn ? 'ಮಾರ್ಗದರ್ಶಿತ ಅಭ್ಯಾಸ' : 'Guided practice'}</span>
          <span className="chip !border-white/10 !bg-white/[0.03] !text-muted"><ShieldQuestion className="h-3 w-3" /> {kn ? 'ಉತ್ತರ ಮೊದಲೇ ತೋರಿಸುವುದಿಲ್ಲ' : 'Hints first, solution later'}</span>
        </div>
        <h2 className={cn('mt-3 font-display text-2xl font-bold tracking-tight', kn && 'font-kn')}>{kn ? 'ಎರಡು ಅಭ್ಯಾಸಗಳು: ಸುಲಭದಿಂದ ಕಠಿಣಕ್ಕೆ' : 'Two exercises: easy, then a step harder'}</h2>
        <p className={cn('mt-1.5 max-w-3xl text-sm leading-relaxed text-muted', kn && 'font-kn')}>
          {kn
            ? 'ಮೊದಲು ನಿಮ್ಮದೇ ಉತ್ತರ ಬರೆಯಿರಿ. ಸಿಕ್ಕದಿದ್ದರೆ ಸುಳಿವುಗಳನ್ನು ಒಂದೊಂದಾಗಿ ತೆಗೆಯಿರಿ. ಸಾಕಷ್ಟು ಪ್ರಯತ್ನಿಸಿದ ಮೇಲೆಯೇ ಮಾದರಿ ಉತ್ತರ ನೋಡಿ.'
            : 'Write your own answer first. Stuck? Reveal the hints one at a time. The model answer unlocks only after you have written a real attempt.'}
        </p>
      </div>

      {exercises.map((ex, i) => {
        const attempt = attempts[i] || '';
        const canReveal = attempt.trim().length >= 3;
        const hints = ex.hints || [];
        const shown = hintsShown[i] || 0;
        const answer = ex.answer?.[langKey] || '';
        return (
          <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber/15 font-display text-sm font-bold text-amber">{i + 1}</span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">{kn ? 'ಅಭ್ಯಾಸ' : 'Exercise'} {i + 1} · {i === 0 ? (kn ? 'ಸುಲಭ' : 'Warm-up') : (kn ? 'ಒಂದು ಹೆಜ್ಜೆ ಮುಂದೆ' : 'Step up')}</p>
                  <p className="mt-0.5 text-[11px] text-muted/80">{kn ? 'ಉತ್ತರ ಭಾಷೆ' : 'Answer in'} {meta.label}</p>
                </div>
              </div>
              {marked[i] && <span className="chip-lime"><Check className="h-3 w-3" /> {kn ? 'ಮಾಡಲಾಗಿದೆ' : 'Done'}</span>}
            </div>

            <p className={cn('mt-4 text-[15px] font-semibold leading-relaxed text-frost', kn && 'font-kn')}>{kn ? ex.promptKn : ex.prompt}</p>

            {/* Hints */}
            <div className="mt-4 space-y-2">
              {hints.map((h, hi) => (
                <div key={hi}>
                  {hi < shown ? (
                    <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="flex gap-2.5 rounded-xl border border-amber/20 bg-amber/[0.06] px-3.5 py-2.5">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
                      <p className={cn('text-[13px] leading-relaxed text-[#FFE0AD]', kn && 'font-kn')}>
                        <span className="font-bold">{kn ? 'ಸುಳಿವು' : 'Hint'} {hi + 1}: </span>
                        {kn ? ex.hintsKn?.[hi] || h : h}
                      </p>
                    </motion.div>
                  ) : hi === shown ? (
                    <button type="button" onClick={() => showHint(i)} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-bold text-muted transition hover:border-amber/30 hover:text-amber">
                      <Lightbulb className="h-3.5 w-3.5" /> {kn ? `ಸುಳಿವು ${hi + 1} ತೋರಿಸಿ` : `Show hint ${hi + 1}`} <span className="font-mono text-[10px] opacity-60">({hi + 1}/{hints.length})</span>
                    </button>
                  ) : null}
                </div>
              ))}
            </div>

            {/* Answer box */}
            <div className="mt-4">
              <label className="label">{kn ? 'ನಿಮ್ಮ ಉತ್ತರ / ಕೋಡ್' : 'Your answer / code'}</label>
              <textarea
                value={attempt}
                onChange={(e) => setAttempt(i, e.target.value)}
                rows={4}
                spellCheck={false}
                placeholder={kn ? 'ಇಲ್ಲಿ ನಿಮ್ಮ ಪರಿಹಾರ ಟೈಪ್ ಮಾಡಿ…' : 'Type your solution here…'}
                className="input min-h-[104px] resize-y font-mono text-[13px] leading-relaxed"
              />
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {!revealed[i] ? (
                  <button type="button" onClick={() => reveal(i)} disabled={!canReveal} className="btn-ghost btn-sm" title={!canReveal ? (kn ? 'ಮೊದಲು ನಿಮ್ಮ ಉತ್ತರ ಬರೆಯಿರಿ' : 'Write your attempt first') : undefined}>
                    <Eye className="h-3.5 w-3.5" /> {kn ? 'ಮಾದರಿ ಉತ್ತರ ನೋಡಿ' : 'Reveal model answer'}
                  </button>
                ) : (
                  <span className="chip-cyan"><Eye className="h-3 w-3" /> {kn ? 'ಮಾದರಿ ಉತ್ತರ ತೆರೆದಿದೆ' : 'Model answer shown'}</span>
                )}
                <button type="button" onClick={() => toggleMark(i)} disabled={!canReveal} className={cn('btn-sm ml-auto', marked[i] ? 'btn-ghost' : 'btn-primary')} title={!canReveal ? (kn ? 'ಮೊದಲು ನಿಮ್ಮ ಉತ್ತರ ಬರೆಯಿರಿ' : 'Write your attempt first') : undefined}>
                  <Check className="h-3.5 w-3.5" /> {marked[i] ? (kn ? 'ಮಾಡಲಾಗಿದೆ' : 'Marked done') : (kn ? 'ಪೂರ್ಣಗೊಳಿಸಿದೆ ಎಂದು ಗುರುತಿಸಿ' : 'I solved this')}
                </button>
              </div>
              {!canReveal && <p className="mt-1.5 text-[11px] text-muted/70">{kn ? 'ಕನಿಷ್ಠ ಒಂದು ಸಣ್ಣ ಪ್ರಯತ್ನ ಬರೆದ ನಂತರವೇ ಮಾದರಿ ಉತ್ತರ ಮತ್ತು ಪೂರ್ಣ ಗುರುತು ಸಿಗುತ್ತದೆ.' : 'Write at least a short attempt to unlock the model answer and the done button.'}</p>}
            </div>

            {revealed[i] && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 overflow-hidden">
                <div className="rounded-2xl border border-cyan/20 bg-cyan/[0.045] p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan">{kn ? 'ಮಾದರಿ ಉತ್ತರ (ಪ್ರಮುಖ ಸಾಲುಗಳು)' : 'Model answer (key lines)'} · {meta.label}</p>
                  <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-xl bg-[#070B11] p-3.5 font-mono text-[12.5px] leading-relaxed text-[#D7E3EE]">{answer}</pre>
                  <p className={cn('mt-3 text-[13px] leading-relaxed text-[#BFE9E2]', kn && 'font-kn')}>
                    <span className="font-bold">{kn ? 'ವಿವರಣೆ: ' : 'Why it works: '}</span>
                    {kn ? ex.explainKn : ex.explain}
                  </p>
                </div>
              </motion.div>
            )}
          </motion.div>
        );
      })}

      <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 sm:flex-row sm:items-center">
        <p className="text-xs text-muted">
          {kn ? 'ಎರಡೂ ಅಭ್ಯಾಸಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿದ ನಂತರವೇ ಸವಾಲುಗಳು ತೆರೆಯುತ್ತವೆ.' : 'Complete both exercises to unlock the coding challenges.'}
        </p>
        <div className="flex items-center gap-2">
          {done ? (
            <>
              <span className="chip-lime"><Check className="h-3 w-3" /> {kn ? 'ಅಭ್ಯಾಸ ಪೂರ್ಣ' : 'Practice completed'}</span>
              <button type="button" onClick={onNext} className="btn-primary btn-sm">{kn ? 'ಕೋಡಿಂಗ್ ಸವಾಲು' : 'Next: Coding challenge'} <ArrowRight className="h-3.5 w-3.5" /></button>
            </>
          ) : (
            <button type="button" onClick={() => onComplete(attempts.map((text, exercise) => ({ exercise, text })))} disabled={!allMarked || busy} className="btn-primary btn-sm">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              {kn ? 'ಅಭ್ಯಾಸ ಪೂರ್ಣಗೊಳಿಸಿ' : 'Complete guided practice'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
