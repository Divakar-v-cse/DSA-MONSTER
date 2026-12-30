'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Clock, Crown, Gamepad2, KeyRound, Plus, RefreshCw, Swords, Timer, Trophy, Users, Zap } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Avatar } from '@/components/Avatar';
import { ErrorState, PageLoader, Skeleton, EmptyState } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { get, post } from '@/lib/api';
import type { ProblemCard } from '@/lib/types';
import { cn, DIFFICULTY_STYLES } from '@/lib/utils';

type RoomCard = {
  id: string; code: string; mode: 'SOLO_RACE' | 'TEAM_BATTLE'; status: 'WAITING' | 'ONGOING' | 'FINISHED'; maxPlayers: number;
  durationSec: number; createdAt: string; host: { id: string; name: string; username: string; avatarConfig: any; level: number };
  problem: { slug: string; title: string; difficulty: string; xpReward: number }; participantCount: number; joined: boolean;
};

export default function MultiplayerPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [rooms, setRooms] = useState<RoomCard[]>([]);
  const [problems, setProblems] = useState<ProblemCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [mode, setMode] = useState<'SOLO_RACE' | 'TEAM_BATTLE'>('SOLO_RACE');
  const [problemSlug, setProblemSlug] = useState('');
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [durationSec, setDurationSec] = useState(900);
  const [joinCode, setJoinCode] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [r, p] = await Promise.all([get<{ rooms: RoomCard[] }>('/rooms'), get<{ problems: ProblemCard[] }>('/problems?status=unsolved')]);
      setRooms(r.rooms);
      setProblems(p.problems);
      if (!problemSlug && p.problems.length) setProblemSlug(p.problems[0].slug);
    } catch (e: any) {
      setError(e?.message || 'Could not load multiplayer rooms.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const create = async () => {
    if (!problemSlug) { toast('warning', 'Pick a challenge', 'Choose a problem for the room first.'); return; }
    setBusy('create');
    try {
      const res = await post<any>('/rooms', { problemSlug, mode, maxPlayers: mode === 'TEAM_BATTLE' ? Math.max(4, Math.min(8, maxPlayers)) : Math.max(2, Math.min(8, maxPlayers)), durationSec });
      toast('success', `Room ${res.room.code} created!`, 'Share the code with your friends.');
      router.push(`/multiplayer/${res.room.code}`);
    } catch (e: any) {
      toast('error', 'Could not create room', e?.message);
    } finally {
      setBusy('');
    }
  };

  const join = async (code: string) => {
    const c = code.trim().toUpperCase();
    if (c.length < 4) { toast('warning', 'Enter a room code', 'Codes are 4–12 characters.'); return; }
    setBusy(`join-${c}`);
    try {
      const res = await post<any>('/rooms/join', { code: c });
      router.push(`/multiplayer/${res.room.code}`);
    } catch (e: any) {
      toast('error', 'Could not join room', e?.message);
    } finally {
      setBusy('');
    }
  };

  if (loading) return <AppShell><PageLoader label="Loading the battle lobby…" /></AppShell>;
  if (error) return <AppShell><ErrorState message={error} onRetry={load} /></AppShell>;

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-purple"><Swords className="h-3.5 w-3.5" /> Multiplayer</div>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">Race. Team up. <span className="text-grad-purple">Dominate.</span></h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Create a private room, share the code and solve the same problem head-to-head. Solo races end at the first accepted solution; team battles add up team scores.</p>
          </div>
          <button onClick={load} className="btn-ghost btn-sm self-start sm:self-auto"><RefreshCw className="h-3.5 w-3.5" /> Refresh lobby</button>
        </div>

        <div className="grid gap-5 xl:grid-cols-12">
          {/* Create */}
          <div className="card p-5 sm:p-6 xl:col-span-7">
            <div className="flex items-center justify-between">
              <div><h2 className="font-display text-xl font-bold">Create a battle room</h2><p className="mt-1 text-xs text-muted">You&apos;ll be the host and can start the timer when everyone joins.</p></div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-lime/20 bg-lime/10 text-lime"><Plus className="h-5 w-5" /></span>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Mode</label>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ['SOLO_RACE', 'Solo race', Swords, 'First to solve wins'],
                    ['TEAM_BATTLE', 'Team battle', Users, 'Team A vs Team B'],
                  ] as const).map(([key, label, Icon, sub]) => (
                    <button key={key} onClick={() => setMode(key)} className={cn('rounded-2xl border p-3 text-left transition', mode === key ? 'border-purple/40 bg-purple/10' : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15')}>
                      <Icon className={cn('h-4 w-4', mode === key ? 'text-purple' : 'text-muted')} />
                      <p className="mt-2 text-[12.5px] font-bold">{label}</p><p className="mt-0.5 text-[10px] text-muted">{sub}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="room-problem" className="label">Challenge</label>
                <select id="room-problem" value={problemSlug} onChange={(e) => setProblemSlug(e.target.value)} className="input !py-2.5 text-sm">
                  {problems.length === 0 && <option value="">No unsolved problems — pick any from Arena</option>}
                  {problems.map((p) => <option key={p.slug} value={p.slug}>{p.isBoss ? '★ ' : ''}{p.title} · {p.difficulty}</option>)}
                </select>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div><label htmlFor="room-size" className="label">Max players</label><select id="room-size" value={maxPlayers} onChange={(e) => setMaxPlayers(Number(e.target.value))} className="input !py-2 text-xs">{[2, 4, 6, 8].map((n) => <option key={n} value={n}>{n} players</option>)}</select></div>
                  <div><label htmlFor="room-time" className="label">Timer</label><select id="room-time" value={durationSec} onChange={(e) => setDurationSec(Number(e.target.value))} className="input !py-2 text-xs">{[300, 600, 900, 1200, 1800, 3600].map((n) => <option key={n} value={n}>{n / 60} minutes</option>)}</select></div>
                </div>
              </div>
            </div>
            <button onClick={create} disabled={busy === 'create' || !problemSlug} className="btn-primary mt-5 w-full sm:w-auto">{busy === 'create' ? 'Creating room…' : 'Create room & get code'} <ArrowRight className="h-4 w-4" /></button>
            <p className="mt-3 text-[11px] text-muted">Only accepted submissions score. First accepted solution in a solo race wins instantly — in team mode the highest combined team score wins when everyone solves or time runs out.</p>
          </div>

          {/* Join by code */}
          <div className="card p-5 sm:p-6 xl:col-span-5">
            <div className="flex items-center justify-between">
              <div><h2 className="font-display text-xl font-bold">Join with a code</h2><p className="mt-1 text-xs text-muted">Got an invite? Enter the 6-character code.</p></div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan/20 bg-cyan/10 text-cyan"><KeyRound className="h-5 w-5" /></span>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); void join(joinCode); }} className="mt-5">
              <label htmlFor="join-code" className="label">Room code</label>
              <div className="flex gap-2">
                <input id="join-code" value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8))} placeholder="e.g. TEAM01" className="input !py-3 text-center font-mono text-lg font-bold uppercase tracking-[0.25em]" maxLength={8} />
                <button type="submit" disabled={busy === `join-${joinCode}` || joinCode.length < 4} className="btn-cyan shrink-0">{busy.startsWith('join') ? 'Joining…' : 'Join'}</button>
              </div>
            </form>
            <div className="mt-5 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">How scoring works</p>
              <ul className="mt-2.5 space-y-2 text-[12px] leading-relaxed text-muted">
                <li className="flex gap-2"><span className="font-mono font-bold text-lime">+100</span> first accepted submission for the room problem</li>
                <li className="flex gap-2"><span className="font-mono font-bold text-cyan">SOLO</span> first solver finishes the room immediately</li>
                <li className="flex gap-2"><span className="font-mono font-bold text-purple">TEAM</span> scores add up per team; highest total wins</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Open rooms */}
        <div>
          <div className="mb-4 flex items-end justify-between">
            <div><h2 className="font-display text-2xl font-bold">Open rooms</h2><p className="mt-1 text-sm text-muted">Jump into a public lobby or spectate a race in progress.</p></div>
            <span className="chip">{rooms.length} live</span>
          </div>
          {rooms.length === 0 ? (
            <EmptyState icon={<Gamepad2 className="h-5 w-5" />} title="No open rooms right now" description="Create the first one above and share the code — your friends can join from any device." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {rooms.map((r) => (
                <div key={r.id} className="card card-hover flex flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={cn('rounded-full border px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider', r.mode === 'TEAM_BATTLE' ? 'border-purple/30 bg-purple/10 text-purple' : 'border-cyan/30 bg-cyan/10 text-cyan')}>{r.mode === 'TEAM_BATTLE' ? 'Team battle' : 'Solo race'}</span>
                      {r.status === 'ONGOING' && <span className="chip-lime !px-2 !py-0.5 !text-[9px]"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime" /> LIVE</span>}
                    </div>
                    <span className="font-mono text-[11px] font-bold tracking-[0.18em] text-muted">{r.code}</span>
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-lg font-bold">{r.problem.title}</h3>
                      <div className="mt-1.5 flex items-center gap-2"><span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-bold', DIFFICULTY_STYLES[r.problem.difficulty])}>{r.problem.difficulty}</span><span className="text-[11px] text-muted">+{r.problem.xpReward} XP</span></div>
                    </div>
                    <span className="flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2 text-[10.5px] text-muted"><Users className="h-3.5 w-3.5" /> {r.participantCount}/{r.maxPlayers}</span>
                  </div>
                  <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
                    <Avatar config={r.host.avatarConfig} size={30} ring={false} />
                    <div className="min-w-0 flex-1"><p className="truncate text-[11.5px] font-bold">{r.host.name} <span className="font-normal text-muted">· host</span></p><p className="text-[10px] text-muted">Level {r.host.level}</p></div>
                    <span className="inline-flex items-center gap-1 text-[10px] text-muted"><Timer className="h-3 w-3" /> {r.durationSec / 60} min</span>
                  </div>
                  <button onClick={() => join(r.code)} disabled={busy === `join-${r.code}`} className={cn('mt-4 w-full', r.joined ? 'btn-ghost' : 'btn-primary')}>{busy === `join-${r.code}` ? 'Joining…' : r.joined ? 'Enter your room' : r.status === 'ONGOING' ? 'Join late' : 'Join room'} <ArrowRight className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
