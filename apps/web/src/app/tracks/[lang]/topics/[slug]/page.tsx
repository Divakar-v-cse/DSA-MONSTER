'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, Check, ChevronLeft, Clock, Languages, Lock, LockOpen, Route, Sparkles, Trophy, Zap,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { ErrorState, PageLoader, Progress } from '@/components/ui';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/Toast';
import { ChallengeStage } from '@/components/tracks/ChallengeStage';
import { CodeStage } from '@/components/tracks/CodeStage';
import { ConceptStage } from '@/components/tracks/ConceptStage';
import { MasteryStage } from '@/components/tracks/MasteryStage';
import { PracticeStage } from '@/components/tracks/PracticeStage';
import { TeacherStage } from '@/components/tracks/TeacherStage';
import { RewardOverlay } from '@/components/tracks/RewardOverlay';
import { StepVisual } from '@/components/tracks/StepVisual';
import { ApiError, get, post } from '@/lib/api';
import { cn, formatDate } from '@/lib/utils';
import {
  LOCK_MESSAGE, STAGES, stageDone, type RewardPayload, type StageFlags, type StageKey, type TopicPayload, type TrackLang, type UiLang,
} from '@/lib/tracks';

const STAGE_INDEX: Record<StageKey, number> = { concept: 0, visual: 1, code: 2, teacher: 3, practice: 4, logic: 5, mastery: 6 };

export default function TrackTopicPage() {
  const params = useParams<{ lang: string; slug: string }>();
  const lang = (params?.lang || 'python') as TrackLang;
  const slug = params?.slug || '';
  const router = useRouter();
  const { toast } = useToast();
  const { refresh: refreshAuth } = useAuth();

  const [data, setData] = useState<TopicPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [locked, setLocked] = useState(false);
  const [stage, setStage] = useState<StageKey>('concept');
  const [uiLang, setUiLang] = useState<UiLang>('en');
  const [busy, setBusy] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [reward, setReward] = useState<RewardPayload | null>(null);
  const [visualDoneLocal, setVisualDoneLocal] = useState(false);

  // Remember the explanation language across topics.
  useEffect(() => {
    try {
      const saved = localStorage.getItem('dsa:track:uiLang');
      if (saved === 'kn' || saved === 'en') setUiLang(saved);
    } catch {
      /* ignore */
    }
  }, []);

  const changeLang = (next: UiLang) => {
    setUiLang(next);
    try {
      localStorage.setItem('dsa:track:uiLang', next);
    } catch {
      /* ignore */
    }
  };

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setError('');
      setLocked(false);
      try {
        const payload = await get<TopicPayload>(`/tracks/${lang}/topics/${slug}`);
        setData(payload);
        setVisualDoneLocal(!!payload.progress.visualDone);
        if (!silent) {
          const firstIncomplete = STAGES.find((s) => !stageDone(payload.progress, s.key));
          setStage(payload.completion ? 'concept' : firstIncomplete ? firstIncomplete.key : 'mastery');
        }
      } catch (e: any) {
        if (e instanceof ApiError && e.status === 403) {
          setLocked(true);
        } else if (!silent) {
          setError(e?.message || 'Could not open this topic');
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [lang, slug],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const flags: StageFlags = useMemo(
    () => ({
      conceptDone: !!data?.progress.conceptDone,
      visualDone: !!data?.progress.visualDone,
      codeDone: !!data?.progress.codeDone,
      teacherDone: !!data?.progress.teacherDone,
      practiceDone: !!data?.progress.practiceDone,
      logicPassed: !!data?.progress.logicPassed,
      masteryPassed: !!data?.progress.masteryPassed,
    }),
    [data],
  );

  const completed = !!data?.completion;
  const firstIncompleteKey = STAGES.find((s) => !stageDone(flags, s.key))?.key;
  const maxStageIndex = completed ? 6 : firstIncompleteKey ? STAGE_INDEX[firstIncompleteKey] : 6;
  const stagesDone = STAGES.every((s) => stageDone(flags, s.key));

  const openStage = (key: StageKey) => {
    const idx = STAGE_INDEX[key];
    if (idx > maxStageIndex) {
      const gate = STAGES[idx - 1];
      toast('info', `Stage ${gate.n} is next`, `Finish "${uiLang === 'kn' ? gate.labelKn : gate.label}" first — the stages must be completed in order.`);
      return;
    }
    setStage(key);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const markStage = async (key: StageKey, attempts?: { exercise: number; text: string }[]) => {
    if (!data || busy) return;
    setBusy(true);
    try {
      const res = await post<{ progress: StageFlags & { completed: boolean } }>(`/tracks/${lang}/topics/${slug}/progress`, { stage: key, attempts });
      const merged: StageFlags = {
        conceptDone: !!res.progress.conceptDone,
        visualDone: !!res.progress.visualDone,
        codeDone: !!res.progress.codeDone,
        teacherDone: !!res.progress.teacherDone,
        practiceDone: !!res.progress.practiceDone,
        logicPassed: !!res.progress.logicPassed,
        masteryPassed: !!res.progress.masteryPassed,
      };
      setData((prev) => (prev ? { ...prev, progress: { ...prev.progress, ...merged } } : prev));
      const idx = STAGE_INDEX[key];
      const next = STAGES[idx + 1];
      toast('success', `Stage ${idx + 1} complete`, next ? `Next up: ${uiLang === 'kn' ? next.labelKn : next.label}.` : 'All learning stages are done — time for the coding challenges!');
      if (next) setStage(next.key);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e: any) {
      toast('error', 'Could not save your progress', e?.message || 'Try again');
    } finally {
      setBusy(false);
    }
  };

  const completeTopic = async () => {
    if (!data || completing) return;
    setCompleting(true);
    try {
      const res = await post<RewardPayload>(`/tracks/${lang}/topics/${slug}/complete`, {});
      setReward(res);
      setData((prev) =>
        prev
          ? {
              ...prev,
              completion: { badgeKey: res.reward.badgeKey, xpAwarded: res.reward.xp, evolutionPoints: res.reward.evolutionPoints, completedAt: new Date().toISOString() },
              navigation: { ...prev.navigation, next: prev.navigation.next ? { ...prev.navigation.next, locked: false } : null },
            }
          : prev,
      );
      void refreshAuth?.();
    } catch (e: any) {
      toast('error', 'Topic not finished yet', e?.message || 'Finish every stage and pass every challenge first.');
      await load(true);
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <AppShell>
        <PageLoader label="Opening your topic…" />
      </AppShell>
    );
  }

  if (locked) {
    return (
      <AppShell>
        <div className="mx-auto max-w-xl">
          <div className="card relative overflow-hidden p-8 text-center">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(255,184,77,0.12),transparent_70%)]" />
            <span className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-amber/30 bg-amber/10 text-amber">
              <Lock className="h-9 w-9" />
            </span>
            <h1 className="relative mt-5 font-display text-3xl font-bold tracking-tight">This topic is still locked</h1>
            <p className="relative mt-2 text-sm font-semibold text-amber">{LOCK_MESSAGE}</p>
            <p className="relative mt-3 text-sm leading-relaxed text-muted">Topics unlock strictly one at a time. Go back to your roadmap and finish the topic you are on — the server enforces this rule for every request, not just this page.</p>
            <Link href={`/tracks/${lang}`} className="btn-primary relative mt-6"><Route className="h-4 w-4" /> Back to your roadmap</Link>
          </div>
        </div>
      </AppShell>
    );
  }

  if (error || !data) {
    return (
      <AppShell>
        <ErrorState message={error || 'Topic unavailable'} onRetry={() => void load()} />
      </AppShell>
    );
  }

  const { topic, language } = data;
  const accent = language.color;
  const kn = uiLang === 'kn';
  const content = topic.content;

  return (
    <AppShell>
      <div className="space-y-4">
        {/* Breadcrumb + title */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted">
              <Link href={`/tracks/${lang}`} className="inline-flex items-center gap-1 transition hover:text-frost"><ChevronLeft className="h-3.5 w-3.5" /> {language.name} roadmap</Link>
              <span className="text-muted/40">/</span>
              <span>Module {topic.module?.order} · {topic.module?.title}</span>
              <span className="text-muted/40">/</span>
              <span className="text-cyan">Topic {topic.order} of {topic.totalTopics}</span>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border text-[#07090D]" style={{ background: `linear-gradient(135deg, ${accent}, ${language.color2})`, borderColor: `${accent}55` }}>
                <Icon name={language.icon} className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <h1 className={cn('font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl', kn && 'font-kn')}>{kn ? topic.titleKn : topic.title}</h1>
                <p className={cn('mt-0.5 line-clamp-1 text-sm text-muted', kn && 'font-kn')}>{kn ? topic.summaryKn : topic.summary}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="chip !px-2.5 !py-1 !text-[10px]" style={{ borderColor: `${accent}44`, color: accent, background: `${accent}12` }}><Icon name={language.icon} className="h-3 w-3" /> {language.name}</span>
              <span className="chip !border-white/10 !bg-white/[0.03] !text-muted"><Clock className="h-3 w-3" /> {topic.minutes} min</span>
              <span className="chip-lime"><Zap className="h-3 w-3" /> +{topic.xpReward} XP</span>
              <span className="chip-purple"><Sparkles className="h-3 w-3" /> +{topic.evolutionPoints} EP</span>
              {completed && <span className="chip-lime"><Check className="h-3 w-3" /> {kn ? 'ಪೂರ್ಣಗೊಂಡಿದೆ' : 'Completed'} · {formatDate(data.completion!.completedAt)}</span>}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center rounded-xl border border-white/10 bg-white/[0.03] p-1">
              <button type="button" onClick={() => changeLang('en')} className={cn('rounded-lg px-3 py-1.5 text-xs font-bold transition', !kn ? 'bg-lime text-[#07090D]' : 'text-muted hover:text-frost')}>English</button>
              <button type="button" onClick={() => changeLang('kn')} className={cn('rounded-lg px-3 py-1.5 text-xs font-bold transition', kn ? 'bg-lime text-[#07090D]' : 'text-muted hover:text-frost')}>ಕನ್ನಡ</button>
            </div>
            <Link href={`/tracks/${lang}`} className="btn-ghost btn-sm"><ArrowLeft className="h-3.5 w-3.5" /> {kn ? 'ರೋಡ್‌ಮ್ಯಾಪ್' : 'Roadmap'}</Link>
          </div>
        </div>

        {completed && (
          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-lime/20 bg-gradient-to-r from-lime/[0.09] via-transparent to-transparent p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime/15 text-lime"><Trophy className="h-5 w-5" /></span>
              <div>
                <p className="text-sm font-bold text-lime">{kn ? 'ಈ ವಿಷಯವನ್ನು ನೀವು ಗೆದ್ದಿದ್ದೀರಿ!' : 'You already conquered this topic.'}</p>
                <p className="text-[12px] text-muted">+{data.completion!.xpAwarded} XP · +{data.completion!.evolutionPoints} EP · {kn ? 'ಬ್ಯಾಡ್ಜ್' : 'badge'} <span className="font-mono text-[11px]">{data.completion!.badgeKey}</span></p>
              </div>
            </div>
            {data.navigation.next && !data.navigation.next.locked ? (
              <Link href={`/tracks/${lang}/topics/${data.navigation.next.slug}`} className="btn-primary btn-sm">
                {kn ? 'ಮುಂದಿನ ವಿಷಯ' : 'Next topic'}: {data.navigation.next.title} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : !data.navigation.next ? (
              <span className="chip-amber"><Trophy className="h-3 w-3" /> {kn ? 'ಇದು ಕೊನೆಯ ವಿಷಯ!' : 'Final topic of the track'}</span>
            ) : null}
          </div>
        )}

        {/* Stage stepper */}
        <div className="card relative overflow-hidden p-3 sm:p-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7">
            {STAGES.map((s, i) => {
              const lockedStage = i > maxStageIndex;
              const active = stage === s.key;
              const done = stageDone(flags, s.key);
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => openStage(s.key)}
                  className={cn(
                    'group relative flex items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition',
                    active ? 'border-cyan/45 bg-cyan/[0.08]' : lockedStage ? 'border-white/[0.05] bg-white/[0.015] opacity-60' : 'border-white/[0.07] bg-white/[0.02] hover:border-white/20',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold',
                      done ? 'bg-lime/20 text-lime' : active ? 'text-[#07090D]' : lockedStage ? 'bg-white/[0.04] text-muted/60' : 'bg-white/[0.06] text-muted',
                    )}
                    style={active && !done ? { background: `linear-gradient(135deg, ${accent}, ${language.color2})` } : undefined}
                  >
                    {done ? <Check className="h-4 w-4" /> : lockedStage ? <Lock className="h-3.5 w-3.5" /> : s.n}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{kn ? 'ಹಂತ' : 'Stage'} {s.n}</span>
                    <span className={cn('block truncate text-[13px] font-bold', active ? 'text-frost' : 'text-[#C4D0DD]', kn && 'font-kn')}>{kn ? s.labelKn : s.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Stage body */}
        <motion.div key={stage} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          {stage === 'concept' && (
            <ConceptStage topic={topic} uiLang={uiLang} done={flags.conceptDone} busy={busy} onComplete={() => void markStage('concept')} onNext={() => openStage('visual')} />
          )}

          {stage === 'visual' && (
            <div className="space-y-4">
              <StepVisual
                visual={content.visual}
                lang={uiLang}
                accent={accent}
                onReachedEnd={() => setVisualDoneLocal(true)}
              />
              <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-cyan/15 bg-cyan/[0.04] p-4 sm:flex-row sm:items-center">
                <p className={cn('text-[13px] leading-relaxed text-[#BFE9E2]', kn && 'font-kn')}>
                  {flags.visualDone
                    ? (kn ? 'ಈ ದೃಶ್ಯ ವಿವರಣೆ ಪೂರ್ಣಗೊಂಡಿದೆ. ಮುಂದೆ ಕೋಡ್ ಬರೆಯುವುದನ್ನು ನೋಡೋಣ.' : 'Visual lesson completed. Next you will write the code yourself.')
                    : visualDoneLocal
                      ? (kn ? 'ಎಲ್ಲಾ ಹಂತಗಳನ್ನು ನೋಡಿದ್ದೀರಿ! ಈಗ ಈ ಹಂತವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.' : 'You watched every step. Mark this stage complete to move on.')
                      : (kn ? 'Play ಒತ್ತಿ ಅಥವಾ Next ಒತ್ತುತ್ತಾ ಪ್ರತಿ ಹಂತವನ್ನು ನೋಡಿ. ಕೊನೆಯ ಹಂತ ತಲುಪಿದ ಮೇಲೆ ಪೂರ್ಣಗೊಳಿಸಬಹುದು.' : 'Press Play or step through every stage. The complete button unlocks after the last step.')}
                </p>
                <div className="flex shrink-0 items-center gap-2">
                  {flags.visualDone ? (
                    <button type="button" onClick={() => openStage('code')} className="btn-primary btn-sm">{kn ? 'ಕೋಡ್ ಬರೆಯುವುದು' : 'Next: How to write code'} <ArrowRight className="h-3.5 w-3.5" /></button>
                  ) : (
                    <button type="button" onClick={() => void markStage('visual')} disabled={!visualDoneLocal || busy} className="btn-primary btn-sm" title={!visualDoneLocal ? 'Watch all steps first' : undefined}>
                      <Check className="h-3.5 w-3.5" /> {kn ? 'ದೃಶ್ಯ ಹಂತ ಪೂರ್ಣಗೊಳಿಸಿ' : 'Mark visual stage complete'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {stage === 'code' && (
            <CodeStage
              lesson={content.code}
              langKey={language.key}
              uiLang={uiLang}
              done={flags.codeDone}
              busy={busy}
              onComplete={() => void markStage('code')}
              onNext={() => openStage('teacher')}
            />
          )}

          {stage === 'teacher' && content.teacher && (
            <TeacherStage
              langKey={language.key}
              topicSlug={topic.slug}
              teacher={content.teacher}
              uiLang={uiLang}
              done={flags.teacherDone}
              busy={busy}
              onPassed={() => load(true)}
              onNext={() => openStage('practice')}
              nextLabel={kn ? 'ಮುಂದೆ: ನೀವೇ ಒಂದು ಸಮಸ್ಯೆ ಪರಿಹರಿಸಿ' : 'Next: You solve one problem'}
            />
          )}

          {stage === 'teacher' && !content.teacher && (
            <div className="card p-6 text-sm text-muted">{kn ? 'ಈ ವಿಷಯಕ್ಕೆ ಶಿಕ್ಷಕರ ಉದಾಹರಣೆ ಇನ್ನೂ ಸೇರಿಸಿಲ್ಲ.' : 'No teacher example is stored for this topic yet.'}</div>
          )}

          {stage === 'practice' && (
            <div className="space-y-4">
              <PracticeStage
                topicSlug={topic.slug}
                exercises={content.exercises}
                langKey={language.key}
                uiLang={uiLang}
                initialAttempts={data.progress.attempts || []}
                done={false}
                busy={busy}
                onComplete={(attempts) => void markStage('practice', attempts)}
                onNext={() => openStage('logic')}
              />
              <div className="rounded-2xl border border-cyan/15 bg-cyan/[0.04] p-4">
                <p className={cn('text-[13px] leading-relaxed text-[#BFE9E2]', kn && 'font-kn')}>
                  {kn ? 'ಈಗ ಇದೇ ರೀತಿಯ ಹೊಸ ಸಮಸ್ಯೆಯನ್ನು ನೀವೇ ಬರೆಯಿರಿ. ಎಲ್ಲಾ ಪರೀಕ್ಷೆಗಳು ಉತ್ತೀರ್ಣವಾದರೆ ಮಾತ್ರ ಮುಂದಿನ ಹಂತ ತೆರೆಯುತ್ತದೆ.' : 'Now solve a similar problem on your own. The next stage unlocks only after every test passes.'}
                </p>
              </div>
              <ChallengeStage
                langKey={language.key}
                topicSlug={topic.slug}
                uiLang={uiLang}
                problems={data.problems.filter((p) => p.kind === 'GUIDED')}
                completed={false}
                stagesDone={false}
                completing={false}
                onSolved={() => load(true)}
                onRequestComplete={() => {}}
                nextLabel={kn ? 'ಮುಂದೆ: ತರ್ಕ ಸಮಸ್ಯೆಗಳು' : 'Next: Logic building problems'}
                onNext={() => openStage('logic')}
              />
            </div>
          )}

          {stage === 'logic' && (
            <ChallengeStage
              langKey={language.key}
              topicSlug={topic.slug}
              uiLang={uiLang}
              problems={data.problems.filter((p) => p.kind === 'LOGIC')}
              completed={false}
              stagesDone={false}
              completing={false}
              onSolved={() => load(true)}
              onRequestComplete={() => {}}
              nextLabel={kn ? 'ಮುಂದೆ: ವಿಷಯ ಪ್ರಾವೀಣ್ಯ ಪರೀಕ್ಷೆ' : 'Next: Topic mastery test'}
              onNext={() => openStage('mastery')}
            />
          )}

          {stage === 'mastery' && content.mastery && (
            <MasteryStage
              langKey={language.key}
              topicSlug={topic.slug}
              mastery={content.mastery}
              uiLang={uiLang}
              passed={flags.masteryPassed}
              bestScore={data.progress.bestMasteryScore ?? 0}
              attempts={data.progress.masteryAttempts ?? 0}
              completed={completed}
              completing={completing}
              onPassed={() => load(true)}
              onComplete={() => void completeTopic()}
            />
          )}

          {stage === 'mastery' && !content.mastery && (
            <div className="card p-6 text-sm text-muted">{kn ? 'ಈ ವಿಷಯಕ್ಕೆ ಪ್ರಾವೀಣ್ಯ ಪರೀಕ್ಷೆ ಇನ್ನೂ ಸೇರಿಸಿಲ್ಲ.' : 'No mastery test is stored for this topic yet.'}</div>
          )}
        </motion.div>

        {/* Bottom navigation */}
        <div className="flex flex-col items-stretch justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 sm:flex-row sm:items-center">
          {data.navigation.prev ? (
            <Link href={`/tracks/${lang}/topics/${data.navigation.prev.slug}`} className="inline-flex items-center gap-2 text-sm font-bold text-muted transition hover:text-frost">
              <ArrowLeft className="h-4 w-4" /> <span className="min-w-0"><span className="block text-[10px] font-semibold uppercase tracking-wider text-muted/70">{kn ? 'ಹಿಂದಿನ ವಿಷಯ' : 'Previous topic'}</span>{data.navigation.prev.title}</span>
            </Link>
          ) : <span className="text-xs text-muted/60">{kn ? 'ಇದು ಮೊದಲ ವಿಷಯ' : 'This is the first topic'}</span>}

          <div className="flex flex-wrap items-center justify-end gap-2">
            {!completed && (
              <span className="inline-flex items-center gap-1.5 text-[11px] text-muted"><span className="font-mono">{STAGES.filter((s) => stageDone(flags, s.key)).length}/7</span> {kn ? 'ಹಂತಗಳು ಪೂರ್ಣ' : 'requirements done'}</span>
            )}
            {data.navigation.next ? (
              completed && !data.navigation.next.locked ? (
                <Link href={`/tracks/${lang}/topics/${data.navigation.next.slug}`} className="btn-primary btn-sm">
                  {kn ? 'ಮುಂದಿನ ವಿಷಯ' : 'Next topic'}: {data.navigation.next.title} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <button type="button" onClick={() => toast('warning', 'Next topic locked', LOCK_MESSAGE)} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-bold text-muted">
                  <Lock className="h-3.5 w-3.5" /> {kn ? 'ಮುಂದಿನ ವಿಷಯ ಲಾಕ್ ಆಗಿದೆ' : 'Next topic locked'}
                </button>
              )
            ) : completed ? (
              <Link href={`/tracks/${lang}`} className="btn-primary btn-sm"><LockOpen className="h-3.5 w-3.5" /> {kn ? 'ರೋಡ್‌ಮ್ಯಾಪ್ ನೋಡಿ' : 'Back to roadmap'}</Link>
            ) : null}
          </div>
        </div>
      </div>

      {reward && (
        <RewardOverlay
          payload={reward}
          uiLang={uiLang}
          onClose={() => { setReward(null); void load(true); }}
          onStartNext={(nextSlug) => { setReward(null); router.push(`/tracks/${lang}/topics/${nextSlug}`); }}
          onRoadmap={() => router.push(`/tracks/${lang}`)}
        />
      )}
    </AppShell>
  );
}
