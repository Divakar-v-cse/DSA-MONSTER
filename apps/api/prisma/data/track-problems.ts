import { PROBLEMS_1 } from './track-problems-1';
import { PROBLEMS_2 } from './track-problems-2';
import { PROBLEMS_3 } from './track-problems-3';
import { PROBLEMS_4 } from './track-problems-4';
import type { ProblemSpec } from './track-problem-types';

export const TRACK_PROBLEMS: ProblemSpec[] = [...PROBLEMS_1, ...PROBLEMS_2, ...PROBLEMS_3, ...PROBLEMS_4];

export function problemBySlug(): Map<string, ProblemSpec> {
  const map = new Map<string, ProblemSpec>();
  for (const p of TRACK_PROBLEMS) {
    if (map.has(p.slug)) throw new Error(`Duplicate track problem slug: ${p.slug}`);
    map.set(p.slug, p);
  }
  return map;
}
