'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, Bug, CheckCircle2, Code2, Cpu, FileCode2, Lightbulb, ListOrdered, Loader2, Play, RotateCcw, Terminal, XCircle } from 'lucide-react';
import { CodeBlock } from '@/components/CodeBlock';
import { PythonEditor } from '@/components/mastery/PythonEditor';
import { post } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { UiLang } from '@/lib/mastery';

type Bi = { en: string; kn: string };
type Data = {
  code: {
    syntax: string; code: string; stdin: string; output: string;
    explain: { line: number; en: string; kn: string }[];
    execution: Bi[];
    mistakes: { bad: string; good: string; en: string; kn: string }[];
    debug: Bi; tryIt: Bi;
  };
  progress: { codeDone: boolean };
  status: string;
};
type RunRes = { status: string; stdout: string; stderr: string; compileOutput?: string | null; runtimeMs: number; expected: string; matched: boolean; codeDone: boolean; message: string };

export function CodeStage({ slug, data, lang, onDone }: { slug: string; data: Data; lang: UiLang; onDone: (next?: string) => void }) {
  const kn = lang === 'kn';
  const lesson = data.code;
  const [code, setCode] = useState(lesson.code);
  const [stdin, setStdin] = useState(lesson.stdin || '');
  const [running, setRunning] = useState(false);
  const [run, setRun] = useState<RunRes | null>(null);
  const [done, setDone] = useState(data.progress?.codeDone === true);

  useEffect(() => {
    setCode(lesson.code);
    setStdin(lesson.stdin || '');
    setRun(null);
    setDone(data.progress?.codeDone === true);
  }, [slug]);

  const lineCount = useMemo(() => lesson.code.split('\n').length, [lesson.code]);

  const execute = async () => {
    if (running) return;
    setRunning(true);
    try {
      const res = await post<RunRes>(`/mastery/topics/${slug}/code/run`, { code, stdin });
      setRun(res);
      if (res.matched) setDone(true);
    } catch (e: any) {
      setRun({ status: 'INTERNAL_ERROR', stdout: '', stderr: e?.message || 'Run failed', runtimeMs: 0, expected: lesson.output, matched: false, codeDone: false, message: e?.message || 'Run failed' });
    } finally {
      setRunning(false);
    }
  };

  const T = (b: Bi | undefined) => (b ? b[lang] || b.en : '');

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center gap-2"><Code2 className="h-4 w-4 text-cyan" /><h3 className="text-sm font-semibold">{kn ? 'ಮೂಲ ವಾಕ್ಯರಚನೆ' : 'Basic syntax'}</h3></div>
          <pre className="mt-3 overflow-x-auto rounded-xl border border-white/[0.07] bg-[#0A0F14] p-3.5 font-mono text-[13px] leading-relaxed text-cyan">{lesson.syntax}</pre>
          <p className="mt-3 text-xs leading-relaxed text-muted">{kn ? 'ಈ ವಾಕ್ಯರಚನೆಯೇ ಈ ವಿಷಯದ ಕಟ್ಟಡದ ಇಟ್ಟಿಗೆ. ಕೆಳಗಿನ ಉದಾಹರಣೆ ಅದನ್ನೇ ಬಳಸುತ್ತದೆ.' : 'This pattern is the building block of the topic. The example below uses it directly.'}</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-2"><Cpu className="h-4 w-4 text-purple" /><h3 className="text-sm font-semibold">{kn ? 'ಕಾರ್ಯನಿರ್ವಹಣೆ ಹೇಗೆ ನಡೆಯುತ್ತದೆ' : 'How execution happens'}</h3></div>
          <ol className="mt-3 space-y-2.5">
            {lesson.execution.map((s, i) => (
              <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-frost/85">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-purple/15 text-[11px] font-semibold text-purple">{i + 1}</span>
                <span>{T(s)}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] p-4">
          <div className="flex items-center gap-2">
            <FileCode2 className="h-4 w-4 text-lime" />
            <div>
              <h3 className="text-sm font-semibold">{kn ? 'ಉದಾಹರಣೆ — ನೀವೇ ಓಡಿಸಿ ಪ್ರಯೋಗಿಸಿ' : 'Runnable example — run it and experiment'}</h3>
              <p className="text-xs text-muted">{kn ? 'ಕೋಡ್ ಬದಲಿಸಿ, Run ಒತ್ತಿ, ಫಲಿತಾಂಶ ನೋಡಿ' : 'Change the code, press Run, and compare with the expected output'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => { setCode(lesson.code); setStdin(lesson.stdin || ''); setRun(null); }} className="btn btn-ghost btn-sm"><RotateCcw className="h-3.5 w-3.5" /> {kn ? 'ಮರುಹೊಂದಿಸಿ' : 'Reset'}</button>
            <button type="button" onClick={() => void execute()} disabled={running} className="btn-primary btn-sm">
              {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />} {kn ? 'ಓಡಿಸಿ' : 'Run example'}
            </button>
          </div>
        </div>
        <div className="p-4">
          <PythonEditor value={code} onChange={setCode} height={Math.min(420, 70 + lineCount * 20)} />
          {lesson.stdin !== '' && (
            <div className="mt-3">
              <label className="mb-1 block text-xs font-medium text-muted">{kn ? 'ಇನ್‌ಪುಟ್ (ಪ್ರತಿ ಸಾಲಿಗೆ ಒಂದು ಉತ್ತರ)' : 'Program input (stdin)'}</label>
              <input value={stdin} onChange={(e) => setStdin(e.target.value)} className="input font-mono" placeholder="Type the input your program reads…" />
            </div>
          )}
        </div>
      </div>

      {run && (
        <div className={cn('card p-5', run.matched ? 'border-lime/30' : run.status === 'OK' ? 'border-amber-400/30' : 'border-danger/30')}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {run.matched ? <CheckCircle2 className="h-5 w-5 text-lime" /> : <XCircle className="h-5 w-5 text-amber-400" />}
              <h3 className="font-display text-lg font-bold">
                {run.matched ? (kn ? 'ಔಟ್‌ಪುಟ್ ಸರಿಯಾಗಿದೆ!' : 'Output matches exactly!') : run.status === 'OK' ? (kn ? 'ಓಡಿತು, ಆದರೆ ಔಟ್‌ಪುಟ್ ಬೇರೆ' : 'It ran, but the output is different') : kn ? 'ಕೋಡ್ ಸರಿಯಾಗಿ ಓಡಲಿಲ್ಲ' : 'The program did not finish successfully'}
              </h3>
            </div>
            <span className="text-xs text-muted">{run.runtimeMs} ms · {run.status}</span>
          </div>
          <p className="mt-1.5 text-sm text-muted">{run.message}</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">{kn ? 'ನಿಮ್ಮ ಔಟ್‌ಪುಟ್' : 'Your output'}</p>
              <pre className="min-h-[64px] overflow-x-auto whitespace-pre-wrap rounded-xl border border-white/[0.07] bg-[#0A0F14] p-3 font-mono text-[13px] leading-relaxed text-frost">{run.stdout || (run.status === 'OK' ? '(no output)' : '')}</pre>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">{kn ? 'ನಿರೀಕ್ಷಿತ ಔಟ್‌ಪುಟ್' : 'Expected output'}</p>
              <pre className="min-h-[64px] overflow-x-auto whitespace-pre-wrap rounded-xl border border-white/[0.07] bg-[#0A0F14] p-3 font-mono text-[13px] leading-relaxed text-lime/90">{run.expected}</pre>
            </div>
          </div>
          {(run.stderr || run.compileOutput) && (
            <div className="mt-3">
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-danger">{kn ? 'ದೋಷ' : 'Error output'}</p>
              <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-xl border border-danger/25 bg-danger/[0.06] p-3 font-mono text-[12.5px] leading-relaxed text-red-200">{run.compileOutput || run.stderr}</pre>
            </div>
          )}
          {run.matched && (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => onDone('teacher')} className="btn-primary">{kn ? 'ಮುಂದೆ: ಶಿಕ್ಷಕರ ಸಮಸ್ಯೆ' : 'Next: Teacher solves a problem'} <ArrowRight className="h-4 w-4" /></button>
              <span className="text-xs text-muted">{kn ? 'ಈಗ try-it ಕಾರ್ಯವನ್ನು ಪ್ರಯತ್ನಿಸಿ' : 'Try the “try it yourself” tweak below before moving on'}</span>
            </div>
          )}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center gap-2"><ListOrdered className="h-4 w-4 text-lime" /><h3 className="text-sm font-semibold">{kn ? 'ಸಾಲಿನಿಂದ ಸಾಲಿಗೆ ವಿವರಣೆ' : 'Line-by-line explanation'}</h3></div>
          <ul className="mt-3 space-y-3">
            {lesson.explain.map((e) => (
              <li key={e.line} className="flex gap-3 text-sm leading-relaxed">
                <span className="mt-0.5 shrink-0 rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px] text-muted">{kn ? 'ಸಾಲು' : 'line'} {e.line}</span>
                <span className="text-frost/85">{kn ? e.kn || e.en : e.en}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-xl border border-cyan/20 bg-cyan/[0.05] p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan"><Lightbulb className="h-3.5 w-3.5" /> {kn ? 'ಇದನ್ನು ನೀವೇ ಪ್ರಯತ್ನಿಸಿ' : 'Try it yourself'}</div>
            <p className="mt-1.5 text-sm leading-relaxed text-frost/85">{T(lesson.tryIt)}</p>
          </div>
          <div className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted"><Bug className="h-3.5 w-3.5" /> {kn ? 'ಡೀಬಗ್ ಮಾಡುವುದು ಹೇಗೆ' : 'How to debug this code'}</div>
            <p className="mt-1.5 text-sm leading-relaxed text-frost/85">{T(lesson.debug)}</p>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-400" /><h3 className="text-sm font-semibold">{kn ? 'ಸಾಮಾನ್ಯ ಕೋಡಿಂಗ್ ತಪ್ಪುಗಳು' : 'Common coding mistakes'}</h3></div>
          <div className="mt-3 space-y-4">
            {lesson.mistakes.map((m, i) => (
              <div key={i} className="space-y-2">
                <div className="flex items-start gap-2 text-sm leading-relaxed text-frost/85">
                  <span className="mt-0.5 shrink-0 rounded bg-danger/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-danger">{kn ? 'ತಪ್ಪು' : 'Wrong'}</span>
                  <span>{kn ? m.kn || m.en : m.en}</span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <pre className="overflow-x-auto rounded-lg border border-danger/25 bg-danger/[0.06] p-2.5 font-mono text-[12px] leading-relaxed text-red-200">{m.bad}</pre>
                  <pre className="overflow-x-auto rounded-lg border border-lime/25 bg-lime/[0.06] p-2.5 font-mono text-[12px] leading-relaxed text-lime">{m.good}</pre>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {done && !run && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-lime/25 bg-lime/[0.05] p-4">
          <Terminal className="h-4 w-4 text-lime" />
          <span className="text-sm text-lime">{kn ? 'ಈ ಹಂತ ಈಗಾಗಲೇ ಪೂರ್ಣಗೊಂಡಿದೆ.' : 'You already completed this stage.'}</span>
          <button type="button" onClick={() => onDone('teacher')} className="btn-primary btn-sm ml-auto">{kn ? 'ಮುಂದೆ: ಶಿಕ್ಷಕರ ಸಮಸ್ಯೆ' : 'Next: Teacher solves a problem'} <ArrowRight className="h-3.5 w-3.5" /></button>
        </div>
      )}
    </div>
  );
}
