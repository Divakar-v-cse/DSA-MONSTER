'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, ChevronDown, Lightbulb, Loader2, Send, Sparkles } from 'lucide-react';
import { post } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { UiLang } from '@/lib/mastery';

type HelpResponse = { teacher: 'local' | 'ai'; reply: string; sources: string[]; hint: { index: number; total: number; text: string } | null };

/**
 * Bilingual teacher docked under each stage. Every answer is built from the stored content of this topic
 * (or polished by the configured model using that same content). Hints never reveal the full solution.
 */
export function AiTeacher({ topicSlug, problemSlug, lang, className }: { topicSlug: string; problemSlug?: string; lang: UiLang; className?: string }) {
  const kn = lang === 'kn';
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [reply, setReply] = useState<HelpResponse | null>(null);
  const [message, setMessage] = useState('');
  const [hintIndex, setHintIndex] = useState(0);

  const ask = async (mode: 'simpler' | 'example' | 'why' | 'ask' | 'hint', text?: string) => {
    if (busy) return;
    setBusy(mode);
    setOpen(true);
    try {
      const res = await post<HelpResponse>('/mastery/ai/help', {
        topicSlug,
        problemSlug: problemSlug || undefined,
        mode,
        message: text,
        hintIndex: mode === 'hint' ? hintIndex : undefined,
        lang,
      });
      setReply(res);
      if (mode === 'hint') setHintIndex((i) => i + 1);
    } catch (e: any) {
      setReply({ teacher: 'local', reply: e?.message || (kn ? 'ಉತ್ತರ ಸಿಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' : 'Could not get an answer. Try again.'), sources: [], hint: null });
    } finally {
      setBusy(null);
    }
  };

  const chips: { mode: 'simpler' | 'example' | 'why' | 'ask' | 'hint'; label: string; text?: string }[] = [
    { mode: 'simpler', label: kn ? 'ಇನ್ನೂ ಸರಳವಾಗಿ' : 'Explain simpler' },
    { mode: 'example', label: kn ? 'ಇನ್ನೊಂದು ಉದಾಹರಣೆ' : 'Another example' },
    { mode: 'why', label: kn ? 'ಇದು ಏಕೆ ಬೇಕು?' : 'Why do we need it?' },
    { mode: 'ask', label: kn ? 'ಸಾಮಾನ್ಯ ತಪ್ಪುಗಳು' : 'Common mistakes', text: 'What are the common mistakes?' },
    ...(problemSlug ? [{ mode: 'hint' as const, label: kn ? 'ಸೂಚನೆ ಕೊಡಿ' : hintIndex === 0 ? 'Give me a hint' : 'Next hint', text: undefined }] : []),
  ];

  return (
    <div className={cn('card overflow-hidden', className)}>
      <button type="button" onClick={() => setOpen((v) => !v)} className="flex w-full items-center gap-3 p-4 text-left">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-lime/20 to-cyan/10 text-lime"><Bot className="h-4 w-4" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{kn ? 'ಬೈಟ್ · ಈ ಪಾಠದ ಶಿಕ್ಷಕ' : 'Byte · AI teacher for this topic'}</span>
          <span className="block text-xs text-muted">{kn ? 'ಈ ವಿಷಯದ ಪಾಠ ವಿಷಯದ ಆಧಾರದ ಮೇಲೆ ವಿವರಣೆ, ಉದಾಹರಣೆ ಮತ್ತು ಸೂಚನೆಗಳು' : 'Explanations, extra examples and hints grounded in this lesson'}</span>
        </span>
        <ChevronDown className={cn('h-4 w-4 text-muted transition', open && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-white/[0.06]">
            <div className="space-y-3 p-4">
              <div className="flex flex-wrap gap-2">
                {chips.map((c) => (
                  <button
                    key={c.mode}
                    type="button"
                    disabled={!!busy}
                    onClick={() => void ask(c.mode, c.text)}
                    className="chip transition hover:border-lime/40 hover:text-lime disabled:opacity-50"
                  >
                    {busy === c.mode ? <Loader2 className="h-3 w-3 animate-spin" /> : c.mode === 'hint' ? <Lightbulb className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
                    {c.label}
                  </button>
                ))}
              </div>
              {reply && (
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
                  <div className="whitespace-pre-wrap text-sm leading-relaxed text-frost/90">{reply.reply}</div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-wider text-muted">
                    <span className={cn('rounded-full px-2 py-0.5', reply.teacher === 'ai' ? 'bg-cyan/10 text-cyan' : 'bg-lime/10 text-lime')}>{reply.teacher === 'ai' ? 'AI + lesson context' : 'Lesson-grounded'}</span>
                    {reply.sources.slice(0, 3).map((s) => (
                      <span key={s} className="rounded-full bg-white/[0.04] px-2 py-0.5 normal-case">{s}</span>
                    ))}
                  </div>
                </div>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!message.trim()) return;
                  void ask('ask', message.trim());
                }}
                className="flex gap-2"
              >
                <input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={kn ? 'ಈ ವಿಷಯದ ಬಗ್ಗೆ ಏನನ್ನಾದರೂ ಕೇಳಿ…' : 'Ask anything about this topic…'}
                  className="input flex-1"
                />
                <button type="submit" disabled={!!busy || !message.trim()} className="btn btn-ghost !px-3"><Send className="h-4 w-4" /></button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
