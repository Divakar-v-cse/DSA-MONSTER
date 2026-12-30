'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

type ToastType = 'success' | 'error' | 'info' | 'warning';
type Toast = { id: number; type: ToastType; title: string; message?: string };

const ToastContext = createContext<{ toast: (type: ToastType, title: string, message?: string) => void }>({ toast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

const STYLES: Record<ToastType, { border: string; icon: ReactNode; glow: string }> = {
  success: { border: 'border-lime/30', icon: <CheckCircle2 className="h-5 w-5 text-lime" />, glow: 'shadow-[0_0_40px_-12px_rgba(180,76,255,0.5)]' },
  error: { border: 'border-danger/35', icon: <XCircle className="h-5 w-5 text-[#ff8da1]" />, glow: 'shadow-[0_0_40px_-12px_rgba(255,92,122,0.45)]' },
  info: { border: 'border-cyan/30', icon: <Info className="h-5 w-5 text-cyan" />, glow: 'shadow-[0_0_40px_-12px_rgba(61,139,255,0.45)]' },
  warning: { border: 'border-amber/30', icon: <AlertTriangle className="h-5 w-5 text-amber" />, glow: 'shadow-[0_0_40px_-12px_rgba(255,194,77,0.45)]' },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: number) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  const toast = useCallback((type: ToastType, title: string, message?: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
    window.setTimeout(() => remove(id), 4500);
  }, [remove]);

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[100] flex flex-col items-center gap-2 px-4 sm:bottom-auto sm:right-6 sm:top-6 sm:items-end sm:px-0">
        {toasts.map((t) => {
          const style = STYLES[t.type];
          return (
            <div
              key={t.id}
              role="status"
              className={cn('glass-strong pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border p-3.5 pr-9 animate-[float_0.01s] transition-all', style.border, style.glow)}
              style={{ animation: 'toast-in 0.28s cubic-bezier(0.2, 0.8, 0.2, 1)' }}
            >
              <div className="mt-0.5 shrink-0">{style.icon}</div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-frost">{t.title}</p>
                {t.message && <p className="mt-0.5 text-xs leading-relaxed text-muted">{t.message}</p>}
              </div>
              <button onClick={() => remove(t.id)} className="absolute right-2.5 top-2.5 rounded-lg p-1 text-muted transition hover:bg-white/10 hover:text-frost" aria-label="Dismiss notification">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
      <style jsx global>{`
        @keyframes toast-in {
          from { opacity: 0; transform: translateY(-10px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </ToastContext.Provider>
  );
}
