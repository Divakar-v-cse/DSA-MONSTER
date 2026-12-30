'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, Flame, Zap, Target, BookOpen, Skull, Trophy, Clock, Play, CheckCircle2, Gift, ChevronRight, Swords, Map,
  TrendingUp, Coins, Sparkles, Code2, Lock, Medal, Activity, Star, GraduationCap,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { TrackHomeCard } from '@/components/tracks/TrackHomeCard';
import { MasteryHomeCard } from '@/components/mastery/MasteryHomeCard';
import { Avatar } from '@/components/Avatar';
import { WorldArt } from '@/components/WorldArt';
import { WorldMap } from '@/components/WorldMap';
import { Icon } from '@/components/Icon';
import { Progress, PageLoader, ErrorState, EmptyState } from '@/components/ui';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/Toast';
import { get, post } from '@/lib/api';
import type { DashboardData, Mission, Quest } from '@/lib/types';
import { cn, formatNumber, timeAgo, DIFFICULTY_STYLES, STATUS_STYLES, TIER_STYLES } from '@/lib/utils';

function ActivityChart({ data }: { data: { date: string; xp: number }[] }) {
  const W = 560, H = 132, padX = 6, top = 12, bottom = 24;
  const max = Math.max(50, ...data.map((d) => d.xp));
  const points = data.map((d, i) => {
    const x = padX + (i / Math.max(1, data.length - 1)) * (W - padX * 2);
    const y = top + (1 - d.xp / max) * (H - top - bottom);
    return { x, y, ...d };
  });
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const area = `${line} L${points[points.length - 1]?.x ?? W} ${H - bottom} L${points[0]?.x ?? 0} ${H - bottom} Z`;
  return (
    <div className="w-full overflow-hidden">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-[132px] w-full" preserveAspectRatio="none" role="img" aria-label="XP earned over the last 14 days">
        <defs>
          <linearGradient id="xp-area" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#B6FF3B" stopOpacity="0.3" />
            <stop offset="1" stopColor="#B6FF3B" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" x2={W} y1={top + f * (H - top - bottom)} y2={top + f * (H - top - bottom)} stroke="rgba(255,255,255,0.05)" strokeDasharray="3 5" />
        ))}
        <path d={area} fill="url(#xp-area)" />
        <path d={line} fill="none" stroke="#B6FF3B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        {points.map((p, i) => (
          (i % 2 === 0 || p.xp > 0) && <circle key={p.date} cx={p.x} cy={p.y} r={p.xp > 0 ? 3 : 2} fill="#07090D" stroke={p.xp > 0 ? '#B6FF3B' : '#334155'} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        ))}
        {points.map((p, i) => (i % 3 === 0 || i === points.length - 1) && (
          <text key={`t-${p.date}`} x={p.x} y={H - 6} textAnchor="middle" fill="#66717f" fontSize="9" fontFamily="Manrope, sans-serif">{new Date(p.date + 'T00:00:00Z').toLocaleDateString('en-US', { day: 'numeric', month: 'short', timeZone: 'UTC' })}</text>
        ))}
      </svg>
    </div>
  );
}

function MissionRow({ m, kind, claiming, onClaim }: { m: Mission | Quest; kind: 'mission' | 'quest'; claiming: string | null; onClaim: (m: Mission | Quest) => void }) {
  const done = m.completed;
  return (
    <div className={cn('rounded-2xl border p-3.5 transition', done && !m.claimed ? 'border-lime/25 bg-lime/[0.045]' : 'border-white/[0.06] bg-white/[0.02]')}>
      <div className="flex items-start gap-3">
        <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border', done ? 'border-lime/25 bg-lime/10 text-lime' : 'border-white/10 bg-white/[0.04] text-muted')}>
          <Icon name={m.icon} className="h-[18px] w-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-bold leading-tight">{m.title}</p>
              <p className="mt-0.5 text-[11.5px] leading-snug text-muted">{m.description}</p>
            </div>
            <span className="chip shrink-0 !border-lime/20 !text-lime">+{m.xpReward} XP</span>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <Progress value={m.percent} height={6} className="flex-1" />
            <span className="w-10 shrink-0 text-right font-mono text-[10.5px] text-muted">{Math.min(m.progress, m.targetCount)}/{m.targetCount}</span>
          </div>
        </div>
        <div className="shrink-0 self-center">
          {m.claimed ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted"><CheckCircle2 className="h-3.5 w-3.5 text-lime" /> Claimed</span>
          ) : m.completed ? (
            <button onClick={() => onClaim(m)} disabled={claiming === m.id} className="btn-primary btn-sm !px-3">
              {claiming === m.id ? 'Claiming…' : 'Claim'}
            </button>
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-muted/60"><Lock className="h-3.5 w-3.5" /></span>
          )}
        </div>
      </div>
      {kind === 'quest' && <span className="sr-only">Weekly quest</span>}
    </div>
  );
}

export default function DashboardPage() {
  const { refresh: refreshAuth } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [claiming, setClaiming] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError('');
      const d = await get<DashboardData>('/gamification/dashboard');
      setData(d);
    } catch (e: any) {
      setError(e?.message || 'Could not load your dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const claim = async (m: Mission | Quest, kind: 'mission' | 'quest') => {
    setClaiming(m.id);
    try {
      const res = await post<any>(kind === 'mission' ? `/gamification/missions/${m.id}/claim` : `/gamification/quests/${m.id}/claim`);
      toast('success', `+${m.xpReward} XP claimed!`, `${m.title} complete.${res?.leveledUp ? ` You reached level ${res.level}!` : ''}`);
      await Promise.all([load(), refreshAuth()]);
    } catch (e: any) {
      toast('error', 'Could not claim reward', e?.message);
    } finally {
      setClaiming(null);
    }
  };

  const continueWorld = useMemo(() => {
    if (!data?.continueLesson) return null;
    return data.worlds.find((w) => w.slug === data.continueLesson!.worldSlug) || null;
  }, [data]);

  if (loading) return <AppShell><PageLoader label="Loading your dashboard…" /></AppShell>;
  if (error || !data) return <AppShell><ErrorState message={error || 'Dashboard unavailable'} onRetry={() => { setLoading(true); void load(); }} /></AppShell>;

  const { user, stats } = data;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user.name.split(' ')[0];
  const unlockedAchievements = data.achievements.filter((a) => a.unlocked);

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">{greeting}, monster</p>
            <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight sm:text-4xl">Welcome back, <span className="text-grad-lime">{firstName}.</span></h1>
            <p className="mt-2 text-sm text-muted">You&apos;re rank <span className="font-bold text-frost">#{stats.rank}</span> of {stats.totalStudents} monsters · {stats.weeklyXp > 0 ? `${formatNumber(stats.weeklyXp)} XP earned this week` : 'Start a quest to earn XP this week'}.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip-cyan"><Sparkles className="h-3 w-3" /> Season 01</span>
            <Link href="/arena" className="btn-primary btn-sm"><Swords className="h-3.5 w-3.5" /> Enter Arena</Link>
          </div>
        </div>

        <TrackHomeCard />
            <MasteryHomeCard />

        {/* Monster ID + stats */}
        <div className="grid gap-4 xl:grid-cols-12">
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#121A24] via-[#0D131C] to-[#0A0E15] p-5 shadow-card sm:p-6 xl:col-span-5">
            <div className="pointer-events-none absolute -right-16 -top-10 h-64 w-64 rounded-full bg-lime/10 blur-3xl" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/byte-avatar.webp" alt="" className="pointer-events-none absolute -bottom-16 -right-8 h-64 w-64 rounded-full object-cover opacity-20 mix-blend-screen" style={{ WebkitMaskImage: 'radial-gradient(circle, #000 45%, transparent 72%)', maskImage: 'radial-gradient(circle, #000 45%, transparent 72%)' }} />
            <div className="relative flex items-start gap-4">
              <div className="relative">
                <Avatar config={user.avatarConfig} size={84} glow />
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-lime/40 bg-[#0A0F16] px-2.5 py-0.5 font-mono text-[10px] font-bold text-lime">LV {user.level}</span>
              </div>
              <div className="min-w-0 flex-1 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-2xl font-bold leading-tight">{user.name}</h2>
                  <span className="chip-lime !py-0.5">{user.avatarConfig?.title || 'Rookie'}</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-cyan">{user.rankInfo.name}</p>
                <p className="mt-1 text-xs text-muted">@{user.username} · {user.college}</p>
              </div>
            </div>
            <div className="relative mt-5">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold">
                <span className="text-muted">Level progress</span>
                <span className="text-lime">{formatNumber(user.xp)} XP</span>
              </div>
              <Progress value={user.levelProgress.percent} height={9} />
              <div className="mt-1.5 flex justify-between text-[10.5px] text-muted">
                <span>{user.levelProgress.xpIntoLevel} / {user.levelProgress.xpForNext} XP</span>
                <span>{user.levelProgress.xpToNext} XP to level {user.level + 1}</span>
              </div>
            </div>
            <div className="relative mt-5 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5">
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted"><Flame className="h-3 w-3 text-orange-400" /> Streak</div>
                <p className="mt-1 font-display text-xl font-bold">{user.streak}<span className="ml-1 text-xs font-medium text-muted">days</span></p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5">
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted"><Coins className="h-3 w-3 text-amber" /> Coins</div>
                <p className="mt-1 font-display text-xl font-bold">{formatNumber(user.coins)}</p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5">
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted"><TrendingUp className="h-3 w-3 text-cyan" /> Today</div>
                <p className="mt-1 font-display text-xl font-bold">{stats.todayXp}<span className="ml-1 text-xs font-medium text-muted">XP</span></p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 xl:col-span-7 xl:grid-cols-2">
            {[
              { label: 'Problems solved', value: stats.problemsSolved, total: stats.totalProblems, sub: `${stats.acceptanceRate}% acceptance rate`, icon: Code2, color: '#B6FF3B' },
              { label: 'Lessons completed', value: stats.lessonsCompleted, total: stats.totalLessons, sub: `${Math.round((stats.lessonsCompleted / Math.max(1, stats.totalLessons)) * 100)}% of the curriculum`, icon: BookOpen, color: '#39E6D2' },
              { label: 'Bosses defeated', value: stats.bossesDefeated, total: stats.totalBosses, sub: stats.bossesDefeated >= 4 ? 'Sorting Desert cleared' : 'Next: keep clearing worlds', icon: Skull, color: '#A78BFA' },
              { label: 'Global rank', value: `#${stats.rank}`, total: null, sub: `of ${stats.totalStudents} monsters`, icon: Trophy, color: '#FFB84D' },
            ].map((s) => (
              <div key={s.label} className="card card-hover relative overflow-hidden p-4 sm:p-5">
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full blur-2xl" style={{ background: `${s.color}1f` }} />
                <div className="relative flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">{s.label}</p>
                    <p className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-[34px]" style={{ color: s.color }}>
                      {typeof s.value === 'number' ? formatNumber(s.value) : s.value}
                      {s.total !== null && <span className="ml-1 font-sans text-sm font-semibold text-muted">/ {s.total}</span>}
                    </p>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]" style={{ color: s.color }}><s.icon className="h-5 w-5" /></span>
                </div>
                <p className="relative mt-2 text-[11.5px] text-muted">{s.sub}</p>
                {s.total !== null && <Progress value={(Number(s.value) / s.total) * 100} color={s.color} height={5} className="relative mt-3" />}
              </div>
            ))}
          </div>
        </div>

        {/* Main grid */}
        <div className="grid gap-5 xl:grid-cols-12">
          <div className="space-y-5 xl:col-span-8">
            {/* Continue learning */}
            {data.continueLesson ? (
              <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] shadow-card">
                <WorldArt art={continueWorld?.art || 'desert'} accent={continueWorld?.accent || '#FF9F43'} accent2={continueWorld?.accent2 || '#B6FF3B'} className="absolute inset-0 h-full w-full" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#070A10] via-[#070A10]/88 to-[#070A10]/30" />
                <div className="relative flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-7">
                  <div className="max-w-lg">
                    <span className="chip-lime"><Play className="h-3 w-3 fill-current" /> CONTINUE LEARNING</span>
                    <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: continueWorld?.accent || '#FF9F43' }}>{data.continueLesson.worldTitle}</p>
                    <h2 className="mt-1.5 font-display text-2xl font-bold leading-tight sm:text-[28px]">{data.continueLesson.title}</h2>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                      <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {data.continueLesson.minutes} min</span>
                      <span className="inline-flex items-center gap-1.5 text-lime"><Zap className="h-3.5 w-3.5" /> +{data.continueLesson.xpReward} XP</span>
                      <span className="inline-flex items-center gap-1.5"><BookOpen className="h-3.5 w-3.5" /> {continueWorld?.lessonsCompleted ?? 0}/{continueWorld?.lessonsTotal ?? 3} lessons done</span>
                    </div>
                    <Link href={`/learn/${data.continueLesson.slug}`} className="btn-primary mt-5 group">
                      Continue lesson <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                  <div className="hidden shrink-0 flex-col items-center gap-2 sm:flex">
                    <div className="relative flex h-[112px] w-[112px] items-center justify-center rounded-full border border-white/10 bg-black/30 backdrop-blur">
                      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90"><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" /><circle cx="50" cy="50" r="44" fill="none" stroke={continueWorld?.accent || '#FF9F43'} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${((continueWorld?.percent ?? 40) / 100) * 276} 276`} /></svg>
                      <div className="text-center"><p className="font-display text-2xl font-bold">{continueWorld?.percent ?? 40}%</p><p className="text-[9px] uppercase tracking-wider text-muted">World</p></div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <EmptyState title="All lessons complete!" description="You have finished every lesson. Keep sharpening your skills in the Arena." action={<Link href="/arena" className="btn-primary btn-sm">Go to Arena</Link>} />
            )}

            {/* Daily missions + weekly quests */}
            <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
              <div className="card p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-bold">Daily missions</h2>
                    <p className="mt-0.5 text-xs text-muted">Fresh objectives every day. Resets at midnight UTC.</p>
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-lime/20 bg-lime/10 text-lime"><Target className="h-4 w-4" /></span>
                </div>
                <div className="space-y-3">
                  {data.dailyMissions.map((m) => <MissionRow key={m.id} m={m} kind="mission" claiming={claiming} onClaim={(x) => claim(x, 'mission')} />)}
                </div>
              </div>
              <div className="card p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-bold">Weekly quests</h2>
                    <p className="mt-0.5 text-xs text-muted">Bigger goals, bigger rewards.</p>
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple/20 bg-purple/10 text-purple"><Medal className="h-4 w-4" /></span>
                </div>
                <div className="space-y-3">
                  {data.weeklyQuests.map((q) => (
                    <div key={q.id} className={cn('rounded-2xl border p-3.5', q.completed && !q.claimed ? 'border-purple/25 bg-purple/[0.05]' : 'border-white/[0.06] bg-white/[0.02]')}>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13px] font-bold">{q.title}</p>
                        <span className="font-mono text-[10px] text-purple">+{q.xpReward} XP</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted">{q.description}</p>
                      <div className="mt-2.5 flex items-center gap-2.5">
                        <Progress value={q.percent} color="#A78BFA" height={5} className="flex-1" />
                        <span className="font-mono text-[10px] text-muted">{Math.min(q.progress, q.targetCount)}/{q.targetCount}</span>
                      </div>
                      {q.completed && !q.claimed && <button onClick={() => claim(q, 'quest')} disabled={claiming === q.id} className="btn-ghost btn-sm mt-2.5 w-full !border-purple/30 !text-purple">{claiming === q.id ? 'Claiming…' : 'Claim quest reward'}</button>}
                      {q.claimed && <p className="mt-2 flex items-center gap-1 text-[10.5px] font-semibold text-muted"><CheckCircle2 className="h-3 w-3 text-lime" /> Reward claimed</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recommended */}
            <div className="card p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold">Recommended challenges</h2>
                  <p className="mt-0.5 text-xs text-muted">Picked for your level and what you haven&apos;t solved yet.</p>
                </div>
                <Link href="/arena" className="text-xs font-bold text-lime hover:text-[#d0ff7a]">View all <ChevronRight className="inline h-3 w-3" /></Link>
              </div>
              {data.recommended.length === 0 ? (
                <EmptyState title="Nothing left to recommend" description="You have solved every available challenge at your level." className="!py-8" />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {data.recommended.map((p) => (
                    <Link key={p.id} href={`/arena/${p.slug}`} className="group rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 transition hover:border-lime/25 hover:bg-lime/[0.035]">
                      <div className="flex items-center justify-between gap-2">
                        <span className={cn('rounded-full border px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider', DIFFICULTY_STYLES[p.difficulty])}>{p.difficulty}</span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-lime"><Zap className="h-3 w-3" /> +{p.xpReward} XP</span>
                      </div>
                      <p className="mt-2.5 font-display text-[15px] font-bold leading-snug transition group-hover:text-lime">{p.isBoss && <Skull className="mr-1.5 inline h-4 w-4 text-[#ff8da1]" />}{p.title}</p>
                      <p className="mt-1 text-[11px] text-muted">{p.world?.title || 'Arena'} · {p.topics.slice(0, 2).join(', ')}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Activity */}
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold">XP activity</h2>
                  <p className="mt-0.5 text-xs text-muted">Last 14 days · {formatNumber(data.activity.reduce((s, a) => s + a.xp, 0))} XP earned</p>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan/20 bg-cyan/10 text-cyan"><Activity className="h-4 w-4" /></span>
              </div>
              <div className="mt-4"><ActivityChart data={data.activity} /></div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-5 xl:col-span-4">
            {/* Leaderboard */}
            <div className="card p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Leaderboard</h2>
                <Link href="/leaderboard" className="text-xs font-bold text-lime hover:text-[#d0ff7a]">View all <ChevronRight className="inline h-3 w-3" /></Link>
              </div>
              <div className="space-y-2.5">
                {data.leaderboardPreview.map((u) => (
                  <div key={u.id} className={cn('flex items-center gap-3 rounded-xl px-2 py-1.5', u.isMe && 'border border-lime/20 bg-lime/[0.06]')}>
                    <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold', u.rank === 1 ? 'bg-amber/20 text-amber' : u.rank === 2 ? 'bg-white/15 text-frost' : u.rank === 3 ? 'bg-orange-500/15 text-orange-300' : 'text-muted')}>{u.rank}</span>
                    <Avatar config={u.avatarConfig} size={32} ring={false} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-bold">{u.name} {u.isMe && <span className="text-[10px] font-semibold text-lime">· you</span>}</p>
                      <p className="truncate text-[10px] text-muted">{u.rankName}</p>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-lime">{formatNumber(u.xp)}</span>
                  </div>
                ))}
              </div>
              <Link href="/leaderboard" className="btn-ghost btn-sm mt-4 w-full">See full rankings</Link>
            </div>

            {/* Achievements */}
            <div className="card p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold">Achievements</h2>
                  <p className="mt-0.5 text-xs text-muted">{unlockedAchievements.length} of {data.achievements.length} unlocked</p>
                </div>
                <Link href="/profile" className="text-xs font-bold text-lime hover:text-[#d0ff7a]">All <ChevronRight className="inline h-3 w-3" /></Link>
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {data.achievements.slice(0, 8).map((a) => (
                  <Link key={a.id} href="/profile" title={`${a.title} — ${a.description}`} className={cn('group flex aspect-square flex-col items-center justify-center rounded-2xl border p-2 text-center transition', a.unlocked ? 'border-white/10 bg-white/[0.035] hover:-translate-y-0.5 hover:border-lime/30' : 'border-white/[0.05] bg-white/[0.015] opacity-45')}>
                    <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-[#07090D]', TIER_STYLES[a.tier] || TIER_STYLES.BRONZE)}>
                      <Icon name={a.icon} className="h-4 w-4" />
                    </span>
                    <span className="mt-1.5 line-clamp-2 text-[9px] font-bold leading-tight text-[#C4D0DD]">{a.title}</span>
                  </Link>
                ))}
              </div>
              <div className="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <p className="text-[11px] leading-relaxed text-muted"><span className="font-bold text-frost">Next badge:</span> {data.achievements.find((a) => !a.unlocked)?.title || 'All unlocked'} — {data.achievements.find((a) => !a.unlocked)?.description || 'Legendary.'}</p>
              </div>
            </div>

            {/* Recent activity */}
            <div className="card p-5">
              <h2 className="mb-3 font-display text-lg font-bold">Recent activity</h2>
              {data.recentActivity.length === 0 ? (
                <p className="text-xs text-muted">No submissions yet. Your first accepted solution will appear here.</p>
              ) : (
                <div className="space-y-2.5">
                  {data.recentActivity.slice(0, 4).map((a) => (
                    <Link key={a.id} href={`/arena/${a.problem.slug}`} className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-white/[0.03]">
                      <span className={cn('h-2 w-2 shrink-0 rounded-full', a.status === 'ACCEPTED' ? 'bg-lime shadow-[0_0_8px_rgba(182,255,59,0.8)]' : 'bg-danger')} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12.5px] font-semibold">{a.problem.title}</p>
                        <p className="text-[10px] text-muted">{a.language} · {timeAgo(a.createdAt)}</p>
                      </div>
                      <span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-bold', STATUS_STYLES[a.status] || '')}>{a.status === 'ACCEPTED' ? 'AC' : 'WA'}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* World map */}
        <div className="card p-5 sm:p-6">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-cyan"><Map className="h-3.5 w-3.5" /> Interactive world map</div>
              <h2 className="mt-2 font-display text-2xl font-bold">Your DSA universe</h2>
              <p className="mt-1 text-sm text-muted">Click any unlocked world to jump in. {data.worlds.filter((w) => w.status !== 'LOCKED').length} of 14 worlds open at level {user.level}.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted">
              <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-lime" /> Completed</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-cyan" /> In progress</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-white/25" /> Locked</span>
              <Link href="/worlds" className="btn-ghost btn-sm ml-1">Open full map <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
          </div>
          <WorldMap worlds={data.worlds} />
        </div>
      </div>
    </AppShell>
  );
}
