'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft, ArrowRight, BookOpen, Check, Clock, Lock, Play, Skull, Sparkles, Swords, Trophy, Zap, Shield, Star,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { WorldArt } from '@/components/WorldArt';
import { Icon } from '@/components/Icon';
import { ErrorState, PageLoader, Progress, EmptyState } from '@/components/ui';
import { get } from '@/lib/api';
import { cn, DIFFICULTY_STYLES } from '@/lib/utils';
import type { ProblemCard } from '@/lib/types';

type WorldDetail = {
  world: {
    id: string; slug: string; order: number; title: string; titleKn: string; subtitle: string; description: string; descriptionKn: string;
    accent: string; accent2: string; art: string; icon: string; minLevel: number; estimatedHours: number; tags: string[]; locked: boolean; percent: number;
  };
  lessons: { id: string; slug: string; order: number; title: string; titleKn: string; summary: string; summaryKn: string; minutes: number; xpReward: number; status: string; quizScore: number; completedAt: string | null }[];
  boss: { id: string; title: string; description: string; requiredLevel: number; xpReward: number; badgeKey: string | null; problem: { id: string; slug: string; title: string; difficulty: string; topics: string[]; xpReward: number }; defeated: boolean; completedAt: string | null; locked: boolean } | null;
  practice: ProblemCard[];
};

export default function WorldDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const [data, setData] = useState<WorldDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    if (!slug) return;
    setLoading(true);
    setError('');
    try {
      setData(await get<WorldDetail>(`/learning/worlds/${slug}`));
    } catch (e: any) {
      setError(e?.message || 'Could not load this world.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, [slug]);

  if (loading) return <AppShell><PageLoader label="Opening the world…" /></AppShell>;
  if (error || !data) return <AppShell><ErrorState message={error || 'World not found'} onRetry={load} /></AppShell>;

  const { world, lessons, boss, practice } = data;
  const completed = lessons.filter((l) => l.status === 'COMPLETED').length;
  const isArena = world.slug === 'monster-arena';

  return (
    <AppShell>
      <div className="space-y-5">
        <Link href="/worlds" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-frost"><ArrowLeft className="h-3.5 w-3.5" /> Back to world map</Link>

        {/* Hero */}
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] shadow-card">
          <WorldArt art={world.art} accent={world.accent} accent2={world.accent2} className="absolute inset-0 h-full w-full" dim={world.locked} />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070A10] via-[#070A10]/86 to-[#070A10]/35" />
          <div className="relative flex flex-col justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-end lg:p-10">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/15 bg-black/40 px-3 py-1 font-mono text-[10px] font-bold tracking-wider text-white/80 backdrop-blur">WORLD {String(world.order).padStart(2, '0')}</span>
                {world.locked ? <span className="chip !border-white/15 !bg-black/40 !text-white/70"><Lock className="h-3 w-3" /> Locked · Level {world.minLevel}+</span> : completed === lessons.length && boss?.defeated ? <span className="chip-lime"><Check className="h-3 w-3" /> World cleared</span> : <span className="chip-cyan"><Sparkles className="h-3 w-3" /> {world.percent}% complete</span>}
              </div>
              <div className="mt-5 flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl border bg-black/40 backdrop-blur" style={{ borderColor: `${world.accent}55`, color: world.accent, boxShadow: `0 0 34px ${world.accent}44` }}>
                  <Icon name={world.icon} className="h-7 w-7" />
                </span>
                <div>
                  <h1 className="font-display text-4xl font-bold leading-none tracking-tight sm:text-5xl">{world.title}</h1>
                  <p className="mt-2 text-sm font-bold uppercase tracking-[0.18em]" style={{ color: world.accent }}>{world.subtitle}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#B9C6D4] sm:text-base">{world.description}</p>
              <p className="font-kn mt-1.5 text-[13px] leading-relaxed text-muted">{world.titleKn} · {world.descriptionKn}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">{world.tags.map((t) => <span key={t} className="chip !border-white/15 !bg-black/30">{t}</span>)}</div>
            </div>
            <div className="grid w-full shrink-0 grid-cols-2 gap-2.5 sm:w-auto sm:grid-cols-4 lg:grid-cols-2">
              {[
                ['Lessons', `${completed}/${lessons.length}`, BookOpen, world.accent],
                ['Bosses', boss?.defeated ? 'Defeated' : '1 alive', Skull, '#C084FC'],
                ['Est. time', `${world.estimatedHours}h`, Clock, '#3D8BFF'],
                ['Rec. level', `Lv ${world.minLevel}+`, Star, '#FFC24D'],
              ].map(([label, value, I, color]: any) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-black/35 px-4 py-3 backdrop-blur">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted"><I className="h-3 w-3" style={{ color }} /> {label}</div>
                  <p className="mt-1 font-display text-lg font-bold" style={{ color }}>{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {world.locked && (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-amber/25 bg-amber/[0.07] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber/25 bg-amber/10 text-amber"><Lock className="h-5 w-5" /></span>
              <div>
                <p className="font-display text-base font-bold text-amber">This world is still sealed</p>
                <p className="mt-1 text-sm text-muted">Reach <span className="font-bold text-frost">level {world.minLevel}</span> to unlock {world.title}. Complete missions, lessons and problems in earlier worlds to level up.</p>
              </div>
            </div>
            <Link href="/arena" className="btn-primary btn-sm shrink-0">Earn XP in the Arena <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
        )}

        <div className="grid gap-5 xl:grid-cols-12">
          {/* Lessons + practice */}
          <div className="space-y-5 xl:col-span-8">
            <div className="card p-5 sm:p-6">
              <div className="mb-5 flex items-end justify-between">
                <div>
                  <h2 className="font-display text-2xl font-bold">Lessons</h2>
                  <p className="mt-1 text-sm text-muted">Three missions, each with a visual explanation, code and a quiz.</p>
                </div>
                <Progress value={world.percent} color={world.accent} className="hidden w-40 sm:block" height={7} />
              </div>
              <div className="space-y-3">
                {lessons.map((l) => {
                  const done = l.status === 'COMPLETED';
                  const inProgress = l.status === 'IN_PROGRESS';
                  return (
                    <div key={l.id} className={cn('group flex flex-col gap-4 rounded-2xl border p-4 transition sm:flex-row sm:items-center sm:p-5', done ? 'border-lime/15 bg-lime/[0.03]' : inProgress ? 'border-cyan/25 bg-cyan/[0.035]' : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15')}>
                      <div className="flex items-center gap-4">
                        <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border font-display text-lg font-bold', done ? 'border-lime/30 bg-lime/10 text-lime' : inProgress ? 'border-cyan/30 bg-cyan/10 text-cyan' : 'border-white/10 bg-white/[0.04] text-muted')}>
                          {done ? <Check className="h-5 w-5" strokeWidth={3} /> : String(l.order).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-lg font-bold leading-tight">{l.title}</h3>
                            {inProgress && <span className="chip-cyan !px-2 !py-0.5 !text-[9px]">IN PROGRESS</span>}
                            {done && <span className="chip-lime !px-2 !py-0.5 !text-[9px]">COMPLETED</span>}
                          </div>
                          <p className="font-kn mt-0.5 text-xs text-muted">{l.titleKn}</p>
                          <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{l.summary}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
                            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {l.minutes} min</span>
                            <span className="inline-flex items-center gap-1 text-lime"><Zap className="h-3 w-3" /> +{l.xpReward} XP</span>
                            <span className="inline-flex items-center gap-1"><BookOpen className="h-3 w-3" /> English + ಕನ್ನಡ</span>
                          </div>
                        </div>
                      </div>
                      <div className="sm:ml-auto sm:shrink-0">
                        {world.locked ? (
                          <span className="btn-ghost btn-sm w-full cursor-not-allowed opacity-50 sm:w-auto"><Lock className="h-3.5 w-3.5" /> Locked</span>
                        ) : (
                          <Link href={`/learn/${l.slug}`} className={cn('w-full sm:w-auto', done ? 'btn-ghost btn-sm' : inProgress ? 'btn-cyan btn-sm' : 'btn-primary btn-sm')}>
                            {done ? 'Review' : inProgress ? 'Continue' : 'Start lesson'} <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card p-5 sm:p-6">
              <div className="mb-4 flex items-end justify-between">
                <div>
                  <h2 className="font-display text-2xl font-bold">Practice challenges</h2>
                  <p className="mt-1 text-sm text-muted">Apply what you just learned. Every submission runs against real tests.</p>
                </div>
                <Link href="/arena" className="hidden text-xs font-bold text-lime hover:text-[#d0ff7a] sm:block">All problems <ArrowRight className="inline h-3 w-3" /></Link>
              </div>
              {practice.length === 0 ? (
                <EmptyState title="Practice problems coming soon" description="Use the Arena to keep training while this world's challenges are being forged." className="!py-8" />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {practice.map((p) => (
                    <Link key={p.id} href={`/arena/${p.slug}`} className="group rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 transition hover:border-lime/25 hover:bg-lime/[0.035]">
                      <div className="flex items-center justify-between">
                        <span className={cn('rounded-full border px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider', DIFFICULTY_STYLES[p.difficulty])}>{p.difficulty}</span>
                        {p.solved ? <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-lime"><Check className="h-3 w-3" /> Solved</span> : <span className="inline-flex items-center gap-1 text-[11px] font-bold text-lime"><Zap className="h-3 w-3" /> +{p.xpReward} XP</span>}
                      </div>
                      <p className="mt-2.5 font-display text-[15px] font-bold transition group-hover:text-lime">{p.title}</p>
                      <p className="mt-1 text-[11px] text-muted">{(p.topics || []).slice(0, 3).join(' · ')}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Boss + rewards */}
          <div className="space-y-5 xl:col-span-4">
            {boss && (
              <div className="card relative overflow-hidden">
                <div className="relative h-[210px] overflow-hidden">
                  {isArena ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/brand/the-null.webp" alt="The Null" className="h-full w-full object-cover object-[50%_22%]" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#10151D] via-transparent to-transparent" />
                    </>
                  ) : (
                    <>
                      <WorldArt art={world.art} accent={world.accent} accent2={world.accent2} className="h-full w-full" dim />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-24 w-24 items-center justify-center rounded-3xl border border-white/15 bg-black/45 text-[#ff8da1] shadow-[0_0_50px_rgba(255,92,122,0.35)] backdrop-blur"><Skull className="h-12 w-12" /></span>
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-[#10151D] via-transparent to-transparent" />
                    </>
                  )}
                  <div className="absolute left-4 top-4 flex gap-2">
                    <span className="chip-danger !bg-black/50"><Swords className="h-3 w-3" /> WORLD BOSS</span>
                    {boss.defeated && <span className="chip-lime !bg-black/50"><Trophy className="h-3 w-3" /> Defeated</span>}
                  </div>
                </div>
                <div className="-mt-6 px-5 pb-5">
                  <h2 className="relative font-display text-2xl font-bold">{boss.title}</h2>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted">{boss.description}</p>
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"><p className="text-[10px] uppercase tracking-wider text-muted">Required level</p><p className="mt-0.5 font-display text-lg font-bold">{boss.requiredLevel}</p></div>
                    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"><p className="text-[10px] uppercase tracking-wider text-muted">Reward</p><p className="mt-0.5 font-display text-lg font-bold text-lime">+{boss.xpReward} XP</p></div>
                  </div>
                  <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <p className="text-[10px] uppercase tracking-wider text-muted">Boss challenge</p>
                    <p className="mt-1 text-sm font-bold">{boss.problem.title}</p>
                    <div className="mt-1.5 flex items-center gap-2"><span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-bold', DIFFICULTY_STYLES[boss.problem.difficulty])}>{boss.problem.difficulty}</span><span className="text-[10.5px] text-muted">{boss.problem.topics.slice(0, 2).join(' · ')}</span></div>
                  </div>
                  {boss.locked || world.locked ? (
                    <button disabled className="btn-ghost mt-4 w-full opacity-50"><Lock className="h-4 w-4" /> Reach level {Math.max(boss.requiredLevel, world.minLevel)}</button>
                  ) : (
                    <Link href={`/arena/${boss.problem.slug}`} className={cn('mt-4 w-full', boss.defeated ? 'btn-ghost' : 'btn-primary')} style={boss.defeated ? undefined : { background: world.accent }}>
                      {boss.defeated ? 'Rematch boss' : 'Face the boss'} <Swords className="h-4 w-4" />
                    </Link>
                  )}
                  {boss.defeated && <p className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-lime"><Check className="h-3.5 w-3.5" /> Defeated on {new Date(boss.completedAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>}
                </div>
              </div>
            )}

            <div className="card p-5">
              <h3 className="font-display text-lg font-bold">World rewards</h3>
              <div className="mt-4 space-y-3">
                {[
                  ['3 lessons', `+${lessons.reduce((s, l) => s + l.xpReward, 0)} XP`, BookOpen, '#B44CFF'],
                  ['Boss victory', `+${boss?.xpReward ?? 0} XP`, Skull, '#C084FC'],
                  ['World mastery', boss?.badgeKey ? 'Exclusive badge' : 'Completion badge', Shield, '#3D8BFF'],
                ].map(([label, value, I, color]: any) => (
                  <div key={label} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: `${color}18`, color }}><I className="h-4 w-4" /></span>
                    <div className="flex-1"><p className="text-[12.5px] font-semibold">{label}</p><p className="text-[11px] text-muted">{value}</p></div>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-bold text-frost"><Sparkles className="h-3.5 w-3.5 text-cyan" /> Monster tip</p>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">Complete the lessons first, then attempt the practice challenges without hints. If you get stuck, ask Byte for one progressive hint at a time.</p>
                <Link href="/mentor" className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-cyan hover:text-lime">Ask your mentor <ArrowRight className="h-3 w-3" /></Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
