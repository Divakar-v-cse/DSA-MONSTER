'use client';

import { useEffect, useState } from 'react';
import { Info } from 'lucide-react';
import { adminGet } from '@/lib/adminApi';
import { ErrorBox, Loading, Panel, Stat, StatusBadge } from './portalUi';

export function Exams() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const load = () => { setError(''); adminGet('/exams').then(setData).catch((e) => setError(e.message)); };
  useEffect(load, []);
  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!data) return <Loading />;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Exam papers" value={data.exams.length} sub="Python Mastery levels" />
        <Stat label="Attempts" value={data.stats.totalAttempts} />
        <Stat label="Pass rate" value={data.stats.passRate + '%'} sub={data.stats.passed + ' passed'} />
        <Stat label="Average score" value={data.stats.averageScore !== null ? data.stats.averageScore + '%' : '—'} />
      </div>
      <div className="flex items-start gap-2.5 rounded-xl border border-amber/30 bg-amber/10 px-4 py-3 text-[12.5px] text-amber">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <div><p className="font-medium">Not implemented yet: module examinations and the final language examination.</p><p className="mt-0.5 text-amber/85">{data.notes.missing}</p></div>
      </div>
      <Panel title="Exam papers" subtitle={data.notes.available}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[12.5px]">
            <thead className="font-mono text-[10px] uppercase tracking-wider text-muted"><tr><th className="py-2">Paper</th><th className="py-2">Level</th><th className="py-2">Questions</th><th className="py-2">Duration</th><th className="py-2">Pass %</th><th className="py-2">Attempts</th><th className="py-2">State</th></tr></thead>
            <tbody>
              {data.exams.map((e: any) => (
                <tr key={e.id} className="border-t border-white/[0.05]"><td className="py-2 pr-2 text-frost/90">{e.title}</td><td className="py-2 pr-2 font-mono text-[11px] text-muted">{e.level?.title}</td><td className="py-2 pr-2 font-mono text-[11px]">{e.questions}</td><td className="py-2 pr-2 font-mono text-[11px] text-muted">{e.durationMinutes} min</td><td className="py-2 pr-2 font-mono text-[11px]">{e.passPercent}%</td><td className="py-2 pr-2 font-mono text-[11px]">{e.attempts}</td><td className="py-2"><StatusBadge status={e.published ? 'PUBLISHED' : 'NOT_VALIDATED'} /></td></tr>
              ))}
              {data.exams.length === 0 && <tr><td colSpan={7} className="py-6 text-center text-muted">No exam papers exist yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel title="Recent attempts" subtitle="Python Mastery level examinations with violation counts.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[12.5px]">
            <thead className="font-mono text-[10px] uppercase tracking-wider text-muted"><tr><th className="py-2">Student</th><th className="py-2">Exam</th><th className="py-2">Status</th><th className="py-2">Score</th><th className="py-2">Correct</th><th className="py-2">Violations</th><th className="py-2">Result</th><th className="py-2 text-right">Started</th></tr></thead>
            <tbody>
              {data.attempts.map((a: any) => (
                <tr key={a.id} className="border-t border-white/[0.05]"><td className="py-2 pr-2"><p className="text-frost/90">{a.student?.name}</p><p className="text-[10.5px] text-muted">{a.student?.email}</p></td><td className="py-2 pr-2 text-[11.5px] text-frost/80">{a.exam}</td><td className="py-2 pr-2 font-mono text-[10.5px] text-muted">{a.status}</td><td className="py-2 pr-2 font-mono text-[11px]">{a.score ?? '—'}%</td><td className="py-2 pr-2 font-mono text-[11px] text-muted">{a.correct ?? '—'}/{a.total ?? '—'}</td><td className="py-2 pr-2 font-mono text-[11px] text-muted">{a.violations}</td><td className="py-2 pr-2"><StatusBadge status={a.passed ? 'ACCEPTED' : a.status === 'IN_PROGRESS' ? 'IN_PROGRESS' : 'WRONG_ANSWER'} /></td><td className="py-2 text-right font-mono text-[10.5px] text-muted">{new Date(a.startedAt).toLocaleString()}</td></tr>
              ))}
              {data.attempts.length === 0 && <tr><td colSpan={8} className="py-6 text-center text-muted">No exam attempts yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
