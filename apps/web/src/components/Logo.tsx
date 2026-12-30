import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

/**
 * Official DSA MONSTER brand logo (transparent artwork, proportional scaling only).
 * The master file lives at /brand/dsa-monster-logo-original.webp; the optimised variant below is
 * generated from it with sharp (public/brand/dsa-monster-logo-256.webp).
 */
export const BRAND_LOGO_SRC = '/brand/dsa-monster-logo-256.webp';
export const BRAND_LOGO_ALT = 'DSA MONSTER — Code. Practice. Conquer.';
export const BRAND_TAGLINE = 'Code. Practice. Conquer.';

export function MonsterMark({ className, size = 44, priority = false }: { className?: string; size?: number; priority?: boolean }) {
  return (
    <span className={cn('relative inline-flex shrink-0 items-center justify-center', className)} style={{ width: size, height: size }}>
      <Image
        src={BRAND_LOGO_SRC}
        alt={BRAND_LOGO_ALT}
        width={size}
        height={size}
        priority={priority}
        sizes={`${size}px`}
        className="h-full w-full object-contain drop-shadow-[0_0_16px_rgba(180,76,255,0.45)]"
      />
    </span>
  );
}

export function Logo({ href = '/', compact = false, className, priority = false }: { href?: string; compact?: boolean; className?: string; priority?: boolean }) {
  return (
    <Link href={href} className={cn('group inline-flex items-center gap-2.5', className)} aria-label="DSA MONSTER home">
      <MonsterMark size={compact ? 38 : 48} priority={priority} className="transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3" />
      {!compact && (
        <span className="font-display text-[19px] font-bold leading-none tracking-tight">
          <span className="text-frost">DSA</span>{' '}
          <span className="text-grad-lime">MONSTER</span>
          <span className="mt-1 block font-sans text-[8px] font-bold uppercase tracking-[0.22em] text-muted">{BRAND_TAGLINE}</span>
        </span>
      )}
    </Link>
  );
}
