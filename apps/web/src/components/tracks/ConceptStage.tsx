'use client';

import { motion } from 'framer-motion';
import { AlertTriangle, ArrowRight, BookOpen, Check, CheckCircle2, Globe2, Lightbulb, Loader2, Target, Workflow } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TopicPayload, UiLang } from '@/lib/tracks';

export function ConceptStage({
  topic,
  uiLang,
  done,
  busy,
  onComplete,
  onNext,
}: {
  topic: TopicPayload['topic'];
  uiLang: UiLang;
  done: boolean;
  busy: boolean;
  onComplete: () => void;
  onNext: () => void;
}) {
  const concept = topic.content.concept;
  const side = uiLang === 'kn' ? concept.kn : concept.en;
  const kn = uiLang === 'kn';
  const accent = '#3D8BFF';

  const blocks = [
    { icon: BookOpen, title: kn ? 'ಇದು ಏನು?' : 'What is this topic?', text: side.what, color: '#3D8BFF' },
    { icon: Target, title: kn ? 'ಇದು ಏಕೆ ಬೇಕು?' : 'Why do we need it?', text: side.why, color: '#B44CFF' },
    { icon: Globe2, title: kn ? 'ನಿಜ ಜೀವನದಲ್ಲಿ ಎಲ್ಲಿ ಬಳಕೆ?' : 'Where is it used in real life?', text: side.real, color: '#C084FC' },
    { icon: Workflow, title: kn ? 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ?' : 'How does it work?', text: side.how, color: '#FFC24D' },
  ];

  return (
    <div className="space-y-4">
      <div className="card relative overflow-hidden p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl" style={{ background: `${accent}18` }} />
        <div className="relative flex flex-wrap items-center gap-2">
          <span className="chip-cyan"><BookOpen className="h-3 w-3" /> Stage 1 · {kn ? 'ಪರಿಕಲ್ಪನೆ' : 'Concept explanation'}</span>
          <span className="chip !border-white/10 !bg-white/[0.03] !text-muted"><Lightbulb className="h-3 w-3" /> {kn ? 'ಸಂಪೂರ್ಣ ಆರಂಭಿಕ ಹಂತ' : 'From absolute beginner level'}</span>
        </div>
        <h2 className={cn('relative mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl', kn && 'font-kn')}>
          {kn ? topic.titleKn : topic.title}
        </h2>
        <p className={cn('relative mt-2 max-w-3xl text-sm leading-relaxed text-[#C4D0DD] sm:text-[15px]', kn && 'font-kn')}>
          {kn ? topic.summaryKn : topic.summary}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {blocks.map((b, i) => (
          <motion.div
            key={b.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="card p-5"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: `${b.color}18`, color: b.color }}>
                <b.icon className="h-5 w-5" />
              </span>
              <h3 className={cn('font-display text-lg font-bold tracking-tight', kn && 'font-kn')}>{b.title}</h3>
            </div>
            <p className={cn('mt-3 whitespace-pre-line text-sm leading-relaxed text-[#C4D0DD]', kn && 'font-kn')}>{b.text}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card border-lime/15 p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime/15 text-lime"><CheckCircle2 className="h-5 w-5" /></span>
            <h3 className={cn('font-display text-lg font-bold tracking-tight', kn && 'font-kn')}>{kn ? 'ಮುಖ್ಯ ನಿಯಮಗಳು' : 'Important rules'}</h3>
          </div>
          <ul className="mt-4 space-y-2.5">
            {(side.rules || []).map((rule, i) => (
              <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-[#C4D0DD]">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-lime" />
                <span className={cn(kn && 'font-kn')}>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card border-amber/15 p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber/15 text-amber"><AlertTriangle className="h-5 w-5" /></span>
            <h3 className={cn('font-display text-lg font-bold tracking-tight', kn && 'font-kn')}>{kn ? 'ಸಾಮಾನ್ಯ ತಪ್ಪುಗಳು' : 'Common mistakes'}</h3>
          </div>
          <ul className="mt-4 space-y-2.5">
            {(side.mistakes || []).map((m, i) => (
              <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-[#C4D0DD]">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
                <span className={cn(kn && 'font-kn')}>{m}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-cyan/15 bg-cyan/[0.04] p-4 sm:flex-row sm:items-center">
        <p className={cn('text-[13px] leading-relaxed text-[#BFE9E2]', kn && 'font-kn')}>
          <span className="font-bold">{kn ? 'ಸಲಹೆ:' : 'Quick tip:'}</span>{' '}
          {kn ? 'ಪರಿಕಲ್ಪನೆ ಸ್ಪಷ್ಟವಾದ ಮೇಲೆ ಮುಂದಿನ ಹಂತದಲ್ಲಿ ಅದನ್ನು ಚಲಿಸುವ ದೃಶ್ಯದಲ್ಲಿ ನೋಡೋಣ.' : 'Once this feels clear, the next stage shows the idea moving step by step.'}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          {done ? (
            <>
              <span className="chip-lime"><Check className="h-3 w-3" /> {kn ? 'ಪೂರ್ಣಗೊಂಡಿದೆ' : 'Concept completed'}</span>
              <button type="button" onClick={onNext} className="btn-primary btn-sm">
                {kn ? 'ದೃಶ್ಯ ವಿವರಣೆ' : 'Next: Visual learning'} <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <button type="button" onClick={onComplete} disabled={busy} className="btn-primary btn-sm">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              {kn ? 'ಅರ್ಥವಾಯಿತು — ಮುಂದುವರಿಸಿ' : 'I understand this — mark complete'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
