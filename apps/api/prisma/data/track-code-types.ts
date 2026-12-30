import type { LangKey } from './track-problem-types';

export type CodeNote = { line: number; en: string; kn: string };

export type CodeLesson = {
  /** One-line syntax pattern for the topic in this language. */
  syntax: string;
  /** Full runnable demo program. */
  code: string;
  /** Optional standard input for the demo. */
  stdin?: string;
  /** Exact output of the demo. */
  output: string;
  /** Line-by-line explanation. Line numbers start at 1. */
  explain: CodeNote[];
  /** How the computer executes the demo, step by step. */
  execution: { en: string; kn: string }[];
  /** Small "try it" edit for the student. */
  tryIt: { en: string; kn: string };
};

export type CodeLessonMap = Record<string, Record<LangKey, CodeLesson>>;
