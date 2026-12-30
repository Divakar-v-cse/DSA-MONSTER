import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowLeft, Check, Flame, ShieldCheck, Sparkles, Swords } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { AnimatedBackground } from '@/components/AnimatedBackground';

export function AuthShell({ children, mode }: { children: ReactNode; mode: 'login' | 'register' }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-bg">
      <AnimatedBackground density={0.55} />
      <div className="relative mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-[0.95fr_1.05fr]">
        {/* Visual side */}
        <div className="relative hidden overflow-hidden border-r border-white/[0.06] lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-14">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(57,230,210,0.14),transparent_62%)]" />
          <div className="relative z-10">
            <Logo />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-[520px]">
            <div className="relative aspect-square w-full">
              <div className="absolute inset-[12%] rounded-full border border-dashed border-white/10 animate-spin-slow" />
              <div className="absolute inset-[20%] rounded-full border border-lime/10" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/byte-hero.webp"
                alt="Byte the DSA MONSTER mascot"
                className="absolute inset-0 h-full w-full scale-[1.02] object-contain drop-shadow-[0_30px_60px_rgba(0,0,0,0.8)]"
                style={{ WebkitMaskImage: 'radial-gradient(circle at 50% 50%, #000 55%, transparent 74%)', maskImage: 'radial-gradient(circle at 50% 50%, #000 55%, transparent 74%)' }}
              />
              <div className="glass-strong absolute left-0 top-[18%] flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 shadow-glow-lime">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-lime/15 text-lime"><Swords className="h-4 w-4" /></span>
                <div><p className="text-[10px] font-bold">The Prime Warden</p><p className="text-[9px] text-muted">Boss defeated · +150 XP</p></div>
              </div>
              <div className="glass-strong absolute bottom-[16%] right-0 flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 shadow-glow-cyan">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan/15 text-cyan"><Flame className="h-4 w-4" /></span>
                <div><p className="text-[10px] font-bold">7 day streak</p><p className="text-[9px] text-muted">Keep evolving</p></div>
              </div>
            </div>
            <div className="mt-2 text-center">
              <div className="eyebrow">Season 01 · The Null has awakened</div>
              <h2 className="mt-5 font-display text-3xl font-bold leading-[1.08] xl:text-4xl">
                {mode === 'login' ? 'Your monster has been waiting.' : 'Every legend starts as a rookie.'}
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
                {mode === 'login'
                  ? 'Pick up exactly where you left off — your streak, quests and bosses are right where you parked them.'
                  : 'Create your free profile, awaken Byte and start with variables today. In six weeks you could be solving graph problems.'}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-muted">
                <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-lime" /> 14 illustrated worlds</span>
                <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-lime" /> English + ಕನ್ನಡ</span>
                <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-lime" /> Real code judge</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between text-[11px] text-muted">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-lime" /> Secure httpOnly session</span>
            <span>© {new Date().getFullYear()} DSA MONSTER</span>
          </div>
        </div>

        {/* Form side */}
        <div className="relative flex min-h-screen flex-col">
          <div className="flex items-center justify-between p-5 lg:hidden">
            <Logo />
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-frost"><ArrowLeft className="h-3.5 w-3.5" /> Home</Link>
          </div>
          <div className="hidden items-center justify-between px-10 pt-8 lg:flex xl:px-16">
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-frost"><ArrowLeft className="h-3.5 w-3.5" /> Back to home</Link>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted"><Sparkles className="h-3.5 w-3.5 text-cyan" /> {mode === 'login' ? 'Welcome back, monster' : 'Free forever · no card needed'}</span>
          </div>
          <div className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8 lg:px-10 xl:px-16">
            <div className="w-full max-w-[460px]">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
