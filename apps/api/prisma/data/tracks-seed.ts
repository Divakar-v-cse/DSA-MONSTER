import { LANGUAGES, MODULES, TOPICS_CORE, type TopicSpec } from './track-curriculum-core';
import { TOPICS_DSA } from './track-curriculum-dsa';
import { CODE_LESSONS } from './track-code';
import { EXERCISES } from './track-exercises';
import { TRACK_PROBLEMS, problemBySlug } from './track-problems';
import { starterFor } from './track-starters';
import { LANG_KEYS, type LangKey } from './track-problem-types';

export const TRACK_TOPICS: TopicSpec[] = [...TOPICS_CORE, ...TOPICS_DSA];

/** Monster evolution points awarded per module. */
export const EVOLUTION_BY_MODULE: Record<number, number> = { 1: 10, 2: 14, 3: 18, 4: 22 };

export type SeedTest = { problemId: string; input: string; expectedOutput: string; isSample: boolean; order: number };
export type SeedTrackProblem = {
  id: string;
  topicId: string;
  languageId: string;
  slug: string;
  title: string;
  titleKn: string;
  difficulty: string;
  statement: string;
  statementKn: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  examples: unknown;
  hints: unknown;
  starterCode: Record<string, string>;
  xpReward: number;
  order: number;
  isChallenge: boolean;
  published: boolean;
};

export function buildTrackSeed() {
  const bySlug = problemBySlug();
  const languages = LANGUAGES.map((l) => ({
    id: `lang--${l.key}`,
    key: l.key,
    name: l.name,
    tagline: l.tagline,
    description: l.description,
    color: l.color,
    color2: l.color2,
    icon: l.icon,
    order: l.order,
  }));

  const modules: { id: string; languageId: string; order: number; title: string; titleKn: string; description: string; icon: string }[] = [];
  const topics: {
    id: string;
    languageId: string;
    moduleId: string;
    slug: string;
    order: number;
    title: string;
    titleKn: string;
    summary: string;
    summaryKn: string;
    minutes: number;
    xpReward: number;
    evolutionPoints: number;
    content: Record<string, unknown>;
  }[] = [];
  const problems: SeedTrackProblem[] = [];
  const tests: SeedTest[] = [];

  for (const lang of LANG_KEYS) {
    const languageId = `lang--${lang}`;
    for (const m of MODULES) {
      modules.push({ id: `module--${lang}--${m.order}`, languageId, order: m.order, title: m.title, titleKn: m.titleKn, description: m.description, icon: m.icon });
    }
    for (const spec of TRACK_TOPICS) {
      const topicId = `topic--${lang}--${spec.slug}`;
      const content = buildTopicContent(spec, lang);
      topics.push({
        id: topicId,
        languageId,
        moduleId: `module--${lang}--${spec.module}`,
        slug: spec.slug,
        order: spec.order,
        title: spec.title,
        titleKn: spec.titleKn,
        summary: spec.summary,
        summaryKn: spec.summaryKn,
        minutes: spec.minutes,
        xpReward: spec.xp,
        evolutionPoints: EVOLUTION_BY_MODULE[spec.module] ?? 10,
        content,
      });
      spec.problems.forEach((slug, index) => {
        const p = bySlug.get(slug);
        if (!p) throw new Error(`Topic ${spec.slug} references unknown problem ${slug}`);
        const problemId = `tproblem--${lang}--${p.slug}`;
        problems.push({
          id: problemId,
          topicId,
          languageId,
          slug: p.slug,
          title: p.title,
          titleKn: p.titleKn,
          difficulty: p.difficulty,
          statement: p.statement,
          statementKn: p.statementKn,
          inputFormat: p.inputFormat,
          outputFormat: p.outputFormat,
          constraints: p.constraints,
          examples: p.examples,
          hints: p.hints,
          starterCode: { [lang]: starterFor(lang, p.io) },
          xpReward: index === 0 ? 30 : 50,
          order: index + 1,
          isChallenge: true,
          published: true,
        });
        p.examples.forEach((e, i) => tests.push({ problemId, input: e.input, expectedOutput: e.output, isSample: true, order: i }));
        p.tests.forEach((t, i) => tests.push({ problemId, input: t.input, expectedOutput: t.output, isSample: false, order: 100 + i }));
      });
    }
  }

  return { languages, modules, topics, problems, tests };
}

export function buildTopicContent(spec: TopicSpec, lang: LangKey): Record<string, unknown> {
  const lesson = CODE_LESSONS[spec.slug]?.[lang];
  const exercises = EXERCISES[spec.slug];
  if (!lesson) throw new Error(`Missing ${lang} code lesson for topic ${spec.slug}`);
  if (!exercises || exercises.length !== 2) throw new Error(`Topic ${spec.slug} needs exactly 2 guided exercises`);
  for (const ex of exercises) {
    if (!ex.answer?.[lang]) throw new Error(`Exercise in ${spec.slug} missing ${lang} answer`);
  }
  return {
    version: 1,
    language: lang,
    concept: spec.concept,
    visual: spec.visual,
    code: lesson,
    exercises,
  };
}

export function trackSeedStats() {
  const data = buildTrackSeed();
  return {
    languages: data.languages.length,
    modules: data.modules.length,
    topics: data.topics.length,
    problems: data.problems.length,
    tests: data.tests.length,
    problemsPerLanguage: TRACK_PROBLEMS.length,
  };
}
