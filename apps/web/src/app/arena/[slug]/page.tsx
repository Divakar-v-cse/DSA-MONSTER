'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  AlertTriangle, ArrowLeft, Bot, Check, CheckCircle2, ChevronDown, Clock, Code2, Eye, EyeOff, History, Lightbulb,
  ListChecks, Loader2, Play, RotateCcw, Send, Skull, Sparkles, Terminal, Timer, Trophy, XCircle, Zap,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { ErrorState, PageLoader, Spinner } from '@/components/ui';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/Toast';
import { get, post } from '@/lib/api';
import type { JudgeResult, ProblemDetail, SubmissionRecord } from '@/lib/types';
import { cn, DIFFICULTY_STYLES, formatMemory, formatMs, LANGUAGE_LABELS, renderStatement, STATUS_LABEL as STATUS_LABELS, STATUS_STYLES, timeAgo } from '@/lib/utils';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false, loading: () => <div className="flex h-full items-center justify-center text-sm text-muted"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading editor…</div> });

const LANGS = ['python', 'cpp', 'java', 'c', 'javascript'] as const;
type Lang = (typeof LANGS)[number];
type Tab = 'description' | 'hints' | 'submissions' | 'ai';

export default function ProblemWorkspace() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const { refresh: refreshAuth } = useAuth();
  const { toast } = useToast();

  const [detail, setDetail] = useState<ProblemDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('description');
  const [lang, setLang] = useState<Lang>('python');
  const [codeMap, setCodeMap] = useState<Record<string, string>>({});
  const [result, setResult] = useState<JudgeResult | null>(null);
  const [running, setRunning] = useState<'run' | 'submit' | null>(null);
  const [revealed, setRevealed] = useState(0);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiReply, setAiReply] = useState('');
  const [history, setHistory] = useState<SubmissionRecord[]>([]);
  const [consoleOpen, setConsoleOpen] = useState(true);

  const load = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError('');
    try {
      const d = await get<ProblemDetail>(`/problems/${slug}`);
      setDetail(d);
      setHistory(d.submissions);
      const saved: Record<string, string> = {};
      for (const l of LANGS) {
        const starter = d.problem.starterCode?.[l] || '';
        let local = '';
        try { local = localStorage.getItem(`dsa:code:${slug}:${l}`) || ''; } catch { /* ignore */ }
        saved[l] = local || starter;
      }
      setCodeMap(saved);
    } catch (e: any) {
      setError(e?.message || 'Could not load this challenge.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => { void load(); }, [load]);

  const problem = detail?.problem;
  const code = codeMap[lang] ?? '';

  const setCode = (value: string) => {
    setCodeMap((m) => {
      const next = { ...m, [lang]: value };
      try { localStorage.setItem(`dsa:code:${slug}:${lang}`, value); } catch { /* ignore */ }
      return next;
    });
  };

  const changeLang = (next: Lang) => {
    setLang(next);
    if (!codeMap[next]) {
      const starter = problem?.starterCode?.[next] || '';
      setCodeMap((m) => ({ ...m, [next]: starter }));
    }
  };

  const resetCode = () => {
    if (!problem) return;
    setCodeMap((m) => ({ ...m, [lang]: problem.starterCode?.[lang] || '' }));
    setResult(null);
  };

  const execute = async (mode: 'run' | 'submit') => {
    if (!problem || running) return;
    if (!code.trim()) { toast('warning', 'Nothing to run', 'Write some code in the editor first.'); return; }
    setRunning(mode);
    setConsoleOpen(true);
    try {
      const res = await post<JudgeResult>(mode === 'run' ? '/judge/run' : '/judge/submit', { slug: problem.slug, language: lang, sourceCode: code });
      setResult(res);
      if (mode === 'submit') {
        if (res.submission) setHistory((h) => [{ ...res.submission!, sourceCode: code }, ...h].slice(0, 15));
        if (res.status === 'ACCEPTED') {
          toast('success', res.xpAwarded ? `Accepted! +${res.xpAwarded} XP` : 'Accepted!', res.bossDefeated ? 'Boss defeated — the world is yours.' : res.firstSolve ? 'First solve bonus included.' : 'XP already earned for this problem.');
          setDetail((d) => d ? { ...d, stats: { ...d.stats, solved: true } } : d);
          void refreshAuth();
        } else {
          toast('error', res.statusLabel || 'Not accepted yet', res.errorMessage || res.message);
        }
      }
    } catch (e: any) {
      toast('error', 'Execution failed', e?.message || 'Could not reach the judge.');
    } finally {
      setRunning(null);
    }
  };

  const explainCode = async () => {
    if (!problem || aiBusy) return;
    setTab('ai');
    setAiBusy(true);
    setAiReply('');
    try {
      const res = await post<any>('/mentor/chat', { message: 'Explain what my code does, its time and space complexity, and one thing to improve. Be concise.', mode: 'explain', language: 'en', problemSlug: problem.slug, code });
      setAiReply(res.reply);
    } catch (e: any) {
      setAiReply(e?.message || 'The mentor could not review the code right now.');
    } finally {
      setAiBusy(false);
    }
  };

  const statusBanner = useMemo(() => {
    if (!result) return null;
    const ok = result.status === 'ACCEPTED';
    const Icon = ok ? CheckCircle2 : result.status === 'COMPILE_ERROR' || result.status === 'WRONG_ANSWER' ? XCircle : AlertTriangle;
    return (
      <div className={cn('flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4', ok ? 'border-lime/30 bg-lime/[0.07]' : 'border-danger/25 bg-danger/[0.06]')}>
        <div className="flex items-center gap-3">
          <Icon className={cn('h-6 w-6 shrink-0', ok ? 'text-lime' : 'text-[#ff8da1]')} />
          <div>
            <p className={cn('font-display text-lg font-bold leading-tight', ok ? 'text-lime' : 'text-[#ff9caf]')}>{result.statusLabel || STATUS_LABELS[result.status] || result.status}</p>
            <p className="mt-0.5 text-[11.5px] text-muted">{result.message}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip"><ListChecks className="h-3 w-3" /> {result.passedTests}/{result.totalTests} tests</span>
          {result.mode === 'submit' && <span className="chip-cyan"><Timer className="h-3 w-3" /> {formatMs(result.runtimeMs)}</span>}
          {result.mode === 'submit' && result.memoryKb > 0 && <span className="chip-purple"><Zap className="h-3 w-3" /> {formatMemory(result.memoryKb)}</span>}
          {ok && result.xpAwarded ? <span className="chip-lime"><Trophy className="h-3 w-3" /> +{result.xpAwarded} XP</span> : null}
        </div>
      </div>
    );
  }, [result]);

  if (loading) return <AppShell><PageLoader label="Loading the challenge…" /></AppShell>;
  if (error || !detail || !problem) return <AppShell><ErrorState message={error || 'Challenge not found'} onRetry={load} /></AppShell>;

  return (
    <AppShell>
      <div className="space-y-4">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/arena" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-muted transition hover:text-frost" aria-label="Back to Arena"><ArrowLeft className="h-4 w-4" /></Link>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate font-display text-xl font-bold sm:text-2xl">{problem.title}</h1>
                {problem.isBoss && <span className="chip-danger !px-2 !py-0.5 !text-[9px]"><Skull className="h-3 w-3" /> BOSS</span>}
                {detail.stats.solved && <span className="chip-lime !px-2 !py-0.5 !text-[9px]"><Check className="h-3 w-3" /> SOLVED</span>}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                <span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-bold', DIFFICULTY_STYLES[problem.difficulty])}>{problem.difficulty}</span>
                {problem.world && <span style={{ color: problem.world.accent }}>{problem.world.title}</span>}
                <span className="inline-flex items-center gap-1 text-lime"><Zap className="h-3 w-3" /> +{problem.xpReward} XP</span>
                <span className="hidden items-center gap-1 sm:inline-flex"><Clock className="h-3 w-3" /> {problem.timeLimitMs} ms</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/multiplayer" className="btn-ghost btn-sm hidden sm:inline-flex">Race a friend</Link>
            <button onClick={explainCode} disabled={aiBusy} className="btn-ghost btn-sm"><Bot className="h-3.5 w-3.5 text-cyan" /> {aiBusy ? 'Explaining…' : 'Explain my code'}</button>
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)]">
          {/* Left: problem panel */}
          <div className="card flex flex-col overflow-hidden xl:h-[calc(100vh-170px)] xl:min-h-[640px]">
            <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-white/[0.07] px-3 pt-3 no-scrollbar">
              {([
                ['description', 'Description', ListChecks],
                ['hints', `Hints${revealed > 0 ? ` (${revealed}/${problem.hints.length})` : ''}`, Lightbulb],
                ['submissions', 'Submissions', History],
                ['ai', 'AI Explain', Bot],
              ] as [Tab, string, any][]).map(([key, label, Icon]) => (
                <button key={key} onClick={() => setTab(key)} className={cn('flex shrink-0 items-center gap-1.5 rounded-t-xl border-b-2 px-3.5 py-2.5 text-[12px] font-bold transition', tab === key ? 'border-lime text-lime' : 'border-transparent text-muted hover:text-frost')}>
                  <Icon className="h-3.5 w-3.5" /> {label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {tab === 'description' && (
                <div>
                  <div className="prose-dsa text-[14.5px]" dangerouslySetInnerHTML={{ __html: renderStatement(problem.statement) }} />
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5"><p className="text-[10px] font-bold uppercase tracking-wider text-cyan">Input format</p><p className="mt-1.5 whitespace-pre-line text-[12.5px] leading-relaxed text-[#C4D0DD]">{problem.inputFormat}</p></div>
                    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5"><p className="text-[10px] font-bold uppercase tracking-wider text-purple">Output format</p><p className="mt-1.5 whitespace-pre-line text-[12.5px] leading-relaxed text-[#C4D0DD]">{problem.outputFormat}</p></div>
                  </div>
                  <div className="mt-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5"><p className="text-[10px] font-bold uppercase tracking-wider text-muted">Constraints</p><p className="mt-1.5 whitespace-pre-line text-[12.5px] leading-relaxed text-[#C4D0DD]">{problem.constraints}</p></div>

                  <h3 className="mt-7 font-display text-base font-bold">Examples</h3>
                  <div className="mt-3 space-y-3">
                    {problem.examples.map((ex, i) => (
                      <div key={i} className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#080C12]">
                        <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2"><span className="text-[11px] font-bold text-muted">Example {i + 1}</span><span className="font-mono text-[9px] text-muted/50">sample</span></div>
                        <div className="grid gap-3 p-4 sm:grid-cols-2">
                          <div><p className="text-[9.5px] font-bold uppercase tracking-wider text-muted">Input</p><pre className="mt-1.5 whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-[#D7E3EE]">{ex.input}</pre></div>
                          <div><p className="text-[9.5px] font-bold uppercase tracking-wider text-muted">Output</p><pre className="mt-1.5 whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-lime">{ex.output}</pre></div>
                        </div>
                        {ex.explanation && <p className="border-t border-white/[0.05] px-4 py-2.5 text-[11.5px] leading-relaxed text-muted">{ex.explanation}</p>}
                      </div>
                    ))}
                  </div>
                  {problem.editorial && (
                    <details className="group mt-5 rounded-2xl border border-cyan/20 bg-cyan/[0.035] p-4">
                      <summary className="flex cursor-pointer items-center justify-between text-xs font-bold text-cyan">Editorial approach <ChevronDown className="h-4 w-4 transition group-open:rotate-180" /></summary>
                      <p className="mt-3 whitespace-pre-line text-[13px] leading-relaxed text-[#C4D0DD]">{problem.editorial}</p>
                    </details>
                  )}
                  <div className="mt-5 flex flex-wrap gap-1.5">{problem.topics.map((t) => <span key={t} className="chip !py-0.5 !text-[10px]">{t}</span>)}</div>
                </div>
              )}

              {tab === 'hints' && (
                <div>
                  <p className="text-sm leading-relaxed text-muted">Hints unlock one at a time, from a gentle nudge to a concrete direction. Try the current hint before revealing the next.</p>
                  <div className="mt-4 space-y-3">
                    {problem.hints.slice(0, revealed).map((h, i) => (
                      <div key={i} className="rounded-2xl border border-lime/20 bg-lime/[0.045] p-4">
                        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-lime"><Lightbulb className="h-3.5 w-3.5" /> Hint {i + 1}</p>
                        <p className="mt-2 text-[13.5px] leading-relaxed text-[#D5E2EE]">{h}</p>
                      </div>
                    ))}
                    {Array.from({ length: problem.hints.length - revealed }).map((_, i) => (
                      <div key={i} className="flex items-center gap-3 rounded-2xl border border-dashed border-white/10 px-4 py-3 text-xs text-muted/60"><EyeOff className="h-4 w-4" /> Hint {revealed + i + 1} is locked</div>
                    ))}
                  </div>
                  {revealed < problem.hints.length ? (
                    <button onClick={() => setRevealed((r) => r + 1)} className="btn-primary mt-4"><Lightbulb className="h-4 w-4" /> Reveal hint {revealed + 1} of {problem.hints.length}</button>
                  ) : (
                    <div className="mt-4 rounded-2xl border border-cyan/20 bg-cyan/[0.04] p-4 text-[12.5px] leading-relaxed text-muted">All hints revealed. If you are still stuck, open the AI Explain tab for a code review or ask Byte in the Mentor page — it will not paste a full solution unless you ask for a review.</div>
                  )}
                </div>
              )}

              {tab === 'submissions' && (
                <div>
                  <div className="mb-4 flex items-center justify-between"><p className="text-sm font-bold">Your submissions</p><span className="text-[11px] text-muted">{history.length} shown</span></div>
                  {history.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm text-muted">No submissions yet. Write your solution and press <span className="font-bold text-lime">Submit</span>.</div>
                  ) : (
                    <div className="space-y-2.5">
                      {history.map((s) => (
                        <div key={s.id} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className={cn('rounded-full border px-2 py-0.5 text-[9.5px] font-bold', STATUS_STYLES[s.status] || '')}>{STATUS_LABELS[s.status] || s.status}</span>
                              <span className="text-[11px] font-semibold text-muted">{LANGUAGE_LABELS[s.language] || s.language}</span>
                            </div>
                            <span className="text-[10.5px] text-muted">{timeAgo(s.createdAt)}</span>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.5px] text-muted">
                            <span>{s.passedTests}/{s.totalTests} tests</span><span>{formatMs(s.runtimeMs)}</span><span>{formatMemory(s.memoryKb)}</span>
                            {s.sourceCode && <button onClick={() => { const l = (LANGS as readonly string[]).includes(s.language) ? (s.language as Lang) : 'python'; setLang(l); setCodeMap((m) => ({ ...m, [l]: s.sourceCode! })); toast('info', 'Code loaded', `Loaded your ${LANGUAGE_LABELS[l] || l} submission into the editor.`); }} className="ml-auto font-bold text-cyan hover:text-lime">Load code</button>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'ai' && (
                <div>
                  <div className="flex items-start gap-3 rounded-2xl border border-cyan/20 bg-cyan/[0.04] p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan/15 text-cyan"><Bot className="h-4 w-4" /></span>
                    <div><p className="text-sm font-bold">AI code explanation</p><p className="mt-1 text-[12px] leading-relaxed text-muted">Byte reads your current editor code and gives a static review: what it does, estimated complexity and one improvement. It does not execute or grade your code.</p></div>
                  </div>
                  <button onClick={explainCode} disabled={aiBusy} className="btn-cyan mt-4">{aiBusy ? <><Spinner /> Analysing your code…</> : <><Sparkles className="h-4 w-4" /> Explain my current code</>}</button>
                  {aiReply && <div className="mt-4 whitespace-pre-line rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 text-[13px] leading-relaxed text-[#C9D6E3]">{aiReply}</div>}
                  <p className="mt-4 text-[11px] text-muted">Need a conversation? <Link href="/mentor" className="font-bold text-cyan hover:text-lime">Open the full AI Mentor →</Link></p>
                </div>
              )}
            </div>
          </div>

          {/* Right: editor + console */}
          <div className="flex flex-col gap-4 xl:h-[calc(100vh-170px)] xl:min-h-[640px]">
            <div className="card flex min-h-[430px] flex-1 flex-col overflow-hidden">
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-white/[0.02] px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex gap-1.5 pl-1"><span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/70" /><span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/70" /><span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/70" /></span>
                  <select value={lang} onChange={(e) => changeLang(e.target.value as Lang)} className="ml-1 rounded-lg border border-white/10 bg-[#0A0F16] px-2.5 py-1.5 text-[11.5px] font-bold text-frost outline-none focus:border-cyan/50" aria-label="Programming language">
                    {LANGS.map((l) => <option key={l} value={l}>{LANGUAGE_LABELS[l]}</option>)}
                  </select>
                </div>
                <div className="flex items-center gap-1.5">
                  <button onClick={resetCode} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-muted transition hover:bg-white/5 hover:text-frost" title="Reset to starter code"><RotateCcw className="h-3.5 w-3.5" /> Reset</button>
                  <button onClick={() => execute('run')} disabled={Boolean(running)} className="btn-ghost btn-sm !py-1.5"><Play className="h-3.5 w-3.5" /> {running === 'run' ? 'Running…' : 'Run'}</button>
                  <button onClick={() => execute('submit')} disabled={Boolean(running)} className="btn-primary btn-sm !py-1.5">{running === 'submit' ? <><Spinner className="h-3.5 w-3.5" /> Judging…</> : <><Send className="h-3.5 w-3.5" /> Submit</>}</button>
                </div>
              </div>
              <div className="monaco-shell min-h-[300px] flex-1 bg-[#080C12]">
                <MonacoEditor
                  height="100%"
                  language={LANGUAGE_LABELS[lang] === 'C++17' ? 'cpp' : LANGUAGE_LABELS[lang] === 'Python 3' ? 'python' : lang === 'javascript' ? 'javascript' : lang}
                  theme="dsa-monster"
                  value={code}
                  onChange={(v) => setCode(v ?? '')}
                  beforeMount={(monaco) => {
                    monaco.editor.defineTheme('dsa-monster', {
                      base: 'vs-dark', inherit: true,
                      rules: [
                        { token: 'comment', foreground: '5B6B7C', fontStyle: 'italic' },
                        { token: 'keyword', foreground: 'A78BFA' },
                        { token: 'string', foreground: 'B6FF3B' },
                        { token: 'number', foreground: '39E6D2' },
                        { token: 'type', foreground: '7DD3FC' },
                      ],
                      colors: {
                        'editor.background': '#080C12', 'editor.foreground': '#D7E3EE', 'editorLineNumber.foreground': '#2E3B4A',
                        'editorLineNumber.activeForeground': '#8A97A8', 'editor.selectionBackground': '#39E6D233', 'editor.lineHighlightBackground': '#FFFFFF06',
                        'editorCursor.foreground': '#B6FF3B', 'editorIndentGuide.background1': '#FFFFFF0D', 'scrollbarSlider.background': '#FFFFFF14',
                      },
                    });
                  }}
                  options={{
                    fontSize: 13, fontFamily: 'JetBrains Mono, monospace', fontLigatures: true, minimap: { enabled: false }, scrollBeyondLastLine: false,
                    padding: { top: 14, bottom: 14 }, smoothScrolling: true, cursorBlinking: 'smooth', automaticLayout: true, tabSize: 4,
                    lineNumbersMinChars: 3, renderLineHighlight: 'all', wordWrap: 'on', scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
                  }}
                />
              </div>
              <div className="flex shrink-0 items-center justify-between border-t border-white/[0.06] px-4 py-2 text-[10.5px] text-muted">
                <span className="inline-flex items-center gap-1.5"><Code2 className="h-3 w-3" /> {LANGUAGE_LABELS[lang]} · your code autosaves locally</span>
                <span className="hidden items-center gap-1.5 sm:inline-flex"><Eye className="h-3 w-3" /> Run uses sample tests · Submit uses all {problem.testCount} tests</span>
              </div>
            </div>

            {/* Console */}
            <div className={cn('card shrink-0 overflow-hidden transition-all', consoleOpen ? 'max-h-[44%] min-h-[190px]' : '')}>
              <button onClick={() => setConsoleOpen((v) => !v)} className="flex w-full items-center justify-between border-b border-white/[0.07] bg-white/[0.02] px-4 py-2.5 text-left">
                <span className="flex items-center gap-2 text-xs font-bold"><Terminal className="h-3.5 w-3.5 text-cyan" /> Test Results {result && <span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-bold', STATUS_STYLES[result.status] || '')}>{result.passedTests}/{result.totalTests}</span>}</span>
                <ChevronDown className={cn('h-4 w-4 text-muted transition', consoleOpen && 'rotate-180')} />
              </button>
              {consoleOpen && (
                <div className="max-h-[330px] overflow-y-auto p-4">
                  {!result ? (
                    <div className="flex flex-col items-center justify-center py-6 text-center">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-muted"><Terminal className="h-4 w-4" /></span>
                      <p className="mt-3 text-sm font-semibold text-[#C4D0DD]">Your results will appear here</p>
                      <p className="mt-1 max-w-sm text-[11.5px] leading-relaxed text-muted">Press <span className="font-bold text-frost">Run</span> to test against the sample cases, or <span className="font-bold text-frost">Submit</span> to judge all {problem.testCount} tests and earn XP.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {statusBanner}
                      {result.compileOutput && (
                        <pre className="max-h-44 overflow-auto whitespace-pre-wrap rounded-xl border border-purple/25 bg-purple/[0.06] p-3 font-mono text-[11.5px] leading-relaxed text-[#D9C8FF]">{result.compileOutput}</pre>
                      )}
                      {result.errorMessage && !result.compileOutput && (
                        <p className="rounded-xl border border-danger/20 bg-danger/[0.05] px-3.5 py-2.5 font-mono text-[11.5px] text-[#ff9caf]">{result.errorMessage}</p>
                      )}
                      {result.results.length > 0 && (
                        <div className="space-y-2">
                          {result.results.map((r) => (
                            <div key={r.index} className={cn('rounded-xl border p-3', r.passed ? 'border-lime/15 bg-lime/[0.025]' : 'border-danger/20 bg-danger/[0.035]')}>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="flex items-center gap-2 text-[11.5px] font-bold">
                                  {r.passed ? <CheckCircle2 className="h-4 w-4 text-lime" /> : <XCircle className="h-4 w-4 text-[#ff8da1]" />}
                                  Test {r.index} {r.isSample ? <span className="text-[9px] font-semibold uppercase tracking-wider text-muted">· sample</span> : <span className="text-[9px] font-semibold uppercase tracking-wider text-muted">· hidden</span>}
                                </span>
                                <span className="font-mono text-[10px] text-muted">{formatMs(r.runtimeMs)}</span>
                              </div>
                              {r.isSample && (
                                <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                                  <div><p className="text-[9px] font-bold uppercase tracking-wider text-muted">Input</p><pre className="mt-1 whitespace-pre-wrap break-words rounded-lg bg-black/30 p-2 font-mono text-[10.5px] text-[#C4D0DD]">{r.input}</pre></div>
                                  <div><p className="text-[9px] font-bold uppercase tracking-wider text-muted">Expected</p><pre className="mt-1 whitespace-pre-wrap break-words rounded-lg bg-black/30 p-2 font-mono text-[10.5px] text-lime">{r.expected}</pre></div>
                                  <div><p className="text-[9px] font-bold uppercase tracking-wider text-muted">Your output</p><pre className={cn('mt-1 whitespace-pre-wrap break-words rounded-lg bg-black/30 p-2 font-mono text-[10.5px]', r.passed ? 'text-lime' : 'text-[#ff9caf]')}>{r.actual || '(empty)'}</pre></div>
                                </div>
                              )}
                              {!r.isSample && !r.passed && <p className="mt-2 text-[11.5px] text-muted">{r.message || 'This hidden test did not pass.'}</p>}
                              {r.isSample && r.stderr && <pre className="mt-2 whitespace-pre-wrap text-[10.5px] text-[#ff9caf]">{r.stderr}</pre>}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
