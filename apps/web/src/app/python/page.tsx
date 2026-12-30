'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight, Award, BookOpen, Check, CheckCircle2, ChevronRight, Clock, FileText, History, Layers, Loader2, Lock, Play, Rocket, Sparkles, Star, Target, Trophy, Zap,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { ErrorState, PageLoader, Progress } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { get } from '@/lib/api';
import { cn, formatNumber } from '@/lib/utils';
import { PLANNED_LEVELS, type MasteryOverview, type UiLang } from '@/lib/mastery';

export default function PythonMasteryPage() {
  const { toast } = useToast();
  const [data, setData] = useState<MasteryOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lang, setLang] = useState<UiLang>('en');
  const kn = lang === 'kn';

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await get<MasteryOverview>('/mastery'));
    } catch (e: any) {
      setError(e?.message || 'Could not load Python Mastery');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <AppShell>
        <PageLoader label="Loading your Python mastery map…" />
      </AppShell>
    );
  }
  if (error || !data) {
    return (
      <AppShell>
        <ErrorState message={error || 'Python Mastery unavailable'} onRetry={() => void load()} />
      </AppShell>
    );
  }

  const { totals, user, current, levels, recent } = data;
  const percent = totals.totalTopics ? Math.round((totals.completedTopics / totals.totalTopics) * 100) : 0;
  const lastLevel = levels[levels.length - 1];
  const evolution = [...levels].reverse().find((l) => l.exam?.passed)?.evolutionStage || 'Hatchling Byte';
  const zh = (en: string, k: string) => (kn ? k : en);

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#121A10] via-[#0C121A] to-[#080C12] p-6 shadow-card sm:p-8">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-lime/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan/10 blur-3xl" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="eyebrow"><Rocket className="h-3.5 w-3.5" /> Python · Complete Mastery</p>
              <h1 className="mt-3 font-display text-3xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
                {zh('Learn Python by', 'Python ಕಲಿಯಿರಿ')} <span className="text-grad-lime">{zh('thinking,', 'ಯೋಚಿಸುವ ಮೂಲಕ,')}</span><br />
                {zh('not by memorising.', 'ಕಂಠಪಾಠದಿಂದಲ್ಲ.')}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                {zh(
                  'Every topic follows the same proven engine: read the idea, watch it work, learn to write the code, watch your teacher solve a problem, then solve a new one yourself, build logic with fresh problems and pass a mastery test. Nothing unlocks until the previous step is truly done.',
                  'ಪ್ರತಿ ವಿಷಯವೂ ಒಂದೇ ಸಾಬೀತಾದ ವಿಧಾನವನ್ನು ಅನುಸರಿಸುತ್ತದೆ: ಕಲ್ಪನೆ ಓದಿ, ಅದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ ಎಂದು ನೋಡಿ, ಕೋಡ್ ಬರೆಯಲು ಕಲಿಯಿರಿ, ಶಿಕ್ಷಕರು ಸಮಸ್ಯೆ ಪರಿಹರಿಸುವುದನ್ನು ನೋಡಿ, ನಂತರ ಹೊಸ ಸಮಸ್ಯೆಯನ್ನು ನೀವೇ ಪರಿಹರಿಸಿ, ತರ್ಕ ಸಮಸ್ಯೆಗಳಿಂದ ಸಾಮರ್ಥ್ಯ ಬೆಳೆಸಿ ಮತ್ತು ಪ್ರಾವೀಣ್ಯ ಪರೀಕ್ಷೆಯಲ್ಲಿ ಉತ್ತೀರ್ಣರಾಗಿ. ಹಿಂದಿನ ಹಂತ ನಿಜವಾಗಿ ಪೂರ್ಣಗೊಳ್ಳುವವರೆಗೆ ಮುಂದಿನದು ತೆರೆಯುವುದಿಲ್ಲ.',
                )}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="chip border-lime/30 text-lime"><Layers className="h-3 w-3" /> {zh('7-step flow per topic', 'ಪ್ರತಿ ವಿಷಯಕ್ಕೆ 7 ಹಂತಗಳು')}</span>
                <span className="chip"><Target className="h-3 w-3" /> {zh('80% mastery threshold', '80% ಪ್ರಾವೀಣ್ಯ ಮಿತಿ')}</span>
                <span className="chip"><Trophy className="h-3 w-3 text-amber-300" /> {zh('Final mock exam per level', 'ಪ್ರತಿ ಹಂತಕ್ಕೆ ಅಂತಿಮ ಪರೀಕ್ಷೆ')}</span>
                <span className="chip"><Sparkles className="h-3 w-3 text-cyan" /> {zh('AI teacher in English & Kannada', 'ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಕನ್ನಡದಲ್ಲಿ AI ಶಿಕ್ಷಕ')}</span>
              </div>
            </div>
            <div className="flex flex-col items-start gap-3 lg:items-end">
              <div className="flex rounded-xl border border-white/[0.08] bg-white/[0.03] p-1">
                <button type="button" onClick={() => setLang('en')} className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold transition', !kn ? 'bg-lime text-[#07090D]' : 'text-muted hover:text-frost')}>English</button>
                <button type="button" onClick={() => setLang('kn')} className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold transition', kn ? 'bg-lime text-[#07090D]' : 'text-muted hover:text-frost')}>ಕನ್ನಡ</button>
              </div>
              {current ? (
                <Link href={`/python/topics/${current.topicSlug}`} className="btn-primary btn-lg">
                  <Play className="h-4 w-4" /> {zh('Continue', 'ಮುಂದುವರಿಸಿ')}: {current.title} <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <Link href={`/python/levels/${lastLevel?.key || 'level-1'}/exam`} className="btn-primary btn-lg">
                  <Trophy className="h-4 w-4" /> {zh('Take the final exam', 'ಅಂತಿಮ ಪರೀಕ್ಷೆ ಬರೆಯಿರಿ')} <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              <span className="text-xs text-muted">{zh('Progress is saved on the server after every stage', 'ಪ್ರತಿ ಹಂತದ ನಂತರ ಪ್ರಗತಿ ಸರ್ವರ್‌ನಲ್ಲಿ ಉಳಿಯುತ್ತದೆ')}</span>
            </div>
          </div>

          {/* Progress strip */}
          <div className="relative mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4 sm:col-span-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{zh('Course mastery', 'ಕೋರ್ಸ್ ಪ್ರಾವೀಣ್ಯ')}</span>
                <span className="text-muted">{totals.completedTopics}/{totals.totalTopics} {zh('topics', 'ವಿಷಯಗಳು')} · {percent}%</span>
              </div>
              <Progress value={percent} className="mt-2.5" height={10} />
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5"><Target className="h-3.5 w-3.5 text-lime" /> {zh('Average mastery', 'ಸರಾಸರಿ ಪ್ರಾವೀಣ್ಯ')} <b className="text-frost/85">{totals.averageMastery}%</b></span>
                <span className="inline-flex items-center gap-1.5"><Award className="h-3.5 w-3.5 text-amber-300" /> {totals.badges} {zh('badges', 'ಬ್ಯಾಡ್ಜ್‌ಗಳು')}</span>
                <span className="inline-flex items-center gap-1.5"><Trophy className="h-3.5 w-3.5 text-cyan" /> {totals.levelsCompleted}/{totals.totalLevels} {zh('levels passed', 'ಹಂತಗಳು ಉತ್ತೀರ್ಣ')}</span>
              </div>
            </div>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">{zh('Monster evolution', 'ಮಾನ್ಸ್ಟರ್ ವಿಕಾಸ')}</p>
              <p className="mt-1.5 font-display text-lg font-bold text-lime">{evolution}</p>
              <p className="text-xs text-muted">{zh('Evolves when you pass a level exam', 'ಹಂತದ ಪರೀಕ್ಷೆ ಉತ್ತೀರ್ಣರಾದಾಗ ವಿಕಸಿಸುತ್ತದೆ')}</p>
            </div>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">{zh('Your monster', 'ನಿಮ್ಮ ಮಾನ್ಸ್ಟರ್')}</p>
              <p className="mt-1.5 flex items-center gap-2 font-display text-lg font-bold"><Zap className="h-4 w-4 text-lime" /> {formatNumber(user.xp)} XP</p>
              <p className="text-xs text-muted">Lv {user.level}{user.rank ? ` · ${user.rank}` : ''} · {formatNumber(user.evolutionPoints)} EP</p>
            </div>
          </div>
        </div>

        {/* Levels from the database */}
        {levels.map((lv: any) => {
          const statusColor = lv.status === 'COMPLETED' ? 'border-lime/30 text-lime' : lv.status === 'EXAM_READY' ? 'border-amber-400/35 text-amber-300' : lv.status === 'IN_PROGRESS' ? 'border-cyan/30 text-cyan' : 'border-white/15 text-muted';
          const statusLabel = lv.status === 'COMPLETED' ? zh('Completed', 'ಪೂರ್ಣ') : lv.status === 'EXAM_READY' ? zh('Exam ready', 'ಪರೀಕ್ಷೆಗೆ ಸಿದ್ಧ') : lv.status === 'IN_PROGRESS' ? zh('In progress', 'ಪ್ರಗತಿಯಲ್ಲಿ') : zh('Locked', 'ಲಾಕ್ ಆಗಿದೆ');
          return (
            <motion.section key={lv.key} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="space-y-4">
              <div className="card relative overflow-hidden p-5 sm:p-6">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-28 opacity-70" style={{ background: `radial-gradient(60% 100% at 10% 0%, ${lv.color}1f, transparent 70%)` }} />
                <div className="relative flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border text-[#07090D]" style={{ background: `linear-gradient(135deg, ${lv.color}, ${lv.color2})`, borderColor: `${lv.color}55` }}>
                      <Icon name={lv.icon} className="h-7 w-7" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">Level {lv.order} · {lv.tagline}</p>
                        <span className={cn('chip !px-2 !py-0.5 !text-[10px]', statusColor)}>{lv.status === 'COMPLETED' ? <CheckCircle2 className="h-3 w-3" /> : lv.status === 'LOCKED' ? <Lock className="h-3 w-3" /> : lv.status === 'EXAM_READY' ? <Trophy className="h-3 w-3" /> : <Play className="h-3 w-3" />} {statusLabel}</span>
                      </div>
                      <h2 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">{lv.title} <span className="text-muted">· {lv.titleKn}</span></h2>
                      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{kn ? lv.descriptionKn || lv.description : lv.description}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <span className="chip"><Clock className="h-3 w-3" /> ~{lv.totalMinutes} min</span>
                    <span className="chip"><Zap className="h-3 w-3 text-lime" /> {lv.xpReward} XP</span>
                    <span className="chip"><Star className="h-3 w-3 text-cyan" /> {lv.evolutionStage}</span>
                  </div>
                </div>

                <div className="relative mt-5">
                  <div className="mb-1.5 flex items-center justify-between text-xs text-muted">
                    <span>{lv.completedTopics}/{lv.totalTopics} {zh('topics mastered', 'ವಿಷಯಗಳು ಸಾಧಿಸಲಾಗಿದೆ')}</span>
                    <span>{lv.percent}%</span>
                  </div>
                  <Progress value={lv.percent} color={lv.color} />
                </div>
                {!lv.unlocked && (
                  <p className="relative mt-3 flex items-center gap-2 rounded-xl border border-amber-400/20 bg-amber-400/[0.05] px-3 py-2 text-xs text-amber-200">
                    <Lock className="h-3.5 w-3.5 shrink-0" /> Pass the final exam of the previous level to unlock these topics. The server enforces this rule for every request.
                  </p>
                )}
              </div>

              {/* Modules */}
              <div className="grid gap-4 lg:grid-cols-2">
                {lv.modules.map((mod: any, mi: number) => (
                  <div key={mod.id} className="card p-5">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.06] text-[11px] font-bold text-frost/80">{mod.order}</span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold">{kn ? mod.titleKn || mod.title : mod.title}</h3>
                        <p className="text-xs text-muted">{mod.description}</p>
                      </div>
                    </div>
                    <div className="mt-3.5 space-y-2">
                      {mod.topics.map((t: any) => {
                        const completed = t.status === 'COMPLETED';
                        const locked = t.status === 'LOCKED';
                        const isCurrent = t.status === 'CURRENT';
                        const title = kn ? t.titleKn || t.title : t.title;
                        const summary = kn ? t.summaryKn || t.summary : t.summary;
                        return (
                          <div
                            key={t.slug}
                            className={cn(
                              'group relative rounded-2xl border p-3.5 transition',
                              isCurrent ? 'border-lime/40 bg-lime/[0.06]' : completed ? 'border-lime/15 bg-white/[0.025] hover:border-lime/30' : locked ? 'border-white/[0.05] bg-white/[0.012]' : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20',
                            )}
                          >
                            <div className="flex items-start gap-3">
                              <span className={cn('mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold', completed ? 'bg-lime text-[#07090D]' : isCurrent ? 'bg-lime/20 text-lime' : locked ? 'bg-white/[0.05] text-muted' : 'bg-white/10 text-frost')}>
                                {completed ? <Check className="h-4 w-4" /> : locked ? <Lock className="h-3 w-3" /> : t.order}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                  <p className={cn('text-sm font-semibold leading-snug', locked ? 'text-muted' : 'text-frost')}>{title}</p>
                                  <span className="text-[10px] uppercase tracking-wider text-muted">{zh('Topic', 'ವಿಷಯ')} {t.order}</span>
                                  {completed && <span className="chip !px-2 !py-0.5 !text-[10px] border-lime/30 text-lime"><Target className="h-3 w-3" /> {t.bestMasteryScore}%</span>}
                                  {isCurrent && t.stageDone > 0 && <span className="chip !px-2 !py-0.5 !text-[10px] border-cyan/30 text-cyan">{t.stageDone}/{t.stages} {zh('stages', 'ಹಂತಗಳು')}</span>}
                                </div>
                                <p className={cn('mt-1 line-clamp-2 text-xs leading-relaxed', locked ? 'text-muted/70' : 'text-muted')}>{summary}</p>
                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                  <span className="inline-flex items-center gap-1 text-[11px] text-muted"><Clock className="h-3 w-3" /> {t.minutes} min</span>
                                  <span className="inline-flex items-center gap-1 text-[11px] text-muted"><Zap className="h-3 w-3 text-lime/80" /> +{t.xpReward} XP</span>
                                  <span className="inline-flex items-center gap-1 text-[11px] text-muted"><FileText className="h-3 w-3" /> {zh('1 guided + 3 logic problems', '1 ಮಾರ್ಗದರ್ಶಿತ + 3 ತರ್ಕ ಸಮಸ್ಯೆ')}</span>
                                </div>
                              </div>
                              <div className="shrink-0">
                                {locked ? (
                                  <button
                                    type="button"
                                    onClick={() => toast('error', zh('This topic is locked', 'ಈ ವಿಷಯ ಲಾಕ್ ಆಗಿದೆ'), zh('Complete the previous topic to unlock this level.', 'ಈ ಹಂತವನ್ನು ತೆರೆಯಲು ಹಿಂದಿನ ವಿಷಯವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.'))}
                                    className="rounded-lg border border-white/[0.06] p-2 text-muted"
                                    aria-label="Locked topic"
                                  >
                                    <Lock className="h-4 w-4" />
                                  </button>
                                ) : (
                                  <Link
                                    href={`/python/topics/${t.slug}`}
                                    className={cn('inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold transition', isCurrent ? 'bg-lime text-[#07090D] hover:brightness-110' : 'border border-white/10 bg-white/[0.04] text-frost hover:border-lime/40 hover:text-lime')}
                                  >
                                    {isCurrent ? (t.stageDone > 0 ? zh('Continue', 'ಮುಂದುವರಿಸಿ') : zh('Start', 'ಪ್ರಾರಂಭಿಸಿ')) : completed ? zh('Review', 'ಮರುನೋಡಿ') : zh('Open', 'ತೆರೆಯಿರಿ')}
                                    <ChevronRight className="h-3.5 w-3.5" />
                                  </Link>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      {mod.topics.length === 0 && <p className="rounded-xl border border-dashed border-white/10 p-3 text-xs text-muted">{zh('No topics in this module yet.', 'ಈ ಮಾಡ್ಯೂಲ್‌ನಲ್ಲಿ ಇನ್ನೂ ವಿಷಯಗಳಿಲ್ಲ.')}</p>}
                    </div>
                  </div>
                ))}
              </div>

              {/* Exam node */}
              {lv.exam && (
                <div className={cn('card relative overflow-hidden p-5', lv.exam.passed ? 'border-lime/30' : lv.exam.available ? 'border-amber-400/35' : 'border-white/[0.07]')}>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border', lv.exam.passed ? 'border-lime/30 bg-lime/10 text-lime' : lv.exam.available ? 'border-amber-400/30 bg-amber-400/10 text-amber-300' : 'border-white/10 bg-white/[0.03] text-muted')}>
                      {lv.exam.passed ? <Trophy className="h-6 w-6" /> : lv.exam.available ? <Trophy className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">{zh('Level final mock exam', 'ಹಂತದ ಅಂತಿಮ ಮಾದರಿ ಪರೀಕ್ಷೆ')}</p>
                      <h3 className="mt-0.5 font-display text-lg font-bold">{lv.exam.title} <span className="text-sm font-normal text-muted">· {lv.exam.titleKn}</span></h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted">
                        {lv.exam.passed
                          ? zh(`Passed with ${lv.exam.score}% mastery. Monster evolution unlocked: ${lv.evolutionStage}.`, `${lv.exam.score}% ಪ್ರಾವೀಣ್ಯದೊಂದಿಗೆ ಉತ್ತೀರ್ಣ. ಮಾನ್ಸ್ಟರ್ ವಿಕಾಸ: ${lv.evolutionStage}.`)
                          : lv.exam.available
                            ? zh(`All ${lv.totalTopics} topics are mastered. ${lv.exam.questionCount} questions · ${lv.exam.durationMinutes} min · pass ${lv.exam.passPercent}% · output prediction, error finding and live coding.`, `ಎಲ್ಲಾ ${lv.totalTopics} ವಿಷಯಗಳು ಪೂರ್ಣ. ${lv.exam.questionCount} ಪ್ರಶ್ನೆಗಳು · ${lv.exam.durationMinutes} ನಿಮಿಷ · ಉತ್ತೀರ್ಣಕ್ಕೆ ${lv.exam.passPercent}%.`)
                            : zh(`Complete all ${lv.totalTopics} topics (including each topic mastery test) to unlock this exam. ${lv.completedTopics}/${lv.totalTopics} done.`, `ಈ ಪರೀಕ್ಷೆ ತೆರೆಯಲು ಎಲ್ಲಾ ${lv.totalTopics} ವಿಷಯಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ. ${lv.completedTopics}/${lv.totalTopics} ಪೂರ್ಣ.`)}
                      </p>
                      {lv.exam.attempts > 0 && !lv.exam.passed && (
                        <p className="mt-1 text-xs text-amber-300">{zh(`Best attempt so far: ${lv.exam.score ?? 0}% · ${lv.exam.attempts} attempt(s). You can retake it.`, `ಇಲ್ಲಿಯವರೆಗಿನ ಅತ್ಯುತ್ತಮ ಪ್ರಯತ್ನ: ${lv.exam.score ?? 0}% · ${lv.exam.attempts} ಪ್ರಯತ್ನಗಳು. ಮತ್ತೆ ಬರೆಯಬಹುದು.`)}</p>
                      )}
                    </div>
                    <div className="shrink-0">
                      {lv.exam.passed ? (
                        <span className="chip border-lime/30 text-lime"><CheckCircle2 className="h-3 w-3" /> {zh('Passed', 'ಉತ್ತೀರ್ಣ')} · {lv.exam.score}%</span>
                      ) : lv.exam.available ? (
                        <Link href={`/python/levels/${lv.key}/exam`} className="btn-primary"><Trophy className="h-4 w-4" /> {zh('Start final exam', 'ಅಂತಿಮ ಪರೀಕ್ಷೆ ಪ್ರಾರಂಭಿಸಿ')} <ArrowRight className="h-4 w-4" /></Link>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] px-3 py-2 text-xs text-muted"><Lock className="h-3.5 w-3.5" /> {zh('Locked', 'ಲಾಕ್ ಆಗಿದೆ')}</span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </motion.section>
          );
        })}

        {/* Recent completions */}
        {recent.length > 0 && (
          <div className="card p-5">
            <div className="flex items-center gap-2"><History className="h-4 w-4 text-lime" /><h3 className="text-sm font-semibold">{zh('Recently mastered', 'ಇತ್ತೀಚೆಗೆ ಸಾಧಿಸಿದವು')}</h3></div>
            <div className="mt-3 flex flex-wrap gap-2">
              {recent.map((r) => (
                <span key={r.topicId} className="chip border-lime/20 text-frost/85"><Award className="h-3 w-3 text-amber-300" /> {r.masteryScore}% · {new Date(r.completedAt).toLocaleDateString()}</span>
              ))}
            </div>
          </div>
        )}

        {/* Curriculum plan for levels that are not authored yet */}
        <section className="space-y-3 pb-8">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-muted" />
            <h2 className="font-display text-xl font-bold">{zh('Full curriculum plan', 'ಪೂರ್ಣ ಪಠ್ಯಕ್ರಮ ಯೋಜನೆ')}</h2>
            <span className="chip border-white/10 text-muted">{zh('Levels 2–8 · content not published yet', 'ಹಂತಗಳು 2–8 · ವಿಷಯ ಇನ್ನೂ ಪ್ರಕಟವಾಗಿಲ್ಲ')}</span>
          </div>
          <p className="max-w-3xl text-sm leading-relaxed text-muted">
            {zh(
              'The learning engine is built for eight levels. Level 1 is fully authored and playable today. The remaining levels appear here automatically as soon as their topics, problems and exams are added in the admin panel — each will follow the same seven-stage engine and its own final exam.',
              'ಕಲಿಕಾ ಎಂಜಿನ್ ಎಂಟು ಹಂತಗಳಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ. ಹಂತ 1 ಈಗ ಸಂಪೂರ್ಣವಾಗಿ ಸಿದ್ಧವಾಗಿದೆ. ಉಳಿದ ಹಂತಗಳ ವಿಷಯಗಳು, ಸಮಸ್ಯೆಗಳು ಮತ್ತು ಪರೀಕ್ಷೆಗಳನ್ನು ಅಡ್ಮಿನ್ ಪ್ಯಾನೆಲ್‌ನಲ್ಲಿ ಸೇರಿಸಿದ ತಕ್ಷಣ ಅವು ಇಲ್ಲಿ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಕಾಣಿಸುತ್ತವೆ.',
            )}
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PLANNED_LEVELS.map((pl) => (
              <div key={pl.order} className="card border-dashed border-white/[0.1] p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">Level {pl.order}</p>
                  <span className="chip !px-2 !py-0.5 !text-[10px] text-muted">{pl.topics} {zh('topics', 'ವಿಷಯಗಳು')}</span>
                </div>
                <h3 className="mt-1.5 font-display text-lg font-bold text-frost/80">{pl.title}</h3>
                <p className="mt-1 text-[11px] uppercase tracking-wider text-muted">{pl.modules}</p>
                <p className="mt-2 text-xs leading-relaxed text-muted">{pl.focus}</p>
                <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-muted"><Lock className="h-3 w-3" /> {zh('Not published yet', 'ಇನ್ನೂ ಪ್ರಕಟವಾಗಿಲ್ಲ')}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
