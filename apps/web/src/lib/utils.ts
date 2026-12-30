import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number | null | undefined) {
  if (n === null || n === undefined || Number.isNaN(n)) return '0';
  return new Intl.NumberFormat('en-IN').format(n);
}

export function formatDate(value: string | Date | null | undefined) {
  if (!value) return '—';
  const d = new Date(value);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function timeAgo(value: string | Date | null | undefined) {
  if (!value) return '—';
  const seconds = Math.max(1, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return 'just now';
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(value);
}

export function formatMs(ms: number | null | undefined) {
  if (ms === null || ms === undefined) return '—';
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)} s`;
  return `${Math.round(ms)} ms`;
}

export function formatMemory(kb: number | null | undefined) {
  if (!kb) return '—';
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${kb} KB`;
}

export const DIFFICULTY_STYLES: Record<string, string> = {
  EASY: 'border-lime/25 bg-lime/10 text-lime',
  MEDIUM: 'border-amber/25 bg-amber/10 text-amber',
  HARD: 'border-danger/25 bg-danger/10 text-[#ff8da1]',
};

export const STATUS_STYLES: Record<string, string> = {
  ACCEPTED: 'border-lime/30 bg-lime/10 text-lime',
  WRONG_ANSWER: 'border-danger/30 bg-danger/10 text-[#ff8da1]',
  TIME_LIMIT_EXCEEDED: 'border-amber/30 bg-amber/10 text-amber',
  RUNTIME_ERROR: 'border-amber/30 bg-amber/10 text-amber',
  COMPILE_ERROR: 'border-purple/30 bg-purple/10 text-purple',
  INTERNAL_ERROR: 'border-danger/30 bg-danger/10 text-[#ff8da1]',
  PENDING: 'border-white/15 bg-white/5 text-muted',
};

export const STATUS_LABEL: Record<string, string> = {
  ACCEPTED: 'Accepted',
  WRONG_ANSWER: 'Wrong Answer',
  TIME_LIMIT_EXCEEDED: 'Time Limit Exceeded',
  RUNTIME_ERROR: 'Runtime Error',
  COMPILE_ERROR: 'Compilation Error',
  INTERNAL_ERROR: 'Internal Error',
  PENDING: 'Pending',
};

export const LANGUAGE_LABELS: Record<string, string> = {
  python: 'Python 3',
  javascript: 'JavaScript',
  cpp: 'C++17',
  c: 'C11',
  java: 'Java',
};

export const TIER_STYLES: Record<string, string> = {
  BRONZE: 'from-[#d98a5f] to-[#8a4b2a]',
  SILVER: 'from-[#d7e0ea] to-[#7c8a99]',
  GOLD: 'from-[#ffe27a] to-[#c58a1a]',
  PLATINUM: 'from-[#9ff6ff] to-[#3c8fd9]',
  LEGENDARY: 'from-[#ff7ae0] to-[#7c3aed]',
};

export const RARITY_STYLES: Record<string, string> = {
  COMMON: 'border-white/15 text-muted',
  RARE: 'border-cyan/30 text-cyan',
  EPIC: 'border-purple/35 text-purple',
  LEGENDARY: 'border-amber/35 text-amber',
};

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export function avatarForConfig(config: any) {
  const skin = config?.skin || 'lime';
  const aura = config?.aura || 'spark';
  return { skin, aura };
}

export function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

/** Minimal, safe markdown-ish renderer for problem statements: supports **bold**, `code`, bullets and paragraphs. */
export function renderInline(text: string): string {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

export function renderStatement(text: string): string {
  const blocks = (text || '').split(/\n{2,}/);
  return blocks
    .map((block) => {
      const lines = block.split('\n');
      if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
        return `<ul>${lines.map((l) => `<li>${renderInline(l.replace(/^\s*[-*]\s+/, ''))}</li>`).join('')}</ul>`;
      }
      return `<p>${lines.map((l) => renderInline(l)).join('<br/>')}</p>`;
    })
    .join('');
}
