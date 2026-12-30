'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle, Check, CheckCircle2, ChevronRight, Clock, Eye, Lightbulb, ListChecks, Loader2, Lock, Play, RotateCcw, Send, ShieldCheck, Sparkles, Target, XCircle, Zap,
} from 'lucide-react';
import { AssessmentEditor, type AssessmentEditorHandle, type BlockReason } from '@/components/tracks/AssessmentEditor';
import { useToast } from '@/components/Toast';
import { post } from '@/lib/api';
import { cn, DIFFICULTY_STYLES, renderStatement, STATUS_LABEL, STATUS_STYLES } from '@/lib/utils';
import { LANG_META, type RunResult, type SubmitResult, type TopicProblem, type TrackLang, type UiLang } from '@/lib/tracks';

type AnyResult = RunResult | SubmitResult;

export function ChallengeStage({
  langKey,
  topicSlug,
  uiLang,
  problems,
  completed,
  stagesDone,
  completing,
  onSolved,
  onRequestComplete,
  nextLabel,
  onNext,
}: {
  langKey: TrackLang;
  topicSlug: string;
  uiLang: UiLang;
  problems: TopicProblem[];
  completed: boolean;
  stagesDone: boolean;
  completing: boolean;
  onSolved: () => Promise<void> | void;
  onRequestComplete: () => void;
  /** When provided the stage is a learning step (guided or logic) and advances with this button instead of claiming the topic reward. */
  nextLabel?: string;
  onNext?: () => void;
}) {
  const { toast } = useToast();
  const kn = uiLang === 'kn';
  const meta = LANG_META[langKey];
  const editorRef = useRef<AssessmentEditorHandle>(null);

  const [active, setActive] = useState<string>(() => problems.find((p) => !p.solved)?.slug || problems[0]?.slug || '');
  const [solved, setSolved] = useState<Record<string, boolean>>(() => Object.fromEntries(problems.map((p) => [p.slug, p.solved])));
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, AnyResult | null>>({});
  const [hints, setHints] = useState<Record<string, number>>({});
  const [running, setRunning] = useState<'run' | 'submit' | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate code drafts from localStorage + merge server-solved state.
  useEffect(() => {
    const next: Record<string, string> = {};
    for (const p of problems) {
      let draft = '';
      try {
        draft = localStorage.getItem(`dsa:track:code:${langKey}:${topicSlug}:${p.slug}`) || '';
      } catch {
        draft = '';
      }
      next[p.slug] = draft || p.starterCode?.[langKey] || '';
    }
    setCodes(next);
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [langKey, topicSlug]);

  useEffect(() => {
    setSolved((prev) => {
      const merged: Record<string, boolean> = {};
      for (const p of problems) merged[p.slug] = p.solved || prev[p.slug] || false;
      return merged;
    });
    if (!problems.some((p) => p.slug === active)) setActive(problems.find((p) => !p.solved)?.slug || problems[0]?.slug || '');
  }, [problems, active]);

  const problem = useMemo(() => problems.find((p) => p.slug === active) || problems[0], [problems, active]);
  const code = problem ? codes[problem.slug] ?? problem.starterCode?.[langKey] ?? '' : '';
  const result = problem ? results[problem.slug] ?? null : null;
  const solvedCount = problems.filter((p) => solved[p.slug]).length;
  const allSolved = problems.length > 0 && solvedCount === problems.length;
  const canClaim = allSolved && stagesDone && !completed;

  const setCode = useCallback(
    (value: string) => {
      if (!problem) return;
      setCodes((prev) => ({ ...prev, [problem.slug]: value }));
      try {
        localStorage.setItem(`dsa:track:code:${langKey}:${topicSlug}:${problem.slug}`, value);
      } catch {
        /* ignore storage errors */
      }
    },
    [problem, langKey, topicSlug],
  );

  const onBlocked = useCallback(
    (reason: BlockReason) => {
      if (reason === 'bulk') {
        toast('warning', 'Bulk insertion detected', 'Paste is disabled in assessment mode. Type your solution yourself.');
      } else if (reason === 'copy') {
        toast('info', 'Copy is disabled in the challenge editor', 'You can still copy explanations and examples elsewhere on the page.');
      } else {
        toast('warning', 'Copy & paste is disabled here', 'Type your solution yourself. Normal typing, autocomplete and indentation still work.');
      }
    },
    [toast],
  );

  const reset = () => {
    if (!problem) return;
    setCode(problem.starterCode?.[langKey] || '');
    setResults((prev) => ({ ...prev, [problem.slug]: null }));
    toast('info', 'Editor reset', 'Starter code restored for this challenge.');
  };

  const run = async () => {
    if (!problem || running) return;
    if (!code.trim()) {
      toast('warning', 'Nothing to run', 'Write your solution in the editor first.');
      return;
    }
    setRunning('run');
    try {
      const res = await post<RunResult>(`/tracks/${langKey}/topics/${topicSlug}/run`, { problem: problem.slug, language: langKey, sourceCode: code });
      setResults((prev) => ({ ...prev, [problem.slug]: res }));
    } catch (e: any) {
      toast('error', 'Run failed', e?.message || 'Try again');
    } finally {
      setRunning(null);
    }
  };

  const submit = async () => {
    if (!problem || running) return;
    if (!code.trim()) {
      toast('warning', 'Nothing to submit', 'Write your solution in the editor first.');
      return;
    }
    setRunning('submit');
    try {
      const integrity = editorRef.current?.getIntegrity() ?? { pastesBlocked: 0, bulkInsertions: 0, focusLost: 0, elapsedMs: 0 };
      const res = await post<SubmitResult>(`/tracks/${langKey}/topics/${topicSlug}/submit`, {
        problem: problem.slug,
        language: langKey,
        sourceCode: code,
        integrity,
      });
      setResults((prev) => ({ ...prev, [problem.slug]: res }));
      if (res.accepted) {
        setSolved((prev) => ({ ...prev, [problem.slug]: true }));
        toast('success', 'Accepted!', `${problem.title} passed all ${res.totalTests} tests.`);
        await onSolved();
      } else {
        toast('error', 'Not accepted yet', `${res.passedTests} of ${res.totalTests} tests passed. Fix the failing case and submit again.`);
      }
    } catch (e: any) {
      toast('error', 'Submit failed', e?.message || 'Try again');
    } finally {
      setRunning(null);
    }
  };

  if (!problem) return null;

  const shownHints = hints[problem.slug] || 0;
  const examples = (problem.examples || []) as { input: string; output: string; explanation: string }[];
  const isSubmit = result?.mode === 'submit';
  const accepted = !!(result && isSubmit && (result as SubmitResult).accepted);

  return (
    <div className="space-y-4">
      <div className="card relative overflow-hidden p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="chip-lime"><Target className="h-3 w-3" /> Stage 5 · {kn ? 'ಕೋಡಿಂಗ್ ಸವಾಲು' : 'Coding challenge'}</span>
            <h2 className={cn('mt-3 font-display text-2xl font-bold tracking-tight', kn && 'font-kn')}>
              {kn ? 'ಕಲಿತದ್ದನ್ನು ನಿಜವಾದ ಸಮಸ್ಯೆಗಳಲ್ಲಿ ಬಳಸಿ' : 'Prove it with real, tested problems'}
            </h2>
            <p className={cn('mt-1.5 max-w-2xl text-sm leading-relaxed text-muted', kn && 'font-kn')}>
              {kn
                ? 'ನಿಮ್ಮ ಕೋಡ್ ನಿಜವಾದ ಸ್ಯಾಂಡ್‌ಬಾಕ್ಸ್ ಜಡ್ಜ್‌ನಲ್ಲಿ ಓಡುತ್ತದೆ. ಎಲ್ಲಾ ಪರೀಕ್ಷೆಗಳು ಪಾಸ್ ಆದರೆ ಮತ್ತು ಎಲ್ಲಾ ಹಂತಗಳು ಪೂರ್ಣವಾದರೆ ವಿಷಯ ಪೂರ್ಣವಾಗುತ್ತದೆ.'
                : 'Your code runs on the real sandbox judge. Pass every test case in every challenge — plus all four learning stages — to complete the topic.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-center">
              <p className="font-display text-xl font-bold text-lime">{solvedCount}/{problems.length}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted">{kn ? 'ಪರಿಹರಿಸಲಾಗಿದೆ' : 'Challenges solved'}</p>
            </div>
          </div>
        </div>

        {/* Problem switcher */}
        <div className="mt-4 flex flex-wrap gap-2">
          {problems.map((p, i) => {
            const isActive = p.slug === problem.slug;
            const isSolved = solved[p.slug];
            return (
              <button
                key={p.slug}
                type="button"
                onClick={() => setActive(p.slug)}
                className={cn(
                  'flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold transition',
                  isActive ? 'border-cyan/50 bg-cyan/[0.09] text-frost' : 'border-white/[0.07] bg-white/[0.02] text-muted hover:border-white/20 hover:text-frost',
                )}
              >
                <span className={cn('flex h-6 w-6 items-center justify-center rounded-lg font-mono text-[11px]', isSolved ? 'bg-lime/20 text-lime' : isActive ? 'bg-cyan/20 text-cyan' : 'bg-white/[0.06] text-muted')}>
                  {isSolved ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </span>
                <span className="max-w-[190px] truncate">{p.title}</span>
                <span className={cn('rounded-md border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide', DIFFICULTY_STYLES[p.difficulty])}>{p.difficulty}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        {/* Left: statement */}
        <div className="min-w-0 space-y-3 xl:col-span-5">
          <div className="card p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] text-muted">CHALLENGE {problem.order}</span>
              <span className={cn('rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide', DIFFICULTY_STYLES[problem.difficulty])}>{problem.difficulty}</span>
              <span className="chip-lime !px-2 !py-0.5 !text-[10px]"><Zap className="h-3 w-3" /> +{problem.xpReward} XP</span>
              {solved[problem.slug] && <span className="chip-cyan !px-2 !py-0.5 !text-[10px]"><CheckCircle2 className="h-3 w-3" /> {kn ? 'ಪರಿಹರಿಸಲಾಗಿದೆ' : 'SOLVED'}</span>}
            </div>
            <h3 className={cn('mt-2 font-display text-2xl font-bold leading-tight tracking-tight', kn && 'font-kn')}>{kn ? problem.titleKn || problem.title : problem.title}</h3>

            {kn && problem.statementKn && (
              <div className="mt-3 rounded-2xl border border-cyan/15 bg-cyan/[0.05] p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-cyan">{kn ? 'ಸಮಸ್ಯೆಯ ಹೇಳಿಕೆ (ಕನ್ನಡ)' : 'Problem statement (Kannada)'}</p>
                <p className="font-kn mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#D4EFEB]">{problem.statementKn}</p>
              </div>
            )}

            <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{kn ? 'Problem statement (English)' : 'Problem statement'}</p>
            <div className="prose-dsa mt-1.5 text-sm leading-relaxed text-[#C4D0DD]" dangerouslySetInnerHTML={{ __html: renderStatement(problem.statement) }} />

            <div className="mt-4 grid gap-2 text-[12.5px]">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Input</p>
                <p className="mt-0.5 font-mono text-[#D7E3EE]">{problem.inputFormat}</p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Output</p>
                <p className="mt-0.5 font-mono text-[#D7E3EE]">{problem.outputFormat}</p>
              </div>
              <div className="rounded-xl border border-amber/15 bg-amber/[0.045] px-3.5 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber">Constraints</p>
                <p className="mt-0.5 font-mono text-[#FFE0AD]">{problem.constraints}</p>
              </div>
            </div>

            {/* Examples */}
            <p className="eyebrow mt-5">{kn ? 'ಉದಾಹರಣೆಗಳು' : 'Examples'}</p>
            <div className="mt-2 space-y-2.5">
              {examples.map((ex, i) => (
                <div key={i} className="rounded-2xl border border-white/[0.07] bg-[#080C12] p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Example {i + 1}</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted/70">Input</p>
                      <pre className="mt-1 whitespace-pre-wrap rounded-lg bg-white/[0.03] px-2.5 py-2 font-mono text-[12.5px] text-[#D7E3EE]">{ex.input || '(none)'}</pre>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted/70">Output</p>
                      <pre className="mt-1 whitespace-pre-wrap rounded-lg bg-white/[0.03] px-2.5 py-2 font-mono text-[12.5px] text-lime">{ex.output}</pre>
                    </div>
                  </div>
                  {ex.explanation && <p className="mt-2 text-[12px] leading-relaxed text-muted">{ex.explanation}</p>}
                </div>
              ))}
            </div>

            {/* Hints */}
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <p className="eyebrow">{kn ? 'ಸುಳಿವುಗಳು' : 'Hints'}</p>
                <span className="font-mono text-[10px] text-muted">{shownHints}/{problem.hints.length}</span>
              </div>
              <div className="mt-2 space-y-2">
                {problem.hints.slice(0, shownHints).map((h, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="flex gap-2.5 rounded-xl border border-amber/20 bg-amber/[0.06] px-3.5 py-2.5">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
                    <p className="text-[13px] leading-relaxed text-[#FFE0AD]"><span className="font-bold">Hint {i + 1}: </span>{h}</p>
                  </motion.div>
                ))}
              </div>
              {shownHints < problem.hints.length ? (
                <button type="button" onClick={() => setHints((prev) => ({ ...prev, [problem.slug]: Math.min(problem.hints.length, shownHints + 1) }))} className="btn-ghost btn-sm mt-2">
                  <Eye className="h-3.5 w-3.5" /> {kn ? `ಸುಳಿವು ${shownHints + 1} ತೋರಿಸಿ` : `Show hint ${shownHints + 1}`}
                </button>
              ) : (
                <p className="mt-2 text-[11px] text-muted/70">{kn ? 'ಎಲ್ಲಾ ಸುಳಿವುಗಳು ತೆರೆದಿವೆ. ಇನ್ನೂ ಸಿಕ್ಕಿಲ್ಲವೇ? AI ಮೆಂಟರ್ ಬಳಸಿ.' : 'All hints revealed. Still stuck? The AI Mentor can nudge you without giving away the code.'}</p>
              )}
            </div>
          </div>
        </div>

        {/* Right: editor + results */}
        <div className="min-w-0 space-y-3 xl:col-span-7">
          <div className="card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip-cyan"><ShieldCheck className="h-3 w-3" /> {kn ? 'ಮೌಲ್ಯಮಾಪನ ಎಡಿಟರ್' : 'Assessment editor'}</span>
                <span className="chip !border-white/10 !bg-white/[0.03] !text-muted"><Code2Icon /> {meta.label}</span>
                <span className="chip !border-amber/20 !bg-amber/[0.06] !px-2 !py-0.5 !text-[10px] !text-amber"><Lock className="h-3 w-3" /> {kn ? 'ಕಾಪಿ/ಪೇಸ್ಟ್ ನಿಷ್ಕ್ರಿಯ' : 'Copy · paste · drop disabled'}</span>
              </div>
              <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-[11px] font-bold text-muted transition hover:text-frost">
                <RotateCcw className="h-3 w-3" /> {kn ? 'ಸ್ಟಾರ್ಟರ್ ಕೋಡ್ ಮರುಹೊಂದಿಸಿ' : 'Reset to starter'}
              </button>
            </div>

            <div className="mt-3">
              {hydrated ? (
                <AssessmentEditor ref={editorRef} key={`${problem.slug}:${langKey}`} language={meta.monaco} value={code} onChange={setCode} onBlocked={onBlocked} height={430} />
              ) : (
                <div className="flex h-[430px] items-center justify-center rounded-2xl border border-white/[0.08] bg-[#080C12] text-sm text-muted"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading editor…</div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => void run()} disabled={!!running} className="btn-cyan btn-sm">
                {running === 'run' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />} {kn ? 'ಓಡಿಸಿ (ಮಾದರಿ ಪರೀಕ್ಷೆ)' : 'Run (sample tests)'}
              </button>
              <button type="button" onClick={() => void submit()} disabled={!!running} className="btn-primary btn-sm">
                {running === 'submit' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />} {kn ? 'ಸಲ್ಲಿಸಿ (ಎಲ್ಲಾ ಪರೀಕ್ಷೆಗಳು)' : 'Submit (all tests)'}
              </button>
              <p className="ml-auto text-[11px] leading-relaxed text-muted/80">
                {kn ? 'ಇಲ್ಲಿ ಟೈಪಿಂಗ್, ಆಟೋಕಂಪ್ಲೀಟ್, ಇಂಡೆಂಟೇಶನ್ ಸಾಮಾನ್ಯವಾಗಿ ಕೆಲಸ ಮಾಡುತ್ತವೆ.' : 'Typing, autocomplete and indentation work normally. Only paste, drop and copy are blocked here.'}
              </p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {result && (
              <motion.div key={`${problem.slug}-${result.mode}-${result.status}-${result.passedTests}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card p-4 sm:p-5">
                <div className={cn('flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-3', STATUS_STYLES[result.status] || STATUS_STYLES.PENDING)}>
                  {result.status === 'ACCEPTED' ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                  <div className="min-w-0">
                    <p className="text-sm font-bold">
                      {result.mode === 'run' ? (kn ? 'ರನ್ ಫಲಿತಾಂಶ' : 'Run result') : (kn ? 'ಸಬ್ಮಿಷನ್ ಫಲಿತಾಂಶ' : 'Submission result')} · {STATUS_LABEL[result.status] || result.status}
                    </p>
                    <p className="text-[11px] opacity-80">{result.passedTests} / {result.totalTests} {kn ? 'ಪರೀಕ್ಷೆಗಳು ಪಾಸ್' : 'tests passed'}{result.mode === 'submit' ? ` · ${kn ? 'ಎಲ್ಲಾ ಪರೀಕ್ಷೆಗಳು' : 'all tests, including hidden'}` : ''}</p>
                  </div>
                </div>

                {result.compileOutput && (
                  <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap rounded-xl border border-purple/20 bg-purple/[0.06] p-3.5 font-mono text-[12px] leading-relaxed text-[#E4D9FF]">{result.compileOutput.slice(0, 2500)}</pre>
                )}
                {result.message && <p className="mt-2 text-xs font-semibold text-[#ff8da1]">{result.message}</p>}

                <div className="mt-3 space-y-2">
                  {result.results.map((r) => (
                    <div key={r.index} className={cn('rounded-xl border px-3.5 py-2.5', r.passed ? 'border-lime/15 bg-lime/[0.035]' : 'border-danger/20 bg-danger/[0.04]')}>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                        {r.passed ? <Check className="h-4 w-4 text-lime" /> : <XCircle className="h-4 w-4 text-[#ff8da1]" />}
                        <span className="text-frost">{r.hidden ? (kn ? `ಗುಪ್ತ ಪರೀಕ್ಷೆ ${r.index + 1}` : `Hidden test ${r.index + 1}`) : (kn ? `ಮಾದರಿ ಪರೀಕ್ಷೆ ${r.index + 1}` : `Sample test ${r.index + 1}`)}</span>
                        <span className={cn('font-mono text-[10px] font-semibold', r.passed ? 'text-lime' : 'text-[#ff8da1]')}>{STATUS_LABEL[r.status] || r.status}</span>
                        <span className="ml-auto inline-flex items-center gap-1 font-mono text-[10px] font-normal text-muted"><Clock className="h-3 w-3" /> {r.runtimeMs} ms</span>
                      </div>
                      {!r.hidden && (
                        <div className="mt-2 grid gap-2 sm:grid-cols-3">
                          <div>
                            <p className="text-[9px] font-bold uppercase tracking-wider text-muted/70">{kn ? 'ಇನ್‌ಪುಟ್' : 'Input'}</p>
                            <pre className="mt-0.5 max-h-28 overflow-auto whitespace-pre-wrap rounded-lg bg-black/25 px-2 py-1.5 font-mono text-[11.5px] text-[#D7E3EE]">{r.input || '(none)'}</pre>
                          </div>
                          <div>
                            <p className="text-[9px] font-bold uppercase tracking-wider text-muted/70">{kn ? 'ನಿರೀಕ್ಷಿತ' : 'Expected'}</p>
                            <pre className="mt-0.5 max-h-28 overflow-auto whitespace-pre-wrap rounded-lg bg-black/25 px-2 py-1.5 font-mono text-[11.5px] text-lime">{r.expected}</pre>
                          </div>
                          <div>
                            <p className="text-[9px] font-bold uppercase tracking-wider text-muted/70">{kn ? 'ನಿಮ್ಮ ಔಟ್‌ಪುಟ್' : 'Your output'}</p>
                            <pre className={cn('mt-0.5 max-h-28 overflow-auto whitespace-pre-wrap rounded-lg bg-black/25 px-2 py-1.5 font-mono text-[11.5px]', r.passed ? 'text-lime' : 'text-[#ff8da1]')}>{r.actual || '(no output)'}</pre>
                          </div>
                        </div>
                      )}
                      {!r.passed && r.stderr && <pre className="mt-2 max-h-24 overflow-auto whitespace-pre-wrap rounded-lg bg-black/25 px-2 py-1.5 font-mono text-[11px] text-[#ff8da1]">{r.stderr}</pre>}
                    </div>
                  ))}
                </div>

                {accepted && (
                  <div className="mt-4 rounded-2xl border border-lime/25 bg-gradient-to-r from-lime/[0.10] to-transparent p-4">
                    <div className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lime/20 text-lime"><Sparkles className="h-5 w-5" /></span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-lime">{kn ? 'ಎಲ್ಲಾ ಪರೀಕ್ಷೆಗಳು ಪಾಸ್! ಸವಾಲು ಪರಿಹಾರವಾಯಿತು.' : 'All tests passed — challenge solved!'}</p>
                        <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#D5E9C0]">
                          {allSolved
                            ? stagesDone
                              ? (kn ? 'ಎಲ್ಲಾ ಸವಾಲುಗಳು ಮತ್ತು ಹಂತಗಳು ಪೂರ್ಣ! ಈಗ ವಿಷಯ ಪೂರ್ಣಗೊಳಿಸಿ ಬಹುಮಾನ ಪಡೆಯಿರಿ.' : 'Every challenge and learning stage is complete. Claim your rewards to unlock the next topic.')
                              : (kn ? 'ಎಲ್ಲಾ ಸವಾಲುಗಳು ಪೂರ್ಣ. ವಿಷಯ ಪೂರ್ಣಗೊಳಿಸಲು ಉಳಿದ ಹಂತಗಳನ್ನು ಮುಗಿಸಿ.' : 'All challenges are solved. Finish the remaining learning stages to complete this topic.')
                            : (kn ? `ಇನ್ನೂ ${problems.length - solvedCount} ಸವಾಲು ಉಳಿದಿದೆ. ಮುಂದಿನದನ್ನು ಪರಿಹರಿಸಿ.` : `${problems.length - solvedCount} challenge${problems.length - solvedCount === 1 ? '' : 's'} left. Solve the next one to complete the topic.`)}
                        </p>
                        {(canClaim || (allSolved && onNext)) && (
                          <button type="button" onClick={allSolved && onNext ? onNext : onRequestComplete} disabled={completing} className="btn-primary btn-sm mt-3">
                            {completing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                            {allSolved && onNext ? nextLabel : (kn ? 'ಬಹುಮಾನ ಪಡೆದು ಮುಂದಿನ ವಿಷಯ ತೆರೆಯಿರಿ' : 'Claim rewards & unlock next topic')} <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {!canClaim && !stagesDone && !onNext && (
                          <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-amber/20 bg-amber/[0.07] px-2.5 py-1.5 text-[11px] font-semibold text-amber">
                            <AlertTriangle className="h-3.5 w-3.5" /> {kn ? 'ಹಂತ 1–4 ಪೂರ್ಣಗೊಳಿಸದೆ ವಿಷಯ ಪೂರ್ಣವಾಗುವುದಿಲ್ಲ.' : 'Completing the topic still needs Stages 1–4 marked complete.'}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {result.mode === 'submit' && (result as SubmitResult).flagged && (
                  <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-amber/20 bg-amber/[0.07] px-2.5 py-1.5 text-[11px] font-semibold text-amber">
                    <AlertTriangle className="h-3.5 w-3.5" /> {kn ? 'ಈ ಪ್ರಯತ್ನದಲ್ಲಿ ಪೇಸ್ಟ್/ಬಲ್ಕ್ ಸೇರಿಸುವಿಕೆ ಗುರುತಾಗಿದೆ. ಅದನ್ನು ದಾಖಲಿಸಲಾಗಿದೆ.' : 'Paste or bulk insertion was detected and recorded on this submission. Solutions must be typed by hand.'}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom call to action */}
          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-xs text-muted">
              <ListChecks className="h-4 w-4 text-cyan" />
              <span>
                {kn ? 'ಸವಾಲುಗಳು' : 'Challenges'}: <span className="font-bold text-frost">{solvedCount}/{problems.length}</span>
                {' · '}
                {kn ? 'ಹಂತಗಳು' : 'Stages'}: <span className="font-bold text-frost">{stagesDone ? '4/4' : 'in progress'}</span>
              </span>
            </div>
            {completed ? (
              <span className="chip-lime"><Check className="h-3 w-3" /> {kn ? 'ವಿಷಯ ಪೂರ್ಣಗೊಂಡಿದೆ' : 'Topic completed'}</span>
            ) : allSolved && onNext ? (
              <button type="button" onClick={onNext} className="btn-primary btn-sm">{nextLabel} <ChevronRight className="h-3.5 w-3.5" /></button>
            ) : canClaim ? (
              <button type="button" onClick={onRequestComplete} disabled={completing} className="btn-primary btn-sm">
                {completing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                {kn ? 'ವಿಷಯ ಪೂರ್ಣಗೊಳಿಸಿ' : 'Complete topic & claim rewards'}
              </button>
            ) : (
              <p className="text-[11px] text-muted/80">
                {kn ? 'ಎಲ್ಲಾ ಸವಾಲುಗಳು ಮತ್ತು ಹಂತ 1–4 ಪೂರ್ಣವಾದ ನಂತರ ಈ ಬಟನ್ ಸಕ್ರಿಯವಾಗುತ್ತದೆ.' : 'This unlocks after all challenges pass and Stages 1–4 are complete.'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Code2Icon() {
  return <span className="font-mono text-[10px] font-bold">&lt;/&gt;</span>;
}
