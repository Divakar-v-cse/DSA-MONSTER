'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight, Sparkles, Code2, Swords, Brain, Trophy, Smartphone, Check, Plus, Minus, Menu, X, Flame, Zap,
  ShieldCheck, Terminal, ChevronRight, Star, Clock, Lock, Users, Bot, Cpu, Layers, LineChart, Gift, Quote, Play,
} from 'lucide-react';
import { Logo, MonsterMark } from '@/components/Logo';
import { WorldArt } from '@/components/WorldArt';
import { Reveal, Stagger, StaggerItem } from '@/components/Reveal';
import { AnimatedBackground } from '@/components/AnimatedBackground';
import { Icon } from '@/components/Icon';
import { Avatar } from '@/components/Avatar';
import { get } from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';
import { WORLD_META } from '@/lib/worlds';
import { cn, formatNumber } from '@/lib/utils';

type PublicStats = {
  students: number; problems: number; lessons: number; worlds: number; acceptedSubmissions: number;
  topLearners: { rank: number; id: string; name: string; username: string; college: string; xp: number; level: number; streak: number; avatarConfig: any; rankName: string }[];
};

const FAQS = [
  { q: 'Do I need any coding experience to start?', a: 'None at all. Code Forest begins with variables, branches and loops, assuming zero prior programming knowledge. Each lesson explains the idea in plain language, shows a small example, and lets you practise immediately.' },
  { q: 'Are lessons available in Kannada?', a: 'Yes. Every lesson has an English and Kannada version, and you can switch languages inside the lesson at any time. Technical terms such as array, hash map and recursion stay in English so your interview vocabulary stays sharp.' },
  { q: 'Is the code I write actually executed?', a: 'Yes. Run executes your code against the sample tests and Submit executes it against the full hidden test set in C, C++, Java, Python or JavaScript. You see real pass/fail results, runtime and memory — the platform never fakes a verdict.' },
  { q: 'What is the AI Mentor, and does it give away answers?', a: 'Byte, your mentor, explains concepts, gives progressive hints, reviews your code and runs mock interviews. Hint mode reveals one nudge at a time instead of pasting a full solution, so you still build the skill. It works in English and Kannada.' },
  { q: 'How does the game progression work?', a: 'Solving problems, completing lessons and defeating bosses earn XP, which raises your level and monster rank. Each world unlocks at a recommended level. Daily missions and weekly quests give structure, but nothing punishes you for taking a break — streaks simply pause.' },
  { q: 'Can I use DSA MONSTER on my phone?', a: 'Yes. The web app is fully responsive for phones and tablets, and the repository includes an Expo React Native app that talks to the same backend API with the same account.' },
  { q: 'Is this useful for placements and interviews?', a: 'The final worlds focus on interview patterns, complexity trade-offs, mock interviews and the Monster Arena boss fights. You practise explaining your approach out loud, not just producing accepted code.' },
];

const PLANS = [
  {
    name: 'Rookie', tag: 'Start free forever', monthly: 0, yearly: 0, highlight: false, cta: 'Start your journey',
    features: ['All 14 worlds & 42 lessons', 'English + Kannada lessons', 'Coding Arena with real judge', 'Daily missions & streaks', 'Global leaderboard', 'Local AI Mentor mode'],
  },
  {
    name: 'Pro Monster', tag: 'For interview season', monthly: 499, yearly: 399, highlight: true, cta: 'Join early access',
    features: ['Everything in Rookie', 'Unlimited AI Mentor reviews', 'Boss battle retries & insights', 'Mock interview mode', 'Skill tree & premium cosmetics', 'Priority execution queue'],
  },
  {
    name: 'Campus', tag: 'For colleges & bootcamps', monthly: 199, yearly: 149, highlight: false, cta: 'Register your campus',
    features: ['Everything in Pro Monster', 'College leaderboards', 'Cohort analytics for faculty', 'Team battles for classrooms', 'Custom learning paths', 'Dedicated onboarding'],
  },
];

const JOURNEY = [
  { step: '01', title: 'Awaken', subtitle: 'Learn the language of code', body: 'Start in Code Forest with variables, branching and loops. No jargon walls, no assumptions — just small wins that build real fluency.', accent: '#B6FF3B', points: ['42 bilingual lessons', 'Visual algorithm demos', 'Instant quiz feedback'] },
  { step: '02', title: 'Train', subtitle: 'Master the core patterns', body: 'Move through arrays, hashing, recursion, trees and graphs. Every world has its own missions, a boss and a skill that unlocks the next region.', accent: '#39E6D2', points: ['14 illustrated worlds', 'Progressive hints', 'Real test-case execution'] },
  { step: '03', title: 'Battle', subtitle: 'Prove it in the Arena', body: 'Write C, C++, Java, Python or JavaScript in the Monaco editor. Run sample tests, submit against hidden tests, race friends in multiplayer and defeat world bosses.', accent: '#A78BFA', points: ['5 languages', 'Live runtime & memory', 'Team battles'] },
  { step: '04', title: 'Evolve', subtitle: 'Become interview-ready', body: 'Face The Null in Monster Arena. Practise mock interviews, optimize out loud, review trade-offs and walk into your next technical round with a repeatable process.', accent: '#FF4FD8', points: ['Mock interviews', 'Weak-area insights', 'AI code reviews'] },
];

const MARQUEE = ['VARIABLES', 'BIG O', 'ARRAYS', 'TWO POINTERS', 'BINARY SEARCH', 'RECURSION', 'BACKTRACKING', 'LINKED LISTS', 'STACKS', 'HASH MAPS', 'TREES', 'HEAPS', 'TRIES', 'GRAPHS', 'DIJKSTRA', 'DP', 'GREEDY', 'BIT MAGIC'];

function NavBar({ user }: { user: any }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const links = [
    ['#worlds', 'Worlds'], ['#journey', 'Journey'], ['#features', 'Features'], ['#showcase', 'Learners'], ['#pricing', 'Pricing'], ['#faq', 'FAQ'],
  ];
  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 transition-all duration-300', scrolled ? 'border-b border-white/[0.07] bg-[#07090D]/82 backdrop-blur-2xl' : 'bg-transparent')}>
      <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between px-5 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex">
          {links.map(([href, label]) => (
            <a key={href} href={href} className="rounded-lg px-3.5 py-2 text-[13px] font-semibold text-muted transition hover:bg-white/[0.05] hover:text-frost">{label}</a>
          ))}
        </nav>
        <div className="hidden items-center gap-2.5 lg:flex">
          {user ? (
            <Link href="/dashboard" className="btn-primary btn-sm">Open dashboard <ArrowRight className="h-3.5 w-3.5" /></Link>
          ) : (
            <>
              <Link href="/login" className="btn-ghost btn-sm">Sign in</Link>
              <Link href="/register" className="btn-primary btn-sm">Start free <ArrowRight className="h-3.5 w-3.5" /></Link>
            </>
          )}
        </div>
        <button onClick={() => setOpen((v) => !v)} className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-frost lg:hidden" aria-label="Toggle menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden border-t border-white/[0.06] bg-[#07090D]/97 backdrop-blur-2xl lg:hidden">
            <div className="space-y-1 px-5 py-4">
              {links.map(([href, label]) => (
                <a key={href} href={href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-3 text-sm font-semibold text-muted hover:bg-white/[0.05] hover:text-frost">{label}</a>
              ))}
              <div className="flex gap-2 pt-2">
                {user ? (
                  <Link href="/dashboard" className="btn-primary flex-1">Open dashboard</Link>
                ) : (
                  <>
                    <Link href="/login" className="btn-ghost flex-1">Sign in</Link>
                    <Link href="/register" className="btn-primary flex-1">Start free</Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero({ user, stats }: { user: any; stats: PublicStats }) {
  return (
    <section className="relative overflow-hidden pb-16 pt-[118px] sm:pt-[130px] lg:min-h-[100svh] lg:pb-24">
      <AnimatedBackground density={0.9} />
      <div className="mx-auto grid max-w-[1320px] items-center gap-10 px-5 lg:grid-cols-[1.04fr_0.96fr] lg:gap-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="relative z-10">
          <div className="eyebrow">
            <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-75" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-lime" /></span>
            Season 01 · The Null has awakened
          </div>
          <h1 className="mt-6 font-display text-[44px] font-bold leading-[0.98] tracking-[-0.035em] sm:text-6xl lg:text-[76px] xl:text-[84px]">
            Become the
            <br />
            <span className="text-grad">Monster</span> of
            <br />
            Problem Solving.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#A9B6C6] sm:text-lg">
            Learn programming and Data Structures & Algorithms from absolute zero to interview-ready — through 14 RPG worlds, real code battles and an AI mentor that speaks <span className="font-semibold text-frost">English and ಕನ್ನಡ</span>.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href={user ? '/dashboard' : '/register'} className="btn-primary btn-lg group">
              {user ? 'Continue your journey' : 'Start your journey'}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a href="#worlds" className="btn-ghost btn-lg group">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10"><Play className="h-3 w-3 fill-current" /></span>
              Explore the worlds
            </a>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-lime" /> No credit card</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-lime" /> English + ಕನ್ನಡ</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-lime" /> Real code execution</span>
          </div>

          <div className="mt-10 grid max-w-xl grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
            {[
              ['14', 'Illustrated worlds'],
              ['42', 'Bilingual lessons'],
              ['5', 'Code languages'],
              [stats.students > 0 ? formatNumber(stats.students) : '17', 'Monsters training'],
            ].map(([value, label]) => (
              <div key={label}>
                <p className="font-display text-3xl font-bold tracking-tight text-frost">{value}</p>
                <p className="mt-1 text-[11px] leading-snug text-muted">{label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }} className="relative mx-auto aspect-square w-full max-w-[640px]">
          <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle,rgba(57,230,210,0.22),rgba(182,255,59,0.08)_45%,transparent_70%)] blur-2xl" />
          <div className="absolute inset-[13%] animate-spin-slow rounded-full border border-dashed border-white/10" />
          <div className="absolute inset-[20%] animate-[spin_36s_linear_infinite_reverse] rounded-full border border-cyan/15" />
          <div className="absolute inset-[28%] rounded-full border border-lime/10" />
          <div className="absolute left-[6%] top-[20%] h-2.5 w-2.5 rounded-full bg-lime shadow-[0_0_16px_4px_rgba(182,255,59,0.7)]" />
          <div className="absolute right-[10%] top-[34%] h-2 w-2 rounded-full bg-cyan shadow-[0_0_14px_4px_rgba(57,230,210,0.7)]" />
          <div className="absolute bottom-[18%] left-[18%] h-1.5 w-1.5 rounded-full bg-purple shadow-[0_0_12px_3px_rgba(167,139,250,0.7)]" />

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/byte-hero.webp"
            alt="Byte, the neon lime cyber monster mascot of DSA MONSTER"
            className="absolute inset-0 h-full w-full scale-[1.04] object-contain drop-shadow-[0_30px_70px_rgba(0,0,0,0.8)]"
            style={{ WebkitMaskImage: 'radial-gradient(circle at 50% 50%, #000 54%, transparent 74%)', maskImage: 'radial-gradient(circle at 50% 50%, #000 54%, transparent 74%)' }}
          />

          <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} className="glass-strong absolute left-[-2%] top-[16%] hidden w-[190px] rounded-2xl p-3.5 shadow-glow-lime sm:block lg:left-[-6%]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime"><Swords className="h-4 w-4" /></span>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-lime">Boss defeated</p>
                <p className="text-xs font-bold">The Prime Warden</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px]"><span className="text-muted">Reward</span><span className="font-bold text-lime">+150 XP</span></div>
          </motion.div>

          <motion.div animate={{ y: [0, 12, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }} className="glass-strong absolute right-[-2%] top-[6%] hidden w-[170px] rounded-2xl p-3.5 sm:block lg:right-[-4%]">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-cyan">Level 8</span>
              <span className="chip-cyan !px-2 !py-0.5 !text-[9px]">+105 XP</span>
            </div>
            <p className="mt-2 font-display text-sm font-bold">Complexity Slayer</p>
            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full w-[68%] rounded-full bg-gradient-to-r from-cyan to-purple shadow-[0_0_12px_rgba(57,230,210,0.6)]" /></div>
            <p className="mt-1.5 text-[10px] text-muted">420 XP to level 9</p>
          </motion.div>

          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 5.6, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }} className="glass-strong absolute bottom-[8%] left-[-2%] w-[232px] rounded-2xl p-3.5 lg:left-[-8%]">
            <div className="flex items-center gap-2 text-[10px] font-semibold text-muted"><Terminal className="h-3.5 w-3.5 text-cyan" /> monster_mode.py</div>
            <pre className="mt-2 font-mono text-[11px] leading-relaxed text-[#C9D7E4]"><span className="text-purple">while</span> monster.grows:<br />&nbsp;&nbsp;monster.<span className="text-cyan">solve</span>(problem)<br />&nbsp;&nbsp;monster.<span className="text-cyan">evolve</span>()<span className="ml-0.5 inline-block h-3 w-1.5 animate-blink bg-lime align-middle" /></pre>
          </motion.div>

          <motion.div animate={{ y: [0, 9, 0] }} transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 1 }} className="glass-strong absolute bottom-[16%] right-[-1%] flex items-center gap-2.5 rounded-2xl px-3.5 py-3 lg:right-[-5%]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400"><Flame className="h-4 w-4" /></span>
            <div><p className="font-display text-lg font-bold leading-none">7</p><p className="mt-0.5 text-[10px] text-muted">day streak</p></div>
          </motion.div>

          <div className="glass absolute right-[12%] top-[48%] hidden rounded-xl px-3 py-2 font-mono text-[11px] text-lime shadow-glow-lime md:block">O(n) <span className="text-muted">→</span> O(log n)</div>
          <div className="glass absolute left-[14%] top-[52%] hidden rounded-xl px-3 py-2 font-mono text-[11px] text-purple shadow-glow-purple md:block">dp[i] = max(...)</div>
        </motion.div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-bg to-transparent" />
    </section>
  );
}

function Marquee() {
  const items = [...MARQUEE, ...MARQUEE];
  return (
    <div className="relative border-y border-white/[0.06] bg-white/[0.015] py-4">
      <div className="mask-fade-x flex overflow-hidden">
        <div className="flex min-w-max animate-marquee items-center gap-7 pr-7">
          {items.map((item, i) => (
            <span key={`${item}-${i}`} className="flex items-center gap-7 font-display text-[11px] font-bold uppercase tracking-[0.22em] text-muted/70">
              {item} <span className="text-lime/60">✦</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function WorldsSection({ user }: { user: any }) {
  const featured = [WORLD_META[0], WORLD_META[2], WORLD_META[4], WORLD_META[7], WORLD_META[10], WORLD_META[13]];
  const hrefFor = (slug: string) => (user ? `/worlds/${slug}` : `/register?next=/worlds/${slug}`);
  return (
    <section id="worlds" className="relative py-24 lg:py-32">
      <div className="mx-auto max-w-[1320px] px-5 lg:px-8">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="eyebrow">The DSA Universe</div>
            <h2 className="section-title mt-5">14 worlds. <span className="text-grad-lime">One evolution.</span></h2>
            <p className="section-sub">Every region has its own landscape, characters, missions and boss. Start in the forest, end in the arena — each world unlocks at a recommended level.</p>
          </div>
          <Link href={user ? '/worlds' : '/register'} className="btn-ghost shrink-0">View all 14 worlds <ArrowRight className="h-4 w-4" /></Link>
        </Reveal>

        <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((w, i) => (
            <StaggerItem key={w.slug} className={cn(i === 0 || i === 5 ? 'sm:col-span-2 lg:col-span-1' : '')}>
              <Link href={hrefFor(w.slug)} className="card card-hover group block overflow-hidden">
                <div className="relative h-[190px] overflow-hidden">
                  <WorldArt art={w.art} accent={w.accent} accent2={w.accent2} className="h-full w-full transition-transform duration-700 group-hover:scale-[1.05]" />
                  <div className="absolute left-4 top-4 flex items-center gap-2">
                    <span className="rounded-full border border-white/15 bg-black/45 px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider text-white/80 backdrop-blur">WORLD {w.chapter}</span>
                  </div>
                  <div className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-black/45 backdrop-blur" style={{ color: w.accent }}>
                    <Icon name={w.icon} className="h-5 w-5" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#10151D] to-transparent" />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-xl font-bold">{w.title}</h3>
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-muted"><Lock className="h-3 w-3" /> Lv {w.minLevel}+</span>
                  </div>
                  <p className="mt-1 text-[12px] font-semibold uppercase tracking-wider" style={{ color: w.accent }}>{w.subtitle}</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{w.description}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {w.tags.map((t) => <span key={t} className="chip !py-0.5 !text-[10px]">{t}</span>)}
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
                    <span className="text-xs text-muted">3 lessons · 3 challenges · 1 boss</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-lime opacity-0 transition group-hover:opacity-100">Enter <ChevronRight className="h-3.5 w-3.5" /></span>
                  </div>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {WORLD_META.map((w) => (
            <Link key={w.slug} href={hrefFor(w.slug)} title={w.title} className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.025] font-mono text-[10px] font-bold text-muted transition hover:-translate-y-0.5 hover:border-white/25 hover:text-frost" style={{ boxShadow: `inset 0 -2px 0 ${w.accent}55` }}>
              {w.chapter}
            </Link>
          ))}
          <span className="ml-2 text-xs text-muted">← every world on the map</span>
        </div>
      </div>
    </section>
  );
}

function JourneySection() {
  return (
    <section id="journey" className="relative overflow-hidden py-24 lg:py-32">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(57,230,210,0.06),transparent_65%)]" />
      <div className="mx-auto max-w-[1320px] px-5 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <div className="eyebrow">The Learning Journey</div>
          <h2 className="section-title mt-5">From “what is a variable?” to <span className="text-grad">“hire this monster.”</span></h2>
          <p className="section-sub mx-auto">A deliberate four-act progression. Each act builds on the last, with real problems and real execution at every step.</p>
        </Reveal>

        <div className="relative mt-16 grid gap-6 lg:grid-cols-4">
          <div className="absolute left-[12%] right-[12%] top-[46px] hidden h-px bg-gradient-to-r from-lime/50 via-cyan/50 to-purple/50 lg:block" />
          {JOURNEY.map((j, i) => (
            <Reveal key={j.step} delay={i * 0.08}>
              <div className="relative flex flex-col items-start">
                <div className="relative z-10 flex h-[92px] w-[92px] items-center justify-center rounded-3xl border border-white/10 bg-[#0B1017] shadow-card" style={{ boxShadow: `0 0 40px -12px ${j.accent}66` }}>
                  <span className="font-display text-2xl font-bold" style={{ color: j.accent }}>{j.step}</span>
                  <span className="absolute -right-1.5 -top-1.5 h-3 w-3 rounded-full" style={{ background: j.accent, boxShadow: `0 0 14px ${j.accent}` }} />
                </div>
                <h3 className="mt-6 font-display text-2xl font-bold">{j.title}</h3>
                <p className="mt-1 text-sm font-semibold" style={{ color: j.accent }}>{j.subtitle}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{j.body}</p>
                <ul className="mt-4 space-y-2">
                  {j.points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-[13px] text-[#B7C4D3]"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: j.accent }} /> {p}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section id="features" className="relative py-24 lg:py-32">
      <div className="mx-auto max-w-[1320px] px-5 lg:px-8">
        <Reveal className="max-w-2xl">
          <div className="eyebrow">Built different</div>
          <h2 className="section-title mt-5">Not another video course. <span className="text-grad-purple">A training ground.</span></h2>
          <p className="section-sub">Every feature is designed around one loop: understand it, try it, get honest feedback, do it faster next time.</p>
        </Reveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          {/* AI Mentor */}
          <Reveal className="lg:col-span-7">
            <div className="card card-hover relative h-full overflow-hidden p-6 sm:p-8">
              <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-cyan/[0.08] blur-3xl" />
              <div className="relative grid gap-6 sm:grid-cols-[1.1fr_0.9fr]">
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan/25 bg-cyan/10 text-cyan"><Bot className="h-5 w-5" /></div>
                  <h3 className="mt-5 font-display text-2xl font-bold">Byte, your AI mentor — in English & ಕನ್ನಡ</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">Progressive hints instead of spoilers. Paste code for a review, ask for a concept in Kannada, or run a mock interview that pushes you to explain your thinking out loud.</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="chip-cyan">Progressive hints</span><span className="chip-cyan">Code reviews</span><span className="chip-cyan">Mock interviews</span><span className="chip-cyan">Weak-area insights</span>
                  </div>
                </div>
                <div className="rounded-2xl border border-white/[0.08] bg-[#080C12]/90 p-4">
                  <div className="flex items-center gap-2 border-b border-white/[0.06] pb-3">
                    <Avatar size={30} />
                    <div><p className="text-xs font-bold leading-none">Byte</p><p className="mt-1 text-[9px] text-cyan">AI Mentor · online</p></div>
                  </div>
                  <div className="mt-3 space-y-2.5 text-[11.5px] leading-relaxed">
                    <div className="ml-auto w-fit max-w-[92%] rounded-2xl rounded-br-md bg-lime/15 px-3 py-2 text-[#E6FFC2]">Why does my sliding window give TLE? <span className="font-kn">ಸುಳಿವು ಕೊಡು</span></div>
                    <div className="max-w-[94%] rounded-2xl rounded-bl-md border border-white/[0.07] bg-white/[0.04] px-3 py-2 text-[#C7D4E2]">You recompute the window sum inside the loop. Update it in O(1): subtract the leaving element, add the entering one. What should the loop invariant be?</div>
                    <div className="ml-auto w-fit rounded-2xl rounded-br-md bg-lime/15 px-3 py-2 text-[#E6FFC2]">sum of [left, right] stays valid...</div>
                    <div className="flex items-center gap-1.5 pt-1 text-[10px] text-muted"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan" /> Byte is thinking about your next hint</div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Arena */}
          <Reveal delay={0.06} className="lg:col-span-5">
            <div className="card card-hover relative h-full overflow-hidden p-6 sm:p-8">
              <div className="absolute left-0 top-0 h-52 w-52 rounded-full bg-lime/[0.07] blur-3xl" />
              <div className="relative">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-lime/25 bg-lime/10 text-lime"><Code2 className="h-5 w-5" /></div>
                <h3 className="mt-5 font-display text-2xl font-bold">A real judge. Zero fake passes.</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">Monaco editor, five languages, sample runs and full hidden-test submissions with actual runtime and memory.</p>
                <div className="mt-5 rounded-2xl border border-white/[0.08] bg-[#080C12] p-3.5 font-mono text-[11px]">
                  <div className="flex items-center justify-between text-[10px] text-muted"><span>Python 3</span><span className="text-lime">Accepted · 5/5</span></div>
                  <pre className="mt-2.5 leading-relaxed text-[#C9D7E4]"><span className="text-purple">def</span> <span className="text-cyan">two_sum</span>(nums, target):<br />&nbsp;&nbsp;seen = {'{}'}<br />&nbsp;&nbsp;<span className="text-purple">for</span> i, x <span className="text-purple">in</span> enumerate(nums):<br />&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-purple">if</span> target - x <span className="text-purple">in</span> seen: <span className="text-purple">return</span> [seen[target-x], i]<br />&nbsp;&nbsp;&nbsp;&nbsp;seen[x] = i</pre>
                  <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-[10px]"><span className="text-cyan">24 ms</span><span className="text-purple">6.4 MB</span><span className="text-lime">O(n) time</span></div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Boss */}
          <Reveal delay={0.04} className="lg:col-span-4">
            <div className="card card-hover relative h-full overflow-hidden">
              <div className="relative h-44 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/the-null.webp" alt="The Null boss monster" className="h-full w-full object-cover object-[50%_28%] opacity-90" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#10151D] via-[#10151D]/20 to-transparent" />
                <span className="chip-danger absolute left-4 top-4">FINAL BOSS</span>
              </div>
              <div className="p-6 pt-2">
                <h3 className="font-display text-xl font-bold">Boss battles with teeth</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">Each world ends with a guardian that tests everything you just learned. Defeat it to earn bonus XP, a badge and the right to say “I was there.”</p>
                <div className="mt-4 flex items-center gap-2 text-xs text-muted"><Swords className="h-3.5 w-3.5 text-[#ff8da1]" /> 14 bosses · from Prime Warden to The Null</div>
              </div>
            </div>
          </Reveal>

          {/* Gamification */}
          <Reveal delay={0.08} className="lg:col-span-4">
            <div className="card card-hover relative h-full overflow-hidden p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-purple/25 bg-purple/10 text-purple"><Trophy className="h-5 w-5" /></div>
              <h3 className="mt-5 font-display text-xl font-bold">Progression that means something</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">XP, monster ranks, daily missions, weekly quests, achievements, a branching skill tree and a customization shop. Motivation without dark patterns — streaks pause, they never punish.</p>
              <div className="mt-5 grid grid-cols-3 gap-2">
                {[['Lv 8', 'Rank'], ['12', 'Badges'], ['19', 'Skills']].map(([v, l]) => (
                  <div key={l} className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 text-center"><p className="font-display text-lg font-bold text-purple">{v}</p><p className="mt-0.5 text-[10px] text-muted">{l}</p></div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Multiplayer */}
          <Reveal delay={0.1} className="lg:col-span-4">
            <div className="card card-hover relative h-full overflow-hidden p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber/25 bg-amber/10 text-amber"><Users className="h-5 w-5" /></div>
              <h3 className="mt-5 font-display text-xl font-bold">Race friends. Build teams.</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">Create a private room, share a code and race to solve the same problem. Team battles split players into A and B with a live scoreboard.</p>
              <div className="mt-5 space-y-2">
                {[['Ananya', 'A', '100', '#B6FF3B'], ['Rohan', 'A', '100', '#39E6D2'], ['Kavya', 'B', '0', '#A78BFA']].map(([n, t, s, c]) => (
                  <div key={n} className="flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-xs">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg font-mono text-[10px] font-bold" style={{ background: `${c}22`, color: c }}>{t}</span>
                    <span className="flex-1 font-semibold">{n}</span><span className="font-mono text-muted">{s} pts</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Mobile */}
          <Reveal delay={0.12} className="lg:col-span-4">
            <div className="card card-hover relative h-full overflow-hidden p-6">
              <div className="absolute bottom-0 right-0 h-40 w-40 rounded-full bg-lime/[0.07] blur-3xl" />
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.05] text-frost"><Smartphone className="h-5 w-5" /></div>
              <h3 className="mt-5 font-display text-xl font-bold">Your monster, in your pocket</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">The full web experience is responsive down to 360px, and the bundled Expo app shares the same NestJS API for lessons, leaderboards and profile progress.</p>
              <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime/10 text-lime"><Cpu className="h-5 w-5" /></span>
                <div className="text-xs"><p className="font-bold">One account. Web + mobile.</p><p className="mt-0.5 text-muted">React Native · Expo · shared API</p></div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function ShowcaseSection({ stats }: { stats: PublicStats }) {
  const top = stats.topLearners;
  const featured = top[0];
  const points = [
    { icon: LineChart, title: 'XP that reflects real work', body: 'Lessons, problems, bosses and achievements all feed one transparent progression curve.' },
    { icon: Brain, title: 'Weak areas surfaced early', body: 'The mentor studies your failed submissions by topic and tells you what to revisit before it costs you an interview.' },
    { icon: Layers, title: 'A map, not a menu', body: 'See exactly where you are, what is unlocked next, and which boss still stands between you and the next region.' },
    { icon: Gift, title: 'Rewards you can show off', body: 'Badges, titles and monster cosmetics are earned through progress and coins — never bought with real-money loot boxes.' },
  ];
  return (
    <section id="showcase" className="relative py-24 lg:py-32">
      <div className="mx-auto max-w-[1320px] px-5 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[0.86fr_1.14fr]">
          <Reveal>
            <div className="eyebrow">Learner dashboard</div>
            <h2 className="section-title mt-5">Progress you can <span className="text-grad-lime">feel.</span></h2>
            <p className="section-sub">A premium gaming dashboard that answers three questions in five seconds: Where am I? What do I do next? How far have I come?</p>
            <div className="mt-8 space-y-5">
              {points.map((p) => (
                <div key={p.title} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-lime"><p.icon className="h-[18px] w-[18px]" /></span>
                  <div><h3 className="text-sm font-bold">{p.title}</h3><p className="mt-1 text-[13px] leading-relaxed text-muted">{p.body}</p></div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="relative">
              <div className="absolute -inset-4 -z-10 rounded-[36px] bg-gradient-to-br from-lime/10 via-cyan/5 to-purple/10 blur-2xl" />
              <div className="glass-strong overflow-hidden rounded-[28px] border-white/10 p-4 shadow-2xl sm:p-6">
                {/* mock dashboard */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
                  <div className="flex items-center gap-3">
                    <Avatar config={featured?.avatarConfig} size={46} glow />
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted">Welcome back, monster</p>
                      <p className="font-display text-lg font-bold leading-tight">{featured?.name || 'Ananya Shetty'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="chip-lime"><Flame className="h-3 w-3" /> {featured?.streak ?? 14} day streak</span>
                    <span className="chip-cyan hidden sm:inline-flex"><Star className="h-3 w-3" /> {featured?.rankName || 'Monster Ascendant'}</span>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {[
                    ['Current level', `Lv ${featured?.level ?? 13}`, featured?.rankName || 'Monster Ascendant', '#B6FF3B'],
                    ['Total XP', formatNumber(featured?.xp ?? 7350), '+1,620 this week', '#39E6D2'],
                    ['Problems solved', '28', '74% acceptance', '#A78BFA'],
                  ].map(([label, value, sub, color]) => (
                    <div key={label} className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">{label}</p>
                      <p className="mt-1.5 font-display text-2xl font-bold" style={{ color }}>{value}</p>
                      <p className="mt-1 text-[11px] text-muted">{sub}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-[1.25fr_0.75fr]">
                  <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                    <div className="flex items-center justify-between"><p className="text-xs font-bold">XP this week</p><span className="text-[10px] text-lime">+1,620 XP</span></div>
                    <svg viewBox="0 0 320 110" className="mt-3 h-[110px] w-full" aria-hidden>
                      <defs>
                        <linearGradient id="showcase-area" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#B6FF3B" stopOpacity="0.35" /><stop offset="1" stopColor="#B6FF3B" stopOpacity="0" /></linearGradient>
                      </defs>
                      {[20, 45, 70, 95].map((y) => <line key={y} x1="0" y1={y} x2="320" y2={y} stroke="rgba(255,255,255,0.05)" />)}
                      <path d="M0 92 C30 84 42 70 68 74 C96 78 106 52 136 56 C168 60 178 40 208 44 C238 48 250 24 280 28 C298 30 308 16 320 12 L320 110 L0 110Z" fill="url(#showcase-area)" />
                      <path d="M0 92 C30 84 42 70 68 74 C96 78 106 52 136 56 C168 60 178 40 208 44 C238 48 250 24 280 28 C298 30 308 16 320 12" fill="none" stroke="#B6FF3B" strokeWidth="2.5" strokeLinecap="round" />
                      {[[68, 74], [136, 56], [208, 44], [280, 28], [320, 12]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="#07090D" stroke="#B6FF3B" strokeWidth="2" />)}
                    </svg>
                    <div className="mt-1 flex justify-between text-[9px] text-muted/70"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
                  </div>
                  <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                    <div className="flex items-center justify-between"><p className="text-xs font-bold">Continue learning</p><span className="chip-cyan !px-2 !py-0.5 !text-[9px]">IN PROGRESS</span></div>
                    <div className="mt-3 overflow-hidden rounded-xl"><WorldArt art="desert" accent="#FF9F43" accent2="#B6FF3B" className="h-[76px] w-full" /></div>
                    <p className="mt-3 text-xs font-bold">Sorting Desert · Lesson 3</p>
                    <p className="mt-0.5 text-[11px] text-muted">Binary Search on Answers</p>
                    <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full w-[64%] rounded-full bg-gradient-to-r from-amber to-lime" /></div>
                    <div className="mt-2 flex items-center justify-between text-[10px] text-muted"><span>64% complete</span><span>12 min</span></div>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                    <div className="flex items-center justify-between"><p className="text-xs font-bold">Daily missions</p><span className="text-[10px] text-muted">2 of 3 active</span></div>
                    <div className="mt-3 space-y-3">
                      {[['Solve 2 problems', 1, 2, '#B6FF3B'], ['Complete 1 lesson', 0, 1, '#39E6D2'], ['Earn 150 XP', 120, 150, '#A78BFA']].map(([label, val, max, color]) => (
                        <div key={label as string}>
                          <div className="mb-1 flex justify-between text-[11px]"><span className="text-[#C4D0DD]">{label}</span><span className="font-mono text-muted">{val}/{max}</span></div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full" style={{ width: `${(Number(val) / Number(max)) * 100}%`, background: color as string }} /></div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                    <div className="flex items-center justify-between"><p className="text-xs font-bold">Global leaderboard</p><Trophy className="h-3.5 w-3.5 text-amber" /></div>
                    <div className="mt-3 space-y-2.5">
                      {(top.length ? top : [{ rank: 1, name: 'Ananya Shetty', college: 'BMS College of Engineering', xp: 7350, level: 13, avatarConfig: {}, rankName: 'Monster Ascendant', id: '1', username: 'ananya', streak: 14 }, { rank: 2, name: 'Rohan Mehta', college: 'IIT Bombay', xp: 6890, level: 13, avatarConfig: {}, rankName: 'Monster Ascendant', id: '2', username: 'rohan', streak: 9 }, { rank: 3, name: 'Kavya Nair', college: 'NIT Surathkal', xp: 5620, level: 12, avatarConfig: {}, rankName: 'Monster Ascendant', id: '3', username: 'kavya', streak: 5 }]).map((u) => (
                        <div key={u.id} className="flex items-center gap-2.5">
                          <span className={cn('flex h-6 w-6 items-center justify-center rounded-lg font-mono text-[10px] font-bold', u.rank === 1 ? 'bg-amber/20 text-amber' : 'bg-white/[0.06] text-muted')}>{u.rank}</span>
                          <Avatar config={u.avatarConfig} size={26} ring={false} />
                          <div className="min-w-0 flex-1"><p className="truncate text-[11.5px] font-semibold">{u.name}</p><p className="truncate text-[9.5px] text-muted">{u.college}</p></div>
                          <span className="font-mono text-[10.5px] font-semibold text-lime">{formatNumber(u.xp)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-strong absolute -right-2 -top-4 hidden items-center gap-2 rounded-2xl px-3.5 py-2.5 shadow-glow-cyan sm:flex lg:-right-5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan/15 text-cyan"><Sparkles className="h-3.5 w-3.5" /></span>
                <div><p className="text-[10px] font-bold">Achievement unlocked</p><p className="text-[9px] text-muted">Giant Slayer · +50 XP</p></div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function PricingSection() {
  const [annual, setAnnual] = useState(true);
  return (
    <section id="pricing" className="relative py-24 lg:py-32">
      <div className="mx-auto max-w-[1320px] px-5 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <div className="eyebrow">Pricing</div>
          <h2 className="section-title mt-5">Start free. <span className="text-grad-lime">Go Pro when you are ready.</span></h2>
          <p className="section-sub mx-auto">Season 01 is in early access: every Pro feature is unlocked free for our first cohort of monsters. No card required.</p>
          <div className="mt-7 inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.035] p-1">
            <button onClick={() => setAnnual(false)} className={cn('rounded-full px-4 py-2 text-xs font-bold transition', !annual ? 'bg-lime text-[#07090D]' : 'text-muted hover:text-frost')}>Monthly</button>
            <button onClick={() => setAnnual(true)} className={cn('rounded-full px-4 py-2 text-xs font-bold transition', annual ? 'bg-lime text-[#07090D]' : 'text-muted hover:text-frost')}>Yearly <span className={cn('ml-1 rounded-full px-1.5 py-0.5 text-[9px]', annual ? 'bg-[#07090D]/15' : 'bg-lime/15 text-lime')}>−20%</span></button>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {PLANS.map((plan, i) => {
            const price = annual ? plan.yearly : plan.monthly;
            return (
              <Reveal key={plan.name} delay={i * 0.07}>
                <div className={cn('card relative flex h-full flex-col p-6 sm:p-7', plan.highlight && 'border-lime/35 bg-gradient-to-b from-lime/[0.09] via-[#10151D] to-[#10151D] shadow-glow-lime')}>
                  {plan.highlight && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-lime px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#07090D]">Most popular</span>}
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-bold">{plan.name}</h3>
                    {plan.highlight ? <Sparkles className="h-5 w-5 text-lime" /> : <ShieldCheck className="h-5 w-5 text-muted" />}
                  </div>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-muted">{plan.tag}</p>
                  <div className="mt-6 flex items-end gap-1.5">
                    <span className="font-display text-5xl font-bold tracking-tight">₹{price}</span>
                    <span className="pb-1.5 text-xs text-muted">{price === 0 ? 'forever' : plan.name === 'Campus' ? '/seat/mo' : '/month'}</span>
                  </div>
                  {price > 0 && <p className="mt-1.5 text-[11px] text-muted">{annual ? 'billed yearly' : 'billed monthly'} · early access waives this fee</p>}
                  <div className="divider my-6" />
                  <ul className="flex-1 space-y-3">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-[13px] text-[#C4D0DD]">
                        <span className={cn('mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full', plan.highlight ? 'bg-lime/20 text-lime' : 'bg-white/10 text-muted')}><Check className="h-2.5 w-2.5" /></span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link href={`/register?plan=${plan.name.toLowerCase().replace(' ', '-')}`} className={cn('mt-7 w-full', plan.highlight ? 'btn-primary' : 'btn-ghost')}>
                    {plan.cta} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-6 text-center text-xs text-muted">All plans include the same core curriculum. Prices shown are planned public pricing in INR; no payment is collected during Season 01 early access.</p>
      </div>
    </section>
  );
}

function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="relative py-24 lg:py-32">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-5 lg:grid-cols-[0.7fr_1.3fr] lg:px-8">
        <Reveal>
          <div className="eyebrow">FAQ</div>
          <h2 className="section-title mt-5">Questions, <span className="text-grad-lime">answered.</span></h2>
          <p className="section-sub">Everything you might want to know before you press Start. Still curious? Create a free account and explore — it takes ten seconds.</p>
          <div className="card mt-8 flex items-start gap-3 p-5">
            <Quote className="h-5 w-5 shrink-0 text-lime" />
            <div>
              <p className="text-sm leading-relaxed text-[#C4D0DD]">“I stopped watching tutorials and started solving. The boss fights are weirdly addictive.”</p>
              <p className="mt-3 text-xs font-semibold text-frost">— Meera Iyer <span className="font-normal text-muted">· PES University</span></p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="space-y-3">
            {FAQS.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={f.q} className={cn('overflow-hidden rounded-2xl border transition', isOpen ? 'border-lime/25 bg-lime/[0.04]' : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15')}>
                  <button onClick={() => setOpen(isOpen ? null : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left" aria-expanded={isOpen}>
                    <span className="text-[14px] font-bold sm:text-[15px]">{f.q}</span>
                    <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition', isOpen ? 'border-lime/40 bg-lime/15 text-lime' : 'border-white/10 text-muted')}>
                      {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                        <p className="px-5 pb-5 text-[13.5px] leading-relaxed text-muted">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function FinalCta({ user }: { user: any }) {
  return (
    <section className="relative py-16 lg:py-24">
      <div className="mx-auto max-w-[1320px] px-5 lg:px-8">
        <Reveal>
          <div className="noise relative overflow-hidden rounded-[32px] border border-white/10 bg-[#0B0F16] px-6 py-12 sm:px-12 lg:px-16 lg:py-16">
            <div className="absolute inset-0 grid-bg opacity-30" />
            <div className="absolute -left-20 top-0 h-[420px] w-[420px] rounded-full bg-purple/20 blur-[110px]" />
            <div className="absolute -right-10 bottom-0 h-[420px] w-[420px] rounded-full bg-cyan/15 blur-[110px]" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/the-null.webp" alt="The Null" className="pointer-events-none absolute -right-6 bottom-0 hidden h-[125%] max-h-[520px] w-auto object-contain opacity-70 mix-blend-lighten lg:block" style={{ WebkitMaskImage: 'linear-gradient(to top, #000 55%, transparent 100%)', maskImage: 'linear-gradient(to top, #000 55%, transparent 100%)' }} />
            <div className="relative max-w-2xl">
              <span className="chip-danger"><Swords className="h-3 w-3" /> FINAL BOSS · THE NULL</span>
              <h2 className="mt-5 font-display text-4xl font-bold leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl">The Null is waiting.<br /><span className="text-grad">Are you ready?</span></h2>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-muted">Every world you clear, every bug you squash and every boss you defeat is a step toward the monster you are becoming. Your first rune is one click away.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href={user ? '/dashboard' : '/register'} className="btn-primary btn-lg group">{user ? 'Continue your journey' : 'Start your journey — it’s free'} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
                <a href="#worlds" className="btn-ghost btn-lg">See the worlds</a>
              </div>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-lime" /> 10-second signup</span>
                <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-lime" /> English + ಕನ್ನಡ</span>
                <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-lime" /> Real judge, real feedback</span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-[#06080C]">
      <div className="mx-auto max-w-[1320px] px-5 py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">Become the Monster of Problem Solving. A premium learning universe for programming and DSA — built with Next.js, NestJS, PostgreSQL and a real code judge.</p>
            <div className="mt-5 flex items-center gap-2">
              <span className="chip"><span className="h-1.5 w-1.5 rounded-full bg-lime" /> Season 01 live</span>
              <span className="chip">English + ಕನ್ನಡ</span>
            </div>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-frost">Learn</p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li><a href="#worlds" className="transition hover:text-lime">DSA Worlds</a></li>
              <li><a href="#journey" className="transition hover:text-lime">Learning Journey</a></li>
              <li><a href="#features" className="transition hover:text-lime">Features</a></li>
              <li><a href="#pricing" className="transition hover:text-lime">Pricing</a></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-frost">Platform</p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li><Link href="/login" className="transition hover:text-lime">Student sign in</Link></li>
              <li><Link href="/register" className="transition hover:text-lime">Create account</Link></li>
              <li><Link href="/arena" className="transition hover:text-lime">Coding Arena</Link></li>
              <li><Link href="/leaderboard" className="transition hover:text-lime">Leaderboard</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-frost">Built with</p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>Next.js · React · TypeScript</li>
              <li>NestJS · PostgreSQL · Prisma</li>
              <li>Redis · Socket.IO · Monaco</li>
              <li>Expo React Native</li>
            </ul>
          </div>
        </div>
        <div className="divider my-8" />
        <div className="flex flex-col items-center justify-between gap-3 text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} DSA MONSTER. Built for learners who want to build things.</p>
          <p className="flex items-center gap-1.5">Forged in neon <Zap className="h-3.5 w-3.5 text-lime" /> for future problem solvers.</p>
        </div>
      </div>
    </footer>
  );
}

export function LandingPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<PublicStats>({ students: 0, problems: 42, lessons: 42, worlds: 14, acceptedSubmissions: 0, topLearners: [] });

  useEffect(() => {
    let alive = true;
    get<PublicStats>('/gamification/public-stats')
      .then((data) => { if (alive) setStats(data); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  return (
    <div className="relative overflow-x-hidden">
      <NavBar user={user} />
      <Hero user={user} stats={stats} />
      <Marquee />
      <WorldsSection user={user} />
      <JourneySection />
      <FeaturesSection />
      <ShowcaseSection stats={stats} />
      <PricingSection />
      <FaqSection />
      <FinalCta user={user} />
      <Footer />
    </div>
  );
}
