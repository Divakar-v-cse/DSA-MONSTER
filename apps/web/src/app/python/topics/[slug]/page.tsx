'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, Award, Check, CheckCircle2, ChevronRight, Clock, Globe2, Languages, Layers, Loader2, Lock, Rocket, Sparkles, Star, Target, Trophy, Zap,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { AiTeacher } from '@/components/mastery/AiTeacher';
import { CodeStage } from '@/components/mastery/CodeStage';
import { MasteryReward } from '@/components/mastery/MasteryReward';
import { MasteryStage } from '@/components/mastery/MasteryStage';
import { ProblemStage } from '@/components/mastery/ProblemStage';
import { ReadStage } from '@/components/mastery/ReadStage';
import { TeacherStage } from '@/components/mastery/TeacherStage';
import { VisualStage } from '@/components/mastery/VisualStage';
import { ErrorState, PageLoader, Progress } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { ApiError, get, post } from '@/lib/api';
import { cn } from '@/lib/utils';
import { STAGE_META, STAGE_TAGLINE, type StageKey, type TopicReward, type TopicView, type UiLang } from '@/lib/mastery';

export default function MasteryTopicPage() {
  const params = useParams();
  const slug = String(params?.slug || '');
  const router = useRouter();
  const { toast } = useToast();

  const [topic, setTopic] = useState<TopicView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [locked, setLocked] = useState<{ code?: string; message: string } | null>(null);
  const [stage, setStage] = useState<StageKey | 'complete' | null>(null);
  const [stageData, setStageData] = useState<any>(null);
  const [stageLoading, setStageLoading] = useState(false);
  const [stageError, setStageError] = useState('');
  const [uiLang, setUiLang] = useState<UiLang>('en');
  const [reward, setReward] = useState<TopicReward | null>(null);
  const [completing, setCompleting] = useState(false);

  const kn = uiLang === 'kn';

  const fetchTopic = useCallback(async (): Promise<TopicView | null> => {
    try {
      const data = await get<TopicView>(`/mastery/topics/${slug}`);
      setTopic(data);
      setLocked(null);
      setError('');
      return data;
    } catch (e: any) {
      if (e instanceof ApiError && (e.status === 403 || e.status === 404)) {
        setLocked({ code: e.code, message: e.message || 'This topic is still locked.' });
      } else {
        setError(e?.message || 'Could not load this topic');
      }
      return null;
    }
  }, [slug]);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setStage(null);
      setStageData(null);
      const data = await fetchTopic();
      if (!alive) return;
      if (data) setStage(data.activeStage ?? 'complete');
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [fetchTopic]);

  const loadStage = useCallback(
    async (key: StageKey) => {
      setStageLoading(true);
      setStageError('');
      try {
        const data = await get<any>(`/mastery/topics/${slug}/stage/${key}?lang=${uiLang}`);
        setStageData(data);
      } catch (e: any) {
        setStageData(null);
        setStageError(e?.message || 'Could not load this stage');
      } finally {
        setStageLoading(false);
      }
    },
    [slug, uiLang],
  );

  useEffect(() => {
    if (!stage || stage === 'complete') {
      setStageData(null);
      return;
    }
    let alive = true;
    (async () => {
      setStageLoading(true);
      setStageError('');
      try {
        const data = await get<any>(`/mastery/topics/${slug}/stage/${stage}?lang=${uiLang}`);
        if (alive) setStageData(data);
      } catch (e: any) {
        if (alive) {
          setStageData(null);
          setStageError(e?.message || 'Could not load this stage');
        }
      } finally {
        if (alive) setStageLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [stage, slug, uiLang]);

  const handleStageDone = useCallback(
    async (next?: string) => {
      const fresh = await fetchTopic();
      if (!fresh) return;
      const target = (next || fresh.activeStage || 'complete') as StageKey | 'complete';
      if (target === 'complete') {
        setStage('complete');
        if (fresh.progress.masteryPassed && !fresh.completed) toast('success', kn ? 'ಪ್ರಾವೀಣ್ಯ ಪರೀಕ್ಷೆ ಉತ್ತೀರ್ಣ!' : 'Mastery test passed!', kn ? 'ಈಗ ವಿಷಯವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.' : 'Complete the topic to claim your reward.');
        return;
      }
      const st = fresh.stages.find((s) => s.stage === target);
      if (st && st.status === 'LOCKED') {
        setStage(fresh.activeStage ?? 'complete');
        return;
      }
      setStage(target);
    },
    [fetchTopic, kn, toast],
  );

  const complete = async () => {
    if (completing) return;
    setCompleting(true);
    try {
      const res = await post<TopicReward>(`/mastery/topics/${slug}/complete`, {});
      setReward(res);
      await fetchTopic();
    } catch (e: any) {
      toast('error', kn ? 'ಪೂರ್ಣಗೊಳಿಸಲು ಆಗಲಿಲ್ಲ' : 'Could not complete the topic', e?.message || '');
    } finally {
      setCompleting(false);
    }
  };

  const currentMeta = useMemo(() => STAGE_META.find((s) => s.key === stage), [stage]);
  const doneCount = topic ? topic.stages.filter((s) => s.status === 'DONE').length : 0;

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
            <div className="pointer-events-none absolute -top-24 left-1/2 h-52 w-52 -translate-x-1/2 rounded-full bg-amber-400/10 blur-3xl" />
            <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-300"><Lock className="h-7 w-7" /></span>
            <h1 className="relative mt-5 font-display text-3xl font-bold">{locked.code === 'LEVEL_LOCKED' ? 'This level is still locked' : 'This topic is still locked'}</h1>
            <p className="relative mt-2 text-sm text-amber-300">{locked.message}</p>
            <p className="relative mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
              {locked.code === 'LEVEL_LOCKED'
                ? 'Pass the final exam of the previous level to unlock this level. The server enforces this rule for every request.'
                : 'Topics unlock strictly one at a time. Go back to your Python Mastery map and complete the topic you are on — the server enforces this for every request, not just this page.'}
            </p>
            <Link href="/python" className="btn-primary relative mt-6"><ArrowLeft className="h-4 w-4" /> Back to Python Mastery</Link>
          </div>
        </div>
      </AppShell>
    );
  }

  if (error || !topic) {
    return (
      <AppShell>
        <ErrorState message={error || 'Topic unavailable'} onRetry={() => router.refresh()} />
      </AppShell>
    );
  }

  const accent = topic.level.color || '#B6FF3B';
  const title = kn ? topic.titleKn || topic.title : topic.title;
  const summary = kn ? topic.summaryKn || topic.summary : topic.summary;

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-5">
        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#111A22] via-[#0C121A] to-[#080C12] p-5 sm:p-6">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-3xl" style={{ background: `${accent}1f` }} />
          <div className="relative flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
                <Link href="/python" className="inline-flex items-center gap-1 transition hover:text-frost"><ArrowLeft className="h-3.5 w-3.5" /> Python Mastery</Link>
                <ChevronRight className="h-3.5 w-3.5" />
                <span>{topic.level.title}</span>
                <ChevronRight className="h-3.5 w-3.5" />
                <span>{topic.module?.title}</span>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="text-frost/80">{kn ? 'ವಿಷಯ' : 'Topic'} {topic.order} {kn ? 'ರಲ್ಲಿ' : 'of'} {topic.position.totalTopics}</span>
              </nav>
              <h1 className="mt-2.5 font-display text-3xl font-bold leading-[1.08] tracking-tight sm:text-4xl">{title}</h1>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{summary}</p>
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <span className="chip" style={{ borderColor: `${accent}44`, color: accent, background: `${accent}12` }}><Rocket className="h-3 w-3" /> {topic.level.title}</span>
                <span className="chip"><Clock className="h-3 w-3" /> {topic.minutes} min</span>
                <span className="chip"><Zap className="h-3 w-3 text-lime" /> +{topic.xpReward} XP</span>
                <span className="chip"><Star className="h-3 w-3 text-cyan" /> +{topic.evolutionPoints} EP</span>
                {topic.completed && <span className="chip border-lime/30 text-lime"><CheckCircle2 className="h-3 w-3" /> Completed · {topic.completion?.masteryScore}%</span>}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <div className="flex rounded-xl border border-white/[0.08] bg-white/[0.03] p-1">
                <button type="button" onClick={() => setUiLang('en')} className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold transition', !kn ? 'bg-lime text-[#07090D]' : 'text-muted hover:text-frost')}>English</button>
                <button type="button" onClick={() => setUiLang('kn')} className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold transition', kn ? 'bg-lime text-[#07090D]' : 'text-muted hover:text-frost')}>ಕನ್ನಡ</button>
              </div>
            </div>
          </div>

          <div className="relative mt-5">
            <div className="mb-1.5 flex items-center justify-between text-xs text-muted">
              <span className="flex items-center gap-1.5"><Languages className="h-3.5 w-3.5" /> {kn ? 'ಹಂತಗಳು' : 'Learning stages'}</span>
              <span>{doneCount}/{topic.stages.length} {kn ? 'ಪೂರ್ಣ' : 'done'}</span>
            </div>
            <Progress value={(doneCount / topic.stages.length) * 100} color={accent} />
          </div>
        </div>

        {/* Stage rail */}
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {topic.stages.map((s, i) => {
            const meta = STAGE_META[i];
            const isActive = stage === s.stage;
            const locked = s.status === 'LOCKED';
            const done = s.status === 'DONE';
            return (
              <button
                key={s.stage}
                type="button"
                onClick={() => {
                  if (locked) {
                    toast('error', kn ? 'ಹಂತ ಲಾಕ್ ಆಗಿದೆ' : 'Stage locked', kn ? 'ಮೊದಲು ಹಿಂದಿನ ಹಂತವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.' : 'Finish the previous stage to unlock this stage.');
                    return;
                  }
                  setStage(s.stage);
                }}
                aria-current={isActive ? 'step' : undefined}
                className={cn(
                  'group relative flex flex-col items-start gap-1 rounded-2xl border p-3 text-left transition',
                  isActive ? 'border-lime/50 bg-lime/[0.08] shadow-[0_0_30px_-12px_rgba(182,255,59,0.5)]' : done ? 'border-lime/20 bg-white/[0.03] hover:border-lime/40' : locked ? 'cursor-not-allowed border-white/[0.05] bg-white/[0.015] opacity-60' : 'border-white/[0.1] bg-white/[0.03] hover:border-white/25',
                )}
              >
                <span className={cn('flex h-6 w-6 items-center justify-center rounded-lg text-[11px] font-bold', done ? 'bg-lime text-[#07090D]' : isActive ? 'bg-lime/20 text-lime' : locked ? 'bg-white/[0.06] text-muted' : 'bg-white/10 text-frost')}>
                  {done ? <Check className="h-3.5 w-3.5" /> : locked ? <Lock className="h-3 w-3" /> : meta.n}
                </span>
                <span className={cn('text-[11px] font-semibold leading-tight sm:text-xs', isActive ? 'text-frost' : locked ? 'text-muted' : 'text-frost/85')}>{kn ? meta.short : meta.short}</span>
                <span className="hidden text-[10px] text-muted sm:block">{kn ? (s.status === 'DONE' ? 'ಪೂರ್ಣ' : s.status === 'LOCKED' ? 'ಲಾಕ್' : 'ಈಗ') : s.status === 'DONE' ? 'Done' : s.status === 'LOCKED' ? 'Locked' : 'Now'}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setStage('complete')}
            aria-current={stage === 'complete' ? 'step' : undefined}
            className={cn('flex flex-col items-start gap-1 rounded-2xl border p-3 text-left transition', stage === 'complete' ? 'border-lime/50 bg-lime/[0.08]' : topic.completed ? 'border-lime/25 bg-white/[0.03]' : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20')}
          >
            <span className={cn('flex h-6 w-6 items-center justify-center rounded-lg text-[11px] font-bold', topic.completed ? 'bg-lime text-[#07090D]' : 'bg-white/10 text-frost')}>{topic.completed ? <Trophy className="h-3.5 w-3.5" /> : 8}</span>
            <span className="text-[11px] font-semibold leading-tight text-frost/85 sm:text-xs">{kn ? 'ಪೂರ್ಣ' : 'Complete'}</span>
            <span className="hidden text-[10px] text-muted sm:block">{topic.completed ? (kn ? 'ಸಾಧಿಸಲಾಗಿದೆ' : 'Rewarded') : kn ? 'ಬಹುಮಾನ' : 'Reward'}</span>
          </button>
        </div>

        {/* Stage body */}
        <div className="relative">
          {stage && stage !== 'complete' && currentMeta && (
            <div className="mb-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-lime">Step {currentMeta.n} · {kn ? currentMeta.labelKn : currentMeta.label}</p>
                  <p className="mt-1 text-sm text-muted">{kn ? STAGE_TAGLINE[stage as StageKey].kn : STAGE_TAGLINE[stage as StageKey].en}</p>
                </div>
                <span className="text-xs text-muted">{topic.module?.title}</span>
              </div>
            </div>
          )}

          {stageLoading && (
            <div className="card flex items-center justify-center gap-2 p-10 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" /> {kn ? 'ಹಂತ ಲೋಡ್ ಆಗುತ್ತಿದೆ…' : 'Loading stage…'}</div>
          )}
          {!stageLoading && stageError && (
            <div className="card p-6">
              <ErrorState message={stageError} onRetry={() => (stage && stage !== 'complete' ? void loadStage(stage) : undefined)} />
            </div>
          )}

          {!stageLoading && !stageError && stageData && stage === 'read' && (
            <ReadStage slug={slug} data={stageData} lang={uiLang} onDone={(n) => void handleStageDone(n)} />
          )}
          {!stageLoading && !stageError && stageData && stage === 'visual' && (
            <VisualStage slug={slug} data={stageData} lang={uiLang} accent={accent} onDone={(n) => void handleStageDone(n)} />
          )}
          {!stageLoading && !stageError && stageData && stage === 'code' && (
            <CodeStage slug={slug} data={stageData} lang={uiLang} onDone={(n) => void handleStageDone(n)} />
          )}
          {!stageLoading && !stageError && stageData && stage === 'teacher' && (
            <TeacherStage slug={slug} data={stageData} lang={uiLang} onDone={(n) => void handleStageDone(n)} />
          )}
          {!stageLoading && !stageError && stageData && stage === 'independent' && (
            <ProblemStage key="independent" slug={slug} kind="independent" problems={stageData.problems || []} lang={uiLang} onDone={(n) => void handleStageDone(n)} />
          )}
          {!stageLoading && !stageError && stageData && stage === 'logic' && (
            <ProblemStage key="logic" slug={slug} kind="logic" problems={stageData.problems || []} lang={uiLang} onDone={(n) => void handleStageDone(n)} />
          )}
          {!stageLoading && !stageError && stageData && stage === 'mastery' && (
            <MasteryStage slug={slug} data={stageData} lang={uiLang} onDone={(n) => void handleStageDone(n)} />
          )}

          {!stageLoading && stage === 'complete' && (
            <div className="space-y-5">
              {topic.completed ? (
                <div className="card relative overflow-hidden border-lime/30 p-6 sm:p-8">
                  <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-lime/15 blur-3xl" />
                  <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-lime/15 text-lime"><Award className="h-8 w-8" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-lime">Topic mastered</p>
                      <h3 className="mt-1 font-display text-2xl font-bold">{title}</h3>
                      <p className="mt-1.5 text-sm text-muted">
                        {kn ? `ಪ್ರಾವೀಣ್ಯ ಅಂಕ ${topic.completion?.masteryScore}% · ಈ ಹಂತದ ${topic.position.completedInLevel}/${topic.position.totalTopics} ವಿಷಯಗಳು ಪೂರ್ಣ.` : `Mastery score ${topic.completion?.masteryScore}% · ${topic.position.completedInLevel}/${topic.position.totalTopics} topics completed in ${topic.level.title}.`}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <span className="chip border-lime/30 text-lime"><CheckCircle2 className="h-3 w-3" /> 7/7 stages</span>
                        {topic.examUnlocked && <span className="chip border-amber-400/35 text-amber-300"><Trophy className="h-3 w-3" /> Final exam unlocked</span>}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button type="button" onClick={() => void complete()} className="btn btn-ghost" disabled={completing}>{completing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {kn ? 'ಬಹುಮಾನ ಮತ್ತೆ ನೋಡಿ' : 'Show reward again'}</button>
                      {topic.examUnlocked ? (
                        <Link href={`/python/levels/${topic.level.key}/exam`} className="btn-primary"><Trophy className="h-4 w-4" /> {kn ? 'ಅಂತಿಮ ಪರೀಕ್ಷೆ' : 'Final exam'} <ArrowRight className="h-4 w-4" /></Link>
                      ) : (
                        <Link href="/python" className="btn-primary">{kn ? 'ನಕ್ಷೆಗೆ ಹಿಂತಿರುಗಿ' : 'Back to the map'} <ArrowRight className="h-4 w-4" /></Link>
                      )}
                    </div>
                  </div>
                </div>
              ) : topic.progress.masteryPassed ? (
                <div className="card relative overflow-hidden border-lime/30 p-6 sm:p-8">
                  <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-lime/15 blur-3xl" />
                  <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-lime/15 text-lime"><Trophy className="h-8 w-8" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-lime">Ready to finish</p>
                      <h3 className="mt-1 font-display text-2xl font-bold">{kn ? 'ಎಲ್ಲಾ 7 ಹಂತಗಳು ಪೂರ್ಣ!' : 'All 7 stages complete!'}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">
                        {kn ? `ನೀವು ಬರೆದ ಕೋಡ್ ನಿಜವಾಗಿ ಪರೀಕ್ಷೆಯಲ್ಲಿ ಉತ್ತೀರ್ಣವಾಗಿದೆ, ತರ್ಕ ಸಮಸ್ಯೆಗಳು ಪರಿಹಾರವಾಗಿವೆ ಮತ್ತು ಪ್ರಾವೀಣ್ಯ ಅಂಕ ${topic.progress.bestMasteryScore}%. ಈಗ ವಿಷಯ ಪೂರ್ಣಗೊಳಿಸಿ ಬಹುಮಾನ ಪಡೆಯಿರಿ ಮತ್ತು ಮುಂದಿನ ವಿಷಯ ತೆರೆಯಿರಿ.` : `Your code passed real tests, your logic problems are solved and your mastery score is ${topic.progress.bestMasteryScore}%. Complete the topic to claim XP, evolution points and unlock what comes next.`}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <span className="chip border-lime/30 text-lime"><Target className="h-3 w-3" /> {topic.progress.bestMasteryScore}% mastery</span>
                        <span className="chip"><Zap className="h-3 w-3 text-lime" /> +{topic.xpReward} XP</span>
                        <span className="chip"><Star className="h-3 w-3 text-cyan" /> +{topic.evolutionPoints} EP</span>
                      </div>
                    </div>
                    <button type="button" onClick={() => void complete()} disabled={completing} className="btn-primary btn-lg shrink-0">
                      {completing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {kn ? 'ವಿಷಯ ಪೂರ್ಣಗೊಳಿಸಿ' : 'Complete topic & claim reward'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="card p-6 sm:p-8">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/[0.05] text-muted"><Lock className="h-5 w-5" /></span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-xl font-bold">{kn ? 'ಇನ್ನೂ ಪೂರ್ಣಗೊಂಡಿಲ್ಲ' : 'Not finished yet'}</h3>
                      <p className="mt-1.5 text-sm text-muted">{kn ? 'ಉಳಿದ ಹಂತಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ, ನಂತರ ಮರಳಿ ಬನ್ನಿ.' : 'Finish the remaining stages first — the server will reject completion until every stage is done.'}</p>
                      <div className="mt-4 grid gap-2 sm:grid-cols-2">
                        {topic.stages.map((s, i) => (
                          <button
                            key={s.stage}
                            type="button"
                            onClick={() => { if (s.status === 'LOCKED') { toast('error', kn ? 'ಹಂತ ಲಾಕ್ ಆಗಿದೆ' : 'Stage locked', kn ? 'ಹಿಂದಿನ ಹಂತ ಮುಗಿಸಿ.' : 'Finish the previous stage first.'); return; } setStage(s.stage); }}
                            className={cn('flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm', s.status === 'DONE' ? 'border-lime/20 bg-lime/[0.04] text-lime' : s.status === 'AVAILABLE' ? 'border-white/20 bg-white/[0.04] text-frost hover:border-lime/40' : 'border-white/[0.06] bg-white/[0.02] text-muted')}
                          >
                            {s.status === 'DONE' ? <Check className="h-4 w-4" /> : s.status === 'LOCKED' ? <Lock className="h-3.5 w-3.5" /> : <Layers className="h-4 w-4" />}
                            <span className="flex-1">{kn ? STAGE_META[i].labelKn : STAGE_META[i].label}</span>
                            <span className="text-[10px] uppercase tracking-wider">{s.status === 'DONE' ? (kn ? 'ಪೂರ್ಣ' : 'Done') : s.status === 'AVAILABLE' ? (kn ? 'ಈಗ' : 'Now') : (kn ? 'ಲಾಕ್' : 'Locked')}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* AI teacher */}
        {stage && stage !== 'complete' && !stageLoading && (
          <AiTeacher topicSlug={slug} problemSlug={stage === 'independent' || stage === 'logic' ? topic.problems.find((p) => p.kind === (stage === 'independent' ? 'INDEPENDENT' : 'LOGIC') && !p.solved)?.slug : undefined} lang={uiLang} />
        )}

        <div className="flex items-center justify-between gap-3 pb-6 text-xs text-muted">
          <Link href="/python" className="inline-flex items-center gap-1.5 transition hover:text-frost"><Globe2 className="h-3.5 w-3.5" /> {kn ? 'ಎಲ್ಲಾ ಹಂತಗಳ ನಕ್ಷೆ' : 'Full level map'}</Link>
          <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {kn ? 'ಪ್ರಗತಿ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಉಳಿಯುತ್ತದೆ' : 'Progress saves automatically after every stage'}</span>
        </div>
      </div>

      <MasteryReward
        reward={reward}
        onClose={() => setReward(null)}
        onNext={() => {
          const next = reward?.nextTopic?.slug;
          setReward(null);
          if (next) router.push(`/python/topics/${next}`);
        }}
        onExam={() => {
          const key = reward?.level.key;
          setReward(null);
          if (key) router.push(`/python/levels/${key}/exam`);
        }}
      />
    </AppShell>
  );
}
