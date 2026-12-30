'use client';

import Link from 'next/link';
import { Check, Lock, Star } from 'lucide-react';
import { Icon } from './Icon';
import { cn } from '@/lib/utils';
import type { WorldSummary } from '@/lib/types';

type MapWorld = Pick<WorldSummary, 'slug' | 'order' | 'title' | 'subtitle' | 'accent' | 'accent2' | 'icon' | 'minLevel' | 'status' | 'percent' | 'lessonsTotal' | 'lessonsCompleted'>;

const positions = Array.from({ length: 14 }, (_, i) => {
  const row = Math.floor(i / 7);
  const col = i % 7;
  const x = row === 0 ? 7 + col * 14.3 : 93 - col * 14.3;
  const y = row === 0 ? 27 : 73;
  return { x, y };
});

export function WorldMap({
  worlds,
  compact = false,
  activeSlug,
  onSelect,
}: {
  worlds: MapWorld[];
  compact?: boolean;
  activeSlug?: string | null;
  onSelect?: (slug: string) => void;
}) {
  const ordered = [...worlds].sort((a, b) => a.order - b.order).slice(0, 14);
  const points = positions.slice(0, ordered.length).map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className={cn('no-scrollbar overflow-x-auto', compact && '-mx-1 px-1')}>
      <div className={cn('relative w-full', compact ? 'min-w-[700px]' : 'min-w-[690px]')} style={{ height: compact ? 292 : 390 }}>
        <div className="absolute inset-0 overflow-hidden rounded-2xl border border-white/[0.05] bg-[#070A10]">
          <div className="absolute inset-0 dot-bg opacity-40" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_25%,rgba(57,230,210,0.08),transparent_55%),radial-gradient(ellipse_at_75%_75%,rgba(167,139,250,0.1),transparent_55%)]" />
          {Array.from({ length: 36 }).map((_, i) => (
            <span key={i} className="absolute h-[2px] w-[2px] rounded-full bg-white/25" style={{ left: `${(i * 37 + 11) % 100}%`, top: `${(i * 53 + 7) % 100}%`, opacity: 0.15 + (i % 4) * 0.12 }} />
          ))}
        </div>

        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="map-line" x1="0" y1="0" x2="1" y2="0">
              <stop stopColor="#B6FF3B" stopOpacity="0.55" />
              <stop offset="0.5" stopColor="#39E6D2" stopOpacity="0.55" />
              <stop offset="1" stopColor="#A78BFA" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <polyline points={points} fill="none" stroke="url(#map-line)" strokeWidth="2" strokeDasharray="1.2 1.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>

        {ordered.map((w, i) => {
          const pos = positions[i];
          const locked = w.status === 'LOCKED';
          const complete = w.status === 'COMPLETED';
          const active = activeSlug === w.slug;
          const size = compact ? 50 : 64;
          const inner = (
            <>
              <span
                className={cn('relative flex items-center justify-center rounded-2xl border bg-[#0B1119] transition-all duration-300', active ? 'scale-110' : 'group-hover:scale-110', locked && 'opacity-60')}
                style={{
                  width: size, height: size,
                  borderColor: active || complete ? w.accent : `${w.accent}44`,
                  color: locked ? '#7C8A99' : w.accent,
                  boxShadow: active ? `0 0 0 4px ${w.accent}22, 0 0 34px ${w.accent}66` : complete ? `0 0 24px ${w.accent}33` : `0 0 20px ${w.accent}18`,
                }}
              >
                <Icon name={w.icon} className={compact ? 'h-5 w-5' : 'h-6 w-6'} />
                {complete && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-lime text-[#07090D] shadow-[0_0_10px_rgba(182,255,59,0.7)]"><Check className="h-3 w-3" strokeWidth={3} /></span>
                )}
                {locked && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-white/10 bg-[#0B1119] text-muted"><Lock className="h-2.5 w-2.5" /></span>
                )}
                {active && !complete && !locked && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-cyan text-[#04110F]"><Star className="h-2.5 w-2.5 fill-current" /></span>
                )}
              </span>
              <span className={cn('mt-2 block max-w-[92px] text-center font-display text-[10.5px] font-bold leading-tight transition', active ? 'text-frost' : 'text-[#B7C4D3] group-hover:text-frost', compact && 'max-w-[82px] text-[9.5px]')}>
                {w.title}
              </span>
              <span className="mt-0.5 block text-center text-[8.5px] font-semibold uppercase tracking-wider" style={{ color: locked ? '#66717f' : w.accent }}>
                {locked ? `Lv ${w.minLevel}` : complete ? 'Cleared' : w.lessonsCompleted > 0 ? `${w.lessonsCompleted}/${w.lessonsTotal} lessons` : 'Open'}
              </span>
            </>
          );

          const style: React.CSSProperties = { left: `${pos.x}%`, top: `${pos.y}%` };
          const common = cn('group absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center', onSelect ? 'cursor-pointer' : '');
          return onSelect ? (
            <button key={w.slug} type="button" onClick={() => onSelect(w.slug)} className={common} style={style} aria-label={`${w.title} — ${w.status}`}>
              {inner}
            </button>
          ) : (
            <Link key={w.slug} href={locked ? '/arena' : `/worlds/${w.slug}`} className={common} style={style} aria-label={`${w.title} — ${w.status}`} title={locked ? `Unlocks at level ${w.minLevel}` : w.title}>
              {inner}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
