'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, Bot, Brain, Code2, Eraser, Lightbulb, Loader2, MessageSquare, Send, Sparkles, Target, TrendingUp, Trophy, Zap,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Avatar } from '@/components/Avatar';
import { ErrorState, PageLoader, Progress } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { del, get, post } from '@/lib/api';
import type { MentorInsights, ProblemCard } from '@/lib/types';
import { cn, DIFFICULTY_STYLES } from '@/lib/utils';

type Msg = { role: 'user' | 'assistant'; content: string; provider?: string; mode?: string };
type Mode = 'chat' | 'hint' | 'explain' | 'review' | 'interview';

const MODES: { key: Mode; label: string; icon: any; hint: string }[] = [
  { key: 'chat', label: 'Chat', icon: MessageSquare, hint: 'Ask any DSA concept' },
  { key: 'hint', label: 'Hint', icon: Lightbulb, hint: 'Progressive nudge for a problem' },
  { key: 'interview', label: 'Mock Interview', icon: Trophy, hint: 'Practise thinking out loud' },
  { key: 'review', label: 'Review Code', icon: Code2, hint: 'Static review of your solution' },
  { key: 'explain', label: 'Explain Code', icon: Brain, hint: 'What does this code do?' },
];

export default function MentorPage() {
  const { toast } = useToast();
  const [insights, setInsights] = useState<MentorInsights | null>(null);
  const [problems, setProblems] = useState<ProblemCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [lang, setLang] = useState<'en' | 'kn'>('en');
  const [mode, setMode] = useState<Mode>('chat');
  const [problemSlug, setProblemSlug] = useState('');
  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [hintLevel, setHintLevel] = useState(1);
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [ins, hist, probs] = await Promise.all([
        get<MentorInsights>('/mentor/insights'),
        get<{ messages: any[] }>('/mentor/history?limit=30').catch(() => ({ messages: [] })),
        get<{ problems: ProblemCard[] }>('/problems?status=unsolved').catch(() => ({ problems: [] })),
      ]);
      setInsights(ins);
      setProblems(probs.problems.slice(0, 60));
      if (hist.messages?.length) {
        setMessages(hist.messages.map((m) => ({ role: m.role, content: m.content, mode: m.mode })));
      } else {
        setMessages([{ role: 'assistant', content: `Hey! I'm Byte, your DSA mentor. I can explain concepts in English or ಕನ್ನಡ, give progressive hints on any Arena problem, review your code and run mock interviews.\n\nWhat are we sharpening today?` }]);
      }
    } catch (e: any) {
      setError(e?.message || 'Could not load the mentor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, busy]);

  const send = async (preset?: string) => {
    const text = (preset ?? input).trim();
    if ((!text && !(code.trim() && (mode === 'review' || mode === 'explain'))) || busy) return;
    const history = messages.slice(-8).map((m) => ({ role: m.role, content: m.content }));
    const userMsg: Msg = { role: 'user', content: text || '(code submitted for review)' };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setBusy(true);
    try {
      const level = mode === 'hint' ? hintLevel : undefined;
      const res = await post<any>('/mentor/chat', {
        message: text || 'Review my code.', mode, language: lang,
        problemSlug: problemSlug || undefined,
        code: showCode || mode === 'review' || mode === 'explain' ? code || undefined : undefined,
        hintLevel: level, history,
      });
      setMessages((m) => [...m, { role: 'assistant', content: res.reply, provider: res.providerLabel, mode }]);
      if (mode === 'hint') {
        if (res.hasMoreHints) setHintLevel((res.hintLevel || hintLevel) + 1);
        else if (res.exhausted) setHintLevel(1);
      }
    } catch (e: any) {
      setMessages((m) => [...m, { role: 'assistant', content: e?.message || 'My link flickered. Try again in a moment.' }]);
    } finally {
      setBusy(false);
    }
  };

  const clear = async () => {
    try {
      await del('/mentor/history');
      setMessages([{ role: 'assistant', content: 'Fresh start. What should we work on?' }]);
      setHintLevel(1);
      toast('info', 'Conversation cleared', 'Your mentor history has been reset.');
    } catch (e: any) {
      toast('error', 'Could not clear history', e?.message);
    }
  };

  const selectMode = (m: Mode) => {
    setMode(m);
    setHintLevel(1);
    setShowCode(m === 'review' || m === 'explain');
    if (m === 'interview') setInput('');
  };

  if (loading) return <AppShell><PageLoader label="Waking up your mentor…" /></AppShell>;
  if (error || !insights) return <AppShell><ErrorState message={error || 'Mentor unavailable'} onRetry={load} /></AppShell>;

  const activeMode = MODES.find((m) => m.key === mode)!;

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-cyan"><Sparkles className="h-3.5 w-3.5" /> AI Personal Mentor</div>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">Meet <span className="text-grad-lime">Byte.</span></h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Explanations in English and ಕನ್ನಡ, progressive hints, code reviews and mock interviews. Byte adapts to your weak areas — without handing you full solutions on a plate.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.035] p-1">
              <button onClick={() => setLang('en')} className={cn('rounded-lg px-3 py-1.5 text-[11px] font-bold transition', lang === 'en' ? 'bg-lime text-[#07090D]' : 'text-muted hover:text-frost')}>English</button>
              <button onClick={() => setLang('kn')} className={cn('rounded-lg px-3 py-1.5 font-kn text-[12px] font-bold transition', lang === 'kn' ? 'bg-cyan text-[#04110F]' : 'text-muted hover:text-frost')}>ಕನ್ನಡ</button>
            </div>
            <button onClick={clear} className="btn-ghost btn-sm"><Eraser className="h-3.5 w-3.5" /> Clear</button>
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          {/* Chat */}
          <div className="card flex min-h-[620px] flex-col overflow-hidden xl:h-[calc(100vh-190px)]">
            <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-white/[0.07] p-3">
              {MODES.map((m) => (
                <button key={m.key} onClick={() => selectMode(m.key)} className={cn('inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[11.5px] font-bold transition', mode === m.key ? 'border-cyan/40 bg-cyan/10 text-cyan' : 'border-white/[0.07] bg-white/[0.02] text-muted hover:text-frost')}>
                  <m.icon className="h-3.5 w-3.5" /> {m.label}
                </button>
              ))}
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
              {messages.map((m, i) => (
                <div key={i} className={cn('flex gap-3', m.role === 'user' ? 'flex-row-reverse' : '')}>
                  {m.role === 'assistant' ? (
                    <Avatar size={34} className="mt-0.5" />
                  ) : (
                    <span className="mt-0.5 flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[10px] font-bold text-muted">YOU</span>
                  )}
                  <div className={cn('max-w-[86%] sm:max-w-[78%]')}>
                    <div className={cn('whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed', m.role === 'user' ? 'rounded-br-md bg-lime/15 text-[#E6FFC2]' : 'rounded-bl-md border border-white/[0.07] bg-white/[0.03] text-[#CCD8E4]', m.role === 'assistant' && lang === 'kn' && /[\u0C80-\u0CFF]/.test(m.content) && 'font-kn')}>
                      {m.content}
                    </div>
                    {m.role === 'assistant' && m.provider && (
                      <p className="mt-1.5 px-1 text-[9.5px] uppercase tracking-wider text-muted/60">{m.provider}{m.provider.startsWith('Local') ? ' · add AI_API_KEY for open-ended coaching' : ''}</p>
                    )}
                  </div>
                </div>
              ))}
              {busy && (
                <div className="flex items-center gap-3">
                  <Avatar size={34} />
                  <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-white/[0.07] bg-white/[0.03] px-4 py-3 text-xs text-muted"><Loader2 className="h-3.5 w-3.5 animate-spin text-cyan" /> Byte is thinking…</div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Context row */}
            <div className="shrink-0 border-t border-white/[0.07] bg-white/[0.015] px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted">{activeMode.label} mode</span>
                <span className="text-[11px] text-muted/70">· {activeMode.hint}</span>
                {(mode === 'hint' || mode === 'explain' || mode === 'review') && (
                  <select value={problemSlug} onChange={(e) => { setProblemSlug(e.target.value); setHintLevel(1); }} className="ml-auto max-w-[260px] rounded-lg border border-white/10 bg-[#0A0F16] px-2.5 py-1.5 text-[11px] text-frost outline-none focus:border-cyan/50" aria-label="Active problem">
                    <option value="">No active problem</option>
                    {problems.map((p) => <option key={p.slug} value={p.slug}>{p.isBoss ? '★ ' : ''}{p.title}</option>)}
                  </select>
                )}
              </div>
              {showCode && (
                <textarea value={code} onChange={(e) => setCode(e.target.value)} rows={4} spellCheck={false} placeholder="Paste your code here for a static review (it is not executed)…" className="mt-2.5 w-full resize-y rounded-xl border border-white/10 bg-[#080C12] p-3 font-mono text-[11.5px] text-[#D7E3EE] outline-none focus:border-cyan/40" />
              )}
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {mode === 'interview' ? (
                  <>
                    <button onClick={() => send('Start a mock interview')} disabled={busy} className="rounded-full border border-purple/30 bg-purple/10 px-3 py-1 text-[10.5px] font-bold text-purple">Start / next question</button>
                    <button onClick={() => send('I would use a hash map for O(n) time.')} disabled={busy} className="rounded-full border border-white/10 px-3 py-1 text-[10.5px] text-muted hover:text-frost">Sample answer</button>
                  </>
                ) : mode === 'hint' ? (
                  <>
                    {[1, 2, 3].map((n) => <button key={n} onClick={() => { setHintLevel(n); }} className={cn('rounded-full border px-3 py-1 text-[10.5px] font-semibold', hintLevel === n ? 'border-lime/40 bg-lime/10 text-lime' : 'border-white/10 text-muted')}>Next hint = {n}</button>)}
                    <span className="self-center text-[10px] text-muted/60">Pick the problem above, then send a message.</span>
                  </>
                ) : (
                  ['What are my weak areas?', 'Explain recursion with an example', 'How do I get better at DP?'].map((p) => (
                    <button key={p} onClick={() => send(p)} disabled={busy} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[10.5px] font-semibold text-muted transition hover:border-cyan/30 hover:text-cyan disabled:opacity-50">{p}</button>
                  ))
                )}
              </div>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); void send(); }} className="flex shrink-0 items-end gap-2 border-t border-white/[0.07] p-3.5">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(); } }}
                rows={1}
                placeholder={mode === 'interview' ? 'Explain your approach, then your complexity…' : lang === 'kn' ? 'Byte ಗೆ ಪ್ರಶ್ನೆ ಕೇಳಿ…' : mode === 'hint' ? 'Ask for a hint on the selected problem…' : 'Ask Byte anything about DSA…'}
                className="input max-h-32 min-h-[46px] flex-1 resize-y !py-3"
                aria-label="Message Byte"
              />
              <button type="submit" disabled={busy || (!input.trim() && !(code.trim() && showCode))} className="btn-primary !px-4 !py-3" aria-label="Send message">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </form>
          </div>

          {/* Insights */}
          <aside className="space-y-4">
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Your mentor readout</h2>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-cyan/20 bg-cyan/10 text-cyan"><TrendingUp className="h-4 w-4" /></span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {[['Solved', insights.summary.solved], ['Accuracy', `${insights.summary.accuracy}%`], ['Lessons', insights.summary.lessonsCompleted]].map(([l, v]) => (
                  <div key={l as string} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-center"><p className="font-display text-xl font-bold text-cyan">{v}</p><p className="mt-0.5 text-[9.5px] uppercase tracking-wider text-muted">{l}</p></div>
                ))}
              </div>
            </div>

            <div className="card p-5">
              <h2 className="flex items-center gap-2 font-display text-base font-bold"><Target className="h-4 w-4 text-[#ff8da1]" /> Weak areas</h2>
              {insights.weakAreas.length === 0 ? (
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted">Not enough failed submissions yet to detect patterns. Keep solving — Byte will flag topics that need another look.</p>
              ) : (
                <div className="mt-3 space-y-3">
                  {insights.weakAreas.map((w) => (
                    <div key={w.topic} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                      <div className="flex items-center justify-between gap-2"><p className="text-[12.5px] font-bold">{w.topic}</p><span className="font-mono text-[10px] text-[#ff9caf]">{w.accuracy}%</span></div>
                      <Progress value={w.accuracy} color="#FF5C7A" height={4} className="mt-2" />
                      <p className="mt-2 text-[10.5px] leading-relaxed text-muted">{w.advice}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {insights.strengths.length > 0 && (
              <div className="card p-5">
                <h2 className="flex items-center gap-2 font-display text-base font-bold"><Trophy className="h-4 w-4 text-lime" /> Strengths</h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {insights.strengths.map((s) => <span key={s.topic} className="chip-lime !text-[10.5px]">{s.topic} · {s.accuracy}%</span>)}
                </div>
              </div>
            )}

            {insights.nextLessons.length > 0 && (
              <div className="card p-5">
                <h2 className="flex items-center gap-2 font-display text-base font-bold"><Zap className="h-4 w-4 text-cyan" /> Next lessons</h2>
                <div className="mt-3 space-y-2">
                  {insights.nextLessons.map((l) => (
                    <Link key={l.slug} href={`/learn/${l.slug}`} className="group flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5 transition hover:border-cyan/25">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: l.world.accent }} />
                      <div className="min-w-0 flex-1"><p className="truncate text-[12px] font-bold group-hover:text-cyan">{l.title}</p><p className="text-[10px] text-muted">{l.world.title} · {l.minutes} min</p></div>
                      <ArrowRight className="h-3.5 w-3.5 text-muted" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {insights.recommendations.length > 0 && (
              <div className="card p-5">
                <h2 className="flex items-center gap-2 font-display text-base font-bold"><Code2 className="h-4 w-4 text-purple" /> Recommended practice</h2>
                <div className="mt-3 space-y-2">
                  {insights.recommendations.map((p) => (
                    <Link key={p.slug} href={`/arena/${p.slug}`} className="group flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5 transition hover:border-purple/25">
                      <span className={cn('rounded-md border px-1.5 py-0.5 text-[8px] font-bold', DIFFICULTY_STYLES[p.difficulty])}>{p.difficulty[0]}</span>
                      <div className="min-w-0 flex-1"><p className="truncate text-[12px] font-bold group-hover:text-purple">{p.title}</p><p className="text-[10px] text-muted">{p.world?.title} · +{p.xpReward} XP</p></div>
                      <ArrowRight className="h-3.5 w-3.5 text-muted" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
