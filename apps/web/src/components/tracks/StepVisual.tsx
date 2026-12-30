'use client';

import { useEffect, useRef, useState, type ComponentType } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownUp, ArrowRight, Boxes, Braces, Check, ChevronLeft, ChevronRight, Cpu, Gauge, GitBranch, Grid2X2, Hash, Layers, Link2,
  Mountain, Pause, Play, Repeat, RotateCcw, Search, Share2, Sparkles, Table2, Type, Workflow, type LucideProps,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TopicVisual, UiLang } from '@/lib/tracks';

const TYPE_META: Record<string, { icon: ComponentType<LucideProps>; label: string }> = {
  pipeline: { icon: Workflow, label: 'Pipeline' },
  variables: { icon: Boxes, label: 'Variables' },
  branch: { icon: GitBranch, label: 'Branch' },
  function: { icon: Braces, label: 'Function' },
  string: { icon: Type, label: 'String' },
  array: { icon: Table2, label: 'Array' },
  hash: { icon: Hash, label: 'Hash' },
  loop: { icon: Repeat, label: 'Loop' },
  oop: { icon: Boxes, label: 'Objects' },
  recursion: { icon: Layers, label: 'Call stack' },
  memory: { icon: Cpu, label: 'Memory' },
  complexity: { icon: Gauge, label: 'Complexity' },
  sorting: { icon: ArrowDownUp, label: 'Sorting' },
  binarysearch: { icon: Search, label: 'Binary search' },
  linked: { icon: Link2, label: 'Linked list' },
  stack: { icon: Layers, label: 'Stack' },
  tree: { icon: GitBranch, label: 'Tree' },
  heap: { icon: Mountain, label: 'Heap' },
  graph: { icon: Share2, label: 'Graph' },
  dp: { icon: Grid2X2, label: 'DP table' },
};

type Tile = { key: string | null; value: string };

function parseValue(raw: string): Tile {
  const arrow = /^(.+?)\s*->\s*(.+)$/.exec(raw);
  if (arrow) return { key: arrow[1].trim(), value: arrow[2].trim() };
  const assign = /^(.+?)\s*=\s*(.+)$/.exec(raw);
  if (assign) return { key: assign[1].trim(), value: assign[2].trim() };
  return { key: null, value: raw };
}

export function StepVisual({
  visual,
  lang,
  accent = '#B44CFF',
  onReachedEnd,
}: {
  visual: TopicVisual;
  lang: UiLang;
  accent?: string;
  onReachedEnd?: () => void;
}) {
  const steps = visual.steps || [];
  const last = Math.max(0, steps.length - 1);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const reached = useRef(false);
  const onEndRef = useRef(onReachedEnd);
  onEndRef.current = onReachedEnd;

  useEffect(() => {
    setIndex(0);
    setPlaying(true);
    reached.current = false;
  }, [visual.title]);

  useEffect(() => {
    if (index >= last) {
      setPlaying(false);
      if (!reached.current) {
        reached.current = true;
        onEndRef.current?.();
      }
    }
  }, [index, last]);

  useEffect(() => {
    if (!playing || index >= last) return;
    const timer = setTimeout(() => setIndex((i) => Math.min(last, i + 1)), 1900);
    return () => clearTimeout(timer);
  }, [playing, index, last]);

  if (!steps.length) return null;

  const step = steps[Math.min(index, last)];
  const meta = TYPE_META[visual.type] || { icon: Sparkles, label: visual.type };
  const TypeIcon = meta.icon;
  const values = step.values && step.values.length ? step.values : [];
  const highlight = new Set(step.highlight || []);
  const shown = values.map(parseValue);
  const isStacky = ['recursion', 'stack', 'memory', 'oop'].includes(visual.type);

  return (
    <div className="card relative overflow-hidden p-4 sm:p-6">
      <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full blur-3xl" style={{ background: `${accent}14` }} />

      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="chip !px-2.5 !py-1 !text-[10px]" style={{ borderColor: `${accent}55`, color: accent, background: `${accent}14` }}>
            <TypeIcon className="h-3 w-3" /> {meta.label} visual
          </span>
          <h3 className={cn('mt-2 font-display text-xl font-bold tracking-tight sm:text-2xl', lang === 'kn' && 'font-kn')}>
            {lang === 'kn' ? visual.titleKn : visual.title}
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => { setIndex(0); reached.current = false; setPlaying(true); }}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-muted transition hover:text-frost"
            aria-label="Restart animation"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            disabled={index === 0}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-frost transition hover:border-white/25 disabled:opacity-30"
            aria-label="Previous step"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (index >= last) { setIndex(0); reached.current = false; setPlaying(true); return; }
              setPlaying((p) => !p);
            }}
            className="btn-primary btn-sm !px-3.5"
            aria-label={playing ? 'Pause animation' : 'Play animation'}
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? 'Pause' : index >= last ? 'Replay' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => { setPlaying(false); setIndex((i) => Math.min(last, i + 1)); }}
            disabled={index >= last}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-frost transition hover:border-white/25 disabled:opacity-30"
            aria-label="Next step"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Stage */}
      <div className="relative mt-4 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#070B11]">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-40" />
        <TypeIcon className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 opacity-[0.05]" style={{ color: accent }} />
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{ background: `${accent}12` }}
        />

        <div className="relative flex min-h-[280px] flex-col items-center justify-center gap-6 px-4 py-10 sm:px-8">
          {shown.length === 0 ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${index}-empty`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col items-center text-center"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl border" style={{ borderColor: `${accent}44`, background: `${accent}12`, color: accent }}>
                  <TypeIcon className="h-8 w-8" />
                </span>
                <p className={cn('mt-4 max-w-md text-sm font-semibold text-frost', lang === 'kn' && 'font-kn')}>{lang === 'kn' ? step.labelKn : step.label}</p>
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className={cn('flex w-full items-center justify-center gap-3', isStacky ? 'flex-col' : 'flex-row flex-wrap')}>
              {shown.map((tile, i) => {
                const hot = highlight.has(i);
                const flip = visual.type === 'sorting' || visual.type === 'array' || visual.type === 'string';
                return (
                  <div key={`${i}-${tile.key ?? 'v'}`} className={cn('flex items-center', isStacky ? 'w-full max-w-md justify-center' : '')}>
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 14, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: hot ? 1.05 : 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                      className={cn(
                        'relative min-w-[124px] max-w-full rounded-2xl border px-4 py-3 text-center',
                        hot ? 'bg-white/[0.07]' : 'border-white/[0.07] bg-white/[0.02] opacity-70',
                        flip && 'min-w-[84px]',
                      )}
                      style={hot ? { borderColor: accent, boxShadow: `0 0 0 1px ${accent}33, 0 0 30px ${accent}30` } : undefined}
                    >
                      {tile.key && <div className="mb-0.5 truncate font-mono text-[10px] uppercase tracking-wider text-muted">{tile.key}</div>}
                      <div className={cn('break-words font-mono text-[13px] font-semibold leading-snug sm:text-sm', hot ? 'text-frost' : 'text-[#C4D0DD]')}>
                        {tile.value}
                      </div>
                      {hot && (
                        <motion.span
                          layoutId="visual-hot-dot"
                          className="absolute -right-1.5 -top-1.5 h-3 w-3 rounded-full"
                          style={{ background: accent, boxShadow: `0 0 14px ${accent}` }}
                        />
                      )}
                    </motion.div>
                    {!isStacky && i < shown.length - 1 && (visual.type === 'pipeline' || visual.type === 'function') && (
                      <ArrowRight className="mx-1.5 h-4 w-4 shrink-0 text-muted/60" />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="relative flex items-center gap-3 border-t border-white/[0.06] bg-[#05080D]/70 px-4 py-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
            <motion.div
              className="h-full rounded-full"
              animate={{ width: `${((index + 1) / steps.length) * 100}%` }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
              style={{ background: `linear-gradient(90deg, ${accent}, #3D8BFF)` }}
            />
          </div>
          <span className="shrink-0 font-mono text-[11px] text-muted">STEP {index + 1}/{steps.length}</span>
        </div>
      </div>

      {/* Explanation of the current step */}
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="relative mt-4 flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ background: `${accent}1A`, color: accent }}>
            <TypeIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className={cn('text-[11px] font-bold uppercase tracking-[0.14em]', lang === 'kn' && 'font-kn')} style={{ color: accent }}>
              {lang === 'kn' ? step.labelKn : step.label}
            </div>
            <p className={cn('mt-1 text-sm leading-relaxed text-[#C4D0DD]', lang === 'kn' && 'font-kn')}>
              {lang === 'kn' ? step.detailKn : step.detail}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Step trail */}
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
        {steps.map((s, i) => {
          const done = i < index;
          const active = i === index;
          return (
            <button
              key={i}
              type="button"
              onClick={() => { setPlaying(false); setIndex(i); }}
              className={cn(
                'group flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition',
                active ? 'border-transparent bg-white/[0.08] text-frost' : done ? 'border-white/10 bg-white/[0.02] text-[#9FE870]' : 'border-white/[0.06] bg-transparent text-muted hover:text-frost',
              )}
              style={active ? { borderColor: `${accent}66` } : undefined}
              title={lang === 'kn' ? s.labelKn : s.label}
            >
              {done ? <Check className="h-3 w-3" /> : <span className={cn('h-1.5 w-1.5 rounded-full', active ? '' : 'bg-white/20')} style={active ? { background: accent } : undefined} />}
              <span className="max-w-[150px] truncate">{lang === 'kn' ? s.labelKn : s.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
