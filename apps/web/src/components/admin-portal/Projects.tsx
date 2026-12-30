'use client';

import { useEffect, useState } from 'react';
import { FolderKanban } from 'lucide-react';
import { adminGet } from '@/lib/adminApi';
import { ErrorBox, Loading, Panel } from './portalUi';

export function Projects() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const load = () => { setError(''); adminGet('/projects').then(setData).catch((e) => setError(e.message)); };
  useEffect(load, []);
  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!data) return <Loading />;
  return (
    <Panel title="Projects, automated evaluation and certificates">
      <div className="flex items-start gap-3 rounded-xl border border-amber/30 bg-amber/10 p-4">
        <FolderKanban className="mt-0.5 h-5 w-5 shrink-0 text-amber" />
        <div className="space-y-2 text-[13px] leading-relaxed text-amber/90">
          <p className="font-medium text-amber">This module is not implemented in the current build.</p>
          <p>{data.note}</p>
          <p className="font-mono text-[11px] uppercase tracking-wider">status: no project definitions · no project submissions · no certificates issued</p>
        </div>
      </div>
    </Panel>
  );
}
