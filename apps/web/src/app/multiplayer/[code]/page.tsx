'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { io, type Socket } from 'socket.io-client';
import {
  ArrowLeft, Check, CheckCircle2, Clock, Copy, Crown, Loader2, LogOut, Play, RotateCcw, Send, Swords, Timer, Trophy, Users, XCircle, Zap,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Avatar } from '@/components/Avatar';
import { ErrorState, PageLoader, Spinner } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { get, post } from '@/lib/api';
import type { JudgeResult, RoomState } from '@/lib/types';
import { cn, DIFFICULTY_STYLES, formatMs, LANGUAGE_LABELS, renderStatement, STATUS_LABEL, STATUS_STYLES } from '@/lib/utils';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false, loading: () => <div className="flex h-full items-center justify-center text-sm text-muted"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading editor…</div> });
const LANGS = ['python', 'cpp', 'java', 'c', 'javascript'] as const;
type Lang = (typeof LANGS)[number];

function fmtTime(sec: number | null) {
  if (sec === null || sec === undefined) return '--:--';
  const m = Math.floor(sec / 60); const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function RoomPage() {
  const params = useParams<{ code: string }>();
  const code = (params?.code || '').toUpperCase();
  const router = useRouter();
  const { toast } = useToast();
  const [state, setState] = useState<RoomState['room'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lang, setLang] = useState<Lang>('python');
  const [codeMap, setCodeMap] = useState<Record<string, string>>({});
  const [running, setRunning] = useState<'run' | 'submit' | null>(null);
  const [result, setResult] = useState<JudgeResult | null>(null);
  const [showProblem, setShowProblem] = useState(true);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  const applyState = useCallback((room: RoomState['room']) => {
    setState(room);
    setTimeLeft(room.timeRemainingSec);
    setCodeMap((prev) => {
      const next = { ...prev };
      for (const l of LANGS) if (!next[l]) next[l] = room.problem.starterCode?.[l] || '';
      return next;
    });
  }, []);

  const load = useCallback(async (silent = false) => {
    if (!code) return;
    if (!silent) setLoading(true);
    try {
      const res = await get<RoomState>(`/rooms/${code}`);
      applyState(res.room);
      setError('');
    } catch (e: any) {
      if (!silent) setError(e?.message || 'Room not found.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [code, applyState]);

  useEffect(() => { void load(); }, [load]);

  // Realtime updates
  useEffect(() => {
    if (!code) return;
    const url = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000';
    const socket = io(url, { transports: ['websocket', 'polling'], reconnectionAttempts: 4 });
    socketRef.current = socket;
    socket.on('connect', () => socket.emit('room:join', { code }));
    socket.on('room:update', (payload: RoomState) => { if (payload?.room) applyState(payload.room); });
    return () => { socket.emit('room:leave', { code }); socket.disconnect(); socketRef.current = null; };
  }, [code, applyState]);

  // Polling fallback + countdown
  useEffect(() => {
    const poll = setInterval(() => {
      if (state?.status === 'ONGOING' || state?.status === 'WAITING') void load(true);
    }, 4000);
    return () => clearInterval(poll);
  }, [state?.status, load]);

  useEffect(() => {
    if (state?.status !== 'ONGOING') return;
    const t = setInterval(() => setTimeLeft((v) => (v === null ? v : Math.max(0, v - 1))), 1000);
    return () => clearInterval(t);
  }, [state?.status]);

  const codeValue = codeMap[lang] ?? '';

  const setCode = (value: string) => setCodeMap((m) => ({ ...m, [lang]: value }));

  const execute = async (mode: 'run' | 'submit') => {
    if (!state || running) return;
    if (!codeValue.trim()) { toast('warning', 'Nothing to run', 'Write some code first.'); return; }
    setRunning(mode);
    try {
      const res = await post<JudgeResult>(mode === 'run' ? '/judge/run' : '/judge/submit', { slug: state.problem.slug, language: lang, sourceCode: codeValue });
      setResult(res);
      if (mode === 'submit') {
        if (res.status === 'ACCEPTED') toast('success', 'Accepted!', res.xpAwarded ? `+${res.xpAwarded} XP` : 'Your room score was updated.');
        else toast('error', res.statusLabel || 'Not accepted', res.errorMessage || res.message);
        setTimeout(() => { void load(true); }, 600);
      }
    } catch (e: any) {
      toast('error', 'Execution failed', e?.message);
    } finally {
      setRunning(null);
    }
  };

  const start = async () => {
    if (!code) return;
    setActionBusy(true);
    try {
      const res = await get<RoomState>(`/rooms/${code}`).catch(() => null);
      if (res) applyState(res.room);
      const started = await post<any>(`/rooms/${code}/start`);
      applyState(started.room);
      toast('success', 'Battle started!', 'The timer is running. First accepted solution takes it.');
    } catch (e: any) {
      toast('error', 'Could not start battle', e?.message);
    } finally {
      setActionBusy(false);
    }
  };

  const leave = async () => {
    setActionBusy(true);
    try {
      await post(`/rooms/${code}/leave`);
    } catch { /* ignore */ }
    router.push('/multiplayer');
  };

  const copyCode = async () => {
    try { await navigator.clipboard.writeText(code); toast('info', 'Code copied', 'Share it with your friends.'); } catch { /* ignore */ }
  };

  const winners = useMemo(() => new Set(state?.winnerIds || []), [state]);
  const meParticipant = state?.participants.find((p) => p.isMe);

  if (loading) return <AppShell><PageLoader label="Entering the battle room…" /></AppShell>;
  if (error || !state) return <AppShell><ErrorState message={error || 'Room not found'} onRetry={() => load()} /></AppShell>;

  const finished = state.status === 'FINISHED';
  const ongoing = state.status === 'ONGOING';

  return (
    <AppShell>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/multiplayer" className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-muted transition hover:text-frost" aria-label="Back to lobby"><ArrowLeft className="h-4 w-4" /></Link>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-xl font-bold sm:text-2xl">{state.problem.title}</h1>
                <span className={cn('rounded-full border px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider', state.mode === 'TEAM_BATTLE' ? 'border-purple/30 bg-purple/10 text-purple' : 'border-cyan/30 bg-cyan/10 text-cyan')}>{state.mode === 'TEAM_BATTLE' ? 'Team battle' : 'Solo race'}</span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                <span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-bold', DIFFICULTY_STYLES[state.problem.difficulty])}>{state.problem.difficulty}</span>
                <span>+{state.problem.xpReward} XP on solve</span>
                <button onClick={copyCode} className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono font-bold tracking-[0.15em] text-frost transition hover:border-cyan/30" title="Copy room code">{state.code} <Copy className="h-3 w-3" /></button>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {ongoing && <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber/30 bg-amber/10 px-3.5 py-2 font-mono text-sm font-bold text-amber"><Timer className="h-4 w-4" /> {fmtTime(timeLeft)}</span>}
            {state.isHost && state.status === 'WAITING' && <button onClick={start} disabled={actionBusy} className="btn-primary btn-sm"><Play className="h-3.5 w-3.5 fill-current" /> {actionBusy ? 'Starting…' : 'Start battle'}</button>}
            <button onClick={leave} className="btn-ghost btn-sm"><LogOut className="h-3.5 w-3.5" /> Leave</button>
          </div>
        </div>

        {/* Status banners */}
        {state.status === 'WAITING' && (
          <div className="flex flex-col items-start gap-2 rounded-2xl border border-cyan/25 bg-cyan/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan/15 text-cyan"><Users className="h-4 w-4" /></span><div><p className="text-sm font-bold">{state.isHost ? 'Your room is ready — start when everyone joins.' : 'Waiting for the host to start the battle…'}</p><p className="mt-0.5 text-xs text-muted">Share code <span className="font-mono font-bold text-frost">{state.code}</span> · {state.participants.length}/{state.maxPlayers} monsters in the room.</p></div></div>
            {state.isHost && <button onClick={start} disabled={actionBusy} className="btn-cyan btn-sm">Start now <Swords className="h-3.5 w-3.5" /></button>}
          </div>
        )}
        {finished && (
          <div className="relative overflow-hidden rounded-2xl border border-amber/30 bg-gradient-to-r from-amber/[0.12] via-[#10151D] to-purple/[0.08] p-5">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber/30 bg-amber/15 text-amber"><Trophy className="h-6 w-6" /></span>
              <div>
                <p className="font-display text-xl font-bold">{state.winnerTeam === 'DRAW' ? 'It’s a draw!' : state.winnerTeam ? `Team ${state.winnerTeam} wins the battle!` : winners.size ? `${state.participants.filter((p) => winners.has(p.userId)).map((p) => p.name).join(' & ')} won the race!` : 'Battle finished'}</p>
                <p className="mt-1 text-sm text-muted">{state.mode === 'TEAM_BATTLE' ? `Team A ${state.teamScores.A} pts · Team B ${state.teamScores.B} pts` : meParticipant?.isMe && winners.has(meParticipant.userId) ? 'You were the first to solve it. Monster.' : 'Check the final scoreboard and jump into another room.'}</p>
              </div>
              <Link href="/multiplayer" className="btn-primary btn-sm ml-auto">Back to lobby <ArrowRightIcon /></Link>
            </div>
          </div>
        )}

        <div className="grid gap-4 xl:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]">
          {/* Left: problem + scoreboard */}
          <div className="space-y-4">
            <div className="card overflow-hidden">
              <button onClick={() => setShowProblem((v) => !v)} className="flex w-full items-center justify-between border-b border-white/[0.06] px-4 py-3 text-left"><span className="font-display text-sm font-bold">Problem statement</span><span className="text-[10px] uppercase tracking-wider text-muted">{showProblem ? 'Hide' : 'Show'}</span></button>
              {showProblem && (
                <div className="max-h-[520px] overflow-y-auto p-5">
                  <div className="prose-dsa text-[13.5px]" dangerouslySetInnerHTML={{ __html: renderStatement(state.problem.statement) }} />
                  <div className="mt-5 space-y-3">
                    {state.problem.examples.map((ex: any, i: number) => (
                      <div key={i} className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#080C12]">
                        <div className="border-b border-white/[0.06] px-3 py-1.5 text-[10px] font-bold text-muted">Example {i + 1}</div>
                        <div className="grid gap-3 p-3 sm:grid-cols-2">
                          <div><p className="text-[9px] font-bold uppercase text-muted">Input</p><pre className="mt-1 whitespace-pre-wrap font-mono text-[11px] text-[#D7E3EE]">{ex.input}</pre></div>
                          <div><p className="text-[9px] font-bold uppercase text-muted">Output</p><pre className="mt-1 whitespace-pre-wrap font-mono text-[11px] text-lime">{ex.output}</pre></div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-[11.5px] leading-relaxed text-muted"><span className="font-bold text-frost">Constraints:</span> {state.problem.constraints}</div>
                </div>
              )}
            </div>

            <div className="card p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-base font-bold"><Users className="h-4 w-4 text-cyan" /> Scoreboard</h2>
                {state.mode === 'TEAM_BATTLE' && <div className="flex gap-1.5 text-[10px] font-bold"><span className="rounded-full border border-lime/25 bg-lime/10 px-2 py-0.5 text-lime">A · {state.teamScores.A}</span><span className="rounded-full border border-purple/25 bg-purple/10 px-2 py-0.5 text-purple">B · {state.teamScores.B}</span></div>}
              </div>
              <div className="mt-3 space-y-2">
                {state.participants.map((p) => (
                  <div key={p.id} className={cn('flex items-center gap-2.5 rounded-xl border px-3 py-2', p.isMe ? 'border-lime/25 bg-lime/[0.05]' : 'border-white/[0.06] bg-white/[0.02]')}>
                    {state.mode === 'TEAM_BATTLE' && <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-bold', p.team === 'A' ? 'bg-lime/15 text-lime' : 'bg-purple/15 text-purple')}>{p.team}</span>}
                    <Avatar config={p.avatarConfig} size={30} ring={false} />
                    <div className="min-w-0 flex-1"><p className="truncate text-[12px] font-bold">{p.name} {p.isHost && <Crown className="inline h-3 w-3 text-amber" />} {p.isMe && <span className="text-[9px] text-lime">· you</span>}</p><p className="text-[10px] text-muted">Level {p.level}</p></div>
                    {p.solvedAt && <span className="inline-flex items-center gap-1 text-[10px] font-bold text-lime"><CheckCircle2 className="h-3.5 w-3.5" /> solved</span>}
                    {winners.has(p.userId) && <Trophy className="h-3.5 w-3.5 text-amber" />}
                    <span className="w-10 text-right font-mono text-[12px] font-bold text-frost">{p.score}</span>
                  </div>
                ))}
              </div>
              {!ongoing && !finished && <p className="mt-3 text-[11px] leading-relaxed text-muted">You can start writing code now — submissions are scored once the host starts the battle.</p>}
            </div>
          </div>

          {/* Right: editor + console */}
          <div className="flex flex-col gap-4">
            <div className="card flex min-h-[460px] flex-col overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-white/[0.02] px-3 py-2.5">
                <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} disabled={finished} className="rounded-lg border border-white/10 bg-[#0A0F16] px-2.5 py-1.5 text-[11.5px] font-bold text-frost outline-none" aria-label="Language">
                  {LANGS.map((l) => <option key={l} value={l}>{LANGUAGE_LABELS[l]}</option>)}
                </select>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => { setCodeMap((m) => ({ ...m, [lang]: state.problem.starterCode?.[lang] || '' })); setResult(null); }} disabled={finished} className="rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-muted hover:bg-white/5 hover:text-frost"><RotateCcw className="mr-1 inline h-3.5 w-3.5" /> Reset</button>
                  <button onClick={() => execute('run')} disabled={Boolean(running) || finished} className="btn-ghost btn-sm !py-1.5"><Play className="h-3.5 w-3.5" /> {running === 'run' ? 'Running…' : 'Run'}</button>
                  <button onClick={() => execute('submit')} disabled={Boolean(running) || finished} className="btn-primary btn-sm !py-1.5">{running === 'submit' ? <><Spinner className="h-3.5 w-3.5" /> Judging…</> : <><Send className="h-3.5 w-3.5" /> Submit</>}</button>
                </div>
              </div>
              <div className="monaco-shell min-h-[340px] flex-1 bg-[#080C12]">
                <MonacoEditor
                  height="100%"
                  language={lang === 'cpp' ? 'cpp' : lang === 'python' ? 'python' : lang}
                  theme="vs-dark"
                  value={codeValue}
                  onChange={(v) => setCode(v ?? '')}
                  options={{ fontSize: 13, fontFamily: 'JetBrains Mono, monospace', minimap: { enabled: false }, scrollBeyondLastLine: false, padding: { top: 14, bottom: 14 }, automaticLayout: true, tabSize: 4, readOnly: finished, wordWrap: 'on' }}
                />
              </div>
            </div>

            {result && (
              <div className="card overflow-hidden">
                <div className={cn('flex flex-wrap items-center justify-between gap-2 border-b p-4', result.status === 'ACCEPTED' ? 'border-lime/20 bg-lime/[0.06]' : 'border-danger/20 bg-danger/[0.05]')}>
                  <div className="flex items-center gap-2.5">
                    {result.status === 'ACCEPTED' ? <CheckCircle2 className="h-5 w-5 text-lime" /> : <XCircle className="h-5 w-5 text-[#ff8da1]" />}
                    <div><p className={cn('font-display text-base font-bold', result.status === 'ACCEPTED' ? 'text-lime' : 'text-[#ff9caf]')}>{result.statusLabel || STATUS_LABEL[result.status] || result.status}</p><p className="text-[11px] text-muted">{result.message}</p></div>
                  </div>
                  <div className="flex flex-wrap gap-2"><span className="chip">{result.passedTests}/{result.totalTests} tests</span><span className="chip-cyan"><Clock className="h-3 w-3" /> {formatMs(result.runtimeMs)}</span>{result.xpAwarded ? <span className="chip-lime"><Zap className="h-3 w-3" /> +{result.xpAwarded} XP</span> : null}</div>
                </div>
                <div className="max-h-[240px] space-y-2 overflow-y-auto p-4">
                  {result.compileOutput && <pre className="whitespace-pre-wrap rounded-xl border border-purple/25 bg-purple/[0.06] p-3 font-mono text-[11px] text-[#D9C8FF]">{result.compileOutput}</pre>}
                  {result.results.map((r) => (
                    <div key={r.index} className={cn('rounded-xl border p-3', r.passed ? 'border-lime/15 bg-lime/[0.02]' : 'border-danger/20 bg-danger/[0.03]')}>
                      <div className="flex items-center justify-between text-[11.5px] font-bold">{r.passed ? <span className="flex items-center gap-1.5 text-lime"><CheckCircle2 className="h-3.5 w-3.5" /> Test {r.index} passed</span> : <span className="flex items-center gap-1.5 text-[#ff9caf]"><XCircle className="h-3.5 w-3.5" /> Test {r.index} failed</span>}<span className="font-mono text-[10px] text-muted">{formatMs(r.runtimeMs)}</span></div>
                      {r.isSample && !r.passed && <div className="mt-2 grid gap-2 text-[10.5px] sm:grid-cols-2"><div><p className="text-[9px] uppercase text-muted">Expected</p><pre className="mt-1 rounded-lg bg-black/30 p-2 font-mono text-lime">{r.expected}</pre></div><div><p className="text-[9px] uppercase text-muted">Yours</p><pre className="mt-1 rounded-lg bg-black/30 p-2 font-mono text-[#ff9caf]">{r.actual || '(empty)'}</pre></div></div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function ArrowRightIcon() {
  return <Swords className="h-4 w-4" />;
}
