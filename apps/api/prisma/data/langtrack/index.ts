import type { LangKey } from '../track-problem-types';
import type { LangTrackSpec } from '../langtrack-types';
import { PYTHON_TRACK } from './python';
import { JS_TRACK } from './javascript';
import { C_TRACK } from './c';
import { CPP_TRACK } from './cpp';
import { JAVA_TRACK } from './java';

/**
 * One curriculum per language. Each file is authored independently for that language —
 * there is no shared template, no shared explanation text and no shared code.
 */
export const LANG_TRACKS: Record<LangKey, LangTrackSpec> = {
  python: PYTHON_TRACK,
  c: C_TRACK,
  cpp: CPP_TRACK,
  java: JAVA_TRACK,
  javascript: JS_TRACK,
};
