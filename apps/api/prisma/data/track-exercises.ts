import { EXERCISES_1 } from './track-exercises-1';
import { EXERCISES_2 } from './track-exercises-2';
import type { TrackExercise } from './track-exercises-types';

export const EXERCISES: Record<string, [TrackExercise, TrackExercise]> = { ...EXERCISES_1, ...EXERCISES_2 };
export type { TrackExercise } from './track-exercises-types';
