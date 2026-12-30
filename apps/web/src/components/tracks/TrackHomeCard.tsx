'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, Flame, Lock, Play, Route, Sparkles, Target, Zap } from 'lucide-react';
import { Icon } from '@/components/Icon';
import { Progress } from '@/components/ui';
import { get } from '@/lib/api';
import { formatNumber } from '@/lib/utils';
import type { ProgressResponse } from '@/lib/tracks';

export function TrackHomeCard() {
  const [data, setData] = useState<ProgressResponse | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    get<ProgressResponse>('/tracks/progress')
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  if (failed) return null;
  if (!data) return <div className="card h-[168px] animate-pulse bg-white/[0.02]" />;

  const { language, summary, stats, user } = data;
  const accent = language.color;
  const current = summary.currentTopic;

  if (!user.selectedLanguage) {
    return (
      <div className="card relative overflow-hidden p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-lime/10 blur-3xl" />
        <div className="relative flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="eyebrow"><Route className="h-3.5 w-3.5" /> Step-by-step learning</p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight">Choose your programming language to begin</h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">Pick Python, C, C++, Java or JavaScript. You get a complete 29-topic roadmap, bilingual lessons, animated visuals and real coding challenges — unlocked one topic at a time.</p>
          </div>
          <Link href="/tracks" className="btn-primary shrink-0"><Sparkles className="h-4 w-4" /> Pick your language <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    );
  }

  const todayPct = Math.min(100, Math.round((stats.xpToday / stats.dailyGoalXp) * 100));

  return (
    <div className="card relative overflow-hidden p-5 sm:p-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 opacity-80" style={{ background: `radial-gradient(60% 100% at 8% 0%, ${accent}1F, transparent 70%)` }} />
      <div className="relative grid gap-5 xl:grid-cols-12 xl:items-center">
        <div className="min-w-0 xl:col-span-5">
          <div className="flex items-center gap-2">
            <p className="eyebrow"><Route className="h-3.5 w-3.5" /> Your learning track</p>
            <span className="chip !px-2 !py-0.5 !text-[10px]" style={{ borderColor: `${accent}44`, color: accent, background: `${accent}12` }}>{language.name}</span>
          </div>
          <div className="mt-3 flex items-start gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border text-[#07090D]" style={{ background: `linear-gradient(135deg, ${accent}, ${language.color2})`, borderColor: `${accent}55` }}>
              <Icon name={language.icon} className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              {current ? (
                <>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-cyan">Module {current.moduleOrder} · {current.moduleTitle}</p>
                  <h2 className="mt-0.5 truncate font-display text-2xl font-bold leading-tight">{current.title}</h2>
                  <p className="mt-0.5 text-xs text-muted">Topic {current.order} of {summary.totalTopics} · {summary.completedTopics} conquered · {summary.lockedTopics} locked</p>
                </>
              ) : (
                <>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber">Track complete</p>
                  <h2 className="mt-0.5 font-display text-2xl font-bold leading-tight text-grad-lime">All {summary.totalTopics} topics conquered!</h2>
                </>
              )}
            </div>
          </div>
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold">
              <span className="text-muted">Course progress</span>
              <span style={{ color: accent }}>{summary.percent}%</span>
            </div>
            <Progress value={summary.percent} color={accent} height={8} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 xl:col-span-4">
          <div className="rounded-2xl border border-lime/15 bg-lime/[0.05] p-3">
            <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-lime"><Zap className="h-3 w-3" /> Track XP</p>
            <p className="mt-1 font-display text-xl font-bold text-lime">{formatNumber(summary.xpEarned)}</p>
          </div>
          <div className="rounded-2xl border border-purple/15 bg-purple/[0.05] p-3">
            <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-purple"><Sparkles className="h-3 w-3" /> Evolution</p>
            <p className="mt-1 font-display text-xl font-bold text-purple">{formatNumber(user.evolutionPoints)}</p>
          </div>
          <div className="rounded-2xl border border-cyan/15 bg-cyan/[0.05] p-3">
            <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-cyan"><Target className="h-3 w-3" /> Success rate</p>
            <p className="mt-1 font-display text-xl font-bold text-cyan">{stats.challengeSuccessRate}%</p>
          </div>
          <div className="rounded-2xl border border-amber/15 bg-amber/[0.05] p-3">
            <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber"><Flame className="h-3 w-3" /> Today</p>
            <p className="mt-1 font-display text-xl font-bold text-amber">{formatNumber(stats.xpToday)} <span className="text-[10px] font-semibold text-muted">/ {stats.dailyGoalXp} XP</span></p>
            <div className="mt-1.5"><Progress value={todayPct} color="#FFB84D" height={4} /></div>
          </div>
        </div>

        <div className="flex flex-col gap-2 xl:col-span-3">
          {current ? (
            <Link href={`/tracks/${language.key}/topics/${current.slug}`} className="btn-primary justify-center">
              <Play className="h-4 w-4" /> Continue learning
            </Link>
          ) : (
            <Link href={`/tracks/${language.key}`} className="btn-primary justify-center">
              <Route className="h-4 w-4" /> View roadmap
            </Link>
          )}
          <Link href={`/tracks/${language.key}`} className="btn-ghost justify-center text-xs">
            <Route className="h-3.5 w-3.5" /> Open {language.name} roadmap <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <p className="text-center text-[10px] text-muted/70">
            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {stats.streak} day streak</span> · <span className="inline-flex items-center gap-1"><Lock className="h-3 w-3" /> strict unlocking</span>
          </p>
        </div>
      </div>
    </div>
  );
}
