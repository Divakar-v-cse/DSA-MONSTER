'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight, Check, CheckCircle2, Code2, Filter, Flame, Search, Shuffle, Skull, SlidersHorizontal, Swords, Target, Trophy, X, Zap,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { ErrorState, EmptyState, Skeleton } from '@/components/ui';
import { get } from '@/lib/api';
import { cn, DIFFICULTY_STYLES } from '@/lib/utils';
import type { ProblemCard } from '@/lib/types';

type ProblemsResponse = {
  problems: ProblemCard[];
  filters: { worlds: { slug: string; title: string; accent: string }[]; topics: string[] };
  counts: { all: number; EASY: number; MEDIUM: number; HARD: number; solved: number };
};

const DIFFS = [['', 'All'], ['EASY', 'Easy'], ['MEDIUM', 'Medium'], ['HARD', 'Hard']] as const;
const STATUSES = [['', 'Any status'], ['unsolved', 'Unsolved'], ['attempted', 'Attempted'], ['solved', 'Solved']] as const;

export default function ArenaPage() {
  const router = useRouter();
  const [data, setData] = useState<ProblemsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [world, setWorld] = useState('');
  const [topic, setTopic] = useState('');
  const [status, setStatus] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (difficulty) params.set('difficulty', difficulty);
      if (world) params.set('world', world);
      if (topic) params.set('topic', topic);
      if (status) params.set('status', status);
      if (debounced) params.set('search', debounced);
      setData(await get<ProblemsResponse>(`/problems?${params.toString()}`));
    } catch (e: any) {
      setError(e?.message || 'Could not load the Arena.');
    } finally {
      setLoading(false);
    }
  }, [difficulty, world, topic, status, debounced]);

  useEffect(() => { void load(); }, [load]);

  const activeFilters = [difficulty, world, topic, status].filter(Boolean).length + (search ? 1 : 0);
  const reset = () => { setSearch(''); setDebounced(''); setDifficulty(''); setWorld(''); setTopic(''); setStatus(''); };
  const daily = useMemo(() => data?.problems.find((p) => p.isDaily && !p.solved) || null, [data]);
  const random = () => {
    const pool = (data?.problems || []).filter((p) => !p.solved);
    if (pool.length === 0) return;
    router.push(`/arena/${pool[Math.floor(Math.random() * pool.length)].slug}`);
  };

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#131A12] via-[#0D131A] to-[#0A0E15] p-6 shadow-card sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-lime/10 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 grid-bg opacity-20" />
          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-lime"><Swords className="h-3.5 w-3.5" /> Coding Arena</div>
              <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">Write code. <span className="text-grad-lime">Face the judge.</span></h1>
              <p className="mt-3 text-sm leading-relaxed text-muted">42 challenges across 14 worlds, from your first loop to trapping rain water. Run sample tests, submit against hidden tests and see real runtime and memory.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={random} disabled={!data || data.problems.length === 0} className="btn-ghost btn-sm"><Shuffle className="h-3.5 w-3.5" /> Random unsolved</button>
              <Link href="/multiplayer" className="btn-primary btn-sm"><Trophy className="h-3.5 w-3.5" /> Race a friend</Link>
            </div>
          </div>
          <div className="relative mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {[
              ['All challenges', data?.counts.all ?? 42, '#EDF5F7'],
              ['Easy', data?.counts.EASY ?? 0, '#B6FF3B'],
              ['Medium', data?.counts.MEDIUM ?? 0, '#FFB84D'],
              ['Hard', data?.counts.HARD ?? 0, '#FF5C7A'],
              ['Solved', data?.counts.solved ?? 0, '#39E6D2'],
            ].map(([label, value, color]) => (
              <div key={label as string} className="rounded-2xl border border-white/[0.07] bg-black/25 px-4 py-3 backdrop-blur">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">{label}</p>
                <p className="mt-1 font-display text-2xl font-bold" style={{ color: color as string }}>{value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Daily */}
        {daily && (
          <Link href={`/arena/${daily.slug}`} className="card card-hover group flex flex-col justify-between gap-4 border-amber/20 bg-gradient-to-r from-amber/[0.08] to-transparent p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber/25 bg-amber/10 text-amber"><Flame className="h-5 w-5" /></span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber">Daily challenge</p>
                <p className="mt-0.5 font-display text-lg font-bold group-hover:text-amber">{daily.title}</p>
                <p className="mt-0.5 text-xs text-muted">{daily.world?.title} · {daily.difficulty} · +{daily.xpReward} XP</p>
              </div>
            </div>
            <span className="btn-ghost btn-sm self-start sm:self-auto">Solve today&apos;s challenge <ArrowRight className="h-3.5 w-3.5" /></span>
          </Link>
        )}

        {/* Filters */}
        <div className="card p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search problems, topics or slugs…" className="input !py-2.5 !pl-10" aria-label="Search problems" />
              {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted hover:text-frost" aria-label="Clear search"><X className="h-3.5 w-3.5" /></button>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-xl border border-white/10 bg-white/[0.03] p-1">
                {DIFFS.map(([value, label]) => (
                  <button key={value} onClick={() => setDifficulty(value)} className={cn('rounded-lg px-3 py-1.5 text-[11.5px] font-bold transition', difficulty === value ? 'bg-lime text-[#07090D]' : 'text-muted hover:text-frost')}>{label}</button>
                ))}
              </div>
              <button onClick={() => setShowFilters((v) => !v)} className={cn('btn-ghost btn-sm', showFilters && '!border-cyan/40 !text-cyan')}><SlidersHorizontal className="h-3.5 w-3.5" /> Filters {activeFilters > 0 && <span className="ml-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-lime text-[9px] font-bold text-[#07090D]">{activeFilters}</span>}</button>
              {activeFilters > 0 && <button onClick={reset} className="text-xs font-semibold text-muted hover:text-[#ff8da1]">Reset</button>}
            </div>
          </div>
          {showFilters && (
            <div className="mt-4 grid gap-3 border-t border-white/[0.06] pt-4 sm:grid-cols-3">
              <div>
                <label className="label">World</label>
                <select value={world} onChange={(e) => setWorld(e.target.value)} className="input !py-2.5 text-sm">
                  <option value="">All worlds</option>
                  {data?.filters.worlds.map((w) => <option key={w.slug} value={w.slug}>{w.title}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Topic</label>
                <select value={topic} onChange={(e) => setTopic(e.target.value)} className="input !py-2.5 text-sm">
                  <option value="">All topics</option>
                  {data?.filters.topics.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="input !py-2.5 text-sm">
                  {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* List */}
        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : loading && !data ? (
          <div className="card overflow-hidden">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="flex items-center gap-4 border-b border-white/[0.05] p-4 last:border-0"><Skeleton className="h-9 w-9 !rounded-xl" /><Skeleton className="h-4 flex-1" /><Skeleton className="hidden h-4 w-20 sm:block" /><Skeleton className="h-4 w-14" /></div>)}
          </div>
        ) : !data || data.problems.length === 0 ? (
          <EmptyState icon={<Filter className="h-5 w-5" />} title="No challenges match those filters" description="Try a different difficulty, world or search term — or reset the filters to see all 42 challenges." action={<button onClick={reset} className="btn-primary btn-sm">Reset filters</button>} />
        ) : (
          <div className={cn('card overflow-hidden transition-opacity', loading && 'opacity-60')}>
            {/* table header */}
            <div className="hidden items-center gap-4 border-b border-white/[0.07] bg-white/[0.02] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.15em] text-muted lg:flex">
              <span className="w-8">Status</span>
              <span className="flex-1">Challenge</span>
              <span className="w-24">Difficulty</span>
              <span className="w-40">Topics</span>
              <span className="w-32">World</span>
              <span className="w-20 text-right">Acceptance</span>
              <span className="w-20 text-right">Reward</span>
              <span className="w-6" />
            </div>
            {data.problems.map((p) => (
              <Link key={p.id} href={`/arena/${p.slug}`} className="group flex flex-col gap-3 border-b border-white/[0.05] px-4 py-4 transition last:border-0 hover:bg-white/[0.025] sm:px-5 lg:flex-row lg:items-center lg:gap-4">
                <div className="flex items-center gap-3 lg:w-8 lg:shrink-0">
                  {p.solved ? <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-lime/15 text-lime"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span> : p.attempted ? <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber/15 text-amber"><Target className="h-3.5 w-3.5" /></span> : <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-muted/50"><Code2 className="h-3.5 w-3.5" /></span>}
                  <span className="text-sm font-bold lg:hidden">{p.title}</span>
                </div>
                <div className="hidden min-w-0 flex-1 lg:block">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-display text-[15px] font-bold transition group-hover:text-lime">{p.title}</span>
                    {p.isBoss && <Skull className="h-3.5 w-3.5 shrink-0 text-[#ff8da1]" />}
                    {p.isDaily && <span className="rounded-full border border-amber/30 bg-amber/10 px-2 py-0.5 text-[9px] font-bold uppercase text-amber">Daily</span>}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-muted">{p.topics.slice(0, 4).join(' · ')}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 lg:hidden">
                  <span className={cn('rounded-full border px-2 py-0.5 text-[9.5px] font-bold', DIFFICULTY_STYLES[p.difficulty])}>{p.difficulty}</span>
                  {p.solved && <span className="chip-lime !px-2 !py-0.5 !text-[9px]">Solved</span>}
                  <span className="text-[11px] text-muted">{p.world?.title}</span>
                </div>
                <div className="hidden w-24 shrink-0 lg:block"><span className={cn('rounded-full border px-2 py-0.5 text-[9.5px] font-bold', DIFFICULTY_STYLES[p.difficulty])}>{p.difficulty}</span></div>
                <div className="hidden w-40 shrink-0 lg:block"><span className="line-clamp-1 text-[11.5px] text-muted">{p.topics.slice(0, 2).join(', ')}</span></div>
                <div className="hidden w-32 shrink-0 lg:block"><span className="line-clamp-1 text-[11.5px]" style={{ color: p.world?.accent }}>{p.world?.title}</span></div>
                <div className="hidden w-20 shrink-0 text-right font-mono text-[11px] text-muted lg:block">{p.totalSubmissions ? `${p.acceptanceRate}%` : '—'}</div>
                <div className="flex w-full items-center justify-between gap-2 lg:w-20 lg:justify-end">
                  <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-lime"><Zap className="h-3 w-3" /> +{p.xpReward}</span>
                  <span className="flex items-center gap-1 text-[10px] text-muted lg:hidden">{p.totalSubmissions ? `${p.acceptanceRate}% accepted` : 'New'} <ArrowRight className="h-3.5 w-3.5" /></span>
                  <ArrowRight className="hidden h-4 w-4 text-muted/40 transition group-hover:translate-x-0.5 group-hover:text-lime lg:block" />
                </div>
              </Link>
            ))}
            <div className="flex items-center justify-between px-5 py-3 text-[11px] text-muted">
              <span>Showing {data.problems.length} of {data.counts.all} challenges</span>
              <span className="hidden items-center gap-1.5 sm:flex"><CheckCircle2 className="h-3.5 w-3.5 text-lime" /> Every submission runs against real test cases</span>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
