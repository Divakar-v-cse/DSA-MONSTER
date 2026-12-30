'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Building2, Crown, Flame, Globe2, Medal, RefreshCw, Star, Trophy, Users, Zap } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Avatar } from '@/components/Avatar';
import { ErrorState, PageLoader, Skeleton } from '@/components/ui';
import { get } from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';
import type { LeaderboardData } from '@/lib/types';
import { cn, formatNumber } from '@/lib/utils';

const SCOPES = [
  { key: 'global', label: 'Global', icon: Globe2, desc: 'All monsters, ranked by total XP.' },
  { key: 'weekly', label: 'This week', icon: Zap, desc: 'XP earned in the last 7 days.' },
  { key: 'friends', label: 'Friends', icon: Users, desc: 'You and the monsters you follow.' },
  { key: 'college', label: 'My college', icon: Building2, desc: 'Your campus leaderboard.' },
];

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [scope, setScope] = useState('global');
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (s: string) => {
    setLoading(true);
    setError('');
    try {
      setData(await get<LeaderboardData>(`/gamification/leaderboard?scope=${s}`));
    } catch (e: any) {
      setError(e?.message || 'Could not load the leaderboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(scope); }, [scope]);

  const active = SCOPES.find((s) => s.key === scope)!;
  const scoreOf = (e: any) => (scope === 'weekly' ? e.weeklyXp ?? e.score ?? 0 : e.xp);
  const top3 = data?.entries.slice(0, 3) || [];
  const rest = data?.entries.slice(3) || [];
  const meInList = Boolean(data?.entries.some((e) => e.isMe));

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-amber"><Trophy className="h-3.5 w-3.5" /> Hall of Monsters</div>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">The <span className="text-grad-lime">Leaderboard</span></h1>
            <p className="mt-2 max-w-2xl text-sm text-muted">{active.desc} Rankings update as monsters solve problems, complete lessons and defeat bosses.</p>
          </div>
          <button onClick={() => load(scope)} className="btn-ghost btn-sm self-start sm:self-auto"><RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} /> Refresh</button>
        </div>

        {/* Tabs */}
        <div className="card flex flex-wrap gap-1.5 p-2">
          {SCOPES.map((s) => (
            <button key={s.key} onClick={() => setScope(s.key)} className={cn('inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[12.5px] font-bold transition sm:flex-none', scope === s.key ? 'bg-lime text-[#07090D]' : 'text-muted hover:bg-white/[0.04] hover:text-frost')}>
              <s.icon className="h-4 w-4" /> {s.label}
            </button>
          ))}
          {scope === 'college' && user && <span className="ml-auto hidden items-center gap-1.5 self-center px-3 text-[11px] text-muted sm:flex"><Building2 className="h-3.5 w-3.5" /> {user.college}</span>}
        </div>

        {error ? (
          <ErrorState message={error} onRetry={() => load(scope)} />
        ) : loading && !data ? (
          <div className="grid gap-4"><Skeleton className="h-64 w-full !rounded-3xl" /><Skeleton className="h-80 w-full !rounded-3xl" /></div>
        ) : data && data.entries.length === 0 ? (
          <div className="card p-10 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-muted"><Users className="h-6 w-6" /></span>
            <h2 className="mt-4 font-display text-xl font-bold">No monsters here yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">{scope === 'friends' ? 'Follow friends from your network to populate this board.' : 'Be the first to earn XP in this group.'}</p>
            {scope === 'friends' && <Link href="/profile" className="btn-primary btn-sm mt-5">Find friends <ArrowRight className="h-3.5 w-3.5" /></Link>}
          </div>
        ) : data ? (
          <>
            {/* Podium */}
            <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b from-[#131B25] to-[#0A0F16] p-5 shadow-card sm:p-8">
              <div className="pointer-events-none absolute inset-0 dot-bg opacity-25" />
              <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-amber/10 blur-3xl" />
              <div className="relative mx-auto grid max-w-3xl grid-cols-3 items-end gap-3 sm:gap-6">
                {[1, 0, 2].map((pos) => {
                  const e = top3[pos];
                  if (!e) return <div key={pos} />;
                  const first = pos === 0;
                  const colors = first ? ['#FFE27A', '#C58A1A'] : pos === 1 ? ['#D7E0EA', '#7C8A99'] : ['#E8A375', '#8A4B2A'];
                  return (
                    <div key={e.id} className={cn('flex flex-col items-center text-center', first ? 'pb-6' : 'pb-2')}>
                      {first && <Crown className="mb-2 h-7 w-7 text-amber drop-shadow-[0_0_12px_rgba(255,194,77,0.7)]" />}
                      <div className="relative">
                        <Avatar config={e.avatarConfig} size={first ? 86 : 66} glow={first} />
                        <span className="absolute -bottom-2 left-1/2 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full font-mono text-[11px] font-extrabold text-[#07090D]" style={{ background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})` }}>{e.rank}</span>
                      </div>
                      <p className={cn('mt-4 max-w-full truncate font-display font-bold', first ? 'text-lg sm:text-xl' : 'text-sm sm:text-base')}>{e.name} {e.isMe && <span className="text-[10px] text-lime">· you</span>}</p>
                      <p className="mt-0.5 max-w-full truncate text-[10px] text-muted sm:text-[11px]">{e.college}</p>
                      <div className={cn('mt-3 flex w-full flex-col items-center rounded-t-2xl border border-white/10 bg-gradient-to-t px-2 py-3', first ? 'from-amber/15 to-amber/[0.03] pt-5' : 'from-white/[0.05] to-transparent')}>
                        <span className="font-display text-xl font-bold sm:text-2xl" style={{ color: first ? '#FFE27A' : colors[0] }}>{formatNumber(scoreOf(e))}</span>
                        <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-muted">XP</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Me card if outside top list */}
            {data.me && !meInList && (
              <div className="card flex flex-wrap items-center justify-between gap-3 border-lime/25 bg-lime/[0.045] p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 font-mono text-sm font-bold text-lime">#{data.me.rank}</span>
                  <Avatar config={data.me.avatarConfig} size={38} />
                  <div><p className="text-sm font-bold">{data.me.name} <span className="text-[10px] text-lime">· you</span></p><p className="text-[11px] text-muted">{data.me.college} · Level {data.me.level} {data.me.rankName}</p></div>
                </div>
                <span className="font-display text-xl font-bold text-lime">{formatNumber(scoreOf(data.me))} XP</span>
              </div>
            )}

            {/* Table */}
            <div className="card overflow-hidden">
              <div className="hidden items-center gap-4 border-b border-white/[0.07] bg-white/[0.02] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.15em] text-muted sm:flex">
                <span className="w-10">Rank</span><span className="flex-1">Monster</span><span className="hidden w-44 md:block">College</span><span className="w-20 text-center">Level</span><span className="w-20 text-center">Streak</span><span className="w-28 text-right">XP</span>
              </div>
              {rest.map((e, i) => (
                <div key={e.id} className={cn('flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-white/[0.05] px-4 py-3.5 last:border-0 sm:flex-nowrap sm:px-5', e.isMe && 'bg-lime/[0.05]')}>
                  <span className="flex w-10 items-center font-mono text-sm font-bold text-muted">#{e.rank}</span>
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Avatar config={e.avatarConfig} size={36} ring={false} />
                    <div className="min-w-0"><p className="truncate text-[13px] font-bold">{e.name} {e.isMe && <span className="text-[10px] text-lime">· you</span>}</p><p className="truncate text-[10.5px] text-muted sm:hidden">{e.college}</p><p className="hidden text-[10.5px] text-muted sm:block">@{e.username} · {e.rankName}</p></div>
                  </div>
                  <span className="hidden w-44 truncate text-[11.5px] text-muted md:block">{e.college}</span>
                  <span className="hidden w-20 text-center sm:block"><span className="chip-cyan !px-2 !py-0.5 !text-[10px]">Lv {e.level}</span></span>
                  <span className="hidden w-20 items-center justify-center gap-1 text-center text-[11.5px] text-muted sm:flex"><Flame className="h-3 w-3 text-orange-400" /> {e.streak}</span>
                  <span className="ml-auto w-24 text-right font-mono text-[12.5px] font-bold text-lime sm:w-28">{formatNumber(scoreOf(e))}</span>
                </div>
              ))}
              {rest.length === 0 && <p className="px-5 py-6 text-center text-xs text-muted">Only the podium is occupied so far.</p>}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5"><Medal className="h-3.5 w-3.5 text-amber" /> {scope === 'global' ? `${data.total} monsters competing` : `${data.entries.length} monsters on this board`}</span>
              <span className="inline-flex items-center gap-1.5"><Star className="h-3.5 w-3.5 text-cyan" /> Ties are broken by total XP</span>
            </div>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
