'use client';

import { useEffect, useState } from 'react';
import { adminGet } from '@/lib/adminApi';
import { ErrorBox, Loading, Panel, Stat } from './portalUi';

export function Analytics() {
  const [a, setA] = useState<any>(null);
  const [error, setError] = useState('');
  const load = () => { setError(''); adminGet('/analytics').then(setA).catch((e) => setError(e.message)); };
  useEffect(load, []);
  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!a) return <Loading label="Crunching learning analytics…" />;
  const maxDay = Math.max(1, ...a.activity.map((d: any) => d.arena + d.track));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Students with activity" value={a.activeStudents} sub="started a lesson or submitted arena code" />
        <Stat label="Arena submissions" value={a.totals.arenaSubmissions} />
        <Stat label="Track submissions" value={a.totals.trackSubmissions} />
        <Stat label="Tracked lesson progress rows" value={a.totals.trackedProgress} />
      </div>

      <Panel title="Language-wise mastery" subtitle="Average programming mastery score per language track, and how many students started it.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[12.5px]">
            <thead className="font-mono text-[10px] uppercase tracking-wider text-muted"><tr><th className="py-2">Track</th><th className="py-2">Avg mastery</th><th className="py-2">Students started</th><th className="py-2">Published lessons</th><th className="py-2">Completions</th><th className="py-2">Completion rate</th></tr></thead>
            <tbody>
              {a.languageMastery.map((l: any) => (
                <tr key={l.key} className="border-t border-white/[0.05]">
                  <td className="py-2 pr-2 capitalize" style={{ color: l.color || '#EDF5F7' }}>{l.name}</td>
                  <td className="py-2 pr-2 font-mono text-cyan">{l.averageMastery}%</td>
                  <td className="py-2 pr-2 font-mono text-[11.5px]">{l.studentsStarted}</td>
                  <td className="py-2 pr-2 font-mono text-[11.5px] text-muted">{l.publishedTopics}</td>
                  <td className="py-2 pr-2 font-mono text-[11.5px]">{l.completions}</td>
                  <td className="py-2"><div className="flex items-center gap-2"><div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full rounded-full bg-lime" style={{ width: `${Math.min(100, l.completionRate)}%` }} /></div><span className="font-mono text-[11px] text-muted">{l.completionRate}%</span></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Weak topics" subtitle="Lowest average mastery-test score (topics with at least one scored attempt).">
          {a.weakTopics.length === 0 ? <p className="text-[12.5px] text-muted">No weak topics — every attempted mastery test is currently at 100%.</p> : (
            <table className="w-full text-left text-[12.5px]">
              <thead className="font-mono text-[10px] uppercase tracking-wider text-muted"><tr><th className="py-2">Topic</th><th className="py-2">Track</th><th className="py-2">Avg score</th><th className="py-2">Pass rate</th><th className="py-2">Attempts</th></tr></thead>
              <tbody>{a.weakTopics.map((t: any) => (
                <tr key={t.topicId} className="border-t border-white/[0.05]"><td className="py-2 pr-2 text-frost/85">{t.title}</td><td className="py-2 pr-2 font-mono text-[10.5px] uppercase text-muted">{t.language}</td><td className="py-2 pr-2 font-mono text-amber">{t.averageScore}%</td><td className="py-2 pr-2 font-mono text-[11px]">{t.passRate}%</td><td className="py-2 font-mono text-[11px] text-muted">{t.attempts}</td></tr>
              ))}</tbody>
            </table>
          )}
        </Panel>

        <Panel title="Popular lessons" subtitle="Most started lessons across all tracks.">
          {a.popularLessons.length === 0 ? <p className="text-[12.5px] text-muted">No lesson activity yet.</p> : (
            <table className="w-full text-left text-[12.5px]">
              <thead className="font-mono text-[10px] uppercase tracking-wider text-muted"><tr><th className="py-2">Lesson</th><th className="py-2">Track</th><th className="py-2">Started</th><th className="py-2">Completed</th><th className="py-2">Rate</th></tr></thead>
              <tbody>{a.popularLessons.map((t: any) => (
                <tr key={t.topicId} className="border-t border-white/[0.05]"><td className="py-2 pr-2 text-frost/85">{t.title}</td><td className="py-2 pr-2 font-mono text-[10.5px] uppercase text-muted">{t.language}</td><td className="py-2 pr-2 font-mono text-[11px]">{t.started}</td><td className="py-2 pr-2 font-mono text-[11px] text-muted">{t.completed}</td><td className="py-2 font-mono text-cyan">{t.completionRate}%</td></tr>
              ))}</tbody>
            </table>
          )}
        </Panel>
      </div>

      <Panel title="Arena activity — last 14 days" subtitle="Arena submissions (lime) and lesson-track submissions (cyan).">
        <div className="flex h-32 items-end gap-1.5">
          {a.activity.map((d: any) => (
            <div key={d.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${d.date}: arena ${d.arena}, track ${d.track}`}>
              <div className="flex w-full flex-col justify-end gap-[2px]" style={{ height: `${Math.max(3, ((d.arena + d.track) / maxDay) * 100)}%` }}>
                {d.track > 0 && <div className="w-full rounded-t bg-cyan/70" style={{ flex: d.track }} />}
                {d.arena > 0 && <div className="w-full bg-lime/80" style={{ flex: d.arena }} />}
              </div>
              <span className="font-mono text-[8.5px] text-muted/70">{d.date.slice(8)}</span>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Problem-solving performance by difficulty" subtitle="Acceptance rate of Arena submissions.">
          <div className="space-y-2">
            {a.problemPerformance.byDifficulty.map((d: any) => (
              <div key={d.difficulty} className="flex items-center gap-3">
                <span className="w-24 shrink-0 font-mono text-[11px] text-muted">{d.difficulty}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.05]"><div className="h-full rounded-full bg-gradient-to-r from-lime to-cyan" style={{ width: `${d.acceptanceRate}%` }} /></div>
                <span className="w-40 text-right font-mono text-[11px] text-muted">{d.accepted}/{d.attempts} accepted · {d.acceptanceRate}%</span>
              </div>
            ))}
            {a.problemPerformance.byDifficulty.length === 0 && <p className="text-[12.5px] text-muted">No arena submissions yet.</p>}
          </div>
        </Panel>

        <Panel title="Hardest problems" subtitle="Lowest acceptance rate (problems with submissions).">
          {a.problemPerformance.hardestProblems.length === 0 ? <p className="text-[12.5px] text-muted">No arena submissions yet.</p> : (
            <table className="w-full text-left text-[12.5px]">
              <thead className="font-mono text-[10px] uppercase tracking-wider text-muted"><tr><th className="py-2">Problem</th><th className="py-2">Level</th><th className="py-2">Accepted</th><th className="py-2">Rate</th></tr></thead>
              <tbody>{a.problemPerformance.hardestProblems.map((p: any) => (
                <tr key={p.slug} className="border-t border-white/[0.05]"><td className="py-2 pr-2 text-frost/85">{p.title}</td><td className="py-2 pr-2 font-mono text-[11px] text-muted">L{p.level} · {p.difficulty}</td><td className="py-2 pr-2 font-mono text-[11px]">{p.accepted}/{p.attempts}</td><td className="py-2 font-mono text-amber">{p.acceptanceRate}%</td></tr>
              ))}</tbody>
            </table>
          )}
        </Panel>
      </div>

      <Panel title="Weakest tags" subtitle="Arena acceptance rate grouped by topic tag (lowest first).">
        <div className="flex flex-wrap gap-1.5">
          {a.problemPerformance.weakTags.map((t: any) => <span key={t.tag} className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[11px] text-frost/80">{t.tag} <span className="text-amber">{t.acceptanceRate}%</span> <span className="text-muted">({t.accepted}/{t.attempts})</span></span>)}
          {a.problemPerformance.weakTags.length === 0 && <p className="text-[12.5px] text-muted">No arena submissions yet.</p>}
        </div>
      </Panel>
    </div>
  );
}
