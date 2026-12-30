import type { ProblemSpec } from './track-problem-types';

export type Bi = { en: string; kn: string };

/** Multiple-choice understanding check. Options are plain strings; the answer index is server-only. */
export type QuizQ = {
  question: Bi;
  options: string[];
  optionsKn?: string[];
  answer: number;
  explain: Bi;
};

export type ReadingSide = {
  what: string;
  why: string;
  how: string;
  when: string;
  real: string;
  internal: string;
  rules: string[];
  mistakes: string[];
  example: string;
  analogy: string;
};

export type Reading = { en: ReadingSide; kn: ReadingSide };

export type VisualStep = {
  label: string;
  labelKn: string;
  detail: string;
  detailKn: string;
  values?: string[];
  highlight?: number[];
};

export type VisualTeach = {
  type: string;
  title: string;
  titleKn: string;
  steps: VisualStep[];
  check: QuizQ;
};

export type CodeMistake = { bad: string; good: string; en: string; kn: string };

export type CodeTeach = {
  syntax: string;
  code: string;
  stdin?: string;
  output: string;
  explain: { line: number; en: string; kn: string }[];
  execution: Bi[];
  mistakes: CodeMistake[];
  debug: Bi;
  tryIt: Bi;
};

export type TeacherStep = { title: string; titleKn: string; en: string; kn: string };

export type TeacherTeach = {
  problem: Bi;
  inputExample: string;
  outputExample: string;
  thinking: TeacherStep[];
  code: string;
  stdin?: string;
  expected: string;
  explain: { line: number; en: string; kn: string }[];
  verify: Bi;
  why: Bi;
  check: QuizQ;
};

export type MasteryQuestion = {
  kind: 'MCQ' | 'OUTPUT' | 'ERROR';
  prompt: Bi;
  options: string[];
  answer: number;
  explain: Bi;
  tag: string;
};

export type MasteryQuiz = { passPercent: number; questions: MasteryQuestion[] };

export type MasteryTopicSpec = {
  slug: string;
  order: number;
  module: number;
  title: string;
  titleKn: string;
  summary: string;
  summaryKn: string;
  minutes: number;
  xp: number;
  ep: number;
  reading: Reading;
  visual: VisualTeach;
  code: CodeTeach;
  teacher: TeacherTeach;
  independent: ProblemSpec;
  logic: ProblemSpec[];
  mastery: MasteryQuiz;
};

export type MasteryModuleSpec = { order: number; title: string; titleKn: string; description: string };

export type ExamVariant = { prompt: Bi; code?: string; options: string[]; answer: number; explain: Bi };

export type ExamQuizQuestion = {
  id: string;
  kind: 'MCQ' | 'OUTPUT' | 'ERROR';
  prompt: Bi;
  code?: string;
  options: string[];
  answer: number;
  explain: Bi;
  points: number;
  tag: string;
  variants?: ExamVariant[];
};

export type ExamCodeQuestion = {
  id: string;
  kind: 'CODE';
  prompt: Bi;
  statement: Bi;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  examples: { input: string; output: string }[];
  hints: string[];
  points: number;
  tag: string;
  tests: { input: string; expected: string }[];
  solution: string;
};

export type ExamQuestion = ExamQuizQuestion | ExamCodeQuestion;

export type MasteryExamSpec = {
  title: string;
  titleKn: string;
  description: string;
  durationMinutes: number;
  passPercent: number;
  maxViolations: number;
  violationPolicy: 'WARN_ONLY' | 'PAUSE' | 'AUTO_SUBMIT';
  questions: ExamQuestion[];
};

export type MasteryLevelSpec = {
  key: string;
  order: number;
  title: string;
  titleKn: string;
  tagline: string;
  description: string;
  descriptionKn: string;
  color: string;
  color2: string;
  icon: string;
  xp: number;
  evolutionStage: string;
  modules: MasteryModuleSpec[];
  topics: MasteryTopicSpec[];
  exam: MasteryExamSpec;
};
