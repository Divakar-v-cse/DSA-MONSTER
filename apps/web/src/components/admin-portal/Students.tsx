'use client';

import { useCallback, useEffect, useState } from 'react';
import { Ban, Eye, RotateCcw, Search, UserCheck } from 'lucide-react';
import { adminGet, adminPost } from '@/lib/adminApi';
import { btnDanger, btnGhost, btnPrimary, ErrorBox, inputCls, Loading, ModalBox, Pager, Panel, StatusBadge, textareaCls } from './portalUi';

const fmt = (d: any) => (d ? new Date(d).toLocaleDateString() : '—');

export function Students() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState<any>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setError('');
    adminGet(`/students?q=${encodeURIComponent(q)}&status=${status}&page=${page}`).then(setData).catch((e) => setError(e.message || 'Could not load students.'));
  }, [q, status, page]);
  useEffect(load, [load]);

  const open = async (id: string) => {
    setDetailId(id); setDetail(null); setReason('');
    try { setDetail(await adminGet(`/students/${id}`)); } catch (e: any) { setError(e.message); setDetailId(null); }
  };

  const suspend = async (id: string, who: string) => {
    setBusy(true);
    try {
      if (window.confirm(`Suspend ${who}? They will be signed out and blocked from the platform until reactivated.`)) {
        await adminPost(`/students/${id}/suspend`, { reason });
        setDetailId(null); load();
      }
    } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };
  const reactivate = async (id: string) => {
    setBusy(true);
    try { await adminPost(`/students/${id}/reactivate`); setDetailId(null); load(); } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };

  const m = detail?.mastery;
  const sel = m?.selected;

  return (
    <div className="space-y-4">
      <Panel>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input className={inputCls + ' pl-8'} placeholder="Search name, email or username" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          </div>
          <select className={inputCls + ' w-auto'} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All students</option><option value="active">Active accounts</option><option value="suspended">Suspended</option>
          </select>
          {data && <span className="font-mono text-[11.5px] text-muted">{data.total} result{data.total === 1 ? '' : 's'}</span>}
        </div>
      </Panel>
      {error && <ErrorBox message={error} onRetry={load} />}

      {!data ? <Loading /> : (
        <Panel className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-[12.5px]">
              <thead className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3">Student</th><th className="px-3 py-3">Selected track</th><th className="px-3 py-3">Mastery</th><th className="px-3 py-3">Rank</th>
                  <th className="px-3 py-3">Topics</th><th className="px-3 py-3">Arena solved</th><th className="px-3 py-3">Submissions</th><th className="px-3 py-3">Status</th><th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.students.map((s: any) => (
                  <tr key={s.id} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02]">
                    <td className="px-4 py-2.5"><p className="font-medium text-frost">{s.name}</p><p className="text-[11px] text-muted">{s.email}</p></td>
                    <td className="px-3 py-2.5 capitalize text-frost/80">{s.selectedLanguage || s.trackKey || '—'}</td>
                    <td className="px-3 py-2.5"><span className="font-mono text-cyan">{s.mastery}%</span></td>
                    <td className="px-3 py-2.5"><span className="text-frost/80">{s.rank}</span></td>
                    <td className="px-3 py-2.5 font-mono text-[11.5px] text-muted">{s.topicsCompleted}/{s.topicsTotal}</td>
                    <td className="px-3 py-2.5 font-mono text-[11.5px]">{s.arenaSolved}</td>
                    <td className="px-3 py-2.5 font-mono text-[11.5px]">{s.submissions}</td>
                    <td className="px-3 py-2.5"><StatusBadge status={s.suspended ? 'SUSPENDED' : 'ACTIVE'} /></td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="inline-flex gap-1.5">
                        <button className={btnGhost + ' px-2 py-1 text-[11px]'} onClick={() => open(s.id)}><Eye className="h-3.5 w-3.5" /> View</button>
                        {s.suspended
                          ? <button className={btnGhost + ' px-2 py-1 text-[11px]'} disabled={busy} onClick={() => reactivate(s.id)}><RotateCcw className="h-3.5 w-3.5" /> Reactivate</button>
                          : <button className={btnDanger + ' px-2 py-1 text-[11px]'} disabled={busy} onClick={() => suspend(s.id, s.name)}><Ban className="h-3.5 w-3.5" /> Suspend</button>}
                      </div>
                    </td>
                  </tr>
                ))}
                {data.students.length === 0 && <tr><td colSpan={9} className="px-4 py-10 text-center text-muted">No students match this search.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-3"><Pager page={data.page} pages={data.pages} onPage={setPage} /></div>
        </Panel>
      )}

      <ModalBox open={!!detailId} title="Student profile" onClose={() => setDetailId(null)} wide>
        {!detail ? <Loading /> : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h4 className="font-display text-[19px] font-bold text-frost">{detail.student.name}</h4>
                <p className="text-[12px] text-muted">{detail.student.email} · @{detail.student.username} · {detail.student.college}</p>
                <p className="mt-1 font-mono text-[11px] text-muted">joined {fmt(detail.student.createdAt)} · last active {fmt(detail.student.lastActiveDate)}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={detail.student.suspended ? 'SUSPENDED' : 'ACTIVE'} />
                {detail.student.suspended
                  ? <button className={btnGhost} disabled={busy} onClick={() => reactivate(detail.student.id)}><RotateCcw className="h-4 w-4" /> Reactivate</button>
                  : <button className={btnDanger} disabled={busy} onClick={() => suspend(detail.student.id, detail.student.name)}><Ban className="h-4 w-4" /> Suspend</button>}
              </div>
            </div>
            {detail.student.suspended && detail.student.suspendedReason && <p className="rounded-lg border border-danger/25 bg-danger/10 px-3 py-2 text-[12px] text-[#ff9caf]">Suspended: {detail.student.suspendedReason}</p>}

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[['XP', detail.student.xp], ['Level', detail.student.level], ['Streak', `${detail.student.streak}d`], ['Best mastery', `${sel?.mastery ?? 0}%`]].map(([k, v]: any) => (
                <div key={k} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"><p className="font-mono text-[9.5px] uppercase tracking-widest text-muted">{k}</p><p className="mt-1 font-display text-[20px] font-bold text-frost">{v}</p></div>
              ))}
            </div>

            <div>
              <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-muted">Mastery per language · rank: {sel?.rank?.name || 'Unranked'}</p>
              <div className="space-y-1.5">
                {(m?.languages || []).map((l: any) => (
                  <div key={l.key} className="flex items-center gap-3">
                    <span className="w-24 shrink-0 text-[12px] capitalize text-frost/80">{l.name}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.05]"><div className="h-full rounded-full bg-lime" style={{ width: `${Math.min(100, l.mastery)}%` }} /></div>
                    <span className="w-28 text-right font-mono text-[11px] text-muted">{l.mastery}% · {l.completedTopics}/{l.totalTopics}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-muted">Achievements ({detail.achievements.length})</p>
              {detail.achievements.length === 0 ? <p className="text-[12px] text-muted">No achievements unlocked yet.</p> : (
                <div className="flex flex-wrap gap-1.5">{detail.achievements.map((a: any) => <span key={a.key} className="rounded-md border border-amber/30 bg-amber/10 px-2 py-0.5 text-[11px] text-amber">{a.title} · {a.tier}</span>)}</div>
              )}
            </div>

            <div>
              <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-muted">Recent submissions</p>
              {(() => {
                const all = [...detail.submissions.arena, ...detail.submissions.track, ...detail.submissions.legacy, ...detail.submissions.mastery].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 12);
                if (!all.length) return <p className="text-[12px] text-muted">No submissions yet.</p>;
                return (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-[12px]">
                      <thead className="font-mono text-[9.5px] uppercase tracking-wider text-muted"><tr><th className="py-1.5">Problem</th><th className="py-1.5">Source</th><th className="py-1.5">Language</th><th className="py-1.5">Status</th><th className="py-1.5">Tests</th><th className="py-1.5 text-right">When</th></tr></thead>
                      <tbody>{all.map((s: any) => (
                        <tr key={s.id} className="border-t border-white/[0.05]"><td className="py-1.5 pr-2 text-frost/85">{s.title}</td><td className="py-1.5 pr-2 font-mono text-[10.5px] text-muted">{s.source}</td><td className="py-1.5 pr-2 font-mono text-[10.5px]">{s.language}</td><td className="py-1.5 pr-2"><StatusBadge status={s.status} /></td><td className="py-1.5 pr-2 font-mono text-[10.5px] text-muted">{s.passedTests}/{s.totalTests}</td><td className="py-1.5 text-right font-mono text-[10.5px] text-muted">{new Date(s.createdAt).toLocaleDateString()}</td></tr>
                      ))}</tbody>
                    </table>
                  </div>
                );
              })()}
            </div>

            {!detail.student.suspended && (
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <p className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-muted">Suspension reason (optional, stored in the audit log)</p>
                <textarea className={textareaCls} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. spamming the AI mentor" />
              </div>
            )}
            {detail.student.suspended && <p className="text-[11.5px] text-muted"><UserCheck className="mr-1 inline h-3.5 w-3.5" /> Reactivating clears the suspension flag and lets the student sign in again.</p>}
          </div>
        )}
      </ModalBox>
    </div>
  );
}
