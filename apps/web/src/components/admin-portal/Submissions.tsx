'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminGet } from '@/lib/adminApi';
import { btnGhost, ErrorBox, inputCls, Loading, ModalBox, Pager, Panel, StatusBadge } from './portalUi';

export function Submissions() {
  const [source, setSource] = useState('arena');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState<any>(null);
  const [detailKey, setDetailKey] = useState<{ source: string; id: string } | null>(null);

  const load = useCallback(() => {
    setError(''); setData(null);
    adminGet(`/submissions?source=${source}&status=${status}&page=${page}`).then(setData).catch((e) => setError(e.message || 'Could not load submissions.'));
  }, [source, status, page]);
  useEffect(load, [load]);

  const openDetail = async (s: string, id: string) => {
    setDetailKey({ source: s, id }); setDetail(null);
    try { setDetail(await adminGet(`/submissions/${s}/${id}`)); } catch (e: any) { setError(e.message); setDetailKey(null); }
  };

  return (
    <div className="space-y-4">
      <Panel>
        <div className="flex flex-wrap items-center gap-2">
          <select className={inputCls + ' w-auto'} value={source} onChange={(e) => { setSource(e.target.value); setPage(1); }}>
            <option value="arena">Problem Solving Arena</option><option value="track">Learning track lessons</option><option value="mastery">Python Mastery</option><option value="legacy">Legacy problem set</option>
          </select>
          <select className={inputCls + ' w-auto'} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All statuses</option><option value="ACCEPTED">Accepted</option><option value="WRONG_ANSWER">Wrong answer</option><option value="RUNTIME_ERROR">Runtime error</option><option value="COMPILE_ERROR">Compile error</option><option value="TIME_LIMIT_EXCEEDED">Time limit</option>
          </select>
          {data && <span className="font-mono text-[11.5px] text-muted">{data.total} submission{data.total === 1 ? '' : 's'}</span>}
        </div>
      </Panel>
      {error && <ErrorBox message={error} onRetry={load} />}
      {!data ? <Loading /> : (
        <Panel className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-[12.5px]">
              <thead className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-wider text-muted"><tr><th className="px-4 py-3">Student</th><th className="px-3 py-3">Problem</th><th className="px-3 py-3">Language</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Tests</th><th className="px-3 py-3">Runtime</th><th className="px-3 py-3">When</th><th className="px-3 py-3 text-right">Code</th></tr></thead>
              <tbody>
                {data.rows.map((s: any) => (
                  <tr key={s.id} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02]">
                    <td className="px-4 py-2.5"><p className="text-frost">{s.student?.name || '—'}</p><p className="text-[11px] text-muted">{s.student?.email}</p></td>
                    <td className="px-3 py-2.5"><p className="text-frost/85">{s.problem?.title || '—'}</p><p className="font-mono text-[10px] text-muted">{s.problem?.slug || ''}</p></td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-cyan">{s.language}</td>
                    <td className="px-3 py-2.5"><StatusBadge status={s.status} /></td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-muted">{s.passedTests}/{s.totalTests}</td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-muted">{s.runtimeMs != null ? `${Math.round(s.runtimeMs)}ms` : '—'}</td>
                    <td className="px-3 py-2.5 font-mono text-[10.5px] text-muted">{new Date(s.createdAt).toLocaleString()}</td>
                    <td className="px-3 py-2.5 text-right"><button className={btnGhost + ' px-2 py-1 text-[11px]'} onClick={() => openDetail(source, s.id)}>View</button></td>
                  </tr>
                ))}
                {data.rows.length === 0 && <tr><td colSpan={8} className="px-4 py-10 text-center text-muted">No submissions for this filter.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-3"><Pager page={data.page} pages={data.pages} onPage={setPage} /></div>
        </Panel>
      )}

      <ModalBox open={!!detailKey} title="Submission detail" onClose={() => { setDetailKey(null); setDetail(null); }} wide>
        {!detail ? <Loading /> : (
          <div className="space-y-3 text-[12.5px]">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={detail.status} />
              <span className="font-mono text-[11.5px] text-muted">{detail.language} · {detail.passedTests}/{detail.totalTests} tests · {detail.problem?.title} · {detail.user?.name}</span>
            </div>
            {detail.errorMessage && <pre className="rounded-lg border border-danger/25 bg-danger/10 p-3 font-mono text-[11.5px] whitespace-pre-wrap text-[#ff9caf]">{String(detail.errorMessage).slice(0, 1200)}</pre>}
            <div><p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-cyan">source code</p><pre className="max-h-[300px] overflow-auto rounded-lg border border-white/[0.07] bg-black/50 p-3 font-mono text-[11.5px] leading-relaxed text-frost/90">{detail.sourceCode}</pre></div>
            {detail.results && <div><p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-cyan">stored results (trimmed)</p><pre className="max-h-[200px] overflow-auto rounded-lg border border-white/[0.07] bg-black/40 p-3 font-mono text-[10.5px] text-muted">{JSON.stringify(detail.results, null, 1).slice(0, 4000)}</pre></div>}
          </div>
        )}
      </ModalBox>
    </div>
  );
}
