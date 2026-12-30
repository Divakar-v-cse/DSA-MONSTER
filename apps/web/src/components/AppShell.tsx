'use client';

import { useEffect, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Map, Code2, Sparkles, Trophy, Swords, UserRound, ShieldCheck, LogOut, Flame, Menu, X, Zap, ChevronRight, Route, GraduationCap,
} from 'lucide-react';
import { useAuth } from './AuthProvider';
import { Logo, MonsterMark } from './Logo';
import { Avatar } from './Avatar';
import { Progress } from './ui';
import { cn, formatNumber } from '@/lib/utils';
import { useState } from 'react';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/tracks', label: 'Learning Tracks', icon: Route },
  { href: '/python', label: 'Python Mastery', icon: GraduationCap },
  { href: '/worlds', label: 'DSA Worlds', icon: Map },
  { href: '/arena', label: 'Coding Arena', icon: Code2 },
  { href: '/mentor', label: 'AI Mentor', icon: Sparkles },
  { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { href: '/multiplayer', label: 'Multiplayer', icon: Swords },
  { href: '/profile', label: 'Monster Profile', icon: UserRound },
];

const MOBILE_NAV = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/tracks', label: 'Tracks', icon: Route },
  { href: '/arena', label: 'Arena', icon: Code2 },
  { href: '/mentor', label: 'Mentor', icon: Sparkles },
  { href: '/profile', label: 'Profile', icon: UserRound },
];

export function FullScreenLoader({ label = 'Summoning your monster…' }: { label?: string }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-bg">
      <div className="absolute inset-0 grid-bg grid-fade opacity-50" />
      <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime/[0.07] blur-[100px]" />
      <div className="relative flex flex-col items-center">
        <div className="relative flex h-28 w-28 items-center justify-center">
          <span className="absolute inset-0 animate-spin rounded-full border border-dashed border-lime/30 [animation-duration:9s]" />
          <span className="absolute inset-3 animate-spin rounded-full border-2 border-transparent border-t-cyan border-r-cyan/30 [animation-direction:reverse] [animation-duration:2.4s]" />
          <MonsterMark size={64} className="animate-float" />
        </div>
        <div className="mt-6 font-display text-2xl font-bold">
          <span className="text-frost">DSA</span> <span className="text-grad-lime">MONSTER</span>
        </div>
        <p className="mt-2 text-xs uppercase tracking-[0.28em] text-muted">{label}</p>
        <div className="mt-6 h-1 w-44 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/2 animate-[loading-slide_1.2s_ease-in-out_infinite] rounded-full bg-gradient-to-r from-lime to-cyan" />
        </div>
      </div>
      <style jsx global>{`
        @keyframes loading-slide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(220%); }
        }
      `}</style>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  useEffect(() => {
    if (!loading && user && pathname.startsWith('/admin') && user.role !== 'ADMIN') router.replace('/dashboard');
  }, [loading, user, pathname, router]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  if (loading || !user) return <FullScreenLoader />;

  const isAdmin = user.role === 'ADMIN';
  const nav = isAdmin ? [...NAV, { href: '/admin', label: 'Admin Control', icon: ShieldCheck }] : NAV;

  const doLogout = async () => {
    await logout();
    router.replace('/');
  };

  return (
    <div className="relative min-h-screen bg-bg">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 grid-bg opacity-[0.35]" />
        <div className="absolute -right-40 top-0 h-[500px] w-[500px] rounded-full bg-cyan/[0.055] blur-[130px]" />
        <div className="absolute -left-40 bottom-0 h-[500px] w-[500px] rounded-full bg-purple/[0.06] blur-[130px]" />
      </div>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[258px] flex-col border-r border-white/[0.06] bg-[#080B11]/90 backdrop-blur-2xl lg:flex">
        <div className="px-5 pb-5 pt-6">
          <Logo />
        </div>

        <div className="mx-4 mb-4 rounded-2xl border border-lime/15 bg-gradient-to-br from-lime/[0.09] to-transparent p-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-lime/15 text-lime">
                <Flame className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold leading-none">{user.streak} day streak</p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-muted">Best: {user.bestStreak} days</p>
              </div>
            </div>
            <span className="chip-lime !px-2 !py-0.5 !text-[10px]">ON FIRE</span>
          </div>
          <div className="mt-3 grid grid-cols-7 gap-1">
            {Array.from({ length: 7 }).map((_, i) => (
              <span key={i} className={cn('h-1.5 rounded-full', i < Math.min(7, user.streak) ? 'bg-lime shadow-[0_0_8px_rgba(182,255,59,0.6)]' : 'bg-white/10')} />
            ))}
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-muted/60">Your Universe</p>
          {nav.map((item) => {
            const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href + '/'));
            return (
              <Link key={item.href} href={item.href} className={cn('sidebar-link', active && 'active')}>
                <item.icon className="h-[18px] w-[18px]" />
                <span className="flex-1">{item.label}</span>
                {active && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
              </Link>
            );
          })}
          <div className="divider my-4" />
          <div className="mx-2 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-frost">
              <Zap className="h-3.5 w-3.5 text-cyan" /> Weekly Quest
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">Solve 7 problems this week for +150 XP.</p>
            <Link href="/arena" className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-cyan hover:text-lime">
              Enter the Arena <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        </nav>

        <div className="border-t border-white/[0.06] p-4">
          <div className="flex items-center gap-3">
            <Avatar config={user.avatarConfig} size={44} glow />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold leading-tight">{user.name}</p>
              <p className="truncate text-[11px] text-muted">{user.rankInfo.name}</p>
            </div>
            <button onClick={doLogout} className="rounded-lg p-2 text-muted transition hover:bg-danger/10 hover:text-[#ff8da1]" aria-label="Sign out" title="Sign out">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold">
              <span className="text-muted">LEVEL {user.level}</span>
              <span className="text-lime">{formatNumber(user.xp)} XP</span>
            </div>
            <Progress value={user.levelProgress.percent} height={6} />
            <p className="mt-1.5 text-[10px] text-muted/70">{user.levelProgress.xpToNext} XP to level {user.level + 1}</p>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-white/[0.06] bg-[#080B11]/90 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Logo />
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-full border border-lime/20 bg-lime/10 px-2.5 py-1 text-xs font-bold text-lime">
            <Flame className="h-3.5 w-3.5" /> {user.streak}
          </div>
          <Link href="/profile" aria-label="Profile">
            <Avatar config={user.avatarConfig} size={36} />
          </Link>
          <button onClick={() => setMenuOpen((v) => !v)} className="rounded-xl border border-white/10 p-2 text-muted" aria-label="Open menu">
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-x-0 top-[61px] z-30 border-b border-white/10 bg-[#080B11]/97 p-4 backdrop-blur-2xl lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} className={cn('flex items-center gap-2.5 rounded-xl border border-white/[0.07] px-3 py-2.5 text-sm font-semibold', pathname.startsWith(item.href) ? 'border-lime/25 bg-lime/10 text-lime' : 'text-muted')}>
                <item.icon className="h-4 w-4" /> {item.label}
              </Link>
            ))}
          </div>
          <button onClick={doLogout} className="btn-danger btn-sm mt-3 w-full">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      )}

      <main className="min-h-screen pb-24 lg:pb-0 lg:pl-[258px]">
        <div className="mx-auto w-full max-w-[1480px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">{children}</div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-[#080B11]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl lg:hidden">
        <div className="grid grid-cols-5">
          {MOBILE_NAV.map((item) => {
            const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href + '/'));
            return (
              <Link key={item.href} href={item.href} className={cn('relative flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition', active ? 'text-lime' : 'text-muted')}>
                {active && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-lime shadow-[0_0_12px_rgba(182,255,59,0.9)]" />}
                <item.icon className="h-[19px] w-[19px]" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
