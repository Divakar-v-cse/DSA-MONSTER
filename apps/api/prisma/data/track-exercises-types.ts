import type { LangKey } from './track-problem-types';

export type TrackExercise = {
  prompt: string;
  promptKn: string;
  hints: string[];
  hintsKn: string[];
  /** Short model answer per language. */
  answer: Record<LangKey, string>;
  explain: string;
  explainKn: string;
};
