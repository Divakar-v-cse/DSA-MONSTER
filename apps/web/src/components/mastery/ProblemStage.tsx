'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle, ArrowRight, Check, CheckCircle2, ChevronLeft, ChevronRight, CircleDot, Clock, Code2, Eye, Lightbulb, ListChecks, Loader2, Lock, Play, Send, ShieldCheck, Sparkles, Target, Terminal, Trophy, XCircle, Zap,
} from 'lucide-react';
import { AssessmentEditor, type AssessmentEditorHandle, type BlockReason } from '@/components/tracks/AssessmentEditor';
import { useToast } from '@/components/Toast';
import { post } from '@/lib/api';
import { cn, DIFFICULTY_STYLES, formatNumber, renderStatement, STATUS_LABEL, STATUS_STYLES } from '@/lib/utils';
import type { ProblemView, StageKey, UiLang } from '@/lib/mastery';

type TestResult = { index: number; status: string; passed: boolean; runtimeMs?: number; hidden?: boolean; input?: string; expected?: string; actual?: string; stderr?: string };
type ProblemResult = {
  mode: 'run' | 'submit';
  status: string;
  passedTests: number;
  totalTests: number;
  results: TestResult[];
  compileOutput?: string | null;
  message?: string;
  accepted?: boolean;
  feedback?: { summary: string; error: string | null; tips: string[] } | null;
  xpAwarded?: number;
  logicSolved?: number;
  logicTotal?: number;
  canMastery?: boolean;
  flagged?: boolean;
  progress?: { logicPassed?: boolean; independentPassed?: boolean; logicPassedFlag?: boolean };
};

const draftKey = (slug: string) => `dsa:mastery:code:${slug}`;

export function ProblemStage({
  slug,
  kind,
  problems,
  lang,
  onDone,
}: {
  slug: string;
  kind: 'independent' | 'logic';
  problems: ProblemView[];
  lang: UiLang;
  onDone: (next?: StageKey) => void;
}) {
  const kn = lang === 'kn';
  const { toast } = useToast();
  const editorRef = useRef<AssessmentEditorHandle>(null);
  const [list, setList] = useState<ProblemView[]>(problems);
  const [activeSlug, setActiveSlug] = useState<string>(() => problems.find((p) => !p.solved)?.slug || problems[0]?.slug || '');
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, ProblemResult | null>>({});
  const [hintsShown, setHintsShown] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState<'run' | 'submit' | null>(null);
  const [integrityNotice, setIntegrityNotice] = useState<string | null>(null);

  useEffect(() => {
    setList(problems);
    if (!activeSlug || !problems.some((p) => p.slug === activeSlug)) {
      setActiveSlug(problems.find((p) => !p.solved)?.slug || problems[0]?.slug || '');
    }
  }, [problems]);

  const active = useMemo(() => list.find((p) => p.slug === activeSlug) || list[0], [list, activeSlug]);

  const getCode = useCallback(
    (p: ProblemView) => {
      if (codes[p.slug] !== undefined) return codes[p.slug];
      try {
        const saved = typeof window !== 'undefined' ? window.localStorage.getItem(draftKey(p.slug)) : null;
        if (saved !== null) return saved;
      } catch {}
      return p.starterCode || '';
    },
    [codes],
  );

  const code = active ? getCode(active) : '';
  const setCode = (value: string) => {
    if (!active) return;
    setCodes((c) => ({ ...c, [active.slug]: value }));
    try {
      window.localStorage.setItem(draftKey(active.slug), value);
    } catch {}
  };

  const run = async (mode: 'run' | 'submit') => {
    if (!active || busy) return;
    if (!code.trim()) {
      toast('error', kn ? 'ಮೊದಲು ಕೋಡ್ ಬರೆಯಿರಿ' : 'Write some code first');
      return;
    }
    setBusy(mode);
    setIntegrityNotice(null);
    try {
      const integrity = editorRef.current?.getIntegrity();
      const res = await post<ProblemResult>(`/mastery/topics/${slug}/problems/${active.slug}/${mode}`, { code, integrity });
      setResults((r) => ({ ...r, [active.slug]: res }));
      if (mode === 'submit') {
        if (res.accepted) {
          setList((l) => l.map((p) => (p.slug === active.slug ? { ...p, solved: true } : p)));
          toast('success', kn ? 'ಅಂಗೀಕೃತ!' : 'Accepted!', res.xpAwarded ? `+${res.xpAwarded} XP` : undefined);
          if (res.flagged) setIntegrityNotice(kn ? 'ಈ ಸಲ್ಲಿಕೆಯಲ್ಲಿ ಅಂಟಿಸುವ ಪ್ರಯತ್ನ ದಾಖಲಾಗಿದೆ.' : 'Paste attempts were blocked and recorded with this submission.');
        } else {
          toast('error', kn ? 'ಇನ್ನೂ ಸರಿಯಿಲ್ಲ' : 'Not accepted yet', STATUS_LABEL[res.status] || res.status);
        }
      }
    } catch (e: any) {
      toast('error', kn ? 'ಕಾರ್ಯಾಚರಣೆ ವಿಫಲ' : 'Request failed', e?.message || '');
    } finally {
      setBusy(null);
    }
  };

  const onBlocked = (reason: BlockReason) => {
    setIntegrityNotice(
      reason === 'copy'
        ? kn ? 'ಪರೀಕ್ಷಾ ಎಡಿಟರ್‌ನಲ್ಲಿ ನಕಲಿಸುವುದನ್ನು ನಿಷೇಧಿಸಲಾಗಿದೆ.' : 'Copying is disabled in the assessment editor.'
        : kn ? 'ಅಂಟಿಸುವುದನ್ನು ನಿಷೇಧಿಸಲಾಗಿದೆ — ಕೋಡ್ ಅನ್ನು ನೀವೇ ಟೈಪ್ ಮಾಡಬೇಕು.' : 'Paste is disabled — type the code yourself.',
    );
  };

  if (!active) {
    return <div className="card p-6 text-sm text-muted">{kn ? 'ಈ ಹಂತಕ್ಕೆ ಸಮಸ್ಯೆಗಳು ಇನ್ನೂ ಸೇರಿಸಿಲ್ಲ.' : 'No problems have been added to this stage yet.'}</div>;
  }

  const result = results[active.slug] || null;
  const solvedCount = list.filter((p) => p.solved).length;
  const allSolved = list.length > 0 && solvedCount === list.length;
  const hints = active.hints || [];
  const shown = hintsShown[active.slug] ?? 0;
  const statementText = kn && active.statementKn ? active.statementKn : active.statement;
  const title = kn && active.titleKn ? active.titleKn : active.title;

  return (
    <div className="space-y-4">
      {kind === 'logic' && (
        <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex flex-wrap items-center gap-2">
            {list.map((p, i) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => { setActiveSlug(p.slug); setIntegrityNotice(null); }}
                className={cn(
                  'flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition',
                  p.slug === active.slug ? 'border-lime/50 bg-lime/10 text-frost' : 'border-white/[0.08] bg-white/[0.02] text-muted hover:text-frost',
                )}
              >
                {p.solved ? <CheckCircle2 className="h-3.5 w-3.5 text-lime" /> : <CircleDot className="h-3.5 w-3.5" />}
                {kn ? `ಸಮಸ್ಯೆ ${i + 1}` : `Problem ${i + 1}`}
                <span className={cn('ml-1 rounded px-1 text-[10px] uppercase', DIFFICULTY_STYLES[p.difficulty])}>{p.difficulty}</span>
              </button>
            ))}
          </div>
          <span className="text-xs text-muted">{solvedCount}/{list.length} {kn ? 'ಪರಿಹರಿಸಲಾಗಿದೆ' : 'solved'}</span>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-5">
          <div className="card p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip border-lime/30 text-lime"><Target className="h-3 w-3" /> {kind === 'independent' ? (kn ? 'ಸ್ವತಂತ್ರ ಸವಾಲು' : 'Independent challenge') : kn ? 'ತರ್ಕ ಸಮಸ್ಯೆ' : 'Logic problem'}</span>
              <span className={cn('rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase', DIFFICULTY_STYLES[active.difficulty])}>{active.difficulty}</span>
              <span className="chip !px-2 !py-0.5 text-[10px]"><Zap className="h-3 w-3 text-lime" /> +{active.xpReward} XP</span>
              {active.solved && <span className="chip border-lime/30 text-lime"><CheckCircle2 className="h-3 w-3" /> {kn ? 'ಪರಿಹರಿಸಲಾಗಿದೆ' : 'Solved'}</span>}
            </div>
            <h3 className="mt-3 font-display text-xl font-bold leading-tight">{title}</h3>
            <div className="prose-statement mt-3 text-[15px] leading-relaxed text-frost/85" dangerouslySetInnerHTML={{ __html: renderStatement(statementText) }} />

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">{kn ? 'ಇನ್‌ಪುಟ್' : 'Input'}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-frost/85">{active.inputFormat}</p>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">{kn ? 'ಔಟ್‌ಪುಟ್' : 'Output'}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-frost/85">{active.outputFormat}</p>
              </div>
            </div>
            {active.constraints && (
              <p className="mt-2.5 text-xs leading-relaxed text-muted"><span className="font-semibold text-frost/70">{kn ? 'ನಿಯಮಗಳು: ' : 'Constraints: '}</span>{active.constraints}</p>
            )}

            <div className="mt-4 space-y-2.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted"><Eye className="h-3.5 w-3.5" /> {kn ? 'ಮಾದರಿ ಪರೀಕ್ಷೆಗಳು' : 'Sample test cases'}</p>
              {(active.examples || []).map((ex, i) => (
                <div key={i} className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <p className="mb-1 text-[10px] uppercase tracking-wider text-muted">{kn ? 'ಇನ್‌ಪುಟ್' : 'Input'}</p>
                    <pre className="min-h-[38px] overflow-x-auto rounded-lg border border-white/[0.07] bg-[#0A0F14] p-2.5 font-mono text-[12.5px] text-frost/90">{ex.input || '(empty)'}</pre>
                  </div>
                  <div>
                    <p className="mb-1 text-[10px] uppercase tracking-wider text-muted">{kn ? 'ಔಟ್‌ಪುಟ್' : 'Output'}</p>
                    <pre className="min-h-[38px] overflow-x-auto rounded-lg border border-white/[0.07] bg-[#0A0F14] p-2.5 font-mono text-[12.5px] text-lime/90">{ex.output}</pre>
                  </div>
                  {ex.explanation && <p className="text-xs leading-relaxed text-muted sm:col-span-2">{ex.explanation}</p>}
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300"><Lightbulb className="h-3.5 w-3.5" /> {kn ? 'ಸೂಚನೆಗಳು' : 'Hints'}</p>
                <span className="text-[11px] text-muted">{shown}/{hints.length}</span>
              </div>
              <div className="mt-2 space-y-1.5">
                {hints.slice(0, shown).map((h, i) => (
                  <p key={i} className="text-sm leading-relaxed text-frost/85"><span className="mr-1.5 text-amber-300">{i + 1}.</span>{h}</p>
                ))}
              </div>
              {shown < hints.length ? (
                <button type="button" onClick={() => setHintsShown((h) => ({ ...h, [active.slug]: shown + 1 }))} className="btn btn-ghost btn-sm mt-2.5">
                  <Lightbulb className="h-3.5 w-3.5" /> {shown === 0 ? (kn ? 'ಮೊದಲ ಸೂಚನೆ ತೋರಿಸಿ' : 'Show hint 1') : kn ? `ಮುಂದಿನ ಸೂಚನೆ (${shown + 1}/${hints.length})` : `Show next hint (${shown + 1}/${hints.length})`}
                </button>
              ) : (
                <p className="mt-2 text-xs text-muted">{kn ? 'ಎಲ್ಲಾ ಸೂಚನೆಗಳು ತೆರೆದಿವೆ. ಈಗ ನೀವೇ ತರ್ಕ ಬರೆಯಿರಿ.' : 'All hints are open. Now turn them into code yourself.'}</p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4 xl:col-span-7">
          <div className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] p-4">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-cyan" />
                <div>
                  <h3 className="text-sm font-semibold">{kn ? 'ನಿಮ್ಮ ಪರಿಹಾರ' : 'Your solution'}</h3>
                  <p className="text-xs text-muted">{kn ? 'Paste ನಿಷ್ಕ್ರಿಯ. ಸ್ವತಂತ್ರವಾಗಿ ಟೈಪ್ ಮಾಡಿ.' : 'Paste is disabled. Type it yourself — that is how you learn.'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => void run('run')} disabled={!!busy} className="btn btn-ghost btn-sm"><Play className="h-3.5 w-3.5" /> {busy === 'run' ? '…' : kn ? 'ನಮೂದುಗಳೊಂದಿಗೆ ಓಡಿಸಿ' : 'Run samples'}</button>
                <button type="button" onClick={() => void run('submit')} disabled={!!busy} className="btn-primary btn-sm">{busy === 'submit' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />} {kn ? 'ಸಲ್ಲಿಸಿ' : 'Submit'}</button>
              </div>
            </div>
            <div className="p-3">
              <AssessmentEditor ref={editorRef} language="python" value={code} onChange={setCode} onBlocked={onBlocked} height={380} />
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] px-4 py-3 text-[11px] text-muted">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{kn ? 'ಪ್ರತಿ ಸಲ್ಲಿಕೆಯೂ ನಿಜವಾದ ಸ್ಯಾಂಡ್‌ಬಾಕ್ಸ್‌ನಲ್ಲಿ ಚಾಲಿತವಾಗಿ ಎಲ್ಲಾ ಪರೀಕ್ಷೆಗಳಿಂದ ಮೌಲ್ಯಮಾಪನವಾಗುತ್ತದೆ.' : 'Every submission runs in the real sandbox judge and is graded on all hidden tests.'}</span>
            </div>
          </div>

          {integrityNotice && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-400/[0.06] p-3 text-sm text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> <span>{integrityNotice}</span>
            </div>
          )}

          <AnimatePresence mode="wait">
            {result && (
              <motion.div key={active.slug + result.mode + result.status + result.passedTests} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={cn('card p-5', result.passedTests === result.totalTests && result.status === 'ACCEPTED' ? 'border-lime/30' : 'border-white/[0.1]')}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {result.mode === 'submit' && result.accepted ? <Trophy className="h-5 w-5 text-lime" /> : result.status === 'ACCEPTED' ? <CheckCircle2 className="h-5 w-5 text-lime" /> : <XCircle className="h-5 w-5 text-amber-400" />}
                    <h3 className="font-display text-lg font-bold">
                      {result.mode === 'run'
                        ? result.status === 'ACCEPTED' ? kn ? 'ಎಲ್ಲಾ ಮಾದರಿಗಳು ಸರಿ!' : 'All samples passed!' : kn ? 'ಕೆಲವು ಮಾದರಿಗಳು ವಿಫಲ' : 'Some samples failed'
                        : result.accepted ? kn ? 'ಅಂಗೀಕೃತ — ಎಲ್ಲಾ ಪರೀಕ್ಷೆಗಳು ಉತ್ತೀರ್ಣ!' : 'Accepted — all tests passed!' : kn ? 'ಇನ್ನೂ ಅಂಗೀಕೃತವಲ್ಲ' : 'Not accepted yet'}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <span className={cn('rounded-md px-2 py-0.5 font-semibold', STATUS_STYLES[result.status] || 'bg-white/5')}>{STATUS_LABEL[result.status] || result.status}</span>
                    <span>{result.passedTests}/{result.totalTests} {kn ? 'ಪರೀಕ್ಷೆಗಳು' : 'tests'}</span>
                  </div>
                </div>
                {result.message && <p className="mt-1.5 text-sm text-muted">{result.message}</p>}

                {result.accepted && result.mode === 'submit' && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    {!!result.xpAwarded && <span className="chip border-lime/30 text-lime"><Zap className="h-3 w-3" /> +{result.xpAwarded} XP</span>}
                    {typeof result.logicSolved === 'number' && kind === 'logic' && <span className="chip"><ListChecks className="h-3 w-3" /> {kn ? 'ತರ್ಕ ಸಮಸ್ಯೆಗಳು' : 'Logic problems'} {result.logicSolved}/{result.logicTotal}</span>}
                    {result.flagged && <span className="chip border-amber-400/30 text-amber-300"><AlertTriangle className="h-3 w-3" /> {kn ? 'ಅಂಟಿಸುವ ಪ್ರಯತ್ನ ದಾಖಲಾಗಿದೆ' : 'Paste attempt recorded'}</span>}
                  </div>
                )}

                <div className="mt-4 space-y-2">
                  {result.results.map((r) => (
                    <div key={r.index} className={cn('rounded-xl border p-3 text-sm', r.passed ? 'border-lime/20 bg-lime/[0.04]' : 'border-danger/25 bg-danger/[0.05]')}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-medium">
                          {r.passed ? <Check className="h-4 w-4 text-lime" /> : <XCircle className="h-4 w-4 text-danger" />}
                          {r.hidden ? (kn ? `ಗುಪ್ತ ಪರೀಕ್ಷೆ ${r.index + 1}` : `Hidden test ${r.index + 1}`) : kn ? `ಮಾದರಿ ${r.index + 1}` : `Sample ${r.index + 1}`}
                        </span>
                        <span className="text-[11px] text-muted">{STATUS_LABEL[r.status] || r.status}{typeof r.runtimeMs === 'number' ? ` · ${r.runtimeMs} ms` : ''}</span>
                      </div>
                      {!r.hidden && !r.passed && (
                        <div className="mt-2 grid gap-2 sm:grid-cols-3">
                          <div><p className="mb-1 text-[10px] uppercase tracking-wider text-muted">Input</p><pre className="overflow-x-auto rounded-lg bg-black/30 p-2 font-mono text-[12px]">{r.input || '(empty)'}</pre></div>
                          <div><p className="mb-1 text-[10px] uppercase tracking-wider text-muted">Expected</p><pre className="overflow-x-auto rounded-lg bg-black/30 p-2 font-mono text-[12px] text-lime/90">{r.expected}</pre></div>
                          <div><p className="mb-1 text-[10px] uppercase tracking-wider text-muted">Your output</p><pre className="overflow-x-auto rounded-lg bg-black/30 p-2 font-mono text-[12px] text-red-200">{r.actual || (r.stderr ? '' : '(no output)')}</pre></div>
                        </div>
                      )}
                      {r.stderr && !r.passed && <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-lg border border-danger/20 bg-black/30 p-2 font-mono text-[12px] text-red-200">{r.stderr}</pre>}
                    </div>
                  ))}
                </div>

                {result.compileOutput && <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap rounded-xl border border-danger/25 bg-danger/[0.06] p-3 font-mono text-[12.5px] text-red-200">{result.compileOutput}</pre>}

                {result.mode === 'submit' && result.feedback && (
                  <div className="mt-4 rounded-xl border border-amber-400/25 bg-amber-400/[0.05] p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300"><Lightbulb className="h-3.5 w-3.5" /> {kn ? 'ಏಕೆ ವಿಫಲವಾಯಿತು?' : 'Why it failed & what to check'}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-frost/85">{result.feedback.summary}</p>
                    {result.feedback.error && <pre className="mt-2 max-h-32 overflow-auto whitespace-pre-wrap rounded-lg bg-black/30 p-2 font-mono text-[12px] text-red-200">{result.feedback.error}</pre>}
                    {result.feedback.tips?.length > 0 && (
                      <ul className="mt-2 space-y-1 text-sm text-frost/80">
                        {result.feedback.tips.map((t, i) => <li key={i} className="flex gap-2"><span className="text-amber-300">•</span><span>{t}</span></li>)}
                      </ul>
                    )}
                  </div>
                )}

                {result.mode === 'submit' && result.accepted && kind === 'independent' && (
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button type="button" onClick={() => onDone('logic')} className="btn-primary">{kn ? 'ಮುಂದೆ: ತರ್ಕ ಸಮಸ್ಯೆಗಳು' : 'Next: Logic building problems'} <ArrowRight className="h-4 w-4" /></button>
                    <span className="text-xs text-muted">{kn ? 'ಈಗ ನೀವೇ ಸ್ವತಂತ್ರವಾಗಿ ಪರಿಹರಿಸಿದ್ದೀರಿ!' : 'You solved that on your own — now apply it to new problems.'}</span>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {kind === 'logic' && allSolved && (
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-lime/30 bg-lime/[0.06] p-4">
              <Sparkles className="h-5 w-5 text-lime" />
              <div className="min-w-0 flex-1">
                <p className="font-display font-bold text-lime">{kn ? 'ಎಲ್ಲಾ ತರ್ಕ ಸಮಸ್ಯೆಗಳು ಪರಿಹಾರ!' : 'All logic problems solved!'}</p>
                <p className="text-xs text-muted">{kn ? 'ಈಗ ನಿಮ್ಮ ಪ್ರಾವೀಣ್ಯವನ್ನು ಪರೀಕ್ಷೆಯಲ್ಲಿ ಸಾಬೀತು ಮಾಡಿ.' : 'Now prove your mastery in the topic test.'}</p>
              </div>
              <button type="button" onClick={() => onDone('mastery')} className="btn-primary btn-sm">{kn ? 'ಮುಂದೆ: ಪ್ರಾವೀಣ್ಯ ಪರೀಕ್ಷೆ' : 'Next: Mastery test'} <ArrowRight className="h-3.5 w-3.5" /></button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
