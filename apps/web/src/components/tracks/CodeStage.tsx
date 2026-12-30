'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight, Check, CheckCircle2, Code2, Cpu, Loader2, Play, RotateCcw, Terminal, XCircle,
} from 'lucide-react';
import { useToast } from '@/components/Toast';
import { post } from '@/lib/api';
import { cn } from '@/lib/utils';
import { LANG_META, normalizeOut, type CodeLesson, type PlaygroundResult, type TrackLang, type UiLang } from '@/lib/tracks';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-sm text-muted">
      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading editor…
    </div>
  ),
});

export function CodeStage({
  lesson,
  langKey,
  uiLang,
  done,
  busy,
  onComplete,
  onNext,
}: {
  lesson: CodeLesson;
  langKey: TrackLang;
  uiLang: UiLang;
  done: boolean;
  busy: boolean;
  onComplete: () => void;
  onNext: () => void;
}) {
  const { toast } = useToast();
  const kn = uiLang === 'kn';
  const meta = LANG_META[langKey];
  const [code, setCode] = useState(lesson.code);
  const [stdin, setStdin] = useState(lesson.stdin ?? '');
  const [result, setResult] = useState<PlaygroundResult | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');

  const lines = useMemo(() => lesson.code.split('\n'), [lesson.code]);
  const notesByLine = useMemo(() => {
    const map = new Map<number, { en: string; kn: string }[]>();
    for (const n of lesson.explain || []) {
      const list = map.get(n.line) || [];
      list.push({ en: n.en, kn: n.kn });
      map.set(n.line, list);
    }
    return map;
  }, [lesson.explain]);

  const matched = !!result && result.status === 'OK' && normalizeOut(result.stdout) === normalizeOut(lesson.output);

  const run = async () => {
    if (running) return;
    if (!code.trim()) {
      toast('warning', 'Editor is empty', 'Type the example code before running it.');
      return;
    }
    setRunning(true);
    setError('');
    try {
      const res = await post<PlaygroundResult>('/judge/playground', { language: langKey, sourceCode: code, stdin });
      setResult(res);
      const ok = res.status === 'OK' && normalizeOut(res.stdout) === normalizeOut(lesson.output);
      if (ok) toast('success', 'Output matches!', 'Your program printed exactly the expected output.');
    } catch (e: any) {
      setError(e?.message || 'Could not run the code');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="card relative overflow-hidden p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip-purple"><Code2 className="h-3 w-3" /> Stage 3 · {kn ? 'ಕೋಡ್ ಹೇಗೆ ಬರೆಯುವುದು' : 'How to write the code'}</span>
          <span className="chip !border-white/10 !bg-white/[0.03] !text-muted"><Terminal className="h-3 w-3" /> {meta.label}</span>
        </div>
        <h2 className={cn('mt-3 font-display text-2xl font-bold tracking-tight', kn && 'font-kn')}>
          {kn ? 'ಪರಿಕಲ್ಪನೆಯನ್ನು ಕೋಡ್ ಆಗಿ ಬದಲಿಸಿ' : 'Turn the concept into real code'}
        </h2>
        <p className={cn('mt-1.5 max-w-3xl text-sm leading-relaxed text-muted', kn && 'font-kn')}>
          {kn
            ? 'ಮೊದಲು ಸಿಂಟ್ಯಾಕ್ಸ್ ನೋಡಿ, ನಂತರ ಪ್ರತಿ ಸಾಲು ಏನು ಮಾಡುತ್ತದೆ ಎಂದು ತಿಳಿಯಿರಿ, ಕೊನೆಗೆ ನೀವೇ ಟೈಪ್ ಮಾಡಿ ಓಡಿಸಿ.'
            : 'Read the syntax, follow the line-by-line notes, then edit and run the example yourself in the editor.'}
        </p>

        <div className="mt-5 grid gap-5 xl:grid-cols-2">
          {/* Left: annotated code */}
          <div className="min-w-0">
            <p className="eyebrow">{kn ? 'ಮೂಲ ಸಿಂಟ್ಯಾಕ್ಸ್' : 'Basic syntax'}</p>
            <pre className="mt-2 overflow-x-auto rounded-xl border border-purple/20 bg-purple/[0.06] px-3.5 py-2.5 font-mono text-[12.5px] leading-relaxed text-[#E4D9FF] whitespace-pre-wrap">{lesson.syntax}</pre>

            <p className="eyebrow mt-5">{kn ? 'ಸಾಲಿನಿಂದ ಸಾಲಿಗೆ ವಿವರಣೆ' : 'Code with line-by-line explanation'}</p>
            <div className="mt-2 overflow-x-auto rounded-2xl border border-white/[0.07] bg-[#080C12] p-3">
              {lines.map((line, i) => {
                const notes = notesByLine.get(i + 1) || [];
                return (
                  <div key={i}>
                    <div className="flex gap-3">
                      <span className="w-7 shrink-0 select-none text-right font-mono text-[12px] leading-6 text-muted/40">{i + 1}</span>
                      <span className="whitespace-pre font-mono text-[12.5px] leading-6 text-[#D7E3EE]">{line || ' '}</span>
                    </div>
                    {notes.map((n, ni) => (
                      <div key={ni} className={cn('ml-9 mb-1.5 flex gap-2 border-l-2 border-cyan/50 bg-cyan/[0.05] py-1.5 pl-2.5 pr-2 text-[11.5px] leading-relaxed text-[#BFE9E2]', kn && 'font-kn')}>
                        <span className="mt-[3px] shrink-0 font-mono text-[10px] font-bold text-cyan/80">L{i + 1}</span>
                        <span>{kn ? n.kn : n.en}</span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 rounded-2xl border border-lime/15 bg-lime/[0.05] p-4">
              <p className={cn('text-xs font-bold uppercase tracking-wider text-lime', kn && 'font-kn')}>{kn ? 'ಇದನ್ನು ಪ್ರಯತ್ನಿಸಿ' : 'Try it yourself'}</p>
              <p className={cn('mt-1 text-sm leading-relaxed text-[#D5E9C0]', kn && 'font-kn')}>{kn ? lesson.tryIt.kn : lesson.tryIt.en}</p>
            </div>
          </div>

          {/* Right: editor + outputs */}
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="eyebrow">{kn ? 'ನಿಮ್ಮ ಎಡಿಟರ್' : 'Your editor'} · {meta.label}</p>
              <button type="button" onClick={() => { setCode(lesson.code); setStdin(lesson.stdin ?? ''); setResult(null); setError(''); }} className="inline-flex items-center gap-1 text-[11px] font-bold text-muted transition hover:text-frost">
                <RotateCcw className="h-3 w-3" /> {kn ? 'ಮೂಲ ಉದಾಹರಣೆಗೆ ಮರಳಿ' : 'Reset to example'}
              </button>
            </div>
            <div className="monaco-shell mt-2 h-[320px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#080C12]">
              <MonacoEditor
                height="100%"
                language={meta.monaco}
                theme="dsa-monster"
                value={code}
                onChange={(v) => setCode(v ?? '')}
                beforeMount={(monaco) => {
                  monaco.editor.defineTheme('dsa-monster', {
                    base: 'vs-dark', inherit: true,
                    rules: [
                      { token: 'comment', foreground: '5B6B7C', fontStyle: 'italic' },
                      { token: 'keyword', foreground: 'C084FC' },
                      { token: 'string', foreground: 'B44CFF' },
                      { token: 'number', foreground: '3D8BFF' },
                      { token: 'type', foreground: '7DD3FC' },
                    ],
                    colors: {
                      'editor.background': '#080C12', 'editor.foreground': '#D7E3EE', 'editorLineNumber.foreground': '#2E3B4A',
                      'editorLineNumber.activeForeground': '#8A97A8', 'editor.selectionBackground': '#3D8BFF33', 'editor.lineHighlightBackground': '#FFFFFF06',
                      'editorCursor.foreground': '#B44CFF', 'editorIndentGuide.background1': '#FFFFFF0D', 'scrollbarSlider.background': '#FFFFFF14',
                    },
                  });
                }}
                options={{
                  fontSize: 13.5, fontFamily: '"JetBrains Mono", ui-monospace, monospace', lineHeight: 22, minimap: { enabled: false },
                  scrollBeyondLastLine: false, automaticLayout: true, padding: { top: 12, bottom: 12 },
                  tabSize: langKey === 'python' ? 4 : 4, insertSpaces: true, wordWrap: 'on', cursorBlinking: 'smooth',
                  scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
                }}
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2">
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-muted">{kn ? 'ಇನ್‌ಪುಟ್' : 'stdin'}</span>
                <input value={stdin} onChange={(e) => setStdin(e.target.value)} placeholder={kn ? '(ಇನ್‌ಪುಟ್ ಬೇಕಿಲ್ಲದಿದ್ದರೆ ಖಾಲಿ ಬಿಡಿ)' : '(leave empty if the program reads no input)'} className="min-w-0 flex-1 bg-transparent font-mono text-[12.5px] text-frost outline-none placeholder:text-muted/50" />
              </label>
              <button type="button" onClick={() => void run()} disabled={running} className="btn-primary btn-sm">
                {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                {kn ? 'ಓಡಿಸಿ' : 'Run code'}
              </button>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{kn ? 'ನಿರೀಕ್ಷಿತ ಔಟ್‌ಪುಟ್' : 'Expected output'}</p>
                <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap font-mono text-[12.5px] leading-relaxed text-[#C9E9A7]">{lesson.output}</pre>
              </div>
              <div className={cn('rounded-2xl border p-3.5', result ? (matched ? 'border-lime/25 bg-lime/[0.05]' : 'border-danger/25 bg-danger/[0.05]') : 'border-white/[0.07] bg-white/[0.02]')}>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{kn ? 'ನಿಮ್ಮ ಔಟ್‌ಪುಟ್' : 'Your output'}</p>
                {result ? (
                  <>
                    <div className="mt-2 flex items-center gap-2">
                      {matched ? <CheckCircle2 className="h-4 w-4 text-lime" /> : <XCircle className="h-4 w-4 text-danger" />}
                      <span className={cn('text-xs font-bold', matched ? 'text-lime' : 'text-[#ff8da1]')}>{matched ? (kn ? 'ನಿರೀಕ್ಷಿತ ಔಟ್‌ಪುಟ್ ಸರಿಯಾಗಿದೆ' : 'Matches expected output') : result.status === 'OK' ? (kn ? 'ಔಟ್‌ಪುಟ್ ಬೇರೆ ಬಂದಿದೆ' : 'Output differs — edit and run again') : result.status}</span>
                      <span className="ml-auto font-mono text-[10px] text-muted">{result.runtimeMs} ms</span>
                    </div>
                    <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap font-mono text-[12.5px] leading-relaxed text-frost">{result.stdout || '(no output)'}</pre>
                    {(result.compileOutput || result.stderr) && (
                      <pre className="mt-2 max-h-32 overflow-auto whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-[#ff8da1]">{(result.compileOutput || result.stderr || '').slice(0, 1200)}</pre>
                    )}
                  </>
                ) : (
                  <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{kn ? 'ಎಡಿಟರ್‌ನಲ್ಲಿ ಕೋಡ್ ಟೈಪ್ ಮಾಡಿ Run ಒತ್ತಿ. ನಿಮ್ಮ ಔಟ್‌ಪುಟ್ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.' : 'Type in the editor and press Run. Your program output appears here.'}</p>
                )}
              </div>
            </div>
            {error && <p className="mt-2 text-xs font-semibold text-[#ff8da1]">{error}</p>}
          </div>
        </div>
      </div>

      {/* Execution */}
      <div className="card p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan/15 text-cyan"><Cpu className="h-5 w-5" /></span>
          <h3 className={cn('font-display text-lg font-bold tracking-tight', kn && 'font-kn')}>{kn ? 'ಕಂಪ್ಯೂಟರ್ ಇದನ್ನು ಹೇಗೆ ಓಡಿಸುತ್ತದೆ?' : 'How the computer executes it'}</h3>
        </div>
        <ol className="mt-4 grid gap-3 md:grid-cols-2">
          {(lesson.execution || []).map((step, i) => (
            <li key={i} className="flex gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-cyan/15 font-mono text-[11px] font-bold text-cyan">{i + 1}</span>
              <p className={cn('text-[13px] leading-relaxed text-[#C4D0DD]', kn && 'font-kn')}>{kn ? step.kn : step.en}</p>
            </li>
          ))}
        </ol>

        <AnimatePresence mode="wait">
          {result && !matched && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-xs leading-relaxed text-muted">
              {kn ? 'ಔಟ್‌ಪುಟ್ ಹೊಂದುವವರೆಗೆ ಕೋಡ್ ಬದಲಿಸಿ ಮತ್ತೆ Run ಒತ್ತಿ. ಮೂಲ ಉದಾಹರಣೆಗೆ ಮರಳಲು Reset ಬಳಸಿ.' : 'Keep editing until your output matches the expected output, then mark this stage complete.'}
            </motion.p>
          )}
        </AnimatePresence>

        <div className="mt-5 flex flex-col items-start justify-between gap-3 border-t border-white/[0.06] pt-4 sm:flex-row sm:items-center">
          <p className="text-xs text-muted">{kn ? 'ಉದಾಹರಣೆ ಸರಿಯಾಗಿ ಓಡಿದ ಮೇಲೆ ಈ ಹಂತ ಪೂರ್ಣವಾಗುತ್ತದೆ.' : 'This stage completes once your run matches the expected output.'}</p>
          <div className="flex items-center gap-2">
            {done ? (
              <>
                <span className="chip-lime"><Check className="h-3 w-3" /> {kn ? 'ಹಂತ ಪೂರ್ಣ' : 'Stage completed'}</span>
                <button type="button" onClick={onNext} className="btn-primary btn-sm">{kn ? 'ಮಾರ್ಗದರ್ಶಿತ ಅಭ್ಯಾಸ' : 'Next: Guided practice'} <ArrowRight className="h-3.5 w-3.5" /></button>
              </>
            ) : (
              <button type="button" onClick={onComplete} disabled={!matched || busy} className="btn-primary btn-sm" title={!matched ? 'Run the example until the output matches' : undefined}>
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                {kn ? 'ಹಂತ ಪೂರ್ಣಗೊಳಿಸಿ' : 'Mark stage complete'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
