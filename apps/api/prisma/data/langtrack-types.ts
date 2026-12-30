import type { LangKey } from './track-problem-types';

/**
 * Contract for the language-specific Learning Tracks curricula.
 *
 * Every language owns its own file (langtrack/<lang>.ts) with its own modules, its own topic
 * order, its own explanations and its own examples. Nothing is shared between languages:
 * the seed refuses a topic whose code, exercises or problems do not belong to the same language.
 */
export type Bi = { en: string; kn: string };

export type LangModuleSpec = {
  order: number;
  title: string;
  titleKn: string;
  description: string;
  icon: string;
};

export type LangExercise = {
  prompt: string;
  promptKn: string;
  hints: string[];
  hintsKn: string[];
  /** Model answer in THIS language only. */
  answer: string;
  explain: string;
  explainKn: string;
};

export type LangProblem = {
  /** Unique inside the language; recommended prefix: <lang>-m<module>-<short-name>. */
  slug: string;
  /** GUIDED = first problems solved right after the teacher example. LOGIC = the extra logic-building problems. */
  kind: 'GUIDED' | 'LOGIC';
  title: string;
  titleKn: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  statement: string;
  statementKn: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  examples: { input: string; output: string; explanation?: string }[];
  /** Extra hidden tests (same input/output shape as examples). */
  tests: { input: string; output: string }[];
  hints: string[];
  /** Starter scaffold shown to the student (must compile/run as-is in this language when possible). */
  starter: string;
  /** Reference solution in THIS language — executed by the verification script, never sent to the browser. */
  solution: string;
};

export type LangConcept = {
  en: { what: string; why: string; real: string; how: string; rules: string[]; mistakes: string[] };
  kn: { what: string; why: string; real: string; how: string; rules: string[]; mistakes: string[] };
};

export type LangVisual = {
  type: string;
  title: string;
  titleKn: string;
  steps: { label: string; labelKn: string; detail: string; detailKn: string; values?: string[]; highlight?: number[] }[];
};

export type LangCodeLesson = {
  syntax: string;
  code: string;
  stdin: string;
  output: string;
  explain: { line: number; en: string; kn: string }[];
  execution: Bi[];
  mistakes: { bad: string; good: string; en: string; kn: string }[];
  debug: Bi;
  tryIt: Bi;
};

export type LangTeacher = {
  problem: Bi;
  inputExample: string;
  outputExample: string;
  thinking: { title: string; titleKn: string; en: string; kn: string }[];
  code: string;
  stdin: string;
  expected: string;
  explain: { line: number; en: string; kn: string }[];
  verify: Bi;
  why: Bi;
  check: { question: Bi; options: string[]; optionsKn?: string[]; answer: number; explain: Bi };
};

export type LangMasteryQuestion = {
  kind: 'MCQ' | 'OUTPUT' | 'ERROR';
  prompt: Bi;
  options: string[];
  answer: number;
  explain: Bi;
  tag: string;
};

/** A fully authored, validated topic. */
export type AuthoredTopic = {
  status: 'PUBLISHED';
  slug: string;
  module: number;
  title: string;
  titleKn: string;
  summary: string;
  summaryKn: string;
  minutes: number;
  xp: number;
  concept: LangConcept;
  visual: LangVisual;
  code: LangCodeLesson;
  teacher: LangTeacher;
  mastery: { passPercent: number; questions: LangMasteryQuestion[] };
  /** Exactly two guided practice exercises. */
  exercises: [LangExercise, LangExercise];
  /** One GUIDED problem + 3 to 5 LOGIC problems. */
  problems: LangProblem[];
};

/** A roadmap slot that has not been authored and validated yet. Never shown as a lesson. */
export type PlannedTopic = {
  status: 'COMING_SOON';
  slug: string;
  module: number;
  title: string;
  titleKn?: string;
  summary?: string;
  summaryKn?: string;
};

export type LangTopic = AuthoredTopic | PlannedTopic;

export type LangTrackSpec = {
  key: LangKey;
  modules: LangModuleSpec[];
  topics: LangTopic[];
};
