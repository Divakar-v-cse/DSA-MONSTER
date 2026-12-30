'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Loader2, Lock } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { ArenaWorkspace } from '@/components/arena/ArenaWorkspace';
import { ErrorState, PageLoader } from '@/components/ui';
import { ApiError, get } from '@/lib/api';

export default function ArenaProblemPage() {
  const params = useParams();
  const slug = String(params?.slug || '');
  const [problem, setProblem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [locked, setLocked] = useState<{ code?: string; message: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    setLocked(null);
    try {
      setProblem(await get(`/arena/problems/${slug}`));
    } catch (e: any) {
      if (e instanceof ApiError && e.status === 403) setLocked({ code: e.code, message: e.message });
      else setError(e?.message || 'Could not open this problem');
    } finally {
      setLoading(false);
    }
  }, [slug]);
  useEffect(() => { void load(); }, [load]);

  return (
    <AppShell>
      {loading ? (
        <PageLoader label="Loading problem…" />
      ) : locked ? (
        <div className="mx-auto max-w-xl">
          <div className="card relative overflow-hidden p-8 text-center">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-52 w-52 -translate-x-1/2 rounded-full bg-amber/10 blur-3xl" />
            <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-amber/30 bg-amber/10 text-amber"><Lock className="h-7 w-7" /></span>
            <h1 className="relative mt-5 font-display text-3xl font-bold">{locked.code === 'LEVEL_LOCKED' ? 'This level is still locked' : 'The Arena is still locked'}</h1>
            <p className="relative mt-2 text-sm text-amber">{locked.message}</p>
            <p className="relative mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
              {locked.code === 'LEVEL_LOCKED'
                ? 'Solve the required problems in the previous level to open this one. The rule is enforced on the server for every request.'
                : 'Reach 80% verified programming mastery in Learning Tracks to enter the Problem Solving Arena. Mastery comes from real stage completions, coding submissions and mastery tests — never from time spent.'}
            </p>
            <Link href="/arena" className="btn-primary relative mt-6"><ArrowLeft className="h-4 w-4" /> Back to the Arena</Link>
          </div>
        </div>
      ) : problem ? (
        <div className="mx-auto max-w-[1500px] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link href="/arena" className="inline-flex items-center gap-1.5 text-xs text-muted transition hover:text-frost"><ArrowLeft className="h-3.5 w-3.5" /> Problem Solving Arena</Link>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-muted"><Loader2 className="hidden h-3 w-3" /> Original DSA MONSTER problem · runs in a real sandbox · your code is never executed on the API server</span>
          </div>
          <ArenaWorkspace problem={problem} />
        </div>
      ) : (
        <ErrorState message={error || 'Problem unavailable'} onRetry={() => void load()} />
      )}
    </AppShell>
  );
}
