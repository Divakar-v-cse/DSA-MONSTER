'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Clock, Flame, Lock, Map, Skull, Sparkles, Swords, Trophy, Zap } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { WorldArt } from '@/components/WorldArt';
import { WorldMap } from '@/components/WorldMap';
import { Icon } from '@/components/Icon';
import { ErrorState, PageLoader, Progress } from '@/components/ui';
import { get } from '@/lib/api';
import type { WorldSummary } from '@/lib/types';
import { cn } from '@/lib/utils';

type WorldsResponse = { user: { level: number; xp: number }; worlds: WorldSummary[] };

export default function WorldsPage() {
  const [data, setData] = useState<WorldsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const d = await get<WorldsResponse>('/learning/worlds');
      setData(d);
      const active = d.worlds.find((w) => w.status === 'IN_PROGRESS') || d.worlds.find((w) => w.status === 'AVAILABLE') || d.worlds[0];
      setSelected(active?.slug || null);
    } catch (e: any) {
      setError(e?.message || 'Could not load the worlds.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const current = useMemo(() => data?.worlds.find((w) => w.slug === selected) || null, [data, selected]);

  if (loading) return <AppShell><PageLoader label="Charting the DSA universe…" /></AppShell>;
  if (error || !data) return <AppShell><ErrorState message={error || 'Worlds unavailable'} onRetry={load} /></AppShell>;

  const open = data.worlds.filter((w) => w.status !== 'LOCKED').length;
  const cleared = data.worlds.filter((w) => w.status === 'COMPLETED').length;
  const bosses = data.worlds.filter((w) => w.bossDefeated).length;

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-cyan"><Map className="h-3.5 w-3.5" /> World Map</div>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">The <span className="text-grad-lime">DSA Universe</span></h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Fourteen regions, one path from your first variable to your final interview. Select a world on the map to inspect it, or dive straight in below.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="chip-lime"><Sparkles className="h-3 w-3" /> Level {data.user.level}</span>
            <span className="chip-cyan"><Map className="h-3 w-3" /> {open}/14 worlds open</span>
            <span className="chip-purple"><Trophy className="h-3 w-3" /> {cleared} cleared</span>
            <span className="chip-amber"><Skull className="h-3 w-3" /> {bosses} bosses defeated</span>
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
          <div className="card min-w-0 p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between px-1">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Select a world</p>
              <p className="hidden text-[11px] text-muted sm:block">Scroll horizontally on small screens →</p>
            </div>
            <WorldMap worlds={data.worlds} activeSlug={selected} onSelect={setSelected} />
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                ['Open worlds', `${open}/14`, '#B44CFF'],
                ['Worlds cleared', `${cleared}/14`, '#3D8BFF'],
                ['Bosses defeated', `${bosses}/14`, '#C084FC'],
                ['Next unlock', data.worlds.find((w) => w.status === 'LOCKED') ? `Lv ${data.worlds.find((w) => w.status === 'LOCKED')!.minLevel}` : 'All open', '#FFC24D'],
              ].map(([label, value, color]) => (
                <div key={label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-muted">{label}</p>
                  <p className="mt-0.5 font-display text-lg font-bold" style={{ color }}>{value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Selected world panel */}
          {current && (
            <div className="card overflow-hidden">
              <div className="relative h-[150px]">
                <WorldArt art={current.art} accent={current.accent} accent2={current.accent2} className="absolute inset-0 h-full w-full" dim={current.status === 'LOCKED'} />
                <div className="absolute inset-0 bg-gradient-to-t from-[#10151D] via-transparent to-transparent" />
                <div className="absolute left-4 top-4 flex items-center gap-2">
                  <span className="rounded-full border border-white/15 bg-black/45 px-2.5 py-1 font-mono text-[10px] font-bold text-white/80 backdrop-blur">WORLD {String(current.order).padStart(2, '0')}</span>
                  {current.status === 'COMPLETED' && <span className="chip-lime !py-0.5"><Check className="h-3 w-3" /> Cleared</span>}
                  {current.status === 'LOCKED' && <span className="chip !border-white/15 !bg-black/45 !text-white/70"><Lock className="h-3 w-3" /> Locked</span>}
                </div>
              </div>
              <div className="-mt-6 px-5 pb-5">
                <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl border bg-[#0B1119]" style={{ borderColor: `${current.accent}55`, color: current.accent, boxShadow: `0 0 26px ${current.accent}33` }}>
                  <Icon name={current.icon} className="h-5 w-5" />
                </span>
                <h2 className="mt-3 font-display text-2xl font-bold">{current.title}</h2>
                <p className="mt-0.5 text-xs font-bold uppercase tracking-wider" style={{ color: current.accent }}>{current.subtitle}</p>
                <p className="mt-3 text-[13px] leading-relaxed text-muted">{current.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(current.tags || []).map((t) => <span key={t} className="chip !py-0.5 !text-[10px]">{t}</span>)}
                </div>
                <div className="mt-4 space-y-2.5 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5">
                  <div className="flex items-center justify-between text-xs"><span className="text-muted">Lessons</span><span className="font-bold">{current.lessonsCompleted}/{current.lessonsTotal}</span></div>
                  <Progress value={current.percent} color={current.accent} height={6} />
                  <div className="flex items-center justify-between text-xs"><span className="text-muted">Boss</span><span className={cn('font-bold', current.bossDefeated ? 'text-lime' : 'text-frost')}>{current.bossDefeated ? 'Defeated' : current.boss?.title || 'Unknown'}</span></div>
                  <div className="flex items-center justify-between text-xs"><span className="text-muted">Recommended level</span><span className="font-bold">Level {current.minLevel}+</span></div>
                  <div className="flex items-center justify-between text-xs"><span className="text-muted">Estimated time</span><span className="font-bold">{current.estimatedHours || 3} hours</span></div>
                </div>
                {current.status === 'LOCKED' ? (
                  <div className="mt-4 rounded-xl border border-amber/20 bg-amber/[0.06] p-3 text-xs text-amber">
                    <Lock className="mr-1.5 inline h-3.5 w-3.5" /> Reach level {current.minLevel} to unlock this world. You are level {data.user.level} — {Math.max(0, current.minLevel - data.user.level)} level{current.minLevel - data.user.level === 1 ? '' : 's'} to go. Keep clearing missions and problems!
                  </div>
                ) : (
                  <Link href={`/worlds/${current.slug}`} className="btn-primary mt-4 w-full" style={{ background: current.accent }}>
                    {current.status === 'COMPLETED' ? 'Revisit world' : current.status === 'IN_PROGRESS' ? 'Continue world' : 'Enter world'} <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>

        {/* All worlds grid */}
        <div>
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold">All worlds</h2>
              <p className="mt-1 text-sm text-muted">The full curriculum, from first rune to final boss.</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {data.worlds.map((w) => {
              const locked = w.status === 'LOCKED';
              return (
                <button key={w.slug} type="button" onClick={() => { setSelected(w.slug); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className={cn('card card-hover group overflow-hidden text-left', selected === w.slug && '!border-lime/40')}>
                  <div className="relative h-[128px] overflow-hidden">
                    <WorldArt art={w.art} accent={w.accent} accent2={w.accent2} className="h-full w-full transition-transform duration-700 group-hover:scale-105" dim={locked} />
                    <div className="absolute left-3 top-3"><span className="rounded-full border border-white/15 bg-black/45 px-2 py-0.5 font-mono text-[9px] font-bold text-white/80 backdrop-blur">{String(w.order).padStart(2, '0')}</span></div>
                    <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/45 backdrop-blur" style={{ color: locked ? '#94A3B8' : w.accent }}>{locked ? <Lock className="h-4 w-4" /> : <Icon name={w.icon} className="h-4 w-4" />}</div>
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#10151D] to-transparent" />
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-[16px] font-bold leading-tight">{w.title}</h3>
                        <p className="mt-0.5 text-[10.5px] font-semibold uppercase tracking-wider" style={{ color: locked ? '#66717f' : w.accent }}>{w.subtitle}</p>
                      </div>
                      {w.status === 'COMPLETED' ? <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime text-[#07090D]"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span> : locked ? <span className="chip !px-2 !py-0.5 !text-[9px]">Lv {w.minLevel}</span> : <span className="chip-cyan !px-2 !py-0.5 !text-[9px]">{w.percent}%</span>}
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-[11px] text-muted">
                      <span className="inline-flex items-center gap-1"><Zap className="h-3 w-3 text-lime" /> {w.lessonsTotal} lessons</span>
                      <span className="text-white/15">·</span>
                      <span className="inline-flex items-center gap-1"><Skull className="h-3 w-3 text-purple" /> Boss</span>
                    </div>
                    <Progress value={w.percent} color={w.accent} height={5} className="mt-3" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
