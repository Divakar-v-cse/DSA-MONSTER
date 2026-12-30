'use client';

import { useEffect, useState } from 'react';
import { adminGet } from '@/lib/adminApi';
import { ErrorBox, Loading, Panel, Stat } from './portalUi';

export function Overview() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    adminGet('/overview').then(setData).catch((e) => setError(e.message || 'Could not load the overview.'));
  };
  useEffect(load, []);

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!data) return <Loading label="Aggregating live platform data…" />;

  const maxRank = Math.max(1, ...data.rankDistribution.map((r: any) => r.count));
  const maxDay = Math.max(1, ...data.arenaActivity.map((d: any) => d.count));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Total registered students" value={data.students.total} sub={`${data.students.active} active in last 7 days · ${data.students.suspended} suspended`} />
        <Stat label="Active students (7d)" value={data.students.active} sub={`${data.students.total ? Math.round((data.students.active / data.students.total) * 100) : 0}% of all students`} />
        <Stat label="Language tracks" value={data.tracks} sub="Python · C · C++ · Java · JavaScript" />
        <Stat label="Published lessons" value={data.lessons.published} sub={`of ${data.lessons.total} lesson slots in the tracks`} />
        <Stat label="Arena problems" value={data.arena.problems} sub={`${data.arena.published} published`} />
        <Stat label="Total submissions" value={data.submissions.total} sub={`arena ${data.submissions.arena} · track ${data.submissions.track} · mastery ${data.submissions.mastery} · legacy ${data.submissions.legacy}`} />
        <Stat label="Average programming mastery" value={`${data.averageMastery}%`} sub={`across ${data.rankedStudents} student profile${data.rankedStudents === 1 ? '' : 's'}`} />
        <Stat label="Admin actions logged" value={data.recentAudit.length ? 'audited' : '0'} sub="every portal mutation is written to the audit log" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Student rank distribution" subtitle="Ranks come from the server-side mastery engine (80% required for Arena eligibility).">
          {data.rankDistribution.length === 0 ? <p className="text-[12.5px] text-muted">No students yet.</p> : (
            <div className="space-y-2">
              {data.rankDistribution.map((r: any) => (
                <div key={r.name} className="flex items-center gap-3">
                  <span className="w-28 shrink-0 text-[12px] text-frost/80">{r.name}</span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.05]"><div className="h-full rounded-full bg-gradient-to-r from-lime to-cyan" style={{ width: `${(r.count / maxRank) * 100}%` }} /></div>
                  <span className="w-6 text-right font-mono text-[11.5px] text-muted">{r.count}</span>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Course completion" subtitle="Completed topics ÷ published lessons per language track.">
          <div className="space-y-2.5">
            {data.courseCompletion.map((c: any) => (
              <div key={c.key} className="flex items-center gap-3">
                <span className="w-24 shrink-0 text-[12px] capitalize text-frost/80">{c.name}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.05]"><div className="h-full rounded-full" style={{ width: `${Math.min(100, c.rate)}%`, background: c.color || '#3D8BFF' }} /></div>
                <span className="w-24 text-right font-mono text-[11px] text-muted">{c.completions}/{c.publishedTopics} · {c.rate}%</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Arena activity — last 14 days" subtitle="Arena submissions per day.">
          <div className="flex h-32 items-end gap-1.5">
            {data.arenaActivity.map((d: any) => (
              <div key={d.date} className="group flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${d.date}: ${d.count}`}>
                <div className="w-full rounded-t bg-gradient-to-t from-cyan/30 to-cyan" style={{ height: `${Math.max(3, (d.count / maxDay) * 100)}%` }} />
                <span className="font-mono text-[8.5px] text-muted/70">{d.date.slice(8)}</span>
              </div>
            ))}
          </div>
          {data.arenaActivity.every((d: any) => d.count === 0) && <p className="mt-2 text-[11.5px] text-muted">No arena submissions in the last 14 days.</p>}
        </Panel>

        <Panel title="Recent admin activity" subtitle="Latest entries of the audit trail.">
          {data.recentAudit.length === 0 ? <p className="text-[12.5px] text-muted">No admin actions recorded yet.</p> : (
            <ul className="space-y-2">
              {data.recentAudit.map((a: any) => (
                <li key={a.id} className="flex items-center justify-between gap-3 border-b border-white/[0.04] pb-2 text-[12px] last:border-0">
                  <span className="min-w-0 truncate"><span className="font-mono text-cyan">{a.action}</span> <span className="text-muted">by {a.adminName || 'system'}</span></span>
                  <span className="shrink-0 font-mono text-[10.5px] text-muted/70">{new Date(a.createdAt).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
