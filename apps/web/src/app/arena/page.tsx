'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight, Award, CheckCircle2, ChevronRight, Code2, Crown, ExternalLink, Flame, Loader2, Lock, Play, ShieldCheck, Sparkles, Swords, Target, Terminal, TrendingUp, Trophy, Zap,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { ErrorState, PageLoader, Progress } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { get } from '@/lib/api';
import { cn, DIFFICULTY_STYLES, formatNumber } from '@/lib/utils';

type Mastery = {
  required: number;
  eligible: boolean;
  arenaSolved: number;
  selected: {
    key: string; name: string; color: string; mastery: number; completedTopics: number; totalTopics: number; codingPassed: number; masteryTestsPassed: number;
    rank: { rank: number; name: string; nameKn: string; min: number }; nextRank: { rank: number; name: string; min: number } | null;
    eligible: boolean; weakTopics: { slug: string; title: string; score: number }[]; remaining: string[];
  } | null;
  languages: { key: string; name: string; color: string; mastery: number; completedTopics: number; totalTopics: number; codingPassed: number; rank: { rank: number; name: string }; eligible: boolean }[];
  ranks: { rank: number; name: string; nameKn: string; min: number }[];
  scopeNote: string;
};
type Catalog = {
  eligible: boolean;
  solved: number;
  totalProblems: number;
  byDifficulty: Record<string, number>;
  levels: { level: number; name: string; difficulty: string; blurb: string; total: number; solved: number; unlocked: boolean; neededToUnlockNext: number; problems: { slug: string; title: string; titleKn: string | null; difficulty: string; tags: string[]; solved: boolean; attempts: number }[] }[];
  weakTags: { tag: string; fails: number }[];
  recommended: { slug: string; title: string } | null;
  references: { name: string; url: string; note: string }[];
  note: string;
};

export default function ProblemSolvingArenaPage() {
  const { toast } = useToast();
  const [mastery, setMastery] = useState<Mastery | null>(null);
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [m, c] = await Promise.all([get<Mastery>('/arena/mastery'), get<Catalog>('/arena/catalog')]);
      setMastery(m);
      setCatalog(c);
    } catch (e: any) {
      setError(e?.message || 'Could not load the Problem Solving Arena');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  if (loading) return <AppShell><PageLoader label="Opening the Problem Solving Arena…" /></AppShell>;
  if (error || !mastery || !catalog) return <AppShell><ErrorState message={error || 'Arena unavailable'} onRetry={() => void load()} /></AppShell>;

  const sel = mastery.selected;
  const eligible = mastery.eligible;
  const rankIdx = sel ? mastery.ranks.findIndex((r) => r.rank === sel.rank.rank) : 0;

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-5 pb-10">
        {/* Hero + mastery */}
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#101A12] via-[#0C121A] to-[#080C12] p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-lime/10 blur-3xl" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow"><Swords className="h-3.5 w-3.5" /> Problem Solving Arena</p>
              <h1 className="mt-3 font-display text-3xl font-bold leading-[1.05] tracking-tight sm:text-4xl">See your code <span className="text-grad-lime">think</span>.</h1>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Learn your language in Learning Tracks, earn your programming rank — then sharpen it in the Arena, which is open to every student from day one. Every run here is executed for real and traced line by line: variables, loops, arrays, call stack and errors, synchronised with your own code.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="chip border-lime/30 text-lime"><ShieldCheck className="h-3 w-3" /> Open to every student</span>
                <span className="chip"><Terminal className="h-3 w-3" /> Live execution trace</span>
                <span className="chip"><Trophy className="h-3 w-3 text-amber" /> 5 levels · {catalog.totalProblems} original problems</span>
              </div>
            </div>
            <div className="w-full max-w-xs shrink-0 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">{sel?.name} mastery</span>
                <span className={cn('chip !px-2 !py-0.5 !text-[10px]', eligible ? 'border-lime/40 text-lime' : 'border-white/10 text-muted')}>{eligible ? 'Arena unlocked' : 'Locked'}</span>
              </div>
              <p className="mt-2 font-display text-4xl font-bold text-lime">{sel?.mastery ?? 0}%</p>
              <Progress value={sel?.mastery ?? 0} className="mt-2" height={9} />
              <div className="mt-3 flex items-center justify-between text-xs text-muted">
                <span>{sel?.completedTopics}/{sel?.totalTopics} topics mastered</span>
                <span>{sel?.codingPassed} coding problems passed</span>
              </div>
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber/15 text-amber"><Crown className="h-4 w-4" /></span>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted">Programming rank</p>
                  <p className="text-sm font-semibold text-frost">Rank {sel?.rank.rank} · {sel?.rank.name}</p>
                </div>
              </div>
            </div>
          </div>

          {/* rank ladder */}
          <div className="relative mt-7 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {mastery.ranks.map((r, i) => (
              <div key={r.rank} className={cn('rounded-xl border p-2.5', i <= rankIdx ? 'border-lime/30 bg-lime/[0.07]' : 'border-white/[0.06] bg-white/[0.02]')}>
                <p className={cn('text-[10px] font-semibold uppercase tracking-wider', i <= rankIdx ? 'text-lime' : 'text-muted')}>Rank {r.rank}</p>
                <p className={cn('text-xs font-semibold leading-tight', i <= rankIdx ? 'text-frost' : 'text-muted')}>{r.name}</p>
                <p className="text-[10px] text-muted">{r.min}%+</p>
              </div>
            ))}
          </div>
        </div>

        {!eligible ? (
          /* ---------------- locked: requirements ---------------- */
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="card border-amber/25 p-5 sm:p-6 lg:col-span-7">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber/15 text-amber"><Lock className="h-4 w-4" /></span>
                <div>
                  <h2 className="font-display text-xl font-bold">The Arena is locked for you — for now</h2>
                  <p className="text-xs text-muted">Mastery is computed on the server from what you actually completed. Nothing is unlocked by opening pages.</p>
                </div>
              </div>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted">Remaining requirements · {sel?.name}</p>
              <ul className="mt-2 space-y-2">
                {(sel?.remaining || []).map((r, i) => (
                  <li key={i} className="flex gap-2 text-sm leading-relaxed text-frost/85"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber" /><span>{r}</span></li>
                ))}
              </ul>
              {sel && sel.weakTopics.length > 0 && (
                <>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted">Weak topics to revise</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {sel.weakTopics.map((w) => (
                      <Link key={w.slug} href={`/tracks/${sel.key}/topics/${w.slug}`} className="chip border-amber/25 text-amber">{w.title} · {w.score}%</Link>
                    ))}
                  </div>
                </>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/tracks" className="btn-primary btn-sm"><Play className="h-3.5 w-3.5" /> Continue in Learning Tracks <ArrowRight className="h-3.5 w-3.5" /></Link>
                <Link href="/arena#languages" className="btn btn-ghost btn-sm">See all languages</Link>
              </div>
            </div>
            <div id="languages" className="card p-5 lg:col-span-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold"><Target className="h-4 w-4 text-cyan" /> Your programming languages</h3>
              <div className="mt-3 space-y-2">
                {mastery.languages.map((l) => (
                  <div key={l.key} className={cn('rounded-xl border p-3', sel?.key === l.key ? 'border-lime/30 bg-lime/[0.04]' : 'border-white/[0.06] bg-white/[0.02]')}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold" style={{ color: l.color }}>{l.name}</span>
                      <span className={cn('font-mono text-xs', l.eligible ? 'text-lime' : 'text-muted')}>{l.mastery}%</span>
                    </div>
                    <Progress value={l.mastery} className="mt-1.5" height={6} color={l.color} />
                    <p className="mt-1.5 text-[11px] text-muted">{l.completedTopics}/{l.totalTopics} topics · {l.codingPassed} coding passed · {l.rank.name}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* ---------------- eligible: arena dashboard ---------------- */
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {[
                { label: 'Problems solved', value: catalog.solved, icon: CheckCircle2, color: 'text-lime' },
                { label: 'Beginner', value: catalog.byDifficulty.BEGINNER || 0, icon: Flame, color: 'text-lime' },
                { label: 'Easy', value: catalog.byDifficulty.EASY || 0, icon: TrendingUp, color: 'text-cyan' },
                { label: 'Medium', value: catalog.byDifficulty.MEDIUM || 0, icon: Target, color: 'text-amber' },
                { label: 'Hard', value: catalog.byDifficulty.HARD || 0, icon: Award, color: 'text-purple' },
              ].map((s) => (
                <div key={s.label} className="card p-4">
                  <s.icon className={cn('h-4 w-4', s.color)} />
                  <p className="mt-2 font-display text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-muted">{s.label}</p>
                </div>
              ))}
            </div>

            {catalog.recommended && (
              <div className="card flex flex-col items-start justify-between gap-3 border-lime/25 p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime/15 text-lime"><Sparkles className="h-5 w-5" /></span>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Recommended next challenge</p>
                    <p className="font-display text-lg font-bold">{catalog.recommended.title}</p>
                  </div>
                </div>
                <Link href={`/arena/p/${catalog.recommended.slug}`} className="btn-primary btn-sm"><Play className="h-3.5 w-3.5" /> Solve now <ArrowRight className="h-3.5 w-3.5" /></Link>
              </div>
            )}

            {catalog.weakTags.length > 0 && (
              <div className="card p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">Tags you are finding hard (attempted, not yet solved)</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {catalog.weakTags.map((w) => <span key={w.tag} className="chip border-amber/25 text-amber">{w.tag} · {w.fails} failed attempt{w.fails === 1 ? '' : 's'}</span>)}
                </div>
              </div>
            )}

            {catalog.levels.map((lv) => (
              <motion.section key={lv.level} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border font-display text-lg font-bold', lv.unlocked ? 'border-lime/30 bg-lime/10 text-lime' : 'border-white/10 bg-white/[0.03] text-muted')}>{lv.level}</span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-xl font-bold">Level {lv.level} · {lv.name}</h2>
                        <span className={cn('rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase', DIFFICULTY_STYLES[lv.difficulty as 'EASY'] || 'bg-white/5')}>{lv.difficulty}</span>
                        {!lv.unlocked && <span className="chip border-white/10 text-muted !px-2 !py-0.5 !text-[10px]"><Lock className="h-3 w-3" /> Locked</span>}
                      </div>
                      <p className="mt-1 max-w-2xl text-sm text-muted">{lv.blurb}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-frost">{lv.solved}/{lv.total} solved</p>
                    <Progress value={lv.total ? (lv.solved / lv.total) * 100 : 0} className="mt-1 w-40" height={6} />
                  </div>
                </div>

                {lv.total === 0 ? (
                  <p className="mt-4 rounded-xl border border-dashed border-white/10 p-3 text-xs text-muted">Problems for this level are being authored and validated. They appear here as soon as they are published.</p>
                ) : !lv.unlocked ? (
                  <p className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-xs text-muted">
                    Solve {lv.level === 1 ? 'the previous level' : `at least ${lv.level > 1 ? 3 : 0} problems in Level ${lv.level - 1}`} to unlock this level. (Locked levels are enforced on the server.)
                  </p>
                ) : (
                  <div className="mt-4 grid gap-2 md:grid-cols-2">
                    {lv.problems.map((p) => (
                      <Link key={p.slug} href={`/arena/p/${p.slug}`} className={cn('group flex items-center gap-3 rounded-2xl border p-3.5 transition', p.solved ? 'border-lime/20 bg-lime/[0.04] hover:border-lime/40' : 'border-white/[0.08] bg-white/[0.02] hover:border-white/25')}>
                        <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', p.solved ? 'bg-lime text-[#07090D]' : 'bg-white/[0.06] text-muted')}>{p.solved ? <CheckCircle2 className="h-4 w-4" /> : <Code2 className="h-4 w-4" />}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-frost">{p.title}</span>
                          <span className="mt-0.5 flex flex-wrap items-center gap-1.5">
                            <span className={cn('rounded px-1.5 py-0.5 text-[10px] font-bold uppercase', DIFFICULTY_STYLES[p.difficulty as 'EASY'] || 'bg-white/5')}>{p.difficulty}</span>
                            {p.tags.slice(0, 3).map((t) => <span key={t} className="text-[10.5px] text-muted">{t}</span>)}
                            {p.attempts > 0 && !p.solved && <span className="text-[10.5px] text-amber">{p.attempts} attempt{p.attempts === 1 ? '' : 's'}</span>}
                          </span>
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-muted transition group-hover:text-lime" />
                      </Link>
                    ))}
                  </div>
                )}
              </motion.section>
            ))}

            <div className="card p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold"><ExternalLink className="h-4 w-4 text-cyan" /> Practice more on established platforms</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">{catalog.note}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {catalog.references.map((r) => (
                  <a key={r.name} href={r.url} target="_blank" rel="noopener noreferrer" className="chip border-white/12 text-frost/85 transition hover:border-cyan/40 hover:text-cyan"><ExternalLink className="h-3 w-3" /> {r.name} — {r.note}</a>
                ))}
              </div>
            </div>
          </>
        )}

        <p className="text-[11px] leading-relaxed text-muted">{mastery.scopeNote}</p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <Zap className="h-3.5 w-3.5 text-lime" /> {formatNumber(mastery.arenaSolved)} arena problems solved
          <span className="text-muted/50">·</span>
          <Link href="/tracks" className="transition hover:text-frost">Learning Tracks</Link>
          <span className="text-muted/50">·</span>
          <Link href="/dashboard" className="transition hover:text-frost">Dashboard</Link>
        </div>
      </div>
    </AppShell>
  );
}
