import Link from 'next/link';
import Image from 'next/image';

/** Branded standalone shell for the auth utility pages (verify email, forgot / reset password). */
export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-[#070510] px-4 py-10 text-frost">
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#B44CFF]/20 blur-[100px]" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-[#3D8BFF]/20 blur-[100px]" />
      <Link href="/" className="relative mb-7 flex items-center gap-3">
        <Image src="/brand/dsa-monster-logo-256.webp" alt="DSA MONSTER" width={44} height={44} className="object-contain" />
        <span className="font-display text-lg font-bold tracking-wide">DSA MONSTER</span>
      </Link>
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-2xl backdrop-blur sm:p-7">
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#FFC24D]">Student account</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-[#F4ECFF]">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm leading-relaxed text-[#B9A8D6]">{subtitle}</p>}
        <div className="mt-5">{children}</div>
      </div>
      <p className="relative mt-7 text-[11px] text-[#B9A8D6]/70">Code. Practice. Conquer.</p>
    </main>
  );
}

export const authInput = 'w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-[#F4ECFF] outline-none transition placeholder:text-[#B9A8D6]/40 focus:border-[#B44CFF]/60';
export const authButton = 'inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#B44CFF] px-4 py-2.5 text-sm font-bold text-[#0b0614] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50';
export const authLink = 'font-semibold text-[#FFC24D] hover:underline';
