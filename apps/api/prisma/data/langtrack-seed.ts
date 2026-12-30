import { LANGUAGES } from './track-curriculum-core';
import { LANG_TRACKS } from './langtrack/index';
import type { AuthoredTopic, LangProblem } from './langtrack-types';
import { LANG_KEYS, type LangKey } from './track-problem-types';

/** Monster evolution points awarded per module (1..8). */
export const LANG_EVOLUTION_BY_MODULE: Record<number, number> = { 1: 10, 2: 14, 3: 18, 4: 22, 5: 26, 6: 30, 7: 34, 8: 38 };

export type SeedTest = { problemId: string; input: string; expectedOutput: string; isSample: boolean; order: number };
export type SeedTrackProblem = {
  id: string;
  topicId: string;
  languageId: string;
  slug: string;
  kind: string;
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
  /** Reference solution in the same language — used by verification and the demo seed, never stored in the DB. */
  solution: string;
};
export type SeedTopic = {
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
  published: boolean;
};

/**
 * Guards that stop cross-language content from ever reaching a track.
 * Applied to every executable string of every authored topic.
 */
const FOREIGN_SYNTAX: Record<LangKey, { re: RegExp; why: string }[]> = {
  python: [
    { re: /console\.log/, why: 'JavaScript console.log' },
    { re: /System\.out/, why: 'Java System.out' },
    { re: /std::(cout|cin)/, why: 'C++ streams' },
    { re: /#include\s*</, why: 'C/C++ preprocessor include' },
    { re: /\bprintf\s*\(/, why: 'C printf' },
    { re: /public\s+static\s+void\s+main/, why: 'Java main method' },
  ],
  javascript: [
    { re: /(?<![.\w])print\s*\(/, why: 'Python print()' },
    { re: /System\.out/, why: 'Java System.out' },
    { re: /std::(cout|cin)/, why: 'C++ streams' },
    { re: /#include\s*</, why: 'C/C++ include' },
    { re: /public\s+static\s+void\s+main/, why: 'Java main method' },
    { re: /^\s*def\s+\w+\s*\(/m, why: 'Python def' },
  ],
  c: [
    { re: /(?<![.\w])print\s*\(/, why: 'Python print()' },
    { re: /console\.log/, why: 'JavaScript console.log' },
    { re: /System\.out/, why: 'Java System.out' },
    { re: /std::(cout|cin)/, why: 'C++ streams' },
    { re: /#include\s*<iostream>/, why: 'C++ iostream header' },
    { re: /public\s+static\s+void\s+main/, why: 'Java main method' },
    { re: /^\s*def\s+\w+\s*\(/m, why: 'Python def' },
  ],
  cpp: [
    { re: /(?<![.\w])print\s*\(/, why: 'Python print()' },
    { re: /console\.log/, why: 'JavaScript console.log' },
    { re: /System\.out/, why: 'Java System.out' },
    { re: /#include\s*<stdio\.h>/, why: 'C stdio header (use <iostream> or <cstdio>)' },
    { re: /public\s+static\s+void\s+main/, why: 'Java main method' },
    { re: /^\s*def\s+\w+\s*\(/m, why: 'Python def' },
  ],
  java: [
    { re: /(?<![.\w])print\s*\(/, why: 'Python print()' },
    { re: /console\.log/, why: 'JavaScript console.log' },
    { re: /std::(cout|cin)/, why: 'C++ streams' },
    { re: /#include\s*</, why: 'C/C++ include' },
    { re: /^\s*def\s+\w+\s*\(/m, why: 'Python def' },
  ],
};

export function assertLanguageCode(lang: LangKey, text: string, where: string): void {
  for (const rule of FOREIGN_SYNTAX[lang]) {
    if (rule.re.test(text)) {
      throw new Error(`Cross-language content blocked: ${where} in the ${lang} track contains ${rule.why}.`);
    }
  }
}

function validateProblem(lang: LangKey, topicSlug: string, p: LangProblem, seen: Set<string>): void {
  const where = `${lang}/${topicSlug}/${p.slug}`;
  if (!/^[a-z0-9-]+$/.test(p.slug)) throw new Error(`${where}: problem slug must be kebab-case`);
  if (seen.has(p.slug)) throw new Error(`${where}: duplicate problem slug in the ${lang} track`);
  seen.add(p.slug);
  for (const field of ['title', 'titleKn', 'statement', 'statementKn', 'inputFormat', 'outputFormat', 'solution', 'starter'] as const) {
    if (!String((p as any)[field] ?? '').trim()) throw new Error(`${where}: missing ${field}`);
  }
  if (!Array.isArray(p.examples) || p.examples.length === 0) throw new Error(`${where}: needs at least one example`);
  if (!Array.isArray(p.tests) || p.tests.length < 2) throw new Error(`${where}: needs at least two hidden tests`);
  if (!Array.isArray(p.hints) || p.hints.length < 2) throw new Error(`${where}: needs at least two progressive hints`);
  assertLanguageCode(lang, p.solution, `${where}.solution`);
  assertLanguageCode(lang, p.starter, `${where}.starter`);
}

function validateTopic(lang: LangKey, t: AuthoredTopic, moduleOrders: Set<number>, seenSlugs: Set<string>, seenProblems: Set<string>): void {
  const where = `${lang}/${t.slug}`;
  if (!/^[a-z0-9-]+$/.test(t.slug)) throw new Error(`${where}: topic slug must be kebab-case`);
  if (seenSlugs.has(t.slug)) throw new Error(`${where}: duplicate topic slug in the ${lang} track`);
  seenSlugs.add(t.slug);
  if (!moduleOrders.has(t.module)) throw new Error(`${where}: module ${t.module} does not exist in this curriculum`);
  if (t.code?.code.includes('print(') && lang !== 'python') throw new Error(`${where}: ${lang} code lesson must not use print()`);
  for (const field of ['title', 'titleKn', 'summary', 'summaryKn'] as const) {
    if (!String(t[field] ?? '').trim()) throw new Error(`${where}: missing ${field}`);
  }
  for (const lang2 of ['en', 'kn'] as const) {
    const c = t.concept?.[lang2];
    if (!c) throw new Error(`${where}: missing concept.${lang2}`);
    for (const f of ['what', 'why', 'real', 'how'] as const) if (!c[f]?.trim()) throw new Error(`${where}: concept.${lang2}.${f} is empty`);
    if (!Array.isArray(c.rules) || c.rules.length < 3) throw new Error(`${where}: concept.${lang2}.rules needs >= 3 rules`);
    if (!Array.isArray(c.mistakes) || c.mistakes.length < 2) throw new Error(`${where}: concept.${lang2}.mistakes needs >= 2 items`);
  }
  if (!Array.isArray(t.visual?.steps) || t.visual.steps.length < 3) throw new Error(`${where}: visual needs >= 3 steps`);
  for (const s of t.visual.steps) if (!s.label?.trim() || !s.detail?.trim() || !s.detailKn?.trim()) throw new Error(`${where}: visual step incomplete`);
  const cd = t.code;
  if (!cd?.syntax?.trim() || !cd?.code?.trim() || !cd?.output?.trim()) throw new Error(`${where}: code lesson needs syntax, code and output`);
  if (!Array.isArray(cd.explain) || cd.explain.length < 2) throw new Error(`${where}: code.explain needs at least 2 line notes`);
  for (const e of cd.explain) if (!e.en?.trim() || !e.kn?.trim()) throw new Error(`${where}: code.explain line ${e.line} is missing en/kn`);
  if (!Array.isArray(cd.execution) || cd.execution.length < 2) throw new Error(`${where}: code.execution needs >= 2 steps`);
  if (!Array.isArray(cd.mistakes) || cd.mistakes.length < 2) throw new Error(`${where}: code.mistakes needs >= 2 entries`);
  assertLanguageCode(lang, cd.code, `${where}.code.code`);
  const tr = t.teacher;
  if (!tr?.code?.trim() || !tr?.expected?.trim() || !tr?.problem?.en?.trim()) throw new Error(`${where}: teacher example incomplete`);
  if (!Array.isArray(tr.thinking) || tr.thinking.length < 2) throw new Error(`${where}: teacher.thinking needs >= 2 steps`);
  if (!tr.check || !Array.isArray(tr.check.options) || tr.check.options.length < 2 || typeof tr.check.answer !== 'number' || tr.check.answer < 0 || tr.check.answer >= tr.check.options.length) throw new Error(`${where}: teacher.check has an invalid answer index`);
  assertLanguageCode(lang, tr.code, `${where}.teacher.code`);
  const m = t.mastery;
  if (!m || !Array.isArray(m.questions) || m.questions.length < 3) throw new Error(`${where}: mastery test needs >= 3 questions`);
  if ((m.passPercent ?? 0) < 50 || (m.passPercent ?? 0) > 100) throw new Error(`${where}: mastery.passPercent must be 50..100`);
  for (const q of m.questions) {
    if (!Array.isArray(q.options) || q.options.length < 2 || q.answer < 0 || q.answer >= q.options.length) throw new Error(`${where}: mastery question has an invalid answer index`);
    if (!q.prompt?.en?.trim() || !q.explain?.en?.trim()) throw new Error(`${where}: mastery question needs prompt and explain`);
  }
  if (!Array.isArray(t.exercises) || t.exercises.length !== 2) throw new Error(`${where}: needs exactly 2 guided exercises`);
  for (const ex of t.exercises) {
    if (!ex.answer?.trim()) throw new Error(`${where}: exercise answer is empty`);
    assertLanguageCode(lang, ex.answer, `${where}.exercises.answer`);
  }
  const guided = t.problems.filter((p) => p.kind === 'GUIDED');
  const logic = t.problems.filter((p) => p.kind === 'LOGIC');
  if (guided.length !== 1) throw new Error(`${where}: needs exactly one GUIDED problem`);
  if (logic.length < 3 || logic.length > 5) throw new Error(`${where}: needs 3 to 5 LOGIC problems`);
}

export function buildLangTrackSeed() {
  const languages = LANGUAGES.map((l) => ({
    id: `lang--${l.key}`, key: l.key, name: l.name, tagline: l.tagline, description: l.description,
    color: l.color, color2: l.color2, icon: l.icon, order: l.order,
  }));
  const modules: { id: string; languageId: string; order: number; title: string; titleKn: string; description: string; icon: string }[] = [];
  const topics: SeedTopic[] = [];
  const problems: SeedTrackProblem[] = [];
  const tests: SeedTest[] = [];

  for (const lang of LANG_KEYS) {
    const track = LANG_TRACKS[lang];
    if (!track) throw new Error(`No authored curriculum registered for ${lang}`);
    if (track.key !== lang) throw new Error(`Curriculum key mismatch: file registered as ${lang} declares ${track.key}`);
    const languageId = `lang--${lang}`;
    if (track.modules.length !== 8) throw new Error(`${lang}: a curriculum must define exactly 8 modules`);
    const moduleOrders = new Set(track.modules.map((m) => m.order));
    for (const m of track.modules) {
      if (!m.title?.trim() || !m.titleKn?.trim()) throw new Error(`${lang}: module ${m.order} needs title and titleKn`);
      modules.push({ id: `module--${lang}--${m.order}`, languageId, order: m.order, title: m.title, titleKn: m.titleKn, description: m.description, icon: m.icon });
    }
    const seenSlugs = new Set<string>();
    const seenProblems = new Set<string>();
    let order = 0;
    for (const t of track.topics) {
      order += 1;
      if (!moduleOrders.has(t.module)) throw new Error(`${lang}/${t.slug}: unknown module ${t.module}`);
      const id = `topic--${lang}--${t.slug}`;
      if (t.status === 'COMING_SOON') {
        if (seenSlugs.has(t.slug)) throw new Error(`${lang}: duplicate topic slug ${t.slug}`);
        seenSlugs.add(t.slug);
        topics.push({ id, languageId, moduleId: `module--${lang}--${t.module}`, slug: t.slug, order, title: t.title, titleKn: t.titleKn ?? t.title, summary: t.summary ?? 'Content coming soon.', summaryKn: t.summaryKn ?? '', minutes: 0, xpReward: 0, evolutionPoints: 0, content: { planned: true, language: lang }, published: false });
        continue;
      }
      validateTopic(lang, t, moduleOrders, seenSlugs, seenProblems);
      const content = {
        version: 2,
        language: lang,
        concept: t.concept,
        visual: t.visual,
        code: t.code,
        teacher: t.teacher,
        mastery: t.mastery,
        exercises: t.exercises.map((ex) => ({ prompt: ex.prompt, promptKn: ex.promptKn, hints: ex.hints, hintsKn: ex.hintsKn, answer: { [lang]: ex.answer }, explain: ex.explain, explainKn: ex.explainKn })),
      };
      topics.push({
        id, languageId, moduleId: `module--${lang}--${t.module}`, slug: t.slug, order, title: t.title, titleKn: t.titleKn,
        summary: t.summary, summaryKn: t.summaryKn, minutes: t.minutes, xpReward: t.xp, evolutionPoints: LANG_EVOLUTION_BY_MODULE[t.module] ?? 10,
        content, published: true,
      });
      t.problems.forEach((p, index) => {
        const problemId = `tproblem--${lang}--${p.slug}`;
        problems.push({
          id: problemId, topicId: id, languageId, slug: p.slug, kind: p.kind, title: p.title, titleKn: p.titleKn, difficulty: p.difficulty,
          statement: p.statement, statementKn: p.statementKn, inputFormat: p.inputFormat, outputFormat: p.outputFormat, constraints: p.constraints,
          examples: p.examples.map((e) => ({ input: e.input, output: e.output, explanation: e.explanation ?? '' })),
          hints: p.hints, starterCode: { [lang]: p.starter }, xpReward: p.kind === 'GUIDED' ? 30 : 50, order: index + 1, isChallenge: true, published: true,
          solution: p.solution,
        });
        p.examples.forEach((e, i) => tests.push({ problemId, input: e.input, expectedOutput: e.output, isSample: true, order: i }));
        p.tests.forEach((x, i) => tests.push({ problemId, input: x.input, expectedOutput: x.output, isSample: false, order: 100 + i }));
      });
    }
  }

  return { languages, modules, topics, problems, tests };
}

export function langTrackStats() {
  const data = buildLangTrackSeed();
  return {
    languages: data.languages.length,
    modules: data.modules.length,
    topics: data.topics.length,
    publishedTopics: data.topics.filter((t) => t.published).length,
    problems: data.problems.length,
    tests: data.tests.length,
  };
}
