import { lessonsPart1 } from './lessons-part1';
import { lessonsPart2 } from './lessons-part2';
import { lessonsPart3 } from './lessons-part3';
import type { LessonSeed } from './types';

export const lessonsSeed: LessonSeed[] = [
  ...lessonsPart1,
  ...lessonsPart2,
  ...lessonsPart3,
];

export const lessonId = (world: string, slug: string) => `${world}--${slug}`;
