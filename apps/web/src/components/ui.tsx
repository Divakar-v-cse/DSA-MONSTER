'use client';

import { useEffect, type ReactNode } from 'react';
import { AlertTriangle, Loader2, RefreshCw, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Progress({ value, className, barClassName, color = '#B6FF3B', height = 8 }: { value: number; className?: string; barClassName?: string; color?: string; height?: number }) {
  const v = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  return (
    <div className={cn('w-full overflow-hidden rounded-full bg-white/[0.07]', className)} style={{ height }} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
      <div
        className={cn('h-full rounded-full transition-[width] duration-700 ease-out', barClassName)}
        style={{ width: `${v}%`, background: barClassName ? undefined : `linear-gradient(90deg, ${color}, ${color}cc)`, boxShadow: `0 0 14px ${color}66` }}
      />
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn('h-4 w-4 animate-spin', className)} />;
}

export function PageLoader({ label = 'Loading your world…' }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <span className="absolute inset-0 rounded-full border-2 border-lime/20" />
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-lime" />
        <span className="h-2.5 w-2.5 rounded-full bg-lime shadow-[0_0_18px_rgba(182,255,59,0.9)]" />
      </div>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

export function EmptyState({ icon, title, description, action, className }: { icon?: ReactNode; title: string; description?: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-12 text-center', className)}>
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-muted">{icon || <AlertTriangle className="h-5 w-5" />}</div>
      <h3 className="font-display text-lg font-bold">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry, className }: { message: string; onRetry?: () => void; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center rounded-2xl border border-danger/20 bg-danger/[0.05] px-6 py-10 text-center', className)}>
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-danger/25 bg-danger/10 text-[#ff8da1]">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h3 className="font-display text-base font-bold">Something broke the spell</h3>
      <p className="mt-1.5 max-w-md text-sm text-muted">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-ghost btn-sm mt-4">
          <RefreshCw className="h-3.5 w-3.5" /> Try again
        </button>
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('shimmer rounded-xl border border-white/[0.05] bg-white/[0.04]', className)} />;
}

export function Modal({ open, onClose, title, children, className, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; className?: string; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={cn('glass-strong flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border-white/10 shadow-2xl sm:rounded-3xl', wide ? 'sm:max-w-3xl' : 'sm:max-w-lg', className)}>
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
          <h3 className="font-display text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted transition hover:bg-white/10 hover:text-frost" aria-label="Close modal">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
