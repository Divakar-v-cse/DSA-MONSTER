'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowRight, Check, ChevronLeft, Clock, Flame, Layers, Lock, Play, Route, Sparkles, Target, TrendingUp, Zap,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { ErrorState, PageLoader, Progress } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { get } from '@/lib/api';
import { cn, formatNumber } from '@/lib/utils';
import { LANG_META, LOCK_MESSAGE, type ProgressResponse, type RoadmapTopic, type TrackLang } from '@/lib/tracks';

export default function TrackRoadmapPage() {
  const params = useParams<{ lang: string }>();
  const lang = (params?.lang || 'python') as TrackLang;
  const router = useRouter();
  const { toast } = useToast();
  const [data, setData] = useState<ProgressResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await get<ProgressResponse>(`/tracks/progress?lang=${lang}`));
    } catch (e: any) {
      setError(e?.message || 'Could not load this learning track');
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <AppShell>
        <PageLoader label="Drawing your learning map…" />
      </AppShell>
    );
  }
  if (error || !data) {
    return (
      <AppShell>
        <ErrorState message={error || 'Track unavailable'} onRetry={() => void load()} />
      </AppShell>
    );
  }

  const { language, modules, summary, stats, user } = data;
  const accent = language.color;
  const accent2 = language.color2;
  const currentSlug = summary.currentTopic?.slug ?? null;
  const currentTopic = currentSlug ? modules.flatMap((m) => m.topics).find((t) => t.slug === currentSlug) ?? null : null;

  const open = (topic: RoadmapTopic) => {
    if (topic.status === 'LOCKED') {
      toast('warning', 'Topic locked', LOCK_MESSAGE);
      return;
    }
    if (topic.status === 'COMING_SOON') {
      toast('warning', 'Content coming soon', 'This topic is being written and validated. It opens as soon as it is published.');
      return;
    }
    router.push(`/tracks/${lang}/topics/${topic.slug}`);
  };

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-muted">
              <Link href="/tracks" className="inline-flex items-center gap-1 transition hover:text-frost"><ChevronLeft className="h-3.5 w-3.5" /> All tracks</Link>
              <span className="text-muted/40">/</span>
              <span className="text-cyan">Roadmap</span>
            </div>
            <div className="mt-3 flex items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border text-[#07090D]" style={{ background: `linear-gradient(135deg, ${accent}, ${accent2})`, borderColor: `${accent}55` }}>
                <Icon name={language.icon} className="h-7 w-7" />
              </span>
              <div>
                <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{language.name} <span className="text-grad-lime">Track</span></h1>
                <p className="mt-1 text-sm text-muted">{language.tagline} · {summary.totalTopics} validated topics in {modules.length} modules{summary.comingSoonTopics ? ' · ' + summary.comingSoonTopics + ' coming soon' : ''} · English + ಕನ್ನಡ</p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip-purple"><Sparkles className="h-3 w-3" /> {formatNumber(user.evolutionPoints)} evolution points</span>
            <Link href="/tracks" className="btn-ghost btn-sm"><Layers className="h-3.5 w-3.5" /> Switch language</Link>
          </div>
        </div>

        {/* Summary tiles */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-12">
          <div className="card relative overflow-hidden p-5 xl:col-span-4">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full blur-3xl" style={{ background: `${accent}1A` }} />
            <div className="relative flex items-center justify-between">
              <p className="eyebrow">Total course progress</p>
              <Route className="h-4 w-4 text-muted" />
            </div>
            <div className="relative mt-3 flex items-end gap-2">
              <span className="font-display text-5xl font-bold leading-none" style={{ color: accent }}>{summary.percent}%</span>
              <span className="pb-1 text-xs text-muted">{summary.completedTopics} of {summary.totalTopics} topics conquered</span>
            </div>
            <div className="relative mt-4">
              <Progress value={summary.percent} color={accent} height={9} />
            </div>
            <div className="relative mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-lime/15 bg-lime/[0.05] px-2 py-2">
                <p className="font-display text-lg font-bold text-lime">{summary.completedTopics}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted">Completed</p>
              </div>
              <div className="rounded-xl border border-cyan/15 bg-cyan/[0.05] px-2 py-2">
                <p className="font-display text-lg font-bold text-cyan">{summary.currentTopic ? 1 : 0}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted">Current</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-2 py-2">
                <p className="font-display text-lg font-bold text-muted">{summary.lockedTopics}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted">Locked</p>
              </div>
            </div>
          </div>

          <div className="card relative overflow-hidden p-5 xl:col-span-4">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Current position</p>
              <Target className="h-4 w-4 text-cyan" />
            </div>
            {summary.currentTopic ? (
              <>
                <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.14em] text-cyan">
                  Module {summary.currentTopic.moduleOrder} · {summary.currentTopic.moduleTitle}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold leading-tight">{summary.currentTopic.title}</h2>
                <p className="mt-1 text-sm text-muted">Topic {summary.currentTopic.order} of {summary.totalTopics}</p>
                {currentTopic?.stages && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {[
                      ['Concept', currentTopic.stages.conceptDone],
                      ['Visual', currentTopic.stages.visualDone],
                      ['Code', currentTopic.stages.codeDone],
                      ['Practice', currentTopic.stages.practiceDone],
                    ].map(([label, done]) => (
                      <span key={label as string} className={cn('chip !px-2 !py-0.5 !text-[10px]', done ? 'chip-lime' : '!border-white/10 !bg-white/[0.03] !text-muted')}>
                        {done ? <Check className="h-3 w-3" /> : <span className="h-1.5 w-1.5 rounded-full bg-white/25" />} {label as string}
                      </span>
                    ))}
                    <span className="chip !px-2 !py-0.5 !text-[10px] !border-white/10 !bg-white/[0.03] !text-muted"><Target className="h-3 w-3" /> Challenges</span>
                  </div>
                )}
                <button type="button" onClick={() => router.push(`/tracks/${lang}/topics/${summary.currentTopic!.slug}`)} className="btn-primary mt-4 w-full justify-center">
                  <Play className="h-4 w-4" /> Continue learning
                </button>
              </>
            ) : (
              <>
                <h2 className="mt-3 font-display text-2xl font-bold leading-tight text-grad-lime">Whole track conquered!</h2>
                <p className="mt-2 text-sm text-muted">You completed every topic in {language.name}. Revisit any topic to keep it sharp, or start another language track.</p>
                <Link href="/tracks" className="btn-primary mt-4 w-full justify-center"><Layers className="h-4 w-4" /> Explore another language</Link>
              </>
            )}
          </div>

          <div className="card p-5 xl:col-span-4">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Your stats on this track</p>
              <TrendingUp className="h-4 w-4 text-purple" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted">Track XP earned</p>
                <p className="font-display text-xl font-bold text-lime">{formatNumber(summary.xpEarned)} <span className="text-xs font-semibold text-muted">XP</span></p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted">Rank</p>
                <p className="truncate text-sm font-bold text-frost">{user.rank}</p>
                <p className="text-[10px] text-muted">Level {user.level} · {formatNumber(user.xp)} total XP</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted">Challenge success rate</p>
                <p className="font-display text-xl font-bold text-cyan">{stats.challengeSuccessRate}%</p>
                <p className="text-[10px] text-muted">{stats.challengeAccepted} accepted of {stats.challengeAttempts} attempts</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted">Challenges solved</p>
                <p className="font-display text-xl font-bold text-frost">{stats.solvedProblems}</p>
                <p className="text-[10px] text-muted">{language.name} problems passed</p>
              </div>
            </div>
            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1 text-muted"><Flame className="h-3.5 w-3.5 text-amber" /> Daily learning goal</span>
                <span className="text-amber">{formatNumber(stats.xpToday)} / {stats.dailyGoalXp} XP</span>
              </div>
              <Progress value={Math.min(100, Math.round((stats.xpToday / stats.dailyGoalXp) * 100))} color="#FFB84D" height={6} />
              <p className="mt-1.5 text-[10px] text-muted">{stats.topicsToday} topic{stats.topicsToday === 1 ? '' : 's'} completed today · {stats.streak} day streak</p>
            </div>
          </div>
        </div>

        {/* Roadmap */}
        <div className="flex items-end justify-between pt-2">
          <div>
            <p className="eyebrow"><Route className="h-3.5 w-3.5" /> Learning roadmap</p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">Your {language.name} journey</h2>
            <p className="mt-1 text-sm text-muted">Topics unlock strictly in order. Finish every stage and pass every challenge to move forward.</p>
          </div>
        </div>

        <div className="space-y-5">
          {modules.map((mod, mi) => {
            const done = mod.topics.filter((t) => t.status === 'COMPLETED').length;
            const modPct = mod.topics.length ? Math.round((done / mod.topics.length) * 100) : 0;
            const firstLocked = mod.topics.find((t) => t.status === 'LOCKED');
            return (
              <motion.section
                key={mod.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * mi, duration: 0.35 }}
                className="card relative overflow-hidden p-5 sm:p-6"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-28 opacity-70" style={{ background: 'radial-gradient(90% 100% at 10% 0%, rgba(57,230,210,0.08), transparent 70%)' }} />
                <div className="relative flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-cyan">
                      <Icon name={mod.icon} className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">Module {mod.order}</p>
                      <h3 className="font-display text-xl font-bold leading-tight">{mod.title}</h3>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-32">
                      <Progress value={modPct} color={modPct === 100 ? '#B6FF3B' : '#39E6D2'} height={5} />
                    </div>
                    <span className="font-mono text-[11px] text-muted">{done}/{mod.topics.length}</span>
                  </div>
                </div>
                <p className="relative mt-2 text-[13px] text-muted">{mod.description}</p>

                <div className="relative mt-5">
                  {mod.topics.map((t, i) => {
                    const completed = t.status === 'COMPLETED';
                    const current = t.status === 'CURRENT';
                    const soon = t.status === 'COMING_SOON';
                    const locked = t.status === 'LOCKED' || soon;
                    const isGate = t.status === 'LOCKED' && firstLocked?.slug === t.slug && summary.currentTopic != null;
                    const last = i === mod.topics.length - 1;
                    return (
                      <div key={t.id} className="relative flex gap-4">
                        {!last && (
                          <span
                            className={cn('absolute left-[21px] top-11 h-[calc(100%-2.25rem)] w-[2px] rounded-full')}
                            style={{ background: completed ? 'linear-gradient(180deg, #B6FF3B88, #39E6D244)' : 'rgba(255,255,255,0.07)' }}
                          />
                        )}

                        <div className="relative z-10 flex flex-col items-center">
                          <button
                            type="button"
                            onClick={() => open(t)}
                            aria-label={locked ? `Locked topic: ${t.title}` : `Open topic: ${t.title}`}
                            className={cn(
                              'flex h-11 w-11 items-center justify-center rounded-2xl border text-sm font-bold transition',
                              completed && 'border-lime/50 bg-lime/15 text-lime shadow-[0_0_22px_rgba(182,255,59,0.18)]',
                              current && 'border-transparent text-[#07090D]',
                              locked && 'cursor-not-allowed border-white/[0.08] bg-white/[0.03] text-muted/70',
                            )}
                            style={current ? { background: `linear-gradient(135deg, ${accent}, ${accent2})`, boxShadow: `0 0 28px ${accent}55` } : undefined}
                          >
                            {completed ? <Check className="h-5 w-5" /> : locked ? <Lock className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                          </button>
                          {current && <span className="absolute -inset-1 -z-10 animate-ping rounded-2xl opacity-20" style={{ background: accent }} />}
                        </div>

                        <button
                          type="button"
                          onClick={() => open(t)}
                          title={locked ? LOCK_MESSAGE : undefined}
                          className={cn(
                            'group mb-3 flex min-w-0 flex-1 flex-col gap-2 rounded-2xl border p-4 text-left transition sm:flex-row sm:items-center sm:justify-between',
                            completed && 'border-lime/15 bg-lime/[0.035] hover:border-lime/35',
                            current && 'border-cyan/30 bg-gradient-to-r from-cyan/[0.09] to-transparent hover:border-cyan/50',
                            locked && 'cursor-not-allowed border-white/[0.05] bg-white/[0.015] opacity-80',
                          )}
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[11px] text-muted">TOPIC {String(t.order).padStart(2, '0')}</span>
                              {completed && <span className="chip-lime !px-2 !py-0.5 !text-[10px]"><Check className="h-3 w-3" /> COMPLETED</span>}
                              {current && <span className="chip-cyan !px-2 !py-0.5 !text-[10px]"><Play className="h-3 w-3" /> UP NEXT</span>}
                              {t.status === 'LOCKED' && <span className="chip !px-2 !py-0.5 !text-[10px] !border-white/10 !bg-white/[0.03] !text-muted"><Lock className="h-3 w-3" /> LOCKED</span>}
                              {soon && <span className="chip !px-2 !py-0.5 !text-[10px] !border-white/10 !bg-white/[0.03] !text-muted"><Clock className="h-3 w-3" /> CONTENT COMING SOON</span>}
                            </div>
                            <h4 className={cn('mt-1.5 font-display text-lg font-bold leading-tight', locked ? 'text-[#A9B6C6]' : 'text-frost')}>
                              {t.title}
                            </h4>
                            <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted">{t.summary}</p>
                            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-muted">
                              {!soon && <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {t.minutes} min</span>}
                              {!soon && <span className="inline-flex items-center gap-1 text-lime/80"><Zap className="h-3.5 w-3.5" /> +{t.xpReward} XP</span>}
                              {!soon && <span className="inline-flex items-center gap-1 text-purple"><Sparkles className="h-3.5 w-3.5" /> +{t.evolutionPoints} EP</span>}
                              {soon && <span className="text-muted">Roadmap slot — lesson, visual, teacher example, problems and tests are being authored for {language.name}.</span>}
                              {!locked && t.stages && (
                                <span className="inline-flex items-center gap-1 text-muted">
                                  {[t.stages.conceptDone, t.stages.visualDone, t.stages.codeDone, t.stages.practiceDone].filter(Boolean).length + '/4'} stages
                                </span>
                              )}
                            </div>
                            {isGate && (
                              <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-amber/20 bg-amber/[0.07] px-2.5 py-1.5 text-[11px] font-semibold text-amber">
                                <Lock className="h-3.5 w-3.5" /> {LOCK_MESSAGE}
                              </p>
                            )}
                          </div>
                          <span className={cn('inline-flex shrink-0 items-center gap-1 text-xs font-bold', completed && 'text-lime/80', current && 'text-cyan', locked && 'text-muted/60')}>
                            {completed ? 'Revisit' : current ? 'Continue' : soon ? 'Coming soon' : <Lock className="h-4 w-4" />}
                            {!locked && <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </motion.section>
            );
          })}
        </div>

        <p className="pb-2 text-center text-xs text-muted">
          {LANG_META[language.key]?.label} track · {summary.completedTopics}/{summary.totalTopics} topics completed · {LOCK_MESSAGE}
        </p>
      </div>
    </AppShell>
  );
}
