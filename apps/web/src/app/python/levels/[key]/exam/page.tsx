'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle, ArrowLeft, ArrowRight, Award, Check, CheckCircle2, ChevronLeft, ChevronRight, Clock, Code2, Eye, EyeOff, Flag, Fullscreen, Lightbulb, ListChecks, Loader2, Lock, PlayCircle, RotateCcw, Send, ShieldAlert, ShieldCheck, Sparkles, Target, Timer, Trophy, XCircle, Zap,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { CodeBlock } from '@/components/CodeBlock';
import { AssessmentEditor, type AssessmentEditorHandle, type BlockReason } from '@/components/tracks/AssessmentEditor';
import { ErrorState, Modal, PageLoader, Progress } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { get, post } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { Bi, UiLang } from '@/lib/mastery';

type Info = {
  level: { key: string; order: number; title: string; titleKn: string; color: string; color2: string; icon: string; evolutionStage: string; xpReward: number; totalTopics: number; completedTopics: number };
  exam: { title: string; titleKn: string; description: string; durationMinutes: number; passPercent: number; maxViolations: number; violationPolicy: string; questionCount: number; types: Record<string, number>; totalPoints: number };
  available: boolean;
  passed: boolean;
  bestScore: number | null;
  completion: { score: number; completedAt: string; evolutionStage: string } | null;
  activeAttemptId: string | null;
  attempts: { id: string; score: number; passed: boolean; submittedAt: string | null; violations: number; durationSeconds: number | null }[];
  integrity: { cameraUsed: boolean; note: string };
};

type ExamQuestion = {
  index: number;
  kind: 'MCQ' | 'OUTPUT' | 'ERROR' | 'CODE';
  points: number;
  prompt: Bi;
  code?: string;
  options?: string[];
  statement?: Bi;
  inputFormat?: string;
  outputFormat?: string;
  constraints?: string;
  examples?: { input: string; output: string }[];
  hints?: string[];
  starterCode?: string;
};
type Attempt = {
  attemptId: string; levelKey: string; levelTitle: string; title: string; titleKn: string; description: string;
  durationMinutes: number; passPercent: number; maxViolations: number; violationPolicy: string;
  startedAt: string; remainingSeconds: number; violations: number; paused: boolean; totalPoints: number;
  questions: ExamQuestion[]; answers: (number | string | null)[]; integrity: { cameraUsed: boolean; note: string };
};
type EventResponse = {
  submitted?: boolean; autoSubmitted?: boolean; violations?: number; maxViolations?: number; violationPolicy?: string; warning?: string | null; paused?: boolean; pausedAt?: number;
  remainingSeconds?: number; result?: ReviewResult; reason?: string;
};
type ReviewItem = {
  index: number; kind: string; points: number; tag?: string; prompt: Bi; options?: string[];
  yourAnswer?: number | null; correctAnswer?: number | null; correct?: boolean | null; explain?: Bi | null; earned?: number | null;
  yourCode?: string; statement?: Bi;
  /** For quiz questions: the code snippet shown in the question. For CODE questions: the hidden-test grading outcome. */
  code?: any;
};
type ReviewResult = {
  attemptId: string; status: string; auto?: boolean; passed: boolean; score: number; earned: number; totalPoints: number; passPercent: number;
  correct: number; total: number; violations: number; maxViolations: number; durationSeconds: number; submittedAt: string;
  level: { key: string; order: number; title: string; titleKn: string; color: string; color2: string; icon: string; xpReward: number; evolutionStage: string };
  completion: { score: number; xpAwarded: number; evolutionStage: string; completedAt: string } | null;
  xpAwarded: number; evolutionPointsAwarded: number;
  user: { xp: number; level: number; rank: string; evolutionPoints: number } | null;
  nextLevel: { key: string; order: number; title: string; titleKn: string; unlocked: boolean } | null;
  noNextLevelYet: boolean;
  results: ReviewItem[];
};

const KIND_LABEL: Record<string, { en: string; kn: string }> = {
  MCQ: { en: 'Multiple choice', kn: 'ಬಹು ಆಯ್ಕೆ' },
  OUTPUT: { en: 'Find the output', kn: 'ಔಟ್‌ಪುಟ್ ಕಂಡುಹಿಡಿಯಿರಿ' },
  ERROR: { en: 'Find the error', kn: 'ದೋಷ ಕಂಡುಹಿಡಿಯಿರಿ' },
  CODE: { en: 'Write code', kn: 'ಕೋಡ್ ಬರೆಯಿರಿ' },
};

function fmt(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

const POLICY_TEXT: Record<string, { en: string; kn: string }> = {
  AUTO_SUBMIT: { en: 'Your exam is submitted automatically when the violation limit is reached.', kn: 'ಮಿತಿ ಮೀರಿದ ತಕ್ಷಣ ಪರೀಕ್ಷೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸಲ್ಲಿಕೆಯಾಗುತ್ತದೆ.' },
  PAUSE: { en: 'Your exam is paused when the violation limit is reached. Resume explicitly to continue.', kn: 'ಮಿತಿ ಮೀರಿದಾಗ ಪರೀಕ್ಷೆ ವಿರಾಮಗೊಳ್ಳುತ್ತದೆ. ಮುಂದುವರಿಸಲು ಸ್ಪಷ್ಟವಾಗಿ Resume ಒತ್ತಿ.' },
  WARN_ONLY: { en: 'Every violation is recorded and shown as a warning; the exam keeps running.', kn: 'ಪ್ರತಿ ಉಲ್ಲಂಘನೆಯೂ ದಾಖಲಾಗಿ ಎಚ್ಚರಿಕೆ ತೋರಿಸುತ್ತದೆ; ಪರೀಕ್ಷೆ ಮುಂದುವರಿಯುತ್ತದೆ.' },
};

export default function MasteryExamPage() {
  const params = useParams();
  const key = String(params?.key || 'level-1');
  const router = useRouter();
  const { toast } = useToast();

  const [phase, setPhase] = useState<'loading' | 'rules' | 'exam' | 'result' | 'passed'>('loading');
  const [error, setError] = useState('');
  const [info, setInfo] = useState<Info | null>(null);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [lang, setLang] = useState<UiLang>('en');
  const [resumed, setResumed] = useState(false);
  const [starting, setStarting] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const kn = lang === 'kn';

  const load = useCallback(async () => {
    setPhase('loading');
    setError('');
    try {
      const data = await get<Info>(`/mastery/levels/${key}/exam`);
      setInfo(data);
      if (data.passed) {
        setPhase('passed');
        return;
      }
      if (data.activeAttemptId) {
        const at = await get<Attempt>(`/mastery/exam/attempts/${data.activeAttemptId}`);
        if ((at as any).status === 'SUBMITTED') {
          setResult(at as any);
          setPhase('result');
          return;
        }
        setAttempt(at);
        setResumed(true);
        setPhase('exam');
        return;
      }
      setPhase('rules');
    } catch (e: any) {
      if (e?.status === 403 && e?.code === 'EXAM_LOCKED') {
        setError(e.message || 'Complete every topic in this level first.');
        setPhase('rules');
      } else {
        setError(e?.message || 'Could not load the exam');
        setPhase('rules');
      }
    }
  }, [key]);

  useEffect(() => {
    void load();
  }, [load]);

  const enterFullscreen = async () => {
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) await document.documentElement.requestFullscreen();
      return true;
    } catch {
      return false;
    }
  };
  const leaveFullscreen = async () => {
    try {
      if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen();
    } catch {}
  };

  const start = async () => {
    if (starting) return;
    setStarting(true);
    try {
      await enterFullscreen(); // must be triggered by the user's click
      const at = await post<Attempt>(`/mastery/levels/${key}/exam/start`, {});
      setAttempt(at);
      setResumed(false);
      setPhase('exam');
    } catch (e: any) {
      toast('error', kn ? 'ಪರೀಕ್ಷೆ ಪ್ರಾರಂಭಿಸಲಾಗಿಲ್ಲ' : 'Could not start the exam', e?.message || '');
      if (e?.code === 'EXAM_LOCKED' || e?.code === 'EXAM_ALREADY_PASSED') void load();
    } finally {
      setStarting(false);
    }
  };

  if (phase === 'loading') {
    return (
      <AppShell>
        <PageLoader label="Preparing the exam hall…" />
      </AppShell>
    );
  }

  if (phase === 'exam' && attempt) {
    return (
      <ExamRunner
        key={attempt.attemptId}
        attempt={attempt}
        kn={kn}
        resumed={resumed}
        onExit={() => void leaveFullscreen()}
        onFinished={(res) => {
          void leaveFullscreen();
          setResult(res);
          setPhase('result');
          setAttempt(null);
        }}
      />
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-5 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href="/python" className="inline-flex items-center gap-1.5 text-xs text-muted transition hover:text-frost"><ArrowLeft className="h-3.5 w-3.5" /> Python Mastery</Link>
          <div className="flex rounded-xl border border-white/[0.08] bg-white/[0.03] p-1">
            <button type="button" onClick={() => setLang('en')} className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold transition', !kn ? 'bg-lime text-[#07090D]' : 'text-muted hover:text-frost')}>English</button>
            <button type="button" onClick={() => setLang('kn')} className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold transition', kn ? 'bg-lime text-[#07090D]' : 'text-muted hover:text-frost')}>ಕನ್ನಡ</button>
          </div>
        </div>

        {phase === 'rules' && info && (
          error ? (
            <div className="card p-8 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-300"><Lock className="h-6 w-6" /></span>
              <h1 className="mt-4 font-display text-2xl font-bold">{error}</h1>
              <p className="mx-auto mt-2 max-w-lg text-sm text-muted">{info.exam.title} unlocks only after all {info.level.totalTopics} topics in {info.level.title} are completed. You have completed {info.level.completedTopics}/{info.level.totalTopics}.</p>
              <Progress value={(info.level.completedTopics / Math.max(1, info.level.totalTopics)) * 100} className="mx-auto mt-4 max-w-sm" />
              <Link href="/python" className="btn-primary mt-6"><ArrowLeft className="h-4 w-4" /> Back to your map</Link>
            </div>
          ) : (
            <RulesScreen info={info} kn={kn} agreed={agreed} setAgreed={setAgreed} starting={starting} onStart={() => void start()} />
          )
        )}

        {phase === 'passed' && info && (
          <div className="card relative overflow-hidden border-lime/30 p-8 text-center">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-lime/15 blur-3xl" />
            <span className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-lime/30 bg-lime/10 text-lime"><Trophy className="h-10 w-10" /></span>
            <p className="relative mt-5 text-[11px] font-semibold uppercase tracking-[0.3em] text-lime">Level passed</p>
            <h1 className="relative mt-1.5 font-display text-3xl font-bold sm:text-4xl">{info.level.title}</h1>
            <p className="relative mt-2 text-sm text-muted">{info.exam.title} · {info.completion?.score}% mastery · {new Date(info.completion?.completedAt || Date.now()).toLocaleDateString()}</p>
            <div className="relative mt-5 flex flex-wrap justify-center gap-2">
              <span className="chip border-lime/30 text-lime"><CheckCircle2 className="h-3.5 w-3.5" /> 17/17 topics mastered</span>
              <span className="chip border-cyan/30 text-cyan"><Sparkles className="h-3.5 w-3.5" /> Monster evolution: {info.completion?.evolutionStage}</span>
              <span className="chip border-amber-400/30 text-amber-300"><Zap className="h-3.5 w-3.5" /> +{info.level.xpReward} XP</span>
            </div>
            {info.attempts.length > 0 && (
              <div className="relative mx-auto mt-6 max-w-md space-y-1.5 text-left">
                {info.attempts.slice(0, 5).map((a) => (
                  <div key={a.id} className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2 text-xs">
                    <span className="text-muted">{a.submittedAt ? new Date(a.submittedAt).toLocaleString() : '—'}</span>
                    <span className={cn('font-semibold', a.passed ? 'text-lime' : 'text-amber-300')}>{a.score}% · {a.passed ? 'Passed' : 'Failed'}</span>
                  </div>
                ))}
              </div>
            )}
            <Link href="/python" className="btn-primary mt-6"><ArrowLeft className="h-4 w-4" /> Back to Python Mastery</Link>
          </div>
        )}

        {phase === 'result' && result && <ResultScreen result={result} kn={kn} onRetake={() => void load()} />}
      </div>
    </AppShell>
  );
}

/* ------------------------------------------------------------------ rules */

function RulesScreen({ info, kn, agreed, setAgreed, starting, onStart }: { info: Info; kn: boolean; agreed: boolean; setAgreed: (v: boolean) => void; starting: boolean; onStart: () => void }) {
  const ex = info.exam;
  const policy = POLICY_TEXT[ex.violationPolicy] || POLICY_TEXT.WARN_ONLY;
  const typeRows = [
    { key: 'MCQ', label: kn ? 'ಬಹು ಆಯ್ಕೆ ಪ್ರಶ್ನೆಗಳು' : 'Multiple choice' },
    { key: 'OUTPUT', label: kn ? 'ಔಟ್‌ಪುಟ್ ಊಹಿಸಿ' : 'Find the output' },
    { key: 'ERROR', label: kn ? 'ದೋಷ ಕಂಡುಹಿಡಿಯಿರಿ' : 'Find the error' },
    { key: 'CODE', label: kn ? 'ನಿಜವಾದ ಕೋಡ್ ಬರೆಯಿರಿ (ಗುಪ್ತ ಪರೀಕ್ಷೆಗಳು)' : 'Write real code (hidden tests)' },
  ].filter((t) => ex.types?.[t.key]);

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#1A1408] via-[#0C121A] to-[#080C12] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />
        <p className="eyebrow"><Trophy className="h-3.5 w-3.5" /> Level {info.level.order} · Final mock exam</p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">{kn ? info.exam.titleKn || ex.title : ex.title}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{ex.description}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Clock, label: kn ? 'ಅವಧಿ' : 'Duration', value: `${ex.durationMinutes} min` },
            { icon: ListChecks, label: kn ? 'ಪ್ರಶ್ನೆಗಳು' : 'Questions', value: `${ex.questionCount} · ${ex.totalPoints} pts` },
            { icon: Target, label: kn ? 'ಉತ್ತೀರ್ಣ ಮಿತಿ' : 'Pass mark', value: `${ex.passPercent}%` },
            { icon: ShieldAlert, label: kn ? 'ಉಲ್ಲಂಘನೆ ಮಿತಿ' : 'Violation limit', value: `${ex.maxViolations} · ${ex.violationPolicy.replace('_', ' ').toLowerCase()}` },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
              <s.icon className="h-4 w-4 text-amber-300" />
              <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-muted">{s.label}</p>
              <p className="font-display text-lg font-bold">{s.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold"><ListChecks className="h-4 w-4 text-lime" /> {kn ? 'ಏನು ಕೇಳಲಾಗುತ್ತದೆ' : 'What the exam asks'}</h3>
          <ul className="mt-3 space-y-2.5 text-sm">
            {typeRows.map((t) => (
              <li key={t.key} className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2">
                <span className="text-frost/85">{t.label}</span>
                <span className="chip !px-2 !py-0.5 !text-[10px]">{ex.types[t.key]} ×</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            {kn
              ? 'ಪ್ರಶ್ನೆಗಳ ಕ್ರಮ, ಕೆಲವು ಪ್ರಶ್ನೆಗಳ ರೂಪಾಂತರ ಮತ್ತು ಆಯ್ಕೆಗಳ ಕ್ರಮ ಪ್ರತಿ ಪ್ರಯತ್ನದಲ್ಲಿ ಬದಲಾಗುತ್ತದೆ. ಕೋಡಿಂಗ್ ಪ್ರಶ್ನೆಗಳನ್ನು ಗುಪ್ತ ಪರೀಕ್ಷೆಗಳೊಂದಿಗೆ ನಿಜವಾದ ಸ್ಯಾಂಡ್‌ಬಾಕ್ಸ್‌ನಲ್ಲಿ ಮೌಲ್ಯಮಾಪನ ಮಾಡಲಾಗುತ್ತದೆ.'
              : 'Question order, variants of several questions and option order are randomised for every attempt. Coding answers are compiled and run in the real sandbox against hidden tests.'}
          </p>
        </div>

        <div className="card p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck className="h-4 w-4 text-cyan" /> {kn ? 'ನ್ಯಾಯಬದ್ಧ ಪರೀಕ್ಷಾ ನಿಯಮಗಳು' : 'Exam mode & integrity rules'}</h3>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-frost/85">
            <li className="flex gap-2.5"><Fullscreen className="mt-0.5 h-4 w-4 shrink-0 text-cyan" /><span>{kn ? 'ಪರೀಕ್ಷೆ ಪೂರ್ಣ ಪರದೆಯಲ್ಲಿ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ (ಬ್ರೌಸರ್ ಬೆಂಬಲಿಸಿದರೆ). ಪೂರ್ಣ ಪರದೆ ಬಿಟ್ಟರೆ ಅದು ಉಲ್ಲಂಘನೆಯಾಗಿ ದಾಖಲಾಗುತ್ತದೆ.' : 'The exam starts in fullscreen where the browser supports it. Leaving fullscreen is recorded as a violation.'}</span></li>
            <li className="flex gap-2.5"><EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-cyan" /><span>{kn ? 'ಟ್ಯಾಬ್ ಬದಲಿಸಿದರೆ ಅಥವಾ ವಿಂಡೋ ಫೋಕಸ್ ಕಳೆದುಕೊಂಡರೆ ಪ್ರತಿ ಬಾರಿಯೂ ದಾಖಲಾಗುತ್ತದೆ ಮತ್ತು ಎಚ್ಚರಿಕೆ ಬರುತ್ತದೆ.' : 'Switching tab or losing window focus is recorded every time and shows a warning.'}</span></li>
            <li className="flex gap-2.5"><ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-cyan" /><span><b>{ex.maxViolations}</b> {kn ? 'ಉಲ್ಲಂಘನೆಗಳ ನಂತರ: ' : 'violations → '}{kn ? policy.kn : policy.en}</span></li>
            <li className="flex gap-2.5"><Code2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan" /><span>{kn ? 'ಪರೀಕ್ಷಾ ಎಡಿಟರ್‌ನಲ್ಲಿ ನಕಲಿಸುವುದು/ಅಂಟಿಸುವುದು ನಿಷ್ಕ್ರಿಯ; ಪ್ರಯತ್ನಗಳು ದಾಖಲಾಗುತ್ತವೆ.' : 'Copy and paste are disabled inside the exam code editor; attempts are recorded.'}</span></li>
            <li className="flex gap-2.5"><EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-muted" /><span className="text-muted">{kn ? 'ಕ್ಯಾಮೆರಾ ಅಥವಾ ಮೈಕ್ರೊಫೋನ್ ಬಳಸುವುದಿಲ್ಲ ಮತ್ತು ಎಂದೂ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಆನ್ ಆಗುವುದಿಲ್ಲ. ಬ್ರೌಸರ್ ಇನ್ನೊಂದು ಫೋನ್ ಅಥವಾ ಬಾಹ್ಯ ಕ್ಯಾಮೆರಾವನ್ನು ಪತ್ತೆಹಚ್ಚಲಾರದು — ಆ ಬಗ್ಗೆ ಯಾವುದೇ ಹಕ್ಕು ಸಲ್ಲಿಸುವುದಿಲ್ಲ.' : 'No camera or microphone is used or ever activated. A browser cannot detect another phone or an external camera, so no such claim is made.'}</span></li>
          </ul>
          <div className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-xs leading-relaxed text-muted">
            {info.integrity.note} {kn ? '' : 'Answers are saved automatically as you go, so a refresh resumes the same attempt.'}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 h-4 w-4 accent-lime" />
          <span className="text-sm leading-relaxed text-frost/85">
            {kn
              ? `ನಾನು ನಿಯಮಗಳನ್ನು ಅರ್ಥ ಮಾಡಿಕೊಂಡಿದ್ದೇನೆ. ${ex.durationMinutes} ನಿಮಿಷಗಳ ಅವಧಿ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ; ಪೂರ್ಣ ಪರದೆ ಮತ್ತು ಟ್ಯಾಬ್ ಚಟುವಟಿಕೆ ದಾಖಲಾಗುತ್ತದೆ ಎಂದು ತಿಳಿದಿದ್ದೇನೆ.`
              : `I understand the rules. The ${ex.durationMinutes}-minute timer starts now, and fullscreen, tab visibility, window focus and blocked paste/copy attempts are recorded for this attempt.`}
          </span>
        </label>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={onStart} disabled={!agreed || starting} className="btn-primary btn-lg">
            {starting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Fullscreen className="h-4 w-4" />} {kn ? 'ಪೂರ್ಣ ಪರದೆಯಲ್ಲಿ ಪ್ರಾರಂಭಿಸಿ' : 'Enter fullscreen & start exam'}
          </button>
          {info.attempts.length > 0 && (
            <span className="text-xs text-muted">{kn ? `ಹಿಂದಿನ ಪ್ರಯತ್ನಗಳು: ${info.attempts.length} · ಅತ್ಯುತ್ತಮ ${info.bestScore ?? 0}%` : `Previous attempts: ${info.attempts.length} · best ${info.bestScore ?? 0}%. Passing replaces nothing — your best passed result counts.`}</span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ exam runner */

function ExamRunner({ attempt, kn, resumed, onExit, onFinished }: { attempt: Attempt; kn: boolean; resumed: boolean; onExit: () => void; onFinished: (res: ReviewResult) => void }) {
  const { toast } = useToast();
  const [answers, setAnswers] = useState<(number | string | null)[]>(() => attempt.questions.map((_, i) => attempt.answers?.[i] ?? null));
  const [current, setCurrent] = useState(0);
  const [remaining, setRemaining] = useState(attempt.remainingSeconds);
  const [violations, setViolations] = useState(attempt.violations);
  const [warning, setWarning] = useState<string | null>(null);
  const [paused, setPaused] = useState(attempt.paused);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [hintsShown, setHintsShown] = useState<Record<number, number>>({});
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [banner, setBanner] = useState<string | null>(resumed ? (kn ? 'ನಿಮ್ಮ ಹಿಂದಿನ ಪ್ರಯತ್ನ ಮುಂದುವರಿಯುತ್ತಿದೆ — ಉತ್ತರಗಳು ಉಳಿದಿವೆ.' : 'Resuming your active attempt — your saved answers are restored.') : null);

  const editorRef = useRef<AssessmentEditorHandle>(null);
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const overRef = useRef(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const enteredFs = useRef(false);
  const lastViolation = useRef<{ sig: string; at: number }>({ sig: '', at: 0 });
  const pausedAtRef = useRef<number | null>(attempt.paused ? Date.now() : null);

  const finish = useCallback(
    async (auto: boolean, res?: ReviewResult) => {
      if (overRef.current) return;
      if (res) {
        overRef.current = true;
        onFinished(res);
        return;
      }
      overRef.current = true;
      try {
        const out = await post<ReviewResult>(`/mastery/exam/attempts/${attempt.attemptId}/submit`, { answers: answersRef.current, auto });
        onFinished(out);
      } catch (e: any) {
        overRef.current = false;
        toast('error', kn ? 'ಸಲ್ಲಿಸಲು ಆಗಲಿಲ್ಲ' : 'Could not submit', e?.message || '');
      }
    },
    [attempt.attemptId, kn, onFinished, toast],
  );

  const sendEvent = useCallback(
    async (type: string, detail?: string): Promise<EventResponse | null> => {
      if (overRef.current) return null;
      try {
        const res = await post<EventResponse>(`/mastery/exam/attempts/${attempt.attemptId}/event`, { type, detail, answers: answersRef.current });
        if (typeof res.violations === 'number') setViolations(res.violations);
        if (typeof res.remainingSeconds === 'number') setRemaining(res.remainingSeconds);
        if (res.warning) {
          setWarning(res.warning);
          setBanner(res.warning);
        }
        if (res.autoSubmitted) {
          const r = res.result ?? (res as any);
          toast('error', kn ? 'ಪರೀಕ್ಷೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸಲ್ಲಿಕೆಯಾಗಿದೆ' : 'Exam auto-submitted', res.reason === 'TIME_UP' ? (kn ? 'ಸಮಯ ಮುಗಿದಿದೆ.' : 'Time is up.') : (kn ? 'ಉಲ್ಲಂಘನೆ ಮಿತಿ ತಲುಪಿದೆ.' : 'Violation limit reached.'));
          await finish(true, r);
          return res;
        }
        if (typeof res.paused === 'boolean') {
          setPaused(res.paused);
          pausedAtRef.current = res.paused ? Date.now() : null;
        }
        return res;
      } catch {
        return null;
      }
    },
    [attempt.attemptId, finish, kn, toast],
  );

  const violation = useCallback(
    (type: string, detail?: string) => {
      if (overRef.current || pausedRef.current) return;
      const now = Date.now();
      const sig = type === 'TAB_HIDDEN' || type === 'WINDOW_BLUR' ? 'focus' : type;
      if (lastViolation.current.sig === sig && now - lastViolation.current.at < 1800) return; // blur + hidden fire together
      lastViolation.current = { sig, at: now };
      void sendEvent(type, detail);
    },
    [sendEvent],
  );

  // Timer
  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => window.clearInterval(t);
  }, [paused]);

  useEffect(() => {
    if (remaining <= 0 && !pausedRef.current && !overRef.current) {
      void finish(true);
    }
  }, [remaining, finish]);

  // Security listeners
  useEffect(() => {
    enteredFs.current = !!document.fullscreenElement;
    const onVis = () => {
      if (document.visibilityState === 'hidden') violation('TAB_HIDDEN');
    };
    const onBlur = () => violation('WINDOW_BLUR');
    const onFs = () => {
      if (document.fullscreenElement) {
        enteredFs.current = true;
        void sendEvent('FULLSCREEN_ENTER');
      } else if (enteredFs.current) {
        enteredFs.current = false;
        violation('FULLSCREEN_EXIT');
      }
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('blur', onBlur);
    document.addEventListener('fullscreenchange', onFs);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('fullscreenchange', onFs);
    };
  }, [sendEvent, violation]);

  // Autosave answers (debounced) — checkpoint events persist answers so a refresh resumes the same attempt.
  useEffect(() => {
    if (overRef.current || pausedRef.current) return;
    setSaveState('saving');
    const t = window.setTimeout(async () => {
      const res = await sendEvent('SAVE');
      if (res) setSaveState('saved');
    }, 1600);
    return () => window.clearTimeout(t);
  }, [answers, sendEvent]);

  const resumeExam = async () => {
    const res = await sendEvent('RESUME');
    if (res && res.paused === false) {
      setPaused(false);
      setWarning(null);
      setBanner(kn ? 'ಪರೀಕ್ಷೆ ಮುಂದುವರಿಯುತ್ತಿದೆ.' : 'Exam resumed. The timer continues where it stopped.');
    }
  };

  const answeredCount = answers.filter((a) => a !== null && a !== undefined && String(a).trim() !== '').length;
  const q = attempt.questions[current];
  const isCode = q?.kind === 'CODE';
  const codeValue = isCode ? (typeof answers[current] === 'string' ? (answers[current] as string) : '') : '';
  const options = q?.options || [];
  const chosen = typeof answers[current] === 'number' ? (answers[current] as number) : -1;
  const urgent = remaining <= 120;
  const policy = POLICY_TEXT[attempt.violationPolicy] || POLICY_TEXT.WARN_ONLY;

  const go = (i: number) => setCurrent(Math.max(0, Math.min(attempt.questions.length - 1, i)));

  return (
    <div className="min-h-screen bg-bg">
      {/* sticky top bar */}
      <div className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#070A0F]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/10 text-amber-300"><Trophy className="h-4 w-4" /></span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{kn ? attempt.titleKn || attempt.title : attempt.title}</p>
              <p className="text-[11px] text-muted">{attempt.questions.length} {kn ? 'ಪ್ರಶ್ನೆಗಳು' : 'questions'} · {attempt.totalPoints} {kn ? 'ಅಂಕಗಳು' : 'points'} · {saveState === 'saving' ? (kn ? 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…' : 'Saving…') : saveState === 'saved' ? (kn ? 'ಉಳಿಸಲಾಗಿದೆ' : 'Saved') : ''}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={cn('chip !px-2.5', urgent ? 'border-danger/40 bg-danger/10 text-danger' : 'border-white/10')} aria-live="polite"><Timer className="h-3.5 w-3.5" /> <span className="font-mono font-semibold">{fmt(remaining)}</span></span>
            <span className={cn('chip !px-2.5', violations > 0 ? 'border-amber-400/40 text-amber-300' : 'border-white/10')}><ShieldAlert className="h-3.5 w-3.5" /> {violations}/{attempt.maxViolations}</span>
            <span className="chip !px-2.5 hidden sm:inline-flex"><CheckCircle2 className="h-3.5 w-3.5 text-lime" /> {answeredCount}/{attempt.questions.length}</span>
            <button type="button" onClick={() => setConfirmOpen(true)} disabled={submitting || paused} className="btn-primary btn-sm"><Send className="h-3.5 w-3.5" /> {kn ? 'ಸಲ್ಲಿಸಿ' : 'Submit exam'}</button>
          </div>
        </div>
        {(warning || banner) && (
          <div className="border-t border-amber-400/20 bg-amber-400/[0.07]">
            <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 text-xs text-amber-200"><AlertTriangle className="h-3.5 w-3.5 shrink-0" /><span>{warning || banner}</span><span className="ml-auto hidden text-amber-200/70 sm:inline">{kn ? policy.kn : policy.en}</span></div>
          </div>
        )}
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-5">
        {/* paused overlay (PAUSE policy) */}
        {paused && (
          <div className="absolute inset-0 z-30 flex items-start justify-center rounded-3xl bg-[#070A0F]/90 p-4 backdrop-blur-md">
            <div className="card mt-10 w-full max-w-md border-amber-400/30 p-6 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/10 text-amber-300"><ShieldAlert className="h-7 w-7" /></span>
              <h2 className="mt-4 font-display text-2xl font-bold">{kn ? 'ಪರೀಕ್ಷೆ ವಿರಾಮಗೊಂಡಿದೆ' : 'Exam paused'}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{kn ? policy.kn : policy.en} {kn ? 'ಟೈಮರ್ ಈಗ ನಿಂತಿದೆ.' : 'The timer is stopped while paused.'}</p>
              <p className="mt-2 text-xs text-muted">{kn ? 'ಉಲ್ಲಂಘನೆಗಳು' : 'Violations recorded'}: {violations}/{attempt.maxViolations}</p>
              <button type="button" onClick={() => void resumeExam()} className="btn-primary mt-5 w-full justify-center"><PlayCircle className="h-4 w-4" /> {kn ? 'ಪರೀಕ್ಷೆ ಮುಂದುವರಿಸಿ' : 'Resume exam'}</button>
              <p className="mt-3 text-[11px] text-muted">{kn ? 'ಮುಂದುವರಿಸಿದ ನಂತರ ಮತ್ತೆ ಉಲ್ಲಂಘನೆಯಾದರೆ ಮತ್ತೆ ವಿರಾಮವಾಗುತ್ತದೆ.' : 'Any further violation pauses the exam again.'}</p>
            </div>
          </div>
        )}

        <div className={cn('grid gap-4 lg:grid-cols-12', paused && 'pointer-events-none select-none blur-sm')}>
          {/* question */}
          <div className="lg:col-span-8">
            <div className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-white/[0.06] px-2.5 py-1 text-xs font-semibold">Q{q.index + 1} <span className="text-muted">/ {attempt.questions.length}</span></span>
                  <span className="chip !px-2.5 !py-0.5"><Code2 className="h-3 w-3" /> {KIND_LABEL[q.kind]?.[kn ? 'kn' : 'en'] || q.kind}</span>
                  <span className="chip !px-2.5 !py-0.5 border-amber-400/30 text-amber-300">{q.points} {q.points === 1 ? (kn ? 'ಅಂಕ' : 'point') : kn ? 'ಅಂಕಗಳು' : 'points'}</span>
                </div>
                <span className="text-[11px] text-muted">{attempt.levelTitle}</span>
              </div>

              <h2 className="mt-4 text-lg font-semibold leading-relaxed text-frost">{q.prompt.en}</h2>
              {q.prompt.kn && kn && <p className="mt-1 text-sm leading-relaxed text-muted">{q.prompt.kn}</p>}

              {isCode ? (
                <div className="mt-4 space-y-4">
                  {q.statement && (
                    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">{kn ? 'ಸಮಸ್ಯೆ' : 'Problem'}</p>
                      <p className="mt-1.5 whitespace-pre-line text-[15px] leading-relaxed text-frost/90">{kn ? q.statement.kn || q.statement.en : q.statement.en}</p>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        <div><p className="text-[10px] uppercase tracking-wider text-muted">{kn ? 'ಇನ್‌ಪುಟ್' : 'Input'}</p><p className="text-[13px] text-frost/85">{q.inputFormat}</p></div>
                        <div><p className="text-[10px] uppercase tracking-wider text-muted">{kn ? 'ಔಟ್‌ಪುಟ್' : 'Output'}</p><p className="text-[13px] text-frost/85">{q.outputFormat}</p></div>
                      </div>
                      {q.constraints && <p className="mt-2 text-xs text-muted"><b className="text-frost/70">{kn ? 'ನಿಯಮಗಳು: ' : 'Constraints: '}</b>{q.constraints}</p>}
                      <div className="mt-3 space-y-2">
                        {(q.examples || []).map((ex, i) => (
                          <div key={i} className="grid gap-2 sm:grid-cols-2">
                            <div><p className="mb-1 text-[10px] uppercase tracking-wider text-muted">{kn ? 'ಮಾದರಿ ಇನ್‌ಪುಟ್' : 'Sample input'}</p><pre className="overflow-x-auto rounded-lg border border-white/[0.07] bg-[#0A0F14] p-2.5 font-mono text-[12.5px]">{ex.input || '(empty)'}</pre></div>
                            <div><p className="mb-1 text-[10px] uppercase tracking-wider text-muted">{kn ? 'ಮಾದರಿ ಔಟ್‌ಪುಟ್' : 'Sample output'}</p><pre className="overflow-x-auto rounded-lg border border-white/[0.07] bg-[#0A0F14] p-2.5 font-mono text-[12.5px] text-lime/90">{ex.output}</pre></div>
                          </div>
                        ))}
                      </div>
                      {(q.hints || []).length > 0 && (
                        <div className="mt-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.04] p-3">
                          <div className="flex items-center justify-between gap-2">
                            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300"><Lightbulb className="h-3.5 w-3.5" /> {kn ? 'ಸೂಚನೆಗಳು' : 'Hints'}</p>
                            <button
                              type="button"
                              onClick={() => setHintsShown((h) => ({ ...h, [current]: Math.min((h[current] ?? 0) + 1, (q.hints || []).length) }))}
                              disabled={(hintsShown[current] ?? 0) >= (q.hints || []).length}
                              className="btn btn-ghost btn-sm !px-2 !py-1"
                            >
                              {(hintsShown[current] ?? 0) >= (q.hints || []).length ? (kn ? 'ಎಲ್ಲಾ ತೆರೆದಿವೆ' : 'All shown') : `${kn ? 'ಸೂಚನೆ ತೋರಿಸಿ' : 'Show hint'} ${(hintsShown[current] ?? 0) + 1}/${(q.hints || []).length}`}
                            </button>
                          </div>
                          {(q.hints || []).slice(0, hintsShown[current] ?? 0).map((h, i) => <p key={i} className="mt-1.5 text-sm text-frost/85"><span className="mr-1.5 text-amber-300">{i + 1}.</span>{h}</p>)}
                        </div>
                      )}
                    </div>
                  )}
                  <div className="overflow-hidden rounded-xl border border-white/[0.08]">
                    <div className="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.02] px-3.5 py-2 text-[11px] text-muted">
                      <span className="flex items-center gap-1.5"><Code2 className="h-3.5 w-3.5" /> Python 3 · {kn ? 'ನಿಮ್ಮ ಪರಿಹಾರ' : 'Your solution'}</span>
                      <span>{kn ? 'ಪೇಸ್ಟ್/ಕಾಪಿ ನಿಷ್ಕ್ರಿಯ' : 'Paste & copy disabled'}</span>
                    </div>
                    <AssessmentEditor
                      key={current}
                      ref={editorRef}
                      language="python"
                      value={codeValue}
                      onChange={(v) => setAnswers((a) => a.map((x, i) => (i === current ? v : x)))}
                      onBlocked={(reason: BlockReason) => violation(reason === 'copy' ? 'COPY_BLOCKED' : 'PASTE_BLOCKED', reason)}
                      height={340}
                    />
                  </div>
                  <p className="text-xs text-muted">{kn ? 'ಉತ್ತರವನ್ನು ಗುಪ್ತ ಪರೀಕ್ಷೆಗಳಲ್ಲಿ ನಿಜವಾಗಿ ಚಲಾಯಿಸಿ ಮೌಲ್ಯಮಾಪನ ಮಾಡಲಾಗುತ್ತದೆ. ಎಲ್ಲಾ ಪರೀಕ್ಷೆಗಳು ಉತ್ತೀರ್ಣವಾದರೆ ಮಾತ್ರ ಪೂರ್ಣ ಅಂಕ.' : 'Your code runs against hidden tests in the sandbox. Full points are awarded only when every hidden test passes.'}</p>
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  {q.code && (
                    <div>
                      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted">{kn ? 'ಕೋಡ್' : 'Code'}</p>
                      <CodeBlock code={q.code} language="python" />
                    </div>
                  )}
                  <div className="grid gap-2 sm:grid-cols-2">
                    {options.map((opt, i) => {
                      const selected = chosen === i;
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setAnswers((a) => a.map((x, idx) => (idx === current ? i : x)))}
                          className={cn('flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-left text-sm leading-snug transition', selected ? 'border-lime/60 bg-lime/10 text-frost' : 'border-white/[0.08] bg-white/[0.02] text-frost/85 hover:border-white/25')}
                        >
                          <span className={cn('mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold', selected ? 'border-lime bg-lime text-[#07090D]' : 'border-white/25 text-muted')}>{String.fromCharCode(65 + i)}</span>
                          <span className="font-mono text-[13px] leading-relaxed">{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-4">
                <button type="button" onClick={() => go(current - 1)} disabled={current === 0} className="btn btn-ghost btn-sm"><ChevronLeft className="h-4 w-4" /> {kn ? 'ಹಿಂದಿನ' : 'Previous'}</button>
                <div className="flex items-center gap-2">
                  {current < attempt.questions.length - 1 ? (
                    <button type="button" onClick={() => go(current + 1)} className="btn-primary btn-sm">{kn ? 'ಮುಂದಿನ' : 'Next'} <ChevronRight className="h-4 w-4" /></button>
                  ) : (
                    <button type="button" onClick={() => setConfirmOpen(true)} className="btn-primary btn-sm"><Flag className="h-4 w-4" /> {kn ? 'ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಸಲ್ಲಿಸಿ' : 'Review & submit'}</button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* navigator */}
          <div className="space-y-4 lg:col-span-4">
            <div className="card p-4">
              <p className="text-sm font-semibold">{kn ? 'ಪ್ರಶ್ನೆಗಳ ನಕ್ಷೆ' : 'Question navigator'}</p>
              <div className="mt-3 grid grid-cols-6 gap-2">
                {attempt.questions.map((qq, i) => {
                  const answered = answers[i] !== null && answers[i] !== undefined && String(answers[i]).trim() !== '';
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => go(i)}
                      className={cn(
                        'relative flex h-9 items-center justify-center rounded-lg border text-xs font-bold transition',
                        i === current ? 'border-lime bg-lime text-[#07090D]' : answered ? 'border-lime/40 bg-lime/15 text-lime' : 'border-white/[0.08] bg-white/[0.02] text-muted hover:border-white/25',
                      )}
                      aria-label={`Question ${i + 1}${answered ? ' answered' : ''}`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-muted">
                <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-lime" /> {kn ? 'ಈಗಿನ' : 'Current'}</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-lime/50 bg-lime/20" /> {kn ? 'ಉತ್ತರಿಸಿದ' : 'Answered'}</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-white/15 bg-white/[0.03]" /> {kn ? 'ಬಾಕಿ' : 'Not answered'}</span>
              </div>
            </div>

            <div className="card p-4 text-xs leading-relaxed text-muted">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-frost"><ShieldCheck className="h-4 w-4 text-cyan" /> {kn ? 'ಪರೀಕ್ಷಾ ನಿಯಮಗಳು' : 'Exam rules'}</p>
              <ul className="mt-2.5 space-y-1.5">
                <li>• {kn ? policy.kn : policy.en}</li>
                <li>• {kn ? `ಉಲ್ಲಂಘನೆಗಳು: ${violations}/${attempt.maxViolations}` : `Violations recorded: ${violations} of ${attempt.maxViolations}`}</li>
                <li>• {kn ? 'ಟ್ಯಾಬ್ / ವಿಂಡೋ ಫೋಕಸ್ / ಪೂರ್ಣ ಪರದೆ ಮತ್ತು ಪೇಸ್ಟ್ ಪ್ರಯತ್ನಗಳು ದಾಖಲಾಗುತ್ತವೆ.' : 'Tab switching, window focus loss, fullscreen exit and blocked paste/copy are recorded.'}</li>
                <li>• {kn ? 'ಕ್ಯಾಮೆರಾ ಬಳಸುವುದಿಲ್ಲ.' : 'No camera or microphone is used.'}</li>
              </ul>
            </div>

            <button type="button" onClick={() => setConfirmOpen(true)} className="btn-primary w-full justify-center"><Send className="h-4 w-4" /> {kn ? 'ಪರೀಕ್ಷೆ ಸಲ್ಲಿಸಿ' : 'Submit exam'} ({answeredCount}/{attempt.questions.length})</button>
          </div>
        </div>
      </div>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title={kn ? 'ಪರೀಕ್ಷೆ ಸಲ್ಲಿಸಬೇಕೇ?' : 'Submit the exam?'}>
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-muted">
            {kn
              ? `ನೀವು ${answeredCount}/${attempt.questions.length} ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿದ್ದೀರಿ. ಸಲ್ಲಿಸಿದ ನಂತರ ಉತ್ತರಗಳನ್ನು ಬದಲಿಸಲಾಗುವುದಿಲ್ಲ.`
              : `You have answered ${answeredCount} of ${attempt.questions.length} questions. Once submitted, answers cannot be changed — your code runs against hidden tests and the result is final for this attempt.`}
          </p>
          {answeredCount < attempt.questions.length && (
            <div className="rounded-xl border border-amber-400/25 bg-amber-400/[0.06] p-3 text-xs text-amber-200">
              <AlertTriangle className="mr-1.5 inline h-3.5 w-3.5" /> {kn ? `${attempt.questions.length - answeredCount} ಪ್ರಶ್ನೆಗಳು ಉತ್ತರವಿಲ್ಲದೆ ಉಳಿದಿವೆ.` : `${attempt.questions.length - answeredCount} question(s) are still unanswered.`}
            </div>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => setConfirmOpen(false)} className="btn btn-ghost">{kn ? 'ಮುಂದುವರಿಸಿ' : 'Keep working'}</button>
            <button
              type="button"
              onClick={() => {
                setConfirmOpen(false);
                setSubmitting(true);
                void finish(false).finally(() => setSubmitting(false));
              }}
              disabled={submitting}
              className="btn-primary"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {kn ? 'ಸಲ್ಲಿಸಿ ಮತ್ತು ಮುಗಿಸಿ' : 'Submit & finish'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* ------------------------------------------------------------------ result */

function ResultScreen({ result, kn, onRetake }: { result: ReviewResult; kn: boolean; onRetake: () => void }) {
  const codeResults = result.results.filter((r) => r.kind === 'CODE');
  return (
    <div className="space-y-5">
      <div className={cn('card relative overflow-hidden p-6 sm:p-8', result.passed ? 'border-lime/30' : 'border-amber-400/30')}>
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-3xl" style={{ background: result.passed ? 'rgba(182,255,59,0.12)' : 'rgba(251,191,36,0.1)' }} />
        <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <div className={cn('flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-3xl border font-display', result.passed ? 'border-lime/40 bg-lime/10 text-lime' : 'border-amber-400/40 bg-amber-400/10 text-amber-300')}>
            <span className="text-4xl font-bold leading-none">{result.score}%</span>
            <span className="mt-1 text-[10px] uppercase tracking-wider">{result.earned}/{result.totalPoints} pts</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em]" style={{ color: result.passed ? '#B6FF3B' : '#FCD34D' }}>{result.passed ? (kn ? 'ಉತ್ತೀರ್ಣ' : 'Passed') : kn ? 'ಇನ್ನೂ ಉತ್ತೀರ್ಣವಾಗಿಲ್ಲ' : 'Not passed yet'}</p>
            <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">{result.level.title} · {kn ? 'ಅಂತಿಮ ಪರೀಕ್ಷೆ' : 'Final exam'}</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {result.passed
                ? kn ? `ನೀವು ${result.passPercent}% ಮಿತಿಯನ್ನು ದಾಟಿದ್ದೀರಿ (${result.score}%). ಕೋಡಿಂಗ್ ಪ್ರಶ್ನೆಗಳು ಗುಪ್ತ ಪರೀಕ್ಷೆಗಳಲ್ಲಿ ನಿಜವಾಗಿ ಚಾಲಿತವಾಗಿವೆ.` : `You cleared the ${result.passPercent}% pass mark with ${result.score}%. Both coding answers were executed against hidden tests.`
                : kn ? `${result.passPercent}% ಬೇಕಾಗಿತ್ತು, ನೀವು ${result.score}% ಪಡೆದಿದ್ದೀರಿ. ವಿವರಣೆಗಳನ್ನು ಓದಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.` : `You needed ${result.passPercent}% and scored ${result.score}%. Read the explanations below, revise the weak areas and retake the exam.`}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="chip"><Target className="h-3 w-3" /> {result.passPercent}% {kn ? 'ಉತ್ತೀರ್ಣ ಮಿತಿ' : 'pass mark'}</span>
              <span className="chip"><Clock className="h-3 w-3" /> {fmt(result.durationSeconds || 0)}</span>
              <span className={cn('chip', result.violations > 0 ? 'border-amber-400/35 text-amber-300' : '')}><ShieldAlert className="h-3 w-3" /> {result.violations}/{result.maxViolations} {kn ? 'ಉಲ್ಲಂಘನೆಗಳು' : 'violations'}</span>
              {result.auto && <span className="chip border-amber-400/35 text-amber-300">{kn ? 'ಸ್ವಯಂಚಾಲಿತ ಸಲ್ಲಿಕೆ' : 'Auto-submitted'}</span>}
              {result.passed && <span className="chip border-cyan/30 text-cyan"><Sparkles className="h-3 w-3" /> {result.level.evolutionStage}</span>}
              {result.passed && !!result.xpAwarded && <span className="chip border-lime/30 text-lime"><Zap className="h-3 w-3" /> +{result.xpAwarded} XP</span>}
              {result.passed && !!result.evolutionPointsAwarded && <span className="chip border-cyan/30 text-cyan"><Award className="h-3 w-3" /> +{result.evolutionPointsAwarded} EP</span>}
            </div>
          </div>
        </div>

        {result.passed ? (
          <div className="relative mt-6 rounded-2xl border border-lime/25 bg-lime/[0.05] p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lime/15 text-lime"><Trophy className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-semibold text-lime">{kn ? 'ಹಂತ ಪೂರ್ಣ! ಮಾನ್ಸ್ಟರ್ ವಿಕಾಸ!' : 'Level complete! Your monster evolved!'}</p>
                <p className="mt-1 text-muted">
                  {result.nextLevel
                    ? kn ? `ಮುಂದಿನ ಹಂತ: ${result.nextLevel.title}. ಇದು ಈಗ ತೆರೆದಿದೆ.` : `Next level unlocked: ${result.nextLevel.title}.`
                    : kn ? `${result.level.title} ಮುಗಿಯಿತು. ಮುಂದಿನ ಹಂತದ (${result.level.order + 1}) ವಿಷಯಗಳನ್ನು ಇನ್ನೂ ಪ್ರಕಟಿಸಲಾಗಿಲ್ಲ — ಪ್ರಕಟವಾದ ತಕ್ಷಣ ಅವು ನಿಮ್ಮ ನಕ್ಷೆಯಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.` : `${result.level.title} is complete. Level ${result.level.order + 1} has not been published yet — it unlocks automatically on your map as soon as its topics and exam are published.`}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative mt-6 flex flex-wrap items-center gap-3">
            <button type="button" onClick={onRetake} className="btn-primary"><RotateCcw className="h-4 w-4" /> {kn ? 'ಮತ್ತೆ ಪರೀಕ್ಷೆ ಬರೆಯಿರಿ' : 'Retake exam'}</button>
            <Link href="/python" className="btn btn-ghost"><ArrowLeft className="h-4 w-4" /> {kn ? 'ನಕ್ಷೆಗೆ ಹಿಂತಿರುಗಿ' : 'Back to Python Mastery'}</Link>
            <span className="text-xs text-muted">{kn ? 'ಹೊಸ ಪ್ರಯತ್ನದಲ್ಲಿ ಪ್ರಶ್ನೆಗಳ ಕ್ರಮ ಮತ್ತು ರೂಪಾಂತರಗಳು ಬದಲಾಗುತ್ತವೆ.' : 'A retake is a fresh attempt with a new question order and variants.'}</span>
          </div>
        )}
      </div>

      {/* Per-question review */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold">{kn ? 'ಪ್ರಶ್ನೆಗಳ ವಿಮರ್ಶೆ' : 'Question-by-question review'}</h2>
          <span className="text-xs text-muted">{kn ? 'ಈಗ ಮಾತ್ರ ಸರಿಯಾದ ಉತ್ತರಗಳು ಮತ್ತು ವಿವರಣೆಗಳು ತೋರಿಸಲಾಗುತ್ತವೆ' : 'Correct answers and explanations are revealed only after submission'}</span>
        </div>
        {result.results.map((r) => {
          const ok = !!r.correct;
          return (
            <div key={r.index} className={cn('card p-5', ok ? 'border-lime/20' : 'border-danger/25')}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-white/[0.06] px-2.5 py-1 text-xs font-semibold">Q{r.index + 1}</span>
                  <span className="chip !px-2.5 !py-0.5">{KIND_LABEL[r.kind]?.[kn ? 'kn' : 'en'] || r.kind}</span>
                  {r.tag && <span className="chip !px-2 !py-0.5 !text-[10px] text-muted">{r.tag}</span>}
                </div>
                <span className={cn('chip', ok ? 'border-lime/30 text-lime' : 'border-danger/30 text-danger')}>
                  {ok ? <Check className="h-3 w-3" /> : <XCircle className="h-3 w-3" />} {typeof r.earned === 'number' ? `${r.earned}/${r.points} pts` : `${r.points} pts`}
                </span>
              </div>
              <p className="mt-3 text-[15px] font-medium leading-relaxed">{r.prompt?.[kn ? 'kn' : 'en'] || r.prompt?.en}</p>
              {r.kind === 'CODE' ? (
                <div className="mt-3 space-y-3">
                  {r.code && (
                    <div className={cn('rounded-xl border p-3', r.code.passed ? 'border-lime/25 bg-lime/[0.05]' : 'border-danger/25 bg-danger/[0.05]')}>
                      <p className={cn('flex items-center gap-1.5 text-sm font-semibold', r.code.passed ? 'text-lime' : 'text-red-200')}>
                        {r.code.passed ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                        {kn ? `ಗುಪ್ತ ಪರೀಕ್ಷೆಗಳು: ${r.code.passedTests}/${r.code.totalTests} ಉತ್ತೀರ್ಣ` : `Hidden tests: ${r.code.passedTests}/${r.code.totalTests} passed`}
                      </p>
                      {r.code.message && <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-relaxed text-muted">{r.code.message}</p>}
                    </div>
                  )}
                  <div>
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted">{kn ? 'ನಿಮ್ಮ ಕೋಡ್' : 'Your code'}</p>
                    {r.yourCode?.trim() ? <CodeBlock code={r.yourCode} language="python" maxHeight={260} /> : <p className="rounded-xl border border-dashed border-white/10 p-3 text-xs text-muted">{kn ? 'ಉತ್ತರ ಸಲ್ಲಿಸಿಲ್ಲ' : 'No answer was submitted'}</p>}
                  </div>
                  {r.statement && (
                    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-sm leading-relaxed text-frost/80">
                      <span className="mr-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted">{kn ? 'ಸಮಸ್ಯೆ' : 'Problem'}:</span>
                      {kn ? r.statement.kn || r.statement.en : r.statement.en}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-3 space-y-2">
                  {r.code && <CodeBlock code={r.code} language="python" />}
                  <div className="grid gap-2 sm:grid-cols-2">
                    {r.options?.map((opt, i) => {
                      const isCorrect = i === r.correctAnswer;
                      const isYours = i === r.yourAnswer;
                      return (
                        <div key={i} className={cn('flex items-start gap-2 rounded-xl border px-3 py-2 text-sm leading-snug', isCorrect ? 'border-lime/50 bg-lime/10 text-lime' : isYours ? 'border-danger/40 bg-danger/10 text-red-200' : 'border-white/[0.06] text-muted')}>
                          <span className="font-mono text-xs font-bold">{String.fromCharCode(65 + i)}</span>
                          <span className="font-mono text-[13px]">{opt}</span>
                          {isYours && <span className="ml-auto shrink-0 text-[10px] uppercase tracking-wider">{isCorrect ? '✓' : kn ? 'ನಿಮ್ಮದು' : 'yours'}</span>}
                        </div>
                      );
                    })}
                  </div>
                  {r.explain && (
                    <p className="flex items-start gap-1.5 text-sm leading-relaxed text-frost/85"><Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" /><span>{r.explain[kn ? 'kn' : 'en'] || r.explain.en}</span></p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3 pb-4">
        <Link href="/python" className="btn-primary"><ArrowLeft className="h-4 w-4" /> {kn ? 'Python ನಕ್ಷೆಗೆ ಹಿಂತಿರುಗಿ' : 'Back to Python Mastery'}</Link>
        {!result.passed && <button type="button" onClick={onRetake} className="btn btn-ghost"><RotateCcw className="h-4 w-4" /> {kn ? 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ' : 'Retake exam'}</button>}
        {codeResults.length > 0 && <span className="text-xs text-muted">{kn ? 'ಕೋಡಿಂಗ್ ಉತ್ತರಗಳನ್ನು ಸ್ಯಾಂಡ್‌ಬಾಕ್ಸ್ ಜಡ್ಜ್‌ನಲ್ಲಿ ನಿಜವಾಗಿ ಚಲಾಯಿಸಲಾಗಿದೆ.' : 'Coding answers were executed in the sandbox judge.'}</span>}
      </div>
    </div>
  );
}
