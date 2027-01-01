'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowRight, ShieldCheck } from 'lucide-react';

export default function VerifyIndexPage() {
  const router = useRouter();
  const [code, setCode] = useState('');

  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    router.push(`/verify/${encodeURIComponent(clean)}`);
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#070510] px-4 text-frost">
      <div className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-[#B44CFF]/20 blur-[100px]" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#3D8BFF]/20 blur-[100px]" />
      <Link href="/" className="relative mb-8 flex items-center gap-3">
        <Image src="/brand/dsa-monster-logo-256.webp" alt="DSA MONSTER" width={44} height={44} className="object-contain" />
        <span className="font-display text-lg font-bold tracking-wide">DSA MONSTER</span>
      </Link>
      <form onSubmit={go} className="relative w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.03] p-7 backdrop-blur">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#FFC24D]">Public verification</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-[#F4ECFF]">Verify a certificate</h1>
        <p className="mt-1 text-sm text-[#B9A8D6]">Enter the certificate ID printed on the PDF or shown in your student dashboard.</p>
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="DSA-2027-XXXXXXXX" autoFocus
          className="mt-5 w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 font-mono text-sm tracking-wider text-[#F4ECFF] outline-none placeholder:text-[#B9A8D6]/40 focus:border-[#B44CFF]/60" />
        <button type="submit" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#B44CFF] px-4 py-3 text-sm font-bold text-[#0b0614] transition hover:brightness-110">
          <ShieldCheck className="h-4 w-4" /> Check authenticity <ArrowRight className="h-4 w-4" />
        </button>
        <p className="mt-4 text-center text-[11px] text-[#B9A8D6]/70">Anyone can verify a certificate here. No account needed.</p>
      </form>
    </main>
  );
}
