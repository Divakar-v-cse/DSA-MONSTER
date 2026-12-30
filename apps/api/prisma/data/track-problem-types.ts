export type LangKey = 'python' | 'c' | 'cpp' | 'java' | 'javascript';

export const LANG_KEYS: LangKey[] = ['python', 'c', 'cpp', 'java', 'javascript'];

export type IoPattern =
  | 'none'
  | 'int'
  | 'twoInts'
  | 'threeInts'
  | 'line'
  | 'array'
  | 'arrayK'
  | 'arrayTarget'
  | 'twoArrays'
  | 'pairs'
  | 'schedule'
  | 'grid';

export type ProblemSpec = {
  slug: string;
  title: string;
  titleKn: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  statement: string;
  statementKn: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  hints: string[];
  io: IoPattern;
  examples: { input: string; output: string; explanation: string }[];
  tests: { input: string; output: string }[];
  solution: string;
};
