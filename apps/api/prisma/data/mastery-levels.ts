import type { MasteryLevelSpec } from './mastery-types';
import { LEVEL_1 } from './mastery-l1-d';

/** All published Python Mastery levels, in order. Add new levels here as their content is authored. */
export const MASTERY_LEVELS: MasteryLevelSpec[] = [LEVEL_1];

export function masteryTopics() {
  return MASTERY_LEVELS.flatMap((level) => level.topics.map((topic) => ({ level, topic })));
}
