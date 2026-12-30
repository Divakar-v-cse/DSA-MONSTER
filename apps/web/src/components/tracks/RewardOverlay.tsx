'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Clock, Flame, Lock, LockOpen, Medal, Route, Sparkles, Star, Trophy, X, Zap } from 'lucide-react';
import { MonsterMark } from '@/components/Logo';
import { Progress } from '@/components/ui';
import { cn, formatNumber } from '@/lib/utils';
import type { RewardPayload, UiLang } from '@/lib/tracks';

function useCountUp(target: number, duration = 1100) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

const COLORS = ['#B44CFF', '#3D8BFF', '#C084FC', '#FFC24D', '#EDF5F7'];

export function RewardOverlay({
  payload,
  uiLang,
  onClose,
  onStartNext,
  onRoadmap,
}: {
  payload: RewardPayload;
  uiLang: UiLang;
  onClose: () => void;
  onStartNext: (slug: string) => void;
  onRoadmap: () => void;
}) {
  const { topic, reward, language } = payload;
  const kn = uiLang === 'kn';
  const accent = language.color;
  const xp = useCountUp(reward.xp);
  const ep = useCountUp(reward.evolutionPoints, 900);
  const pct = useCountUp(reward.percent, 1300);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setUnlocked(true), 900);
    return () => clearTimeout(t);
  }, []);

  // Deterministic confetti pieces so every render is stable.
  const pieces = useMemo(
    () =>
      Array.from({ length: 34 }).map((_, i) => ({
        left: (i * 37) % 100,
        delay: ((i * 13) % 20) / 10,
        duration: 3.2 + ((i * 7) % 22) / 10,
        size: 5 + (i % 4) * 2,
        color: COLORS[i % COLORS.length],
        rotate: (i * 47) % 360,
        round: i % 3 === 0,
      })),
    [],
  );

  return (
    <div className="fixed inset-0 z-[90] overflow-y-auto bg-[#03050A]/93 backdrop-blur-md">
      {/* Confetti */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {pieces.map((p, i) => (
          <motion.span
            key={i}
            className="absolute top-[-6%]"
            style={{ left: `${p.left}%`, width: p.size, height: p.round ? p.size : p.size * 2.4, background: p.color, borderRadius: p.round ? '999px' : '2px' }}
            initial={{ y: '-10vh', opacity: 0, rotate: 0 }}
            animate={{ y: '115vh', opacity: [0, 1, 1, 0.7], rotate: p.rotate + 360 }}
            transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
          />
        ))}
        <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime/[0.08] blur-[110px]" />
      </div>

      <div className="relative flex min-h-full items-center justify-center p-4 py-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 210, damping: 22 }}
          className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-lime/25 bg-gradient-to-b from-[#101B15] via-[#0B1117] to-[#070A0F] p-6 text-center shadow-[0_0_90px_rgba(180,76,255,0.16)] sm:p-8"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-56" style={{ background: 'radial-gradient(70% 100% at 50% 0%, rgba(180,76,255,0.18), transparent 70%)' }} />
          <button type="button" onClick={onClose} className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-muted transition hover:text-frost" aria-label="Close reward screen">
            <X className="h-4 w-4" />
          </button>

          <div className="relative">
            <span className="chip-lime"><Sparkles className="h-3 w-3" /> {kn ? 'ವಿಷಯ ಪೂರ್ಣಗೊಂಡಿದೆ' : 'TOPIC COMPLETE'} · #{topic.order}</span>

            {/* Evolving monster */}
            <div className="relative mx-auto mt-5 flex h-32 w-32 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-lime/15" />
              <span className="absolute inset-1 animate-spin rounded-full border border-dashed border-lime/30 [animation-duration:14s]" />
              <span className="absolute inset-3 rounded-full bg-gradient-to-br from-lime/25 via-cyan/10 to-transparent blur-md" />
              <motion.div initial={{ scale: 0.4, rotate: -18 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.15, type: 'spring', stiffness: 200, damping: 12 }}>
                <MonsterMark size={84} className="animate-float drop-shadow-[0_0_26px_rgba(180,76,255,0.55)]" />
              </motion.div>
              <motion.span initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5, type: 'spring', stiffness: 300 }} className="absolute -right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full border border-lime/50 bg-[#0B1410] text-lime">
                <Star className="h-4 w-4" />
              </motion.span>
            </div>

            <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-[40px]">
              <span className="block text-grad-lime">🔥 AMAZING!</span>
              <span className="mt-1 block text-frost">{kn ? `ನೀವು ${topic.titleKn || topic.title} ಗೆದ್ದಿರಿ!` : `You conquered ${topic.title}!`}</span>
            </h2>
            <p className={cn('mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#C4D0DD]', kn && 'font-kn')}>
              {kn ? reward.motivation.subKn : reward.motivation.subEn}
            </p>
            {kn && <p className="mt-1 text-xs text-muted">{reward.motivation.subEn}</p>}

            {/* Rewards */}
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="rounded-2xl border border-lime/25 bg-lime/[0.07] p-4">
                <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-lime"><Zap className="h-3.5 w-3.5" /> XP gained</div>
                <p className="mt-1 font-display text-3xl font-extrabold text-lime">+{xp}</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="rounded-2xl border border-purple/25 bg-purple/[0.07] p-4">
                <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-purple"><Sparkles className="h-3.5 w-3.5" /> Evolution points</div>
                <p className="mt-1 font-display text-3xl font-extrabold text-purple">+{ep}</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="rounded-2xl border border-cyan/25 bg-cyan/[0.07] p-4">
                <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cyan"><Route className="h-3.5 w-3.5" /> Course progress</div>
                <p className="mt-1 font-display text-3xl font-extrabold text-cyan">{pct}%</p>
                <div className="mt-2"><Progress value={reward.percent} color="#3D8BFF" height={5} /></div>
              </motion.div>
            </div>

            {/* Badge */}
            <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.55, type: 'spring', stiffness: 220, damping: 18 }} className="mt-4 flex flex-col items-center gap-3 rounded-2xl border border-amber/25 bg-gradient-to-r from-amber/[0.10] via-amber/[0.04] to-transparent p-4 text-left sm:flex-row">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber/40 bg-gradient-to-br from-amber/30 to-amber/5 text-amber shadow-[0_0_28px_rgba(255,194,77,0.2)]">
                <Medal className="h-7 w-7" />
              </span>
              <div className="min-w-0 flex-1 text-center sm:text-left">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber">{kn ? 'ಹೊಸ ಬ್ಯಾಡ್ಜ್ ಅನ್‌ಲಾಕ್' : 'New badge unlocked'}</p>
                <p className="mt-0.5 font-display text-lg font-bold leading-tight text-frost">{topic.title} Conqueror</p>
                <p className="mt-0.5 truncate font-mono text-[10px] text-muted">{reward.badgeKey}</p>
              </div>
              <div className="flex shrink-0 flex-col items-center gap-1">
                <span className="chip-amber !px-2.5 !py-1 !text-[10px]"><Trophy className="h-3 w-3" /> {reward.completedTopics}/{reward.totalTopics} topics</span>
                {reward.leveledUp && <span className="chip-lime !px-2.5 !py-1 !text-[10px]"><Flame className="h-3 w-3" /> {kn ? 'ಲೆವೆಲ್ ಅಪ್' : 'LEVEL UP'} · Lv {reward.level}</span>}
              </div>
            </motion.div>

            {/* Next unlock */}
            <div className="mt-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
              {reward.nextTopic ? (
                <>
                  <div className="flex items-center justify-center gap-3">
                    <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
                      <AnimatePresence mode="wait">
                        {!unlocked ? (
                          <motion.span key="locked" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5, rotate: -20 }}>
                            <Lock className="h-5 w-5 text-muted" />
                          </motion.span>
                        ) : (
                          <motion.span key="open" initial={{ opacity: 0, scale: 0.5, rotate: 20 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 14 }} className="text-lime">
                            <LockOpen className="h-5 w-5" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                      {unlocked && <span className="absolute -inset-1 -z-10 animate-ping rounded-2xl bg-lime/20" />}
                    </div>
                    <div className="text-left">
                      <p className={cn('text-[10px] font-bold uppercase tracking-[0.18em]', unlocked ? 'text-lime' : 'text-muted')}>
                        {unlocked ? (kn ? 'ಮುಂದಿನ ವಿಷಯ ಅನ್‌ಲಾಕ್ ಆಗಿದೆ!' : 'Next topic unlocked!') : (kn ? 'ಅನ್‌ಲಾಕ್ ಆಗುತ್ತಿದೆ…' : 'Unlocking next topic…')}
                      </p>
                      <p className="font-display text-lg font-bold leading-tight text-frost">{reward.nextTopic.title}</p>
                      <p className="mt-0.5 inline-flex items-center gap-2 text-[11px] text-muted">
                        <span className="font-mono">TOPIC {String(reward.nextTopic.order).padStart(2, '0')}</span>
                        <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {reward.nextTopic.minutes} min</span>
                        <span className="inline-flex items-center gap-1 text-lime/80"><Zap className="h-3 w-3" /> +{reward.nextTopic.xpReward} XP</span>
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <button type="button" onClick={() => onStartNext(reward.nextTopic!.slug)} disabled={!unlocked} className="btn-primary flex-1 justify-center">
                      {kn ? 'ಮುಂದಿನ ವಿಷಯ ಪ್ರಾರಂಭಿಸಿ' : 'Start next topic'} <ArrowRight className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={onRoadmap} className="btn-ghost justify-center">
                      <Route className="h-4 w-4" /> {kn ? 'ರೋಡ್‌ಮ್ಯಾಪ್‌ಗೆ ಹಿಂತಿರುಗಿ' : 'Back to roadmap'}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-center gap-2 text-amber"><Trophy className="h-5 w-5" /><span className="text-[11px] font-bold uppercase tracking-[0.18em]">{kn ? 'ಸಂಪೂರ್ಣ ಟ್ರ್ಯಾಕ್ ಪೂರ್ಣ!' : 'ENTIRE TRACK COMPLETED!'}</span></div>
                  <p className="mt-1.5 text-sm text-muted">{kn ? `ನೀವು ${language.name} ಟ್ರ್ಯಾಕ್‌ನ ಎಲ್ಲಾ ವಿಷಯಗಳನ್ನು ಗೆದ್ದಿರಿ!` : `You conquered every topic in the ${language.name} track. Legendary.`}</p>
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <button type="button" onClick={onRoadmap} className="btn-primary flex-1 justify-center"><Route className="h-4 w-4" /> {kn ? 'ರೋಡ್‌ಮ್ಯಾಪ್ ನೋಡಿ' : 'View your roadmap'}</button>
                  </div>
                </>
              )}
              <p className="mt-3 inline-flex items-center gap-1.5 text-[10px] text-muted/70"><Check className="h-3 w-3 text-lime" /> {kn ? 'ಪ್ರಗತಿ ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಉಳಿದಿದೆ' : 'Progress saved to your account'} · {formatNumber(reward.totalXp)} XP · Lv {reward.level} · {reward.rank}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
