'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, ChevronRight, Clock, Code2, Copy, Languages, Lock, MessageSquare,
  Play, RotateCcw, Send, Sparkles, Terminal, Trophy, XCircle, Zap, Brain, Lightbulb, CircleHelp, Loader2,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { CodeBlock } from '@/components/CodeBlock';
import { LessonVisual } from '@/components/LessonVisual';
import { Avatar } from '@/components/Avatar';
import { ErrorState, PageLoader, Progress, Spinner } from '@/components/ui';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/Toast';
import { get, post } from '@/lib/api';
import type { LessonDetail } from '@/lib/types';
import { cn, DIFFICULTY_STYLES, formatMs, renderStatement } from '@/lib/utils';

type ChatMessage = { role: 'user' | 'assistant'; content: string; provider?: string };

const PLAY_STARTERS: Record<string, (lessonCode: string) => string> = {
  python: (lessonCode) => lessonCode,
  javascript: () => `// DSA MONSTER playground — JavaScript (Node)\nconst data = require("fs").readFileSync(0, "utf8").trim();\n\nfunction solve() {\n  console.log("Hello, Monster!");\n}\n\nsolve();\n`,
  cpp: () => `// DSA MONSTER playground — C++17\n#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    cout << "Hello, Monster!" << '\\n';\n    return 0;\n}\n`,
  c: () => `// DSA MONSTER playground — C11\n#include <stdio.h>\n\nint main(void) {\n    printf("Hello, Monster!\\n");\n    return 0;\n}\n`,
  java: () => `// DSA MONSTER playground — Java\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Monster!");\n    }\n}\n`,
};

const PLAY_LANGS = [
  { key: 'python', label: 'Python 3' },
  { key: 'javascript', label: 'JavaScript' },
  { key: 'cpp', label: 'C++17' },
  { key: 'c', label: 'C11' },
  { key: 'java', label: 'Java' },
];

export default function LessonPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const { refresh: refreshAuth } = useAuth();
  const { toast } = useToast();

  const [data, setData] = useState<LessonDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lang, setLang] = useState<'en' | 'kn'>('en');

  const [selected, setSelected] = useState<number | null>(null);
  const [quizBusy, setQuizBusy] = useState(false);
  const [quizResult, setQuizResult] = useState<any | null>(null);

  const [playLang, setPlayLang] = useState('python');
  const [code, setCode] = useState('');
  const [stdin, setStdin] = useState('');
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<any | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatBusy, setChatBusy] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const load = async () => {
    if (!slug) return;
    setLoading(true);
    setError('');
    try {
      const d = await get<LessonDetail>(`/learning/lessons/${slug}`);
      setData(d);
      const c = d.lesson.content;
      setPlayLang(c.code?.language && PLAY_STARTERS[c.code.language] ? c.code.language : 'python');
      setCode(c.code?.source || PLAY_STARTERS.python('print("Hello, Monster!")'));
      setMessages([{ role: 'assistant', content: `Hi, I'm Byte. We're learning "${d.lesson.title}" today. Ask me to explain any part simply, or switch the lesson to ಕನ್ನಡ and ask in Kannada.` }]);
      setSelected(null);
      setQuizResult(null);
      setRunResult(null);
    } catch (e: any) {
      setError(e?.message || 'Could not load this lesson.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, [slug]);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [messages, chatBusy]);

  if (loading) return <AppShell><PageLoader label="Opening your lesson…" /></AppShell>;
  if (error || !data) return <AppShell><ErrorState message={error || 'Lesson not found'} onRetry={load} /></AppShell>;

  const { lesson, progress, prev, next, practice } = data;
  const content = lesson.content[lang];
  const completed = progress.status === 'COMPLETED';
  const title = lang === 'kn' ? lesson.titleKn : lesson.title;
  const summary = lang === 'kn' ? lesson.summaryKn : lesson.summary;

  const submitQuiz = async () => {
    if (selected === null || quizBusy) return;
    setQuizBusy(true);
    try {
      const res = await post<any>(`/learning/lessons/${lesson.slug}/complete`, { answers: [selected], language: lang });
      setQuizResult(res);
      if (res.passed) {
        if (!res.alreadyCompleted) {
          toast('success', `Lesson complete! +${res.xpAwarded} XP`, res.award?.leveledUp ? `Level up! You are now level ${res.award.level}.` : 'Your monster grows stronger.');
          setData((d) => d ? { ...d, progress: { status: 'COMPLETED', quizScore: 100, completedAt: new Date().toISOString() } } : d);
          void refreshAuth();
        } else {
          toast('info', 'Already completed', 'Review is free — XP is only awarded once.');
        }
      }
    } catch (e: any) {
      toast('error', 'Quiz could not be submitted', e?.message);
    } finally {
      setQuizBusy(false);
    }
  };

  const runCode = async () => {
    if (!code.trim() || running) return;
    setRunning(true);
    setRunResult(null);
    try {
      const res = await post<any>('/judge/playground', { language: playLang, sourceCode: code, stdin });
      setRunResult(res);
    } catch (e: any) {
      setRunResult({ status: 'INTERNAL_ERROR', stdout: '', stderr: e?.message || 'Could not reach the code runner.', compileOutput: null, runtimeMs: 0 });
    } finally {
      setRunning(false);
    }
  };

  const changePlayLang = (key: string) => {
    setPlayLang(key);
    setCode(PLAY_STARTERS[key](lesson.content.code?.source || ''));
    setRunResult(null);
  };

  const askMentor = async (preset?: string) => {
    const text = (preset || chatInput).trim();
    if (!text || chatBusy) return;
    const history = messages.slice(-6).map((m) => ({ role: m.role, content: m.content }));
    setMessages((m) => [...m, { role: 'user', content: text }]);
    setChatInput('');
    setChatBusy(true);
    try {
      const res = await post<any>('/mentor/chat', {
        message: `${text}\n\n(Lesson context: "${lesson.title}" — ${lesson.summary} Key points: ${content.keyPoints.join('; ')})`,
        mode: 'chat', language: lang, history,
      });
      setMessages((m) => [...m, { role: 'assistant', content: res.reply, provider: res.providerLabel }]);
    } catch (e: any) {
      setMessages((m) => [...m, { role: 'assistant', content: e?.message || 'My mentor link flickered. Please try again.' }]);
    } finally {
      setChatBusy(false);
    }
  };

  const outline = [
    ['#hook', 'The big idea'],
    ...content.sections.map((s, i) => [`#section-${i}`, s[0]]),
    ['#code', 'Code example'],
    ['#playground', 'Playground'],
    ['#quiz', 'Knowledge check'],
  ];

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href={`/worlds/${lesson.world.slug}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-frost"><ArrowLeft className="h-3.5 w-3.5" /> Back to {lesson.world.title}</Link>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 text-[11px] text-muted sm:inline-flex"><BookOpen className="h-3.5 w-3.5" /> Lesson {lesson.order} of {lesson.world.title}</span>
            <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.035] p-1" role="group" aria-label="Lesson language">
              <button onClick={() => setLang('en')} className={cn('rounded-lg px-3 py-1.5 text-[11px] font-bold transition', lang === 'en' ? 'bg-lime text-[#07090D]' : 'text-muted hover:text-frost')}>English</button>
              <button onClick={() => setLang('kn')} className={cn('rounded-lg px-3 py-1.5 font-kn text-[12px] font-bold transition', lang === 'kn' ? 'bg-cyan text-[#04110F]' : 'text-muted hover:text-frost')}>ಕನ್ನಡ</button>
            </div>
          </div>
        </div>

        {/* Title */}
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#111923] via-[#0C121A] to-[#090D14] p-6 shadow-card sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full blur-3xl" style={{ background: `${lesson.world.accent}1f` }} />
          <div className="relative max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip" style={{ borderColor: `${lesson.world.accent}44`, color: lesson.world.accent }}><span className="h-1.5 w-1.5 rounded-full" style={{ background: lesson.world.accent }} /> {lesson.world.title}</span>
              {completed && <span className="chip-lime"><CheckCircle2 className="h-3 w-3" /> Completed</span>}
              {progress.status === 'IN_PROGRESS' && <span className="chip-cyan"><Clock className="h-3 w-3" /> In progress</span>}
            </div>
            <h1 className={cn('mt-4 font-display text-3xl font-bold leading-[1.05] tracking-tight sm:text-[42px]', lang === 'kn' && 'font-kn !leading-[1.3]')}>{title}</h1>
            <p className={cn('mt-3 max-w-2xl text-[15px] leading-relaxed text-muted', lang === 'kn' && 'font-kn')}>{summary}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {lesson.minutes} min</span>
              <span className="inline-flex items-center gap-1.5 text-lime"><Zap className="h-3.5 w-3.5" /> +{lesson.xpReward} XP</span>
              <span className="inline-flex items-center gap-1.5"><Brain className="h-3.5 w-3.5" /> 1 quiz question</span>
              <span className="inline-flex items-center gap-1.5"><Code2 className="h-3.5 w-3.5" /> Interactive playground</span>
            </div>
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_350px]">
          {/* Main content */}
          <div className="min-w-0 space-y-5">
            <article className="card p-5 sm:p-8">
              {/* Hook */}
              <section id="hook" className="scroll-mt-24">
                <div className="flex items-start gap-3 rounded-2xl border border-lime/20 bg-lime/[0.045] p-4 sm:p-5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lime/15 text-lime"><Lightbulb className="h-4 w-4" /></span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-lime">The big idea</p>
                    <p className={cn('mt-1.5 text-[15px] leading-relaxed text-[#DCE8F2]', lang === 'kn' && 'font-kn')}>{content.hook}</p>
                  </div>
                </div>
                <div className="mt-5">
                  <LessonVisual type={lesson.content.visual} accent={lesson.world.accent} accent2={lesson.world.accent2} />
                </div>
              </section>

              {/* Sections */}
              {content.sections.map(([heading, body], i) => (
                <section key={i} id={`section-${i}`} className="mt-8 scroll-mt-24">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-[11px] font-bold" style={{ borderColor: `${lesson.world.accent}44`, color: lesson.world.accent, background: `${lesson.world.accent}0f` }}>{String(i + 1).padStart(2, '0')}</span>
                    <h2 className={cn('font-display text-xl font-bold tracking-tight sm:text-[22px]', lang === 'kn' && 'font-kn !leading-relaxed')}>{heading}</h2>
                  </div>
                  <div className={cn('prose-dsa mt-3 text-[15px]', lang === 'kn' && 'font-kn')} dangerouslySetInnerHTML={{ __html: renderStatement(body) }} />
                </section>
              ))}

              {/* Key points */}
              <section className="mt-8 rounded-2xl border border-cyan/20 bg-cyan/[0.04] p-4 sm:p-5">
                <h3 className="flex items-center gap-2 font-display text-base font-bold"><Sparkles className="h-4 w-4 text-cyan" /> {lang === 'kn' ? 'ನೆನಪಿಡಿ' : 'Remember this'}</h3>
                <ul className="mt-3 space-y-2.5">
                  {content.keyPoints.map((p, i) => (
                    <li key={i} className={cn('flex items-start gap-2.5 text-[14px] leading-relaxed text-[#C8D5E2]', lang === 'kn' && 'font-kn')}>
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-cyan/15 text-cyan"><Check className="h-2.5 w-2.5" strokeWidth={3} /></span>
                      {p}
                    </li>
                  ))}
                </ul>
              </section>

              {/* Code */}
              {lesson.content.code && (
                <section id="code" className="mt-8 scroll-mt-24">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 font-display text-xl font-bold"><Code2 className="h-5 w-5 text-lime" /> {lang === 'kn' ? 'ಕೋಡ್ ಉದಾಹರಣೆ' : 'Code example'}</h2>
                    {lesson.content.complexity && (
                      <div className="flex flex-wrap gap-1.5">
                        <span className="chip-cyan">Time {lesson.content.complexity.time}</span>
                        <span className="chip-purple">Space {lesson.content.complexity.space}</span>
                      </div>
                    )}
                  </div>
                  <CodeBlock code={lesson.content.code.source} language={lesson.content.code.language} caption={lesson.content.code.caption} />
                </section>
              )}

              {/* Playground */}
              <section id="playground" className="mt-8 scroll-mt-24">
                <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="flex items-center gap-2 font-display text-xl font-bold"><Terminal className="h-5 w-5 text-cyan" /> Interactive playground</h2>
                    <p className="mt-1 text-xs text-muted">Edit the code, press Run and see real output from the execution engine.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select value={playLang} onChange={(e) => changePlayLang(e.target.value)} className="rounded-xl border border-white/10 bg-[#0A0F16] px-3 py-2 text-xs font-semibold text-frost outline-none focus:border-cyan/50" aria-label="Playground language">
                      {PLAY_LANGS.map((l) => <option key={l.key} value={l.key}>{l.label}</option>)}
                    </select>
                    <button onClick={() => changePlayLang(playLang)} className="btn-ghost btn-sm" title="Reset to starter code"><RotateCcw className="h-3.5 w-3.5" /> Reset</button>
                  </div>
                </div>
                <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#080C12]">
                  <div className="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.02] px-4 py-2.5">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-muted">playground.{playLang === 'python' ? 'py' : playLang === 'javascript' ? 'js' : playLang === 'java' ? 'java' : playLang}</span>
                    <button onClick={runCode} disabled={running} className="btn-primary btn-sm !py-1.5">
                      {running ? <Spinner className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />} {running ? 'Running…' : 'Run code'}
                    </button>
                  </div>
                  <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    spellCheck={false}
                    rows={12}
                    className="w-full resize-y bg-transparent p-4 font-mono text-[12.5px] leading-relaxed text-[#D7E3EE] outline-none"
                    aria-label="Playground code editor"
                  />
                  <div className="border-t border-white/[0.06] p-3.5">
                    <label htmlFor="stdin" className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-muted">Standard input (optional)</label>
                    <input id="stdin" value={stdin} onChange={(e) => setStdin(e.target.value)} placeholder="e.g. 5" className="input !py-2 !text-xs font-mono" />
                  </div>
                  {runResult && (
                    <div className="border-t border-white/[0.06] bg-[#06090E] p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={cn('rounded-full border px-2.5 py-0.5 text-[10px] font-bold', runResult.status === 'OK' ? 'border-lime/30 bg-lime/10 text-lime' : 'border-danger/30 bg-danger/10 text-[#ff8da1]')}>{runResult.status === 'OK' ? 'Finished' : runResult.status.replace(/_/g, ' ')}</span>
                        <span className="text-[10.5px] text-muted">{formatMs(runResult.runtimeMs)}</span>
                        {runResult.memoryKb ? <span className="text-[10.5px] text-muted">· {Math.round(runResult.memoryKb / 1024)} MB</span> : null}
                      </div>
                      {runResult.stdout && <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap font-mono text-[12px] leading-relaxed text-[#CDEBD4]">{runResult.stdout}</pre>}
                      {(runResult.stderr || runResult.compileOutput) && <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-[#ff9caf]">{runResult.compileOutput || runResult.stderr}</pre>}
                      {!runResult.stdout && !runResult.stderr && !runResult.compileOutput && <p className="mt-2 text-xs text-muted">Program finished with no output. Try adding a print statement.</p>}
                    </div>
                  )}
                </div>
              </section>

              {/* Quiz */}
              <section id="quiz" className="mt-8 scroll-mt-24">
                <div className="rounded-2xl border border-purple/25 bg-purple/[0.045] p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-purple">Knowledge check</p>
                      <h2 className="mt-1 font-display text-xl font-bold">{lang === 'kn' ? 'ಒಂದು ಪ್ರಶ್ನೆ, ಒಂದು ಹೆಜ್ಜೆ ಮುಂದೆ' : 'One question. One step forward.'}</h2>
                    </div>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple/15 text-purple"><CircleHelp className="h-5 w-5" /></span>
                  </div>
                  {content.quiz && (
                    <>
                      <p className={cn('mt-4 whitespace-pre-line text-[15px] font-semibold leading-relaxed text-frost', lang === 'kn' && 'font-kn')}>{content.quiz.q}</p>
                      <div className="mt-4 space-y-2.5">
                        {content.quiz.options.map((opt, i) => {
                          const chosen = selected === i;
                          const isCorrect = quizResult && quizResult.correctIndex === i;
                          const isWrongChoice = quizResult && chosen && !quizResult.passed;
                          return (
                            <button
                              key={i}
                              type="button"
                              disabled={quizBusy || Boolean(quizResult?.passed)}
                              onClick={() => { if (!quizResult) setSelected(i); }}
                              className={cn('flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition',
                                isCorrect ? 'border-lime/50 bg-lime/10 text-lime' : isWrongChoice ? 'border-danger/50 bg-danger/10 text-[#ff9caf]' : chosen ? 'border-purple/50 bg-purple/10 text-frost' : 'border-white/[0.08] bg-white/[0.02] text-[#C4D0DD] hover:border-purple/30 hover:bg-purple/[0.05]',
                                quizResult && !isCorrect && !isWrongChoice && 'opacity-60')}
                            >
                              <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-[11px] font-bold', isCorrect ? 'border-lime/40 bg-lime/15' : isWrongChoice ? 'border-danger/40 bg-danger/15' : chosen ? 'border-purple/40 bg-purple/15' : 'border-white/10 bg-white/[0.03] text-muted')}>
                                {isCorrect ? <Check className="h-3.5 w-3.5" /> : isWrongChoice ? <XCircle className="h-3.5 w-3.5" /> : String.fromCharCode(65 + i)}
                              </span>
                              <span className={cn('flex-1', lang === 'kn' && 'font-kn')}>{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {!quizResult ? (
                        <button onClick={submitQuiz} disabled={selected === null || quizBusy} className="btn-primary mt-5 w-full sm:w-auto">
                          {quizBusy ? <><Spinner /> Checking…</> : <><CheckCircle2 className="h-4 w-4" /> Submit answer</>}
                        </button>
                      ) : quizResult.passed ? (
                        <div className="mt-5 rounded-2xl border border-lime/30 bg-lime/[0.08] p-4">
                          <div className="flex items-start gap-3">
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-lime" />
                            <div>
                              <p className="font-display text-base font-bold text-lime">{quizResult.alreadyCompleted ? 'Correct — already completed' : `Correct! +${quizResult.xpAwarded} XP`}</p>
                              <p className={cn('mt-1 text-[13px] leading-relaxed text-[#C9D8C0]', lang === 'kn' && 'font-kn')}>{quizResult.explanation}</p>
                              {quizResult.award?.unlockedAchievements?.length > 0 && (
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {quizResult.award.unlockedAchievements.map((a: any) => <span key={a.key} className="chip-lime"><Trophy className="h-3 w-3" /> {a.title} · +{a.xpReward} XP</span>)}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-5 rounded-2xl border border-danger/25 bg-danger/[0.06] p-4">
                          <div className="flex items-start gap-3">
                            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#ff8da1]" />
                            <div className="flex-1">
                              <p className="font-display text-base font-bold text-[#ff9caf]">{lang === 'kn' ? 'ಇನ್ನೂ ಸರಿಯಿಲ್ಲ' : 'Not quite yet'}</p>
                              <p className={cn('mt-1 text-[13px] leading-relaxed text-muted', lang === 'kn' && 'font-kn')}>{quizResult.explanation}</p>
                              <button onClick={() => { setQuizResult(null); setSelected(null); }} className="btn-ghost btn-sm mt-3"><RotateCcw className="h-3.5 w-3.5" /> Try again</button>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </section>
            </article>

            {/* Prev / next */}
            <div className="grid gap-3 sm:grid-cols-2">
              {prev ? (
                <Link href={`/learn/${prev.slug}`} className="card card-hover group flex items-center gap-3 p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-muted transition group-hover:text-lime"><ArrowLeft className="h-4 w-4" /></span>
                  <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-wider text-muted">Previous lesson</p><p className="mt-0.5 truncate text-sm font-bold">{prev.title}</p></div>
                </Link>
              ) : <div className="hidden sm:block" />}
              {next ? (
                <Link href={`/learn/${next.slug}`} className="card card-hover group flex items-center justify-end gap-3 p-4 text-right">
                  <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-wider text-muted">Next lesson</p><p className="mt-0.5 truncate text-sm font-bold">{next.title}</p></div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-lime/25 bg-lime/10 text-lime"><ArrowRight className="h-4 w-4" /></span>
                </Link>
              ) : (
                <Link href={`/worlds/${lesson.world.slug}`} className="card card-hover group flex items-center justify-end gap-3 p-4 text-right">
                  <div><p className="text-[10px] font-bold uppercase tracking-wider text-muted">Last lesson in this world</p><p className="mt-0.5 text-sm font-bold">Face the world boss</p></div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple/25 bg-purple/10 text-purple"><Trophy className="h-4 w-4" /></span>
                </Link>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-4">
            <div className="card p-4 xl:sticky xl:top-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">In this lesson</p>
              <nav className="mt-3 space-y-1">
                {outline.map(([href, label], i) => (
                  <a key={href} href={href} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] font-semibold text-muted transition hover:bg-white/[0.04] hover:text-frost">
                    <span className="font-mono text-[9px] text-muted/50">{String(i + 1).padStart(2, '0')}</span>
                    <span className="line-clamp-1">{label}</span>
                  </a>
                ))}
              </nav>
              <div className="divider my-4" />
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">Lesson progress</p>
                <span className={cn('text-[10px] font-bold', completed ? 'text-lime' : 'text-cyan')}>{completed ? '100%' : 'In progress'}</span>
              </div>
              <Progress value={completed ? 100 : 35} color={completed ? '#B6FF3B' : '#39E6D2'} height={7} className="mt-2.5" />
              <p className="mt-2 text-[11px] leading-relaxed text-muted">{completed ? 'Completed — review any section or replay the quiz.' : 'Finish the quiz below to complete this lesson and earn XP.'}</p>
            </div>

            {practice.length > 0 && (
              <div className="card p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">Practise it now</p>
                <div className="mt-3 space-y-2.5">
                  {practice.map((p) => (
                    <Link key={p.id} href={`/arena/${p.slug}`} className="group flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 transition hover:border-lime/25 hover:bg-lime/[0.035]">
                      <span className={cn('rounded-md border px-1.5 py-0.5 text-[8.5px] font-bold', DIFFICULTY_STYLES[p.difficulty])}>{p.difficulty}</span>
                      <div className="min-w-0 flex-1"><p className="truncate text-[12.5px] font-bold transition group-hover:text-lime">{p.title}</p><p className="text-[10px] text-muted">+{p.xpReward} XP</p></div>
                      {p.solved ? <Check className="h-4 w-4 text-lime" /> : <ChevronRight className="h-3.5 w-3.5 text-muted" />}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Mini mentor */}
            <div className="card overflow-hidden">
              <div className="flex items-center gap-2.5 border-b border-white/[0.06] p-4">
                <Avatar size={36} glow />
                <div className="flex-1">
                  <p className="text-sm font-bold leading-none">Byte</p>
                  <p className="mt-1 text-[10px] text-cyan">AI Mentor · answers in {lang === 'kn' ? 'Kannada' : 'English'}</p>
                </div>
                <Link href="/mentor" className="rounded-lg border border-white/10 p-1.5 text-muted transition hover:text-cyan" title="Open full mentor" aria-label="Open full mentor"><MessageSquare className="h-3.5 w-3.5" /></Link>
              </div>
              <div className="max-h-[300px] space-y-2.5 overflow-y-auto p-4">
                {messages.map((m, i) => (
                  <div key={i} className={cn('max-w-[92%] rounded-2xl px-3 py-2 text-[12px] leading-relaxed', m.role === 'user' ? 'ml-auto rounded-br-md bg-lime/15 text-[#E6FFC2]' : 'rounded-bl-md border border-white/[0.07] bg-white/[0.035] text-[#C7D4E2]')}>
                    <span className={cn(m.role === 'assistant' && 'whitespace-pre-line')}>{m.content}</span>
                    {m.provider && <span className="mt-1.5 block text-[9px] uppercase tracking-wider text-muted/60">{m.provider}</span>}
                  </div>
                ))}
                {chatBusy && <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-white/[0.07] bg-white/[0.035] px-3 py-2 text-[11.5px] text-muted"><Loader2 className="h-3.5 w-3.5 animate-spin text-cyan" /> Byte is thinking…</div>}
                <div ref={chatEndRef} />
              </div>
              <div className="flex flex-wrap gap-1.5 px-4 pb-2">
                {['Explain this simply', lang === 'kn' ? 'ಸರಳವಾಗಿ ವಿವರಿಸಿ' : 'Real-world analogy', 'What should I practise next?'].map((p) => (
                  <button key={p} onClick={() => askMentor(p)} disabled={chatBusy} className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] font-semibold text-muted transition hover:border-cyan/30 hover:text-cyan disabled:opacity-50">{p}</button>
                ))}
              </div>
              <form onSubmit={(e) => { e.preventDefault(); void askMentor(); }} className="flex items-center gap-2 border-t border-white/[0.06] p-3">
                <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder={lang === 'kn' ? 'Byte ಗೆ ಪ್ರಶ್ನೆ ಕೇಳಿ…' : 'Ask Byte about this lesson…'} className="input !py-2 !text-xs" aria-label="Ask Byte" />
                <button type="submit" disabled={chatBusy || !chatInput.trim()} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lime text-[#07090D] transition hover:bg-[#c8ff66] disabled:opacity-40" aria-label="Send message"><Send className="h-4 w-4" /></button>
              </form>
            </div>

            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-[11.5px] leading-relaxed text-muted">
              <p className="flex items-center gap-1.5 font-bold text-frost"><Languages className="h-3.5 w-3.5 text-cyan" /> Bilingual learning</p>
              <p className="mt-1.5">Switch between English and ಕನ್ನಡ at any time. Your quiz answer and progress are saved the same way in both languages.</p>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
