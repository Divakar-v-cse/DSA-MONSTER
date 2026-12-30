import Link from 'next/link';
import { cn } from '@/lib/utils';

export function MonsterMark({ className, size = 44 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={cn('shrink-0', className)} aria-hidden>
      <defs>
        <linearGradient id="mm-body" x1="8" y1="8" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#B6FF3B" />
          <stop offset="1" stopColor="#39E6D2" />
        </linearGradient>
        <linearGradient id="mm-horn" x1="8" y1="4" x2="28" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#D8C7FF" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
        <radialGradient id="mm-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(32 34) rotate(90) scale(30)">
          <stop stopColor="#B6FF3B" stopOpacity="0.35" />
          <stop offset="1" stopColor="#B6FF3B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="34" r="30" fill="url(#mm-glow)" />
      {/* horns */}
      <path d="M15 25C10 19 8 10 9 4C15 8 21 13 24 19Z" fill="url(#mm-horn)" />
      <path d="M49 25C54 19 56 10 55 4C49 8 43 13 40 19Z" fill="url(#mm-horn)" />
      {/* head */}
      <path d="M12 25C12 16 20 11 32 11C44 11 52 16 52 25V39C52 50 44 57 32 57C20 57 12 50 12 39V25Z" fill="url(#mm-body)" />
      {/* brow shadow */}
      <path d="M14 27C19 21 26 20 32 23C38 20 45 21 50 27C44 24 38 25 32 28C26 25 20 24 14 27Z" fill="#07090D" fillOpacity="0.82" />
      {/* eyes */}
      <ellipse cx="23.5" cy="33" rx="5" ry="5.6" fill="#07110D" />
      <ellipse cx="40.5" cy="33" rx="5" ry="5.6" fill="#07110D" />
      <circle cx="24.5" cy="31.5" r="2.2" fill="#39E6D2" />
      <circle cx="41.5" cy="31.5" r="2.2" fill="#39E6D2" />
      <circle cx="25.2" cy="30.8" r="0.8" fill="#EDF5F7" />
      <circle cx="42.2" cy="30.8" r="0.8" fill="#EDF5F7" />
      {/* mouth */}
      <path d="M21 43C25 47 39 47 43 43C41 50 37 52 32 52C27 52 23 50 21 43Z" fill="#07110D" />
      <path d="M24 44.5L26.5 49L29 45.5Z" fill="#EDF5F7" />
      <path d="M35 45.5L37.5 49L40 44.5Z" fill="#EDF5F7" />
      {/* forehead rune */}
      <path d="M32 15.5L34.2 18L32 20.5L29.8 18L32 15.5Z" fill="#07090D" fillOpacity="0.65" />
    </svg>
  );
}

export function Logo({ href = '/', compact = false, className }: { href?: string; compact?: boolean; className?: string }) {
  return (
    <Link href={href} className={cn('group inline-flex items-center gap-2.5', className)} aria-label="DSA MONSTER home">
      <span className="relative">
        <MonsterMark size={compact ? 34 : 40} className="transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3" />
      </span>
      {!compact && (
        <span className="font-display text-[19px] font-bold leading-none tracking-tight">
          <span className="text-frost">DSA</span>{' '}
          <span className="text-grad-lime">MONSTER</span>
          <span className="mt-1 block font-sans text-[8px] font-bold uppercase tracking-[0.28em] text-muted">Become the Monster</span>
        </span>
      )}
    </Link>
  );
}
