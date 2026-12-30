export type LocalizedQuiz = {
  q: string;
  options: string[];
  answer: number;
  explain: string;
};

export type LocalizedLesson = {
  hook: string;
  sections: [string, string][];
  keyPoints: string[];
  quiz: LocalizedQuiz;
};

export type LessonSeed = {
  world: string;
  slug: string;
  order: number;
  title: string;
  titleKn: string;
  summary: string;
  summaryKn: string;
  minutes: number;
  xpReward: number;
  visual: string;
  complexity?: { time: string; space: string };
  code: { language: string; caption: string; source: string };
  en: LocalizedLesson;
  kn: LocalizedLesson;
};

export const lessonContent = (l: LessonSeed) => ({
  visual: l.visual,
  complexity: l.complexity ?? null,
  code: l.code,
  en: l.en,
  kn: l.kn,
});
