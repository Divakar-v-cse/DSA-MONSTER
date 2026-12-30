'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Clock, Flame, Layers, Loader2, Route, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { ErrorState, PageLoader, Progress } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { get, post } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { LanguageCard } from '@/lib/tracks';

type Payload = { selected: string | null; evolutionPoints: number; languages: LanguageCard[] };

export default function LanguageSelectionPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setData(await get<Payload>('/tracks/languages'));
    } catch (e: any) {
      setError(e?.message || 'Could not load the language tracks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const choose = async (card: LanguageCard) => {
    if (busy) return;
    setBusy(card.key);
    try {
      await post('/tracks/select', { language: card.key });
      toast('success', `${card.name} selected`, card.started ? 'Resuming your roadmap.' : 'Topic 1 is now unlocked. Begin your journey!');
      router.push(`/tracks/${card.key}`);
    } catch (e: any) {
      toast('error', 'Could not select language', e?.message || 'Try again');
      setBusy(null);
    }
  };

  if (loading) {
    return (
      <AppShell>
        <PageLoader label="Loading your learning paths…" />
      </AppShell>
    );
  }
  if (error || !data) {
    return (
      <AppShell>
        <ErrorState message={error || 'Language tracks unavailable'} onRetry={() => void load()} />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-7">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#111A22] via-[#0C121A] to-[#080C12] p-6 shadow-card sm:p-8">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-lime/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan/10 blur-3xl" />
          <div className="relative max-w-3xl">
            <p className="eyebrow"><Route className="h-3.5 w-3.5" /> Step 1 · Choose your weapon</p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
              Pick <span className="text-grad-lime">one language.</span><br />
              Master it <span className="text-grad">topic by topic.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              Every track is a complete, bilingual (English + ಕನ್ನಡ) journey: concepts, animated visuals, code walkthroughs,
              guided practice and real coding challenges. Only the first topic is open — conquer it to unlock the next.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="chip-lime"><Flame className="h-3 w-3" /> 5 complete tracks</span>
              <span className="chip-cyan"><Layers className="h-3 w-3" /> {data.languages.reduce((n, c) => n + (c.moduleCount || 0), 0)} modules · {data.languages.reduce((n, c) => n + (c.totalTopics || 0), 0)} validated topics · one curriculum per language</span>
              <span className="chip-purple"><Sparkles className="h-3 w-3" /> {data.evolutionPoints} evolution points earned</span>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.languages.map((card, i) => {
            const active = data.selected === card.key;
            return (
              <motion.button
                key={card.key}
                type="button"
                onClick={() => void choose(card)}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i, duration: 0.35 }}
                whileHover={{ y: -4 }}
                className={cn(
                  'card card-hover group relative flex flex-col overflow-hidden p-5 text-left',
                  active && 'border-white/20',
                )}
                style={active ? { boxShadow: `0 0 0 1px ${card.color}66, 0 24px 60px -28px ${card.color}66` } : undefined}
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-36 opacity-70" style={{ background: `radial-gradient(120% 90% at 15% 0%, ${card.color}26, transparent 70%)` }} />
                <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full blur-2xl transition group-hover:opacity-100" style={{ background: `${card.color2}22`, opacity: 0.5 }} />

                <div className="relative flex items-start justify-between gap-3">
                  <span
                    className="flex h-14 w-14 items-center justify-center rounded-2xl border text-[#07090D]"
                    style={{ background: `linear-gradient(135deg, ${card.color}, ${card.color2})`, borderColor: `${card.color}55` }}
                  >
                    <Icon name={card.icon} className="h-7 w-7" />
                  </span>
                  <div className="flex flex-col items-end gap-1.5">
                    {active && <span className="chip-lime !py-0.5 !text-[10px]"><Check className="h-3 w-3" /> SELECTED</span>}
                    {card.started && <span className="chip !py-0.5 !text-[10px]" style={{ borderColor: `${card.color}44`, color: card.color, background: `${card.color}12` }}>{card.completedTopics}/{card.totalTopics} conquered</span>}
                  </div>
                </div>

                <h2 className="relative mt-4 font-display text-2xl font-bold tracking-tight">{card.name}</h2>
                <p className="relative mt-0.5 text-xs font-bold uppercase tracking-[0.14em]" style={{ color: card.color }}>{card.tagline}</p>
                <p className="relative mt-2.5 min-h-[60px] text-[13px] leading-relaxed text-muted">{card.description}</p>

                <div className="relative mt-4 flex items-center gap-3 text-[11px] font-semibold text-muted">
                  <span className="inline-flex items-center gap-1"><Layers className="h-3.5 w-3.5" /> {card.moduleCount ?? 0} modules</span>
                  <span className="inline-flex items-center gap-1"><Route className="h-3.5 w-3.5" /> {card.totalTopics} validated{card.comingSoonTopics ? ' · ' + card.comingSoonTopics + ' coming soon' : ''}</span>
                  <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> ~{Math.max(1, Math.round((card.totalTopics * 15) / 60))} hrs</span>
                </div>

                {card.started && (
                  <div className="relative mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold">
                      <span className="text-muted">Course progress</span>
                      <span style={{ color: card.color }}>{card.percent}%</span>
                    </div>
                    <Progress value={card.percent} color={card.color} height={6} />
                  </div>
                )}

                <div className="relative mt-auto flex items-center justify-between pt-5">
                  <span className="inline-flex items-center gap-2 text-sm font-bold" style={{ color: card.color }}>
                    {busy === card.key ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Opening your roadmap…</>
                    ) : card.started ? (
                      <>Continue learning <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></>
                    ) : (
                      <>Start this track <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></>
                    )}
                  </span>
                  <span className="font-mono text-[11px] text-muted/70">0{i + 1}</span>
                </div>
              </motion.button>
            );
          })}

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.35 }}
            className="relative overflow-hidden rounded-3xl border border-dashed border-white/[0.12] p-5"
          >
            <p className="eyebrow">How a topic works</p>
            <ol className="mt-4 space-y-3">
              {[
                ['Concept', 'What, why, rules and common mistakes — in English and Kannada.'],
                ['Visual', 'Animated step-by-step execution you can play, pause and scrub.'],
                ['How to code', 'Annotated example, expected output and a runnable editor.'],
                ['Guided practice', 'Two exercises with progressive hints, not instant answers.'],
                ['Coding challenge', 'Two real problems, tested on a sandboxed judge. Pass them all to complete.'],
              ].map(([title, text], idx) => (
                <li key={title} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] font-mono text-[11px] font-bold text-cyan">{idx + 1}</span>
                  <div>
                    <p className="text-sm font-bold text-frost">{title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-4 rounded-xl border border-lime/15 bg-lime/[0.05] px-3 py-2 text-[11px] leading-relaxed text-[#C9E9A7]">
              Completing a topic unlocks the next one automatically. Your progress is saved in your account, so you can leave and resume anytime.
            </p>
          </motion.div>
        </div>
      </div>
    </AppShell>
  );
}
