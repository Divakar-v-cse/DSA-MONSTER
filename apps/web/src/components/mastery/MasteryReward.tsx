'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Award, CheckCircle2, Clock, GraduationCap, Sparkles, Star, Trophy, X, Zap } from 'lucide-react';
import { Icon } from '@/components/Icon';
import { Progress } from '@/components/ui';
import type { TopicReward } from '@/lib/mastery';

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  left: `${6 + ((i * 37) % 88)}%`,
  delay: (i % 6) * 0.09,
  color: ['#B44CFF', '#5CE1E6', '#FFD43B', '#C084FC'][i % 4],
  size: 5 + (i % 4) * 2,
}));

/** Topic completion celebration: XP, evolution points, badge, skills gained, progress and next unlock. */
export function MasteryReward({ reward, onClose, onNext, onExam }: { reward: TopicReward | null; onClose: () => void; onNext?: () => void; onExam?: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <AnimatePresence>
      {reward && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-label="Topic complete">
          <motion.div initial={{ scale: 0.92, y: 24, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ type: 'spring', damping: 22, stiffness: 240 }} className="relative my-auto w-full max-w-2xl">
            {/* particles */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
              {PARTICLES.map((p, i) => (
                <motion.span
                  key={i}
                  initial={{ y: -40, opacity: 0, rotate: 0 }}
                  animate={{ y: ['-10%', '560%'], opacity: [0, 1, 1, 0], rotate: 360 }}
                  transition={{ duration: 2.8 + (i % 5) * 0.35, delay: p.delay, repeat: Infinity, ease: 'easeIn' }}
                  className="absolute block rounded-sm"
                  style={{ left: p.left, top: 0, width: p.size, height: p.size, background: p.color }}
                />
              ))}
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-lime/25 bg-gradient-to-b from-[#141C12] via-[#0C1114] to-[#080B10] p-6 shadow-[0_30px_120px_-20px_rgba(180,76,255,0.35)] sm:p-8">
              <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-lime/20 blur-3xl" />
              <button type="button" onClick={onClose} className="absolute right-4 top-4 rounded-lg p-1.5 text-muted transition hover:bg-white/5 hover:text-frost" aria-label="Close reward"><X className="h-5 w-5" /></button>

              <div className="relative flex flex-col items-center text-center">
                <motion.span initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.15, type: 'spring', stiffness: 260, damping: 14 }} className="flex h-24 w-24 items-center justify-center rounded-[28px] border text-[#07090D]" style={{ background: `linear-gradient(135deg, ${reward.level.color}, ${reward.level.color2})`, borderColor: `${reward.level.color}66` }}>
                  <Icon name={reward.level.icon} className="h-12 w-12" />
                </motion.span>
                <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-lime">Topic complete</p>
                <h2 className="mt-1.5 font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{reward.topic.title}</h2>
                <p className="mt-1 text-sm text-muted">{reward.topic.titleKn}</p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <span className="chip border-lime/35 text-lime"><Zap className="h-3.5 w-3.5" /> +{reward.xpAwarded} XP</span>
                  <span className="chip border-cyan/35 text-cyan"><Star className="h-3.5 w-3.5" /> +{reward.evolutionPoints} EP</span>
                  <span className="chip border-amber-400/35 text-amber-300"><Award className="h-3.5 w-3.5" /> {reward.masteryScore}% mastery</span>
                  {reward.user.leveledUp && <span className="chip border-purple/40 text-purple"><Sparkles className="h-3.5 w-3.5" /> Level up! → Lv {reward.user.level}</span>}
                </div>

                {reward.skills.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
                    <span className="text-[11px] uppercase tracking-wider text-muted">Skills gained</span>
                    {reward.skills.slice(0, 8).map((s) => (
                      <span key={s} className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-frost/80">{s}</span>
                    ))}
                  </div>
                )}

                {/* evolution */}
                <div className="mt-6 w-full rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-2 font-medium"><Trophy className="h-4 w-4 text-lime" /> {reward.level.title}</span>
                    <span className="text-muted">{reward.completedTopicsInLevel}/{reward.totalTopicsInLevel} topics · {reward.percentInLevel}%</span>
                  </div>
                  <Progress value={reward.percentInLevel} className="mt-2.5" />
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
                    <span className="flex items-center gap-1.5"><GraduationCap className="h-3.5 w-3.5 text-cyan" /> Monster evolution: <span className="font-medium text-frost/85">{reward.level.evolutionStage}</span></span>
                    <span className="ml-auto flex items-center gap-1.5"><Zap className="h-3.5 w-3.5 text-lime" /> {reward.user.xp.toLocaleString()} XP total</span>
                  </div>
                </div>

                {reward.user.unlockedAchievements?.length > 0 && (
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-amber-300"><Award className="h-3.5 w-3.5" /> Achievement unlocked: {reward.user.unlockedAchievements.map((a: any) => a.title || a.name).join(', ')}</p>
                )}

                {reward.examUnlocked ? (
                  <div className="mt-6 w-full">
                    <div className="mb-3 flex items-center justify-center gap-2 text-sm text-lime"><CheckCircle2 className="h-4 w-4" /> {reward.message}</div>
                    <button type="button" onClick={onExam} className="btn-primary btn-lg w-full justify-center">
                      <Trophy className="h-4 w-4" /> Take the {reward.level.title} final exam <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                ) : reward.nextTopic ? (
                  <div className="mt-6 w-full">
                    <div className="rounded-2xl border border-lime/20 bg-lime/[0.05] p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-lime">Next unlocked</p>
                      <p className="mt-1 font-display text-lg font-bold">Topic {reward.nextTopic.order} · {reward.nextTopic.title}</p>
                      <p className="text-xs text-muted">{reward.nextTopic.titleKn}</p>
                    </div>
                    <button type="button" onClick={onNext} className="btn-primary btn-lg mt-3 w-full justify-center">
                      Start next topic <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={onClose} className="btn-primary btn-lg mt-6 w-full justify-center">Back to the roadmap</button>
                )}
                <button type="button" onClick={onClose} className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted transition hover:text-frost"><Clock className="h-3.5 w-3.5" /> Stay on this topic</button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
