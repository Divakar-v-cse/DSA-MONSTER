import type { CodeLessonMap } from './track-code-types';
import { CODE_1 } from './track-code-1';
import { CODE_2 } from './track-code-2';
import { CODE_3 } from './track-code-3';
import { CODE_4 } from './track-code-4';
import { CODE_5 } from './track-code-5';
import { CODE_6 } from './track-code-6';

export const CODE_LESSONS: CodeLessonMap = {
  ...CODE_1,
  ...CODE_2,
  ...CODE_3,
  ...CODE_4,
  ...CODE_5,
  ...CODE_6,
};

export type { CodeLesson, CodeLessonMap } from './track-code-types';
