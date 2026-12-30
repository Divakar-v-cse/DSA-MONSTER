'use client';

import { Loader2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export const inputCls = 'w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[13px] text-frost placeholder:text-muted/40 outline-none transition focus:border-cyan/50 focus:bg-cyan/[0.03]';
export const textareaCls = inputCls + ' min-h-[80px] font-mono text-[12px] leading-relaxed';
export const btnPrimary = 'inline-flex items-center justify-center gap-1.5 rounded-lg bg-lime px-3.5 py-2 text-[12.5px] font-semibold text-[#08110a] transition hover:bg-[#c8ff5a] disabled:cursor-not-allowed disabled:opacity-50';
export const btnGhost = 'inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2 text-[12.5px] font-medium text-frost/85 transition hover:border-white/20 hover:bg-white/[0.06] disabled:opacity-50';
export const btnDanger = 'inline-flex items-center justify-center gap-1.5 rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2 text-[12.5px] font-medium text-[#ff9caf] transition hover:bg-danger/20 disabled:opacity-50';

const STATUS_STYLE: Record<string, string> = {
  PUBLISHED: 'border-lime/40 bg-lime/10 text-lime',
  COMPLETE: 'border-cyan/40 bg-cyan/10 text-cyan',
  INCOMPLETE: 'border-amber/40 bg-amber/10 text-amber',
  NOT_VALIDATED: 'border-white/10 bg-white/[0.04] text-muted',
  ACCEPTED: 'border-lime/40 bg-lime/10 text-lime',
  WRONG_ANSWER: 'border-amber/40 bg-amber/10 text-amber',
  RUNTIME_ERROR: 'border-danger/40 bg-danger/10 text-[#ff9caf]',
  COMPILE_ERROR: 'border-danger/40 bg-danger/10 text-[#ff9caf]',
  TIME_LIMIT_EXCEEDED: 'border-amber/40 bg-amber/10 text-amber',
  ACTIVE: 'border-lime/40 bg-lime/10 text-lime',
  SUSPENDED: 'border-danger/40 bg-danger/10 text-[#ff9caf]',
  OWNER: 'border-purple/50 bg-purple/15 text-purple',
  ADMIN: 'border-cyan/40 bg-cyan/10 text-cyan',
};
const STATUS_LABEL: Record<string, string> = {
  PUBLISHED: 'Published', COMPLETE: 'Complete · ready to publish', INCOMPLETE: 'Incomplete', NOT_VALIDATED: 'Not validated',
  WRONG_ANSWER: 'Wrong answer', TIME_LIMIT_EXCEEDED: 'Time limit',
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return <span className={cn('inline-flex items-center whitespace-nowrap rounded-md border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider', STATUS_STYLE[status] || 'border-white/10 bg-white/[0.04] text-muted', className)}>{STATUS_LABEL[status] || status.replace(/_/g, ' ').toLowerCase()}</span>;
}

export function Panel({ title, subtitle, action, children, className }: { title?: string; subtitle?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('rounded-2xl border border-white/[0.08] bg-[#070C12]/80 p-4', className)}>
      {(title || action) && (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            {title && <h3 className="font-display text-[15px] font-semibold tracking-tight text-frost">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-[11.5px] text-muted">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#070C12]/80 p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">{label}</p>
      <p className="mt-1.5 font-display text-[28px] font-bold leading-none tracking-tight text-frost">{value}</p>
      {sub && <p className="mt-1.5 text-[11.5px] text-muted">{sub}</p>}
    </div>
  );
}

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-muted/80">{hint}</span>}
    </label>
  );
}

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <div className="mt-3 flex items-center justify-end gap-2 text-[12px] text-muted">
      <button className={btnGhost + ' px-2.5 py-1'} disabled={page <= 1} onClick={() => onPage(page - 1)}>Prev</button>
      <span className="font-mono">{page} / {pages}</span>
      <button className={btnGhost + ' px-2.5 py-1'} disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
    </div>
  );
}

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return <div className="flex items-center gap-2 py-10 text-[13px] text-muted"><Loader2 className="h-4 w-4 animate-spin" /> {label}</div>;
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-[13px] text-[#ff9caf]">
      <span>{message}</span>
      {onRetry && <button className={btnGhost + ' border-danger/30 text-[#ff9caf]'} onClick={onRetry}>Retry</button>}
    </div>
  );
}

export function ModalBox({ open, title, onClose, children, wide }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 py-10 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={cn('w-full rounded-2xl border border-white/10 bg-[#070C12] shadow-[0_30px_80px_rgba(0,0,0,0.7)]', wide ? 'max-w-4xl' : 'max-w-xl')}>
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3.5">
          <h3 className="font-display text-[16px] font-semibold text-frost">{title}</h3>
          <button onClick={onClose} className="rounded-md p-1 text-muted hover:bg-white/5 hover:text-frost" aria-label="Close"><X className="h-4 w-4" /></button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

export function Missing({ items }: { items: string[] }) {
  if (!items.length) return <span className="font-mono text-[10.5px] text-lime">all checks passed</span>;
  return (
    <span className="flex flex-wrap gap-1">
      {items.map((m) => <span key={m} className="rounded border border-amber/30 bg-amber/10 px-1.5 py-0.5 font-mono text-[10px] text-amber">{m}</span>)}
    </span>
  );
}
