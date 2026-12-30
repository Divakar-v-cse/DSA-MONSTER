'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle, ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, Clock, Code2, Lightbulb, ListChecks, Loader2, Pause, Play, RotateCcw, Send, SkipBack, SkipForward, Terminal, Timer, XCircle, Zap,
} from 'lucide-react';
import { DsaBoard } from '@/components/arena/DsaBoard';
import { useToast } from '@/components/Toast';
import { get, post } from '@/lib/api';
import { cn, DIFFICULTY_STYLES } from '@/lib/utils';
import { detectVisual } from '@/lib/visualize';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-sm text-muted"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading editor…</div>,
});

const LANGS: { key: string; label: string; monaco: string }[] = [
  { key: 'python', label: 'Python 3', monaco: 'python' },
  { key: 'javascript', label: 'JavaScript', monaco: 'javascript' },
  { key: 'c', label: 'C', monaco: 'c' },
  { key: 'cpp', label: 'C++', monaco: 'cpp' },
  { key: 'java', label: 'Java', monaco: 'java' },
];

type TraceStep = { i: number; event: 'call' | 'line' | 'return'; line: number; func: string; stack: string[]; locals: Record<string, any>; ret?: any };
type Trace = ({ available: true; status: string; stdout: string; stderr: string; steps: TraceStep[]; truncated: boolean; runtimeMs: number; error: { type: string; message: string; line: number | null } | null }) | { available: false; reason: string; message: string };

type RunResult = {
  status: string;
  passedTests: number;
  totalTests: number;
  results: { index: number; status: string; passed: boolean; runtimeMs: number; input: string; expected: string; actual: string; stderr: string }[];
  compileOutput: string | null;
  trace: Trace;
  traceInput: string;
};
type SubmitResult = {
  accepted: boolean;
  status: string;
  passedTests: number;
  totalTests: number;
  results: { index: number; hidden: boolean; status: string; passed: boolean; runtimeMs?: number; input?: string; expected?: string; actual?: string; stderr?: string }[];
  compileOutput: string | null;
  firstFailed: { index: number; hidden: boolean; input?: string; expected?: string; actual?: string; stderr?: string; status: string } | null;
  trace: Trace;
  xpAwarded: number;
};
type Problem = {
  slug: string; title: string; titleKn: string | null; level: number; difficulty: string; tags: string[];
  statement: string; constraints: string; examples: { input: string; output: string; explanation?: string }[];
  hints: string[]; starterCode: Record<string, string>; timeLimitMs: number; testsCount: number; solved: boolean;
  complexity?: string | null; explanation?: string | null; visualizer?: string | null;
  history: { id: string; language: string; status: string; passedTests: number; totalTests: number; runtimeMs: number | null; createdAt: string }[];
};

const fmtVal = (v: any): string => {
  if (v === null || v === undefined) return String(v);
  if (Array.isArray(v)) return `[${v.map((x) => (typeof x === 'string' ? JSON.stringify(x) : fmtVal(x))).join(', ')}]`;
  if (typeof v === 'object') return JSON.stringify(v);
  return String(v);
};
const isPrimitive = (v: any) => v === null || ['number', 'string', 'boolean'].includes(typeof v);

export function ArenaWorkspace({ problem: initial }: { problem: Problem }) {
  const { toast } = useToast();
  const [problem, setProblem] = useState(initial);
  const [lang, setLang] = useState('python');
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [hintsShown, setHintsShown] = useState(0);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runRes, setRunRes] = useState<RunResult | null>(null);
  const [subRes, setSubRes] = useState<SubmitResult | null>(null);
  const [rightTab, setRightTab] = useState<'visual' | 'tests' | 'history'>('visual');
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(520);

  const meta = LANGS.find((l) => l.key === lang)!;
  const code = codes[lang] ?? problem.starterCode[lang] ?? problem.starterCode.python ?? '';
  const setCode = (v: string) => {
    setCodes((c) => ({ ...c, [lang]: v }));
    try { window.localStorage.setItem(`dsa:arena:${problem.slug}:${lang}`, v); } catch {}
  };
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(`dsa:arena:${problem.slug}:${lang}`);
      if (saved !== null) setCodes((c) => ({ ...c, [lang]: saved }));
    } catch {}
  }, [problem.slug, lang]);

  const trace: Trace | null = (subRes?.trace || runRes?.trace || null) as Trace | null;
  const steps = trace && trace.available ? trace.steps : [];
  const step = steps[Math.min(stepIdx, steps.length - 1)] || null;
  const atEnd = steps.length > 0 && stepIdx >= steps.length - 1;
  const terminalError = trace && trace.available ? trace.error : null;

  // Stop playback at the end. The animation never loops past an error or a failing run.
  useEffect(() => {
    if (!playing) return;
    if (stepIdx >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setStepIdx((i) => Math.min(i + 1, steps.length - 1)), speed);
    return () => window.clearTimeout(t);
  }, [playing, stepIdx, steps.length, speed]);

  const resetPlayer = useCallback(() => { setPlaying(false); setStepIdx(0); }, []);

  const run = async () => {
    if (running || submitting) return;
    if (!code.trim()) { toast('error', 'Write some code first'); return; }
    setRunning(true);
    setSubRes(null);
    setPlaying(false);
    try {
      const res = await post<RunResult>(`/arena/problems/${problem.slug}/run`, { language: lang, sourceCode: code });
      setRunRes(res);
      setStepIdx(0);
      setRightTab('visual');
      setPlaying(res.trace?.available === true && res.status === 'OK');
    } catch (e: any) {
      toast('error', 'Run failed', e?.message || '');
    } finally {
      setRunning(false);
    }
  };

  const submit = async () => {
    if (running || submitting) return;
    if (!code.trim()) { toast('error', 'Write some code first'); return; }
    setSubmitting(true);
    setPlaying(false);
    try {
      const res = await post<SubmitResult>(`/arena/problems/${problem.slug}/submit`, { language: lang, sourceCode: code });
      setSubRes(res);
      setRunRes(null);
      setStepIdx(0);
      setRightTab('tests');
      if (res.accepted) {
        toast('success', 'Accepted!', res.xpAwarded ? `+${res.xpAwarded} XP` : 'All tests passed');
        setProblem((p) => ({ ...p, solved: true }));
      } else {
        toast('error', 'Not accepted yet', `${res.passedTests}/${res.totalTests} tests passed`);
      }
      get<Problem>(`/arena/problems/${problem.slug}`).then((fresh) => setProblem((p) => ({ ...p, history: fresh.history, solved: fresh.solved }))).catch(() => {});
    } catch (e: any) {
      toast('error', 'Submit failed', e?.message || '');
    } finally {
      setSubmitting(false);
    }
  };

  const resetCode = () => { setCodes((c) => ({ ...c, [lang]: problem.starterCode[lang] ?? '' })); setRunRes(null); setSubRes(null); resetPlayer(); };

  // What the visualizer says about the last execution.
  const verdict = subRes
    ? subRes.accepted
      ? { tone: 'ok', title: 'Accepted — all tests passed', text: `${subRes.passedTests}/${subRes.totalTests} tests passed including hidden tests.` }
      : { tone: 'bad', title: 'Submission failed — visualization stopped', text: subRes.firstFailed?.hidden ? `Hidden test ${subRes.firstFailed.index + 1} failed. Your program ran without crashing but produced a wrong answer.` : `Expected "${subRes.firstFailed?.expected ?? ''}" but your program printed "${(subRes.firstFailed?.actual ?? '').trim()}".` }
    : runRes
      ? runRes.status === 'ACCEPTED'
        ? { tone: 'ok', title: 'Sample passed', text: 'Output matches the expected output. Submit to run the hidden tests.' }
        : runRes.status === 'OK'
          ? { tone: 'warn', title: 'Wrong answer — animation stopped', text: `Expected "${runRes.results[0]?.expected ?? ''}" but your program printed "${(runRes.results[0]?.actual ?? '').trim() || '(nothing)'}". Fix the logic and run again.` }
          : { tone: 'bad', title: `Execution failed — ${runRes.status}`, text: 'The trace stops at the line that failed.' }
      : null;

  const toneClass = (tone: string) => (tone === 'ok' ? 'border-lime/30 bg-lime/[0.06] text-lime' : tone === 'warn' ? 'border-amber/30 bg-amber/[0.06] text-amber' : 'border-danger/30 bg-danger/[0.06] text-red-200');
  const codeLines = code.split('\n');

  return (
    <div className="grid gap-4 xl:grid-cols-12">
      {/* ---------------- LEFT: problem ---------------- */}
      <div className="space-y-4 xl:col-span-3">
        <div className="card p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="chip"><ListChecks className="h-3 w-3" /> Level {problem.level}</span>
            <span className={cn('rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase', DIFFICULTY_STYLES[problem.difficulty as 'EASY'] || 'bg-white/5')}>{problem.difficulty}</span>
            {problem.solved && <span className="chip-lime"><CheckCircle2 className="h-3 w-3" /> Solved</span>}
          </div>
          <h1 className="mt-2.5 font-display text-xl font-bold leading-tight">{problem.title}</h1>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {problem.tags.map((t) => <span key={t} className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10.5px] text-frost/75">{t}</span>)}
          </div>
          <p className="mt-3 whitespace-pre-line text-[14.5px] leading-relaxed text-frost/88">{problem.statement}</p>
          <p className="mt-3 whitespace-pre-line rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-xs leading-relaxed text-muted"><b className="text-frost/70">Constraints: </b>{problem.constraints}</p>
          {problem.complexity && <p className="mt-2 rounded-xl border border-cyan/15 bg-cyan/[0.04] p-3 text-xs leading-relaxed text-[#BFE9E2]"><b className="text-cyan">Complexity: </b>{problem.complexity}</p>}
          {problem.explanation && <div className="mt-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"><p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Learning explanation</p><p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-frost/85">{problem.explanation}</p></div>}
          <div className="mt-3 space-y-2">
            {problem.examples.map((ex, i) => (
              <div key={i} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Example {i + 1}</p>
                <pre className="mt-1 overflow-x-auto font-mono text-[12px] text-frost/85"><span className="text-muted">Input:</span>{'\n'}{ex.input}</pre>
                <pre className="mt-1 overflow-x-auto font-mono text-[12px] text-lime/90"><span className="text-muted">Output:{'\n'}</span>{ex.output}</pre>
                {ex.explanation && <p className="mt-1.5 text-xs leading-relaxed text-muted">{ex.explanation}</p>}
              </div>
            ))}
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber"><Lightbulb className="h-3.5 w-3.5" /> Progressive hints</p>
            <span className="text-[11px] text-muted">{hintsShown}/{problem.hints.length}</span>
          </div>
          <div className="mt-2 space-y-1.5">
            {problem.hints.slice(0, hintsShown).map((h, i) => <p key={i} className="text-sm leading-relaxed text-frost/85"><span className="mr-1.5 text-amber">{i + 1}.</span>{h}</p>)}
          </div>
          {hintsShown < problem.hints.length ? (
            <button type="button" onClick={() => setHintsShown((n) => n + 1)} className="btn btn-ghost btn-sm mt-2.5"><Lightbulb className="h-3.5 w-3.5" /> Show hint {hintsShown + 1}</button>
          ) : <p className="mt-2 text-xs text-muted">All hints are open. Now write the code yourself.</p>}
        </div>
      </div>

      {/* ---------------- CENTER: editor ---------------- */}
      <div className="space-y-4 xl:col-span-5">
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] p-3">
            <div className="flex items-center gap-1.5">
              {LANGS.map((l) => (
                <button key={l.key} type="button" onClick={() => { setLang(l.key); resetPlayer(); }} className={cn('rounded-lg px-2.5 py-1.5 text-[11.5px] font-semibold transition', lang === l.key ? 'bg-lime text-[#07090D]' : 'text-muted hover:bg-white/[0.04] hover:text-frost')}>{l.label}</button>
              ))}
            </div>
          </div>
          <div className="bg-[#0A0F14]">
            <MonacoEditor
              height={392}
              language={meta.monaco}
              theme="dsa-monster"
              beforeMount={(monaco: any) => { monaco.editor.defineTheme('dsa-monster', { base: 'vs-dark', inherit: true, rules: [{ token: 'comment', foreground: '6B7A8F', fontStyle: 'italic' }, { token: 'keyword', foreground: 'B6FF3B' }, { token: 'string', foreground: 'F2C94C' }, { token: 'number', foreground: '5CE1E6' }, { token: 'type', foreground: '5CE1E6' }], colors: { 'editor.background': '#0A0F14', 'editor.lineHighlightBackground': '#141C24', 'editorLineNumber.foreground': '#4B5866', 'editorGutter.background': '#0A0F14' } }); }}
              value={code}
              onChange={(v) => setCode(v ?? '')}
              options={{ fontSize: 13.5, fontFamily: "'JetBrains Mono', ui-monospace, monospace", minimap: { enabled: false }, scrollBeyondLastLine: false, padding: { top: 10, bottom: 10 }, lineNumbersMinChars: 3, tabSize: lang === 'python' ? 4 : 4, automaticLayout: true, wordWrap: 'on', scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 } }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] p-3">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => void run()} disabled={running || submitting} className="btn-primary btn-sm">{running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />} Run</button>
              <button type="button" onClick={() => void submit()} disabled={running || submitting} className="btn btn-ghost btn-sm">{submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />} Submit</button>
              <button type="button" onClick={resetCode} className="btn btn-ghost btn-sm"><RotateCcw className="h-3.5 w-3.5" /> Reset</button>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-muted"><Timer className="h-3.5 w-3.5" /> {problem.timeLimitMs} ms · {problem.testsCount} tests</span>
          </div>
        </div>

        <div className="card p-3.5">
          <div className="flex items-center gap-2"><Terminal className="h-4 w-4 text-cyan" /><p className="text-xs font-semibold uppercase tracking-wider text-muted">Output console</p></div>
          {!runRes && !subRes && <p className="mt-2 text-sm text-muted">Press <b className="text-frost/80">Run</b> to execute on the sample tests and watch the live visualization, or <b className="text-frost/80">Submit</b> to run all hidden tests.</p>}
          {runRes && (
            <div className="mt-2 space-y-2">
              <div className={cn('rounded-xl border p-2.5 text-xs', runRes.status === 'ACCEPTED' ? 'border-lime/25 text-lime' : runRes.status === 'OK' ? 'border-amber/25 text-amber' : 'border-danger/25 text-red-200')}>
                {runRes.passedTests}/{runRes.totalTests} sample tests · {runRes.status} · input: <code className="font-mono">{JSON.stringify(runRes.traceInput)}</code>
              </div>
              <pre className="max-h-40 overflow-auto whitespace-pre-wrap rounded-xl border border-white/[0.07] bg-[#0A0F14] p-3 font-mono text-[12.5px] text-frost/90">{runRes.results[0]?.actual || (runRes.results[0]?.stderr ? '' : '(no output)')}</pre>
              {runRes.compileOutput && <pre className="max-h-44 overflow-auto whitespace-pre-wrap rounded-xl border border-danger/25 bg-danger/[0.06] p-3 font-mono text-[12px] text-red-200">{runRes.compileOutput}</pre>}
              {runRes.results[0]?.stderr && <pre className="max-h-40 overflow-auto whitespace-pre-wrap rounded-xl border border-danger/25 bg-danger/[0.06] p-3 font-mono text-[12px] text-red-200">{runRes.results[0].stderr}</pre>}
            </div>
          )}
        </div>
      </div>

      {/* ---------------- RIGHT: visualizer ---------------- */}
      <div className="space-y-4 xl:col-span-4">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] px-3 py-2">
            <div className="flex gap-1">
              {(['visual', 'tests', 'history'] as const).map((t) => (
                <button key={t} type="button" onClick={() => setRightTab(t)} className={cn('rounded-lg px-2.5 py-1.5 text-[11.5px] font-semibold capitalize transition', rightTab === t ? 'bg-white/10 text-frost' : 'text-muted hover:text-frost')}>{t === 'visual' ? 'Live visualization' : t === 'tests' ? 'Test results' : 'History'}</button>
              ))}
            </div>
          </div>

          {rightTab === 'visual' && (
            <div className="space-y-3 p-3.5">
              {!trace && <p className="text-sm text-muted">Run your code to see how it executes: every line, every variable change, step by step.</p>}
              {trace && trace.available === false && (
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm leading-relaxed text-frost/80">
                  <p className="flex items-center gap-1.5 font-semibold text-frost"><AlertTriangle className="h-4 w-4 text-amber" /> Visualization unavailable for this execution</p>
                  <p className="mt-1.5 text-xs text-muted">{trace.message}</p>
                </div>
              )}
              {trace && trace.available && (
                <>
                  {verdict && (
                    <div className={cn('rounded-xl border p-2.5 text-xs leading-relaxed', toneClass(verdict.tone))}>
                      <p className="font-semibold">{verdict.title}</p>
                      <p className="mt-0.5 opacity-90">{verdict.text}</p>
                    </div>
                  )}
                  {terminalError && (
                    <div className="rounded-xl border border-danger/35 bg-danger/[0.08] p-3 text-sm text-red-200">
                      <p className="flex items-center gap-1.5 font-semibold"><XCircle className="h-4 w-4" /> {terminalError.type} at line {terminalError.line ?? '?'}</p>
                      <p className="mt-1 font-mono text-[12px]">{terminalError.message}</p>
                      <p className="mt-1.5 text-xs text-red-200/80">The program crashed here, so the execution stops at this step. Fix this line and run again.</p>
                    </div>
                  )}

                  {/* execution controls */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button type="button" onClick={() => { setPlaying(false); setStepIdx(0); }} className="btn btn-ghost btn-sm !px-2" title="Reset"><SkipBack className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => { setPlaying(false); setStepIdx((i) => Math.max(0, i - 1)); }} disabled={stepIdx === 0} className="btn btn-ghost btn-sm !px-2" title="Previous step"><ChevronLeft className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => setPlaying((p) => !p)} disabled={atEnd && !playing} className="btn-primary btn-sm">{playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />} {playing ? 'Pause' : 'Play'}</button>
                    <button type="button" onClick={() => { setPlaying(false); setStepIdx((i) => Math.min(steps.length - 1, i + 1)); }} disabled={atEnd} className="btn btn-ghost btn-sm !px-2" title="Next step"><ChevronRight className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => { setPlaying(false); setStepIdx(steps.length - 1); setPlaying(false); }} className="btn btn-ghost btn-sm !px-2" title="Jump to end"><SkipForward className="h-3.5 w-3.5" /></button>
                    <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="ml-auto rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5 text-[11px] text-frost/80" aria-label="Execution speed">
                      <option value={900}>Slow</option><option value={520}>Normal</option><option value={240}>Fast</option><option value={80}>Turbo</option>
                    </select>
                  </div>
                  <div className="h-1 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full rounded-full bg-lime transition-all" style={{ width: `${steps.length ? ((stepIdx + 1) / steps.length) * 100 : 0}%` }} /></div>

                  {/* step info */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-2"><p className="text-[10px] uppercase tracking-wider text-muted">Step</p><p className="font-mono text-sm font-semibold">{steps.length ? stepIdx + 1 : 0}/{steps.length}</p></div>
                    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-2"><p className="text-[10px] uppercase tracking-wider text-muted">Line</p><p className="font-mono text-sm font-semibold text-cyan">{step?.line ? step.line : '—'}</p></div>
                    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-2"><p className="text-[10px] uppercase tracking-wider text-muted">Event</p><p className="font-mono text-sm font-semibold text-purple">{step?.event ?? '—'}{step?.event === 'return' && step.ret !== undefined ? ` → ${fmtVal(step.ret)}` : ''}</p></div>
                  </div>

                  {/* structure recognised from the real locals of this step */}
                  <DsaBoard visual={detectVisual(step)} />

                  {/* code with highlighted line */}
                  <div className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#0A0F14]">
                    <div className="max-h-[190px] overflow-auto py-1.5 font-mono text-[12px] leading-[1.55]">
                      {codeLines.map((ln, i) => {
                        const lineNo = i + 1;
                        const active = step?.line === lineNo;
                        const errLine = terminalError?.line === lineNo && (atEnd || playing === false && stepIdx === steps.length - 1);
                        return (
                          <div key={i} className={cn('flex gap-2 px-2.5', active && 'bg-lime/15 text-frost', errLine && !active && 'bg-danger/15 text-red-200')}>
                            <span className={cn('w-6 shrink-0 select-none text-right', active ? 'text-lime' : errLine ? 'text-danger' : 'text-muted/60')}>{lineNo}</span>
                            <span className="whitespace-pre">{ln || ' '}</span>
                            {active && <span className="ml-auto shrink-0 text-[10px] font-sans text-lime">◀ now</span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* variables */}
                  <div>
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted">Variables (live)</p>
                    {step && Object.keys(step.locals || {}).length > 0 ? (
                      <div className="space-y-1.5">
                        {Object.entries(step.locals).map(([k, v]) => (
                          <div key={k} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[12px] font-semibold text-cyan">{k}</span>
                              {isPrimitive(v) && <span className="rounded-md bg-white/[0.05] px-1.5 py-0.5 font-mono text-[11.5px] text-frost">{typeof v === 'string' ? `"${v}"` : String(v)}</span>}
                            </div>
                            {Array.isArray(v) && (
                              <div className="mt-1.5 flex flex-wrap gap-1">
                                {v.map((item, idx) => (
                                  <span key={idx} className="flex min-w-[26px] flex-col items-center rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-1">
                                    <span className="font-mono text-[11.5px] text-frost">{typeof item === 'string' ? `"${item}"` : fmtVal(item)}</span>
                                    <span className="text-[9px] text-muted">{idx}</span>
                                  </span>
                                ))}
                              </div>
                            )}
                            {typeof v === 'object' && v !== null && !Array.isArray(v) && <pre className="mt-1 overflow-x-auto font-mono text-[11.5px] text-frost/80">{fmtVal(v)}</pre>}
                          </div>
                        ))}
                      </div>
                    ) : <p className="text-xs text-muted">No variables in scope at this step.</p>}
                  </div>

                  {/* call stack */}
                  <div>
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted">Call stack</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(step?.stack || []).map((f, i) => (
                        <span key={i} className={cn('rounded-lg border px-2 py-1 font-mono text-[11px]', i === (step?.stack.length ?? 0) - 1 ? 'border-purple/40 bg-purple/10 text-purple' : 'border-white/10 bg-white/[0.03] text-frost/70')}>{f}()</span>
                      ))}
                    </div>
                    {trace.truncated && <p className="mt-1.5 text-[11px] text-amber">Trace reached the step limit — later steps are not recorded.</p>}
                  </div>

                  <div>
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted">Program output so far (final stdout)</p>
                    <pre className="max-h-24 overflow-auto whitespace-pre-wrap rounded-xl border border-white/[0.07] bg-[#0A0F14] p-2.5 font-mono text-[12px] text-lime/90">{trace.stdout || '(no output)'}</pre>
                  </div>
                </>
              )}
            </div>
          )}

          {rightTab === 'tests' && (
            <div className="space-y-2 p-3.5">
              {!subRes && <p className="text-sm text-muted">Submit your solution to see all test results. Hidden tests only report pass/fail.</p>}
              {subRes && (
                <>
                  <div className={cn('rounded-xl border p-2.5 text-xs', subRes.accepted ? 'border-lime/30 text-lime' : 'border-amber/30 text-amber')}>
                    {subRes.accepted ? `Accepted — ${subRes.passedTests}/${subRes.totalTests} tests passed` : `Failed — ${subRes.passedTests}/${subRes.totalTests} tests passed`}
                  </div>
                  {subRes.results.map((r) => (
                    <div key={r.index} className={cn('rounded-xl border p-2.5 text-xs', r.passed ? 'border-lime/20 bg-lime/[0.04]' : 'border-danger/25 bg-danger/[0.05]')}>
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{r.hidden ? `Hidden test ${r.index + 1}` : `Sample ${r.index + 1}`}</span>
                        <span className={r.passed ? 'text-lime' : 'text-red-200'}>{r.passed ? 'Passed' : r.status}</span>
                      </div>
                      {!r.hidden && !r.passed && (
                        <div className="mt-1.5 space-y-1 font-mono text-[11.5px]">
                          <p><span className="text-muted">Input: </span>{r.input}</p>
                          <p><span className="text-muted">Expected: </span><span className="text-lime/90">{r.expected}</span></p>
                          <p><span className="text-muted">Your output: </span><span className="text-red-200">{r.actual || '(none)'}</span></p>
                        </div>
                      )}
                    </div>
                  ))}
                  {subRes.compileOutput && <pre className="max-h-36 overflow-auto whitespace-pre-wrap rounded-xl border border-danger/25 bg-danger/[0.06] p-2.5 font-mono text-[11.5px] text-red-200">{subRes.compileOutput}</pre>}
                </>
              )}
            </div>
          )}

          {rightTab === 'history' && (
            <div className="space-y-1.5 p-3.5">
              {problem.history.length === 0 && <p className="text-sm text-muted">No submissions yet for this problem.</p>}
              {problem.history.map((h) => (
                <div key={h.id} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-xs">
                  <span className="font-mono uppercase text-muted">{h.language}</span>
                  <span className={cn('font-semibold', h.status === 'ACCEPTED' ? 'text-lime' : 'text-amber')}>{h.status.replace(/_/g, ' ')}</span>
                  <span className="text-muted">{h.passedTests}/{h.totalTests}</span>
                  <span className="text-muted">{new Date(h.createdAt).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <AnimatePresence>
          {subRes && !subRes.accepted && subRes.trace?.available && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="card border-amber/25 p-3.5 text-xs leading-relaxed text-frost/80">
              <p className="flex items-center gap-1.5 font-semibold text-amber"><AlertTriangle className="h-4 w-4" /> Where your logic went wrong</p>
              <p className="mt-1">{subRes.firstFailed?.hidden ? 'Your code passes the visible sample(s) but fails a hidden test. Open “Live visualization”, step through your code with the sample input and check edge cases (zero, negative numbers, single element).' : 'Step through the visualization with the sample input and compare each variable with the expected result. The animation stops where the run failed — it never fakes success.'}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
