'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { Award, BadgeCheck, CalendarDays, FileDown, SearchX, ShieldAlert, ShieldCheck } from 'lucide-react';

type Verify = {
  found: boolean; valid: boolean; status: 'VALID' | 'REVOKED' | 'NOT_FOUND'; code: string; verificationUrl?: string;
  recipientName?: string; courseTitle?: string; type?: string; languageKey?: string | null; issuedAt?: string; scorePercent?: number;
  revokedAt?: string; pdfUrl?: string | null;
};

export default function VerifyPage() {
  const params = useParams<{ code: string }>();
  const code = decodeURIComponent(String(params?.code || ''));
  const [data, setData] = useState<Verify | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`/api/v1/verify/${encodeURIComponent(code)}`)
      .then((r) => r.json())
      .then((d) => { if (alive) setData(d); })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, [code]);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#070510] px-4 py-12 text-frost">
      <div className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-[#B44CFF]/20 blur-[100px]" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#3D8BFF]/20 blur-[100px]" />

      <Link href="/" className="relative mb-8 flex items-center gap-3">
        <Image src="/brand/dsa-monster-logo-256.webp" alt="DSA MONSTER" width={44} height={44} className="object-contain" />
        <span className="font-display text-lg font-bold tracking-wide">DSA MONSTER</span>
      </Link>

      <div className="relative w-full max-w-xl rounded-3xl border border-white/10 bg-white/[0.03] p-8 shadow-2xl backdrop-blur">
        <p className="text-center font-mono text-[10px] uppercase tracking-[0.3em] text-[#FFC24D]">Certificate verification</p>

        {failed ? (
          <State icon={<ShieldAlert className="mx-auto h-10 w-10 text-red-400" />} title="Verification unavailable" body="The verification service could not be reached. Please try again in a moment." tone="danger" />
        ) : !data ? (
          <div className="mt-8 space-y-3">
            <div className="mx-auto h-10 w-10 animate-pulse rounded-full bg-white/10" />
            <div className="mx-auto h-5 w-2/3 animate-pulse rounded bg-white/10" />
            <div className="mx-auto h-4 w-1/2 animate-pulse rounded bg-white/5" />
            <p className="pt-3 text-center text-xs text-[#B9A8D6]">Checking <span className="font-mono text-frost">{code}</span>…</p>
          </div>
        ) : data.status === 'VALID' ? (
          <div className="mt-5 text-center">
            <BadgeCheck className="mx-auto h-14 w-14 text-[#B44CFF]" />
            <h1 className="mt-3 font-display text-2xl font-bold text-[#F4ECFF]">Certificate verified</h1>
            <p className="mt-1 text-xs text-[#B9A8D6]">This certificate was issued by DSA MONSTER and is valid.</p>

            <div className="mt-6 rounded-2xl border border-[#FFC24D]/30 bg-gradient-to-br from-[#FFC24D]/[0.08] to-transparent p-5 text-left">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#FFC24D]">{data.type === 'DSA' ? 'DSA Master Certificate' : `${String(data.languageKey || '').toUpperCase()} Track Certificate`}</p>
              <p className="mt-2 font-display text-2xl font-bold text-[#FFC24D]">{data.recipientName}</p>
              <p className="mt-1 text-sm text-[#F4ECFF]">{data.courseTitle}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div><dt className="text-[#B9A8D6]">Issued</dt><dd className="mt-0.5 flex items-center gap-1 font-mono text-[#F4ECFF]"><CalendarDays className="h-3.5 w-3.5" />{data.issuedAt ? new Date(data.issuedAt).toISOString().slice(0, 10) : '—'}</dd></div>
                <div><dt className="text-[#B9A8D6]">Final score</dt><dd className="mt-0.5 font-mono text-[#F4ECFF]">{data.scorePercent}%</dd></div>
                <div className="col-span-2"><dt className="text-[#B9A8D6]">Certificate ID</dt><dd className="mt-0.5 font-mono text-[#8FB8FF]">{data.code}</dd></div>
              </dl>
            </div>

            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {data.pdfUrl && <a href={data.pdfUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFC24D] px-4 py-2.5 text-sm font-semibold text-[#1a1204] hover:brightness-110"><FileDown className="h-4 w-4" /> Download certificate PDF</a>}
              <Link href="/verify" className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-4 py-2.5 text-sm text-[#F4ECFF] hover:border-[#B44CFF]/60">Verify another</Link>
            </div>
          </div>
        ) : data.status === 'REVOKED' ? (
          <div className="mt-5">
            <State icon={<ShieldAlert className="mx-auto h-12 w-12 text-red-400" />} title="Certificate revoked" body="This certificate was revoked by a DSA MONSTER administrator and is no longer valid." tone="danger" />
            <dl className="mx-auto mt-5 max-w-sm space-y-2 rounded-xl border border-red-400/30 bg-red-400/[0.05] p-4 text-xs">
              <div className="flex justify-between gap-3"><dt className="text-[#B9A8D6]">Certificate ID</dt><dd className="font-mono text-[#F4ECFF]">{data.code}</dd></div>
              {data.courseTitle && <div className="flex justify-between gap-3"><dt className="text-[#B9A8D6]">Course</dt><dd className="text-right text-[#F4ECFF]">{data.courseTitle}</dd></div>}
              {data.revokedAt && <div className="flex justify-between gap-3"><dt className="text-[#B9A8D6]">Revoked on</dt><dd className="font-mono text-[#F4ECFF]">{new Date(data.revokedAt).toISOString().slice(0, 10)}</dd></div>}
            </dl>
          </div>
        ) : (
          <div className="mt-5">
            <State icon={<SearchX className="mx-auto h-12 w-12 text-[#B9A8D6]" />} title="Certificate not found" body="No certificate matches this verification code. Check the code printed on the certificate and try again." tone="muted" />
            <p className="mt-4 text-center font-mono text-xs text-[#B9A8D6]">{data.code}</p>
            <div className="mt-5 text-center"><Link href="/verify" className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-4 py-2.5 text-sm text-[#F4ECFF] hover:border-[#B44CFF]/60">Try another code</Link></div>
          </div>
        )}
      </div>

      <p className="relative mt-8 flex items-center gap-1.5 text-[11px] text-[#B9A8D6]/70"><ShieldCheck className="h-3.5 w-3.5" /> Public verification only shows the minimum certificate details. Code. Practice. Conquer.</p>
    </main>
  );
}

function State({ icon, title, body, tone }: { icon: React.ReactNode; title: string; body: string; tone: 'danger' | 'muted' }) {
  return (
    <div className="mt-4 text-center">
      {icon}
      <h1 className={tone === 'danger' ? 'mt-3 font-display text-2xl font-bold text-red-300' : 'mt-3 font-display text-2xl font-bold text-[#F4ECFF]'}>{title}</h1>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#B9A8D6]">{body}</p>
    </div>
  );
}
