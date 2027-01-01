'use client';

import { useCallback, useEffect, useState } from 'react';
import { Award, Ban, CheckCircle2, Mail, RefreshCcw, RotateCcw, Search, ShieldAlert } from 'lucide-react';
import { adminGet, adminPost } from '@/lib/adminApi';
import { btnGhost, btnPrimary, ErrorBox, Field, inputCls, Loading, ModalBox, Pager, Panel, Stat, textareaCls } from './portalUi';

const fmt = (d: any) => (d ? new Date(d).toLocaleString() : '—');

export function CertificatesAdmin() {
  const [stats, setStats] = useState<any>(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState<any>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const loadStats = () => adminGet('/certificates/stats').then(setStats).catch(() => {});
  const load = useCallback(() => {
    setError('');
    adminGet(`/certificates?q=${encodeURIComponent(q)}&status=${status}&page=${page}`).then(setData).catch((e) => setError(e.message || 'Could not load certificates.'));
  }, [q, status, page]);
  useEffect(() => { loadStats(); }, []);
  useEffect(() => { load(); }, [load]);

  const open = async (id: string) => { setMsg(''); setReason(''); setDetail(null); try { setDetail(await adminGet(`/certificates/${id}`)); } catch (e: any) { setError(e.message); } };
  const sendEmail = async () => {
    if (!detail) return;
    setBusy(true); setMsg('');
    try {
      const r = await adminPost(`/certificates/${detail.id}/email`, {});
      setMsg(r.status === 'SENT' ? `E-mail sent to the student (attempt ${r.attempts}).` : `E-mail status: ${r.status}`);
    } catch (e: any) {
      setMsg(e.message || 'E-mail could not be sent');
    } finally {
      setBusy(false);
      try { setDetail(await adminGet(`/certificates/${detail.id}`)); load(); } catch { /* keep current view */ }
    }
  };

  const act = async (kind: 'revoke' | 'reinstate') => {
    if (!detail) return;
    setBusy(true); setMsg('');
    try {
      await adminPost(`/certificates/${detail.id}/${kind}`, { reason });
      const fresh = await adminGet(`/certificates/${detail.id}`);
      setDetail(fresh); setReason('');
      setMsg(kind === 'revoke' ? 'Certificate revoked. The public verification page now shows REVOKED.' : 'Certificate reinstated. Public verification shows VALID again.');
      load(); loadStats();
    } catch (e: any) {
      setMsg(e.message || 'Action failed');
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-frost">Certificates</h1>
          <p className="mt-1 text-xs text-muted">Issued final-examination certificates. Revocations and reinstatements require a reason and are kept in an immutable history.</p>
        </div>
        <button className={btnGhost} onClick={() => { load(); loadStats(); }}><RefreshCcw className="h-3.5 w-3.5" /> Refresh</button>
      </div>

      {stats && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Total issued" value={stats.total} />
          <Stat label="Valid" value={stats.valid} />
          <Stat label="Revoked" value={stats.revoked} />
          <Stat label="Issued last 30 days" value={stats.issuedLast30Days} />
        </div>
      )}

      <Panel title="Issued certificates">
        <div className="mb-4 flex flex-wrap gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search code, student, email or course" className={inputCls + ' pl-9'} />
          </div>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={inputCls + ' w-auto'}>
            <option value="">All statuses</option><option value="VALID">Valid</option><option value="REVOKED">Revoked</option>
          </select>
        </div>
        {error && <ErrorBox message={error} onRetry={load} />}
        {!data ? <Loading /> : data.rows.length === 0 ? (
          <p className="rounded-xl border border-dashed border-white/10 px-4 py-8 text-center text-xs text-muted">No certificates match. Certificates are issued automatically when a student passes a final examination.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="font-mono text-[10px] uppercase tracking-wider text-muted"><tr><th className="px-2 py-2">Code</th><th className="px-2 py-2">Recipient</th><th className="px-2 py-2">Course</th><th className="px-2 py-2">Score</th><th className="px-2 py-2">Issued</th><th className="px-2 py-2">Status</th><th /></tr></thead>
              <tbody>
                {data.rows.map((c: any) => (
                  <tr key={c.id} className="border-t border-white/5">
                    <td className="px-2 py-2 font-mono text-cyan">{c.code}</td>
                    <td className="px-2 py-2"><p className="text-frost">{c.recipientName}</p><p className="text-[11px] text-muted">{c.studentEmail}</p></td>
                    <td className="px-2 py-2 text-muted">{c.courseTitle}</td>
                    <td className="px-2 py-2 font-mono">{c.scorePercent}%</td>
                    <td className="px-2 py-2 text-muted">{new Date(c.issuedAt).toLocaleDateString()}</td>
                    <td className="px-2 py-2"><span className={c.status === 'VALID' ? 'rounded-md border border-lime/40 px-1.5 py-0.5 font-mono text-[10px] text-lime' : 'rounded-md border border-danger/40 px-1.5 py-0.5 font-mono text-[10px] text-danger'}>{c.status}</span></td>
                    <td className="px-2 py-2 text-right"><button className={btnGhost} onClick={() => open(c.id)}>Manage</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && data.pages > 1 && <Pager page={data.page} pages={data.pages} onPage={setPage} />}
      </Panel>

      {detail && (
        <ModalBox open={!!detail} title={`Certificate ${detail.code}`} onClose={() => setDetail(null)} wide>
          <div className="space-y-4">
            <div className="grid gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <p className="text-[10px] uppercase tracking-wider text-muted">Certificate</p>
                <p className="mt-1 text-sm font-semibold text-frost">{detail.recipientName}</p>
                <p className="text-muted">{detail.courseTitle}</p>
                <p className="mt-1 font-mono text-[11px] text-cyan">{detail.code} · {detail.type}{detail.languageKey ? ` · ${detail.languageKey}` : ''}</p>
                <p className="mt-1 text-muted">Score {detail.scorePercent}% · Issued {fmt(detail.issuedAt)}</p>
                <p className={detail.status === 'VALID' ? 'mt-2 inline-block rounded-md border border-lime/40 px-2 py-0.5 font-mono text-[10px] text-lime' : 'mt-2 inline-block rounded-md border border-danger/40 px-2 py-0.5 font-mono text-[10px] text-danger'}>{detail.status}</p>
                {detail.revokedAt && <p className="mt-1 text-[11px] text-danger">Revoked {fmt(detail.revokedAt)} by {detail.revokedBy} — {detail.revokedReason}</p>}
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <p className="text-[10px] uppercase tracking-wider text-muted">Student</p>
                <p className="mt-1 text-frost">{detail.student.name}</p>
                <p className="text-muted">{detail.student.email} · @{detail.student.username}</p>
                <p className="mt-2 text-[10px] uppercase tracking-wider text-muted">Exam attempts for this scope</p>
                <ul className="mt-1 space-y-1">
                  {detail.attempts.length === 0 && <li className="text-muted">No attempts recorded.</li>}
                  {detail.attempts.map((a: any) => <li key={a.id} className="font-mono text-[11px] text-muted">{new Date(a.startedAt).toLocaleDateString()} · {a.status} · {a.percent}% · {a.passed ? 'PASSED' : 'not passed'}</li>)}
                </ul>
              </div>
            </div>

            <div>
              <p className="mb-2 text-[10px] uppercase tracking-wider text-muted">Immutable event history</p>
              <ol className="space-y-2 border-l border-white/10 pl-4">
                {detail.events.map((e: any) => (
                  <li key={e.id} className="relative text-xs">
                    <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-lime" />
                    <span className="font-mono text-[11px] text-cyan">{e.action}</span> <span className="text-muted">· {fmt(e.createdAt)} · {e.actorType}{e.actorName ? ` (${e.actorName})` : ''}</span>
                    {e.reason && <p className="text-muted">Reason: {e.reason}</p>}
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3 text-xs">
              <p className="text-[10px] uppercase tracking-wider text-muted">E-mail delivery (optional)</p>
              <p className="mt-1 text-frost">Status: <span className="font-mono text-cyan">{detail.emailStatus || 'PENDING'}</span> · attempts {detail.emailAttempts ?? 0}{detail.emailedAt ? ' · sent ' + fmt(detail.emailedAt) : ''}</p>
              {detail.emailLastError && <p className="mt-0.5 text-muted">Last note: {detail.emailLastError}</p>}
              <p className="mt-0.5 text-[11px] text-muted">SMTP is configured only on the API host (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM). Until then the status stays SKIPPED and issuance is never blocked. Retries are capped.</p>
              <button className={btnGhost + ' mt-2'} onClick={sendEmail} disabled={busy || detail.status !== 'VALID'}><Mail className="h-3.5 w-3.5" /> {detail.emailStatus === 'SENT' ? 'Send again' : 'Send / retry certificate e-mail'}</button>
            </div>

            {msg && <p className="rounded-lg border border-cyan/30 bg-cyan/5 px-3 py-2 text-xs text-cyan">{msg}</p>}

            {detail.status === 'VALID' ? (
              <div className="rounded-xl border border-danger/30 bg-danger/[0.04] p-3">
                <p className="flex items-center gap-1.5 text-xs font-medium text-danger"><Ban className="h-3.5 w-3.5" /> Revoke this certificate</p>
                <p className="mt-1 text-[11px] text-muted">The public verification page will show REVOKED, the PDF download is disabled and the student sees the revoked state. A reason is mandatory.</p>
                <div className="mt-2"><Field label="Revocation reason (required)"><textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} className={textareaCls} placeholder="Why is this certificate being revoked?" /></Field></div>
                <button className={btnPrimary + ' mt-2'} disabled={busy || reason.trim().length < 3} onClick={() => act('revoke')}><Ban className="h-3.5 w-3.5" /> {busy ? 'Working…' : 'Revoke certificate'}</button>
              </div>
            ) : (
              <div className="rounded-xl border border-lime/30 bg-lime/[0.04] p-3">
                <p className="flex items-center gap-1.5 text-xs font-medium text-lime"><RotateCcw className="h-3.5 w-3.5" /> Reinstate this certificate</p>
                <p className="mt-1 text-[11px] text-muted">Restores the VALID status and PDF access. A reason is mandatory and both actions stay in the history.</p>
                <div className="mt-2"><Field label="Reinstatement reason (required)"><textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} className={textareaCls} placeholder="Why is this certificate being reinstated?" /></Field></div>
                <button className={btnPrimary + ' mt-2'} disabled={busy || reason.trim().length < 3} onClick={() => act('reinstate')}><RotateCcw className="h-3.5 w-3.5" /> {busy ? 'Working…' : 'Reinstate certificate'}</button>
              </div>
            )}
          </div>
        </ModalBox>
      )}
    </div>
  );
}
