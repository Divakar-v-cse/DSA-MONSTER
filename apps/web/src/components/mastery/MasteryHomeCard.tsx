'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Award, BookOpenCheck, CheckCircle2, Clock, Play, Rocket, Sparkles, Target, Trophy, Zap } from 'lucide-react';
import { Progress } from '@/components/ui';
import { get } from '@/lib/api';
import { formatNumber } from '@/lib/utils';
import type { MasteryOverview } from '@/lib/mastery';

/** Dashboard card for the Python Complete Mastery engine. */
export function MasteryHomeCard() {
  const [data, setData] = useState<MasteryOverview | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    get<MasteryOverview>('/mastery').then(setData).catch(() => setFailed(true));
  }, []);

  if (failed) return null;
  if (!data) return <div className="card h-[172px] animate-pulse bg-white/[0.02]" />;

  const lv = data.levels[0];
  if (!lv) return null;
  const { totals, current, user } = data;
  const percent = lv.percent ?? 0;
  const examReady = lv.status === 'EXAM_READY';
  const completed = lv.status === 'COMPLETED';

  return (
    <div className="card relative overflow-hidden p-5 sm:p-6">
      <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-amber-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 left-1/4 h-48 w-48 rounded-full bg-lime/10 blur-3xl" />
      <div className="relative grid gap-5 xl:grid-cols-12 xl:items-center">
        <div className="min-w-0 xl:col-span-5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="eyebrow"><Rocket className="h-3.5 w-3.5" /> Python · Complete Mastery</p>
            <span className="chip !px-2 !py-0.5 !text-[10px] border-amber-400/30 text-amber-300">{lv.title}</span>
          </div>
          <h2 className="mt-2.5 font-display text-2xl font-bold leading-tight tracking-tight">
            {completed ? 'Level 1 mastered. Exam passed.' : examReady ? 'All topics done — final exam ready.' : current ? (
              <>Next up: <span className="text-grad-lime">{current.title}</span></>
            ) : 'Start your Python mastery journey'}
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
            {completed
              ? `You passed the ${lv.title} final exam with ${lv.exam?.score}% and evolved your monster into ${lv.evolutionStage}.`
              : 'Read → visualise → code → teacher example → independent coding → logic problems → mastery test. Every stage is locked on the server until the previous one is truly done.'}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5"><Target className="h-3.5 w-3.5 text-lime" /> Avg mastery <b className="text-frost/85">{totals.averageMastery}%</b></span>
            <span className="inline-flex items-center gap-1.5"><Award className="h-3.5 w-3.5 text-amber-300" /> {totals.badges} badges</span>
            <span className="inline-flex items-center gap-1.5"><Zap className="h-3.5 w-3.5 text-lime" /> {formatNumber(user.xp)} XP</span>
          </div>
        </div>

        <div className="xl:col-span-4">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 font-medium"><BookOpenCheck className="h-4 w-4 text-lime" /> {lv.completedTopics}/{lv.totalTopics} topics mastered</span>
              <span className="text-muted">{percent}%</span>
            </div>
            <Progress value={percent} className="mt-2.5" height={10} />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {lv.modules.map((m: any) => {
                const done = m.topics.filter((t: any) => t.status === 'COMPLETED').length;
                return (
                  <span key={m.id} className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-frost/75">
                    {m.title} · {done}/{m.topics.length}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 xl:col-span-3">
          {completed ? (
            <Link href="/python" className="btn-primary justify-center"><Trophy className="h-4 w-4" /> Open the mastery map <ArrowRight className="h-4 w-4" /></Link>
          ) : examReady ? (
            <>
              <Link href={`/python/levels/${lv.key}/exam`} className="btn-primary justify-center"><Trophy className="h-4 w-4" /> Take the final exam <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/python" className="btn btn-ghost justify-center"><BookOpenCheck className="h-4 w-4" /> Review the map</Link>
            </>
          ) : current ? (
            <>
              <Link href={`/python/topics/${current.topicSlug}`} className="btn-primary justify-center"><Play className="h-4 w-4" /> {lv.completedTopics > 0 ? 'Continue' : 'Start'} topic {lv.completedTopics + 1} <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/python" className="btn btn-ghost justify-center"><Sparkles className="h-4 w-4" /> Open the mastery map</Link>
            </>
          ) : (
            <Link href="/python" className="btn-primary justify-center"><Rocket className="h-4 w-4" /> Start Python mastery <ArrowRight className="h-4 w-4" /></Link>
          )}
          <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
            {completed ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lime" /> : <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
            {completed ? 'Level 2 unlocks on this map as soon as its content is published.' : 'English + ಕನ್ನಡ · AI teacher · Level final mock exam with secure assessment mode.'}
          </p>
        </div>
      </div>
    </div>
  );
}
