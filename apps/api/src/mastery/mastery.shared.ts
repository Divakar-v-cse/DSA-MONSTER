import { ForbiddenException } from '@nestjs/common';

/** Ordered mandatory stages of every Python Mastery topic. */
export const STAGE_ORDER = ['read', 'visual', 'code', 'teacher', 'independent', 'logic', 'mastery'] as const;
export type Stage = (typeof STAGE_ORDER)[number];

export const STAGE_LABEL: Record<Stage, string> = {
  read: 'Read & Understand',
  visual: 'Visual Explanation',
  code: 'How to Write Code',
  teacher: 'Teacher Solves a Problem',
  independent: 'Write Code Independently',
  logic: 'Logic Building Problems',
  mastery: 'Topic Mastery Test',
};

export const TOPIC_LOCK_MESSAGE = 'Complete the previous topic to unlock this level.';
export const LEVEL_LOCK_MESSAGE = 'Pass the previous level final exam to unlock this level.';
export const STAGE_LOCK_MESSAGE = 'Finish the previous stage to unlock this stage.';

export const STAGE_FLAG: Record<Stage, string> = {
  read: 'readDone',
  visual: 'visualDone',
  code: 'codeDone',
  teacher: 'teacherDone',
  independent: 'independentPassed',
  logic: 'logicPassed',
  mastery: 'masteryPassed',
};

export type Flags = {
  readDone: boolean;
  visualDone: boolean;
  codeDone: boolean;
  teacherDone: boolean;
  independentPassed: boolean;
  logicPassed: boolean;
  masteryPassed: boolean;
};

export type StageState = 'LOCKED' | 'AVAILABLE' | 'DONE';

/** Deterministic string hash used to seed shuffles for derived checks. */
export function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededShuffle<T>(items: T[], seed: number): T[] {
  const out = items.slice();
  let state = seed || 1;
  const next = () => {
    // xorshift32
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Compares program output ignoring trailing spaces and trailing blank lines. */
export function sameOutput(actual: string, expected: string): boolean {
  return normalizeOutputText(actual) === normalizeOutputText(expected);
}

export function normalizeOutputText(s: string): string {
  return (s ?? '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .join('\n')
    .replace(/\n+$/g, '')
    .replace(/^\n+/g, '');
}

/** Derives the stage states from persisted flags. Locked stages cannot be opened or submitted. */
export function stageStates(flags: Flags): Record<Stage, StageState> {
  const states = {} as Record<Stage, StageState>;
  let previousDone = true;
  for (const stage of STAGE_ORDER) {
    const done = !!flags[STAGE_FLAG[stage] as keyof Flags];
    states[stage] = done ? 'DONE' : previousDone ? 'AVAILABLE' : 'LOCKED';
    previousDone = previousDone && done;
  }
  return states;
}

export function missingStages(flags: Flags): Stage[] {
  return STAGE_ORDER.filter((s) => !flags[STAGE_FLAG[s] as keyof Flags]);
}

export type PrismaLike = {
  masteryLevel: { findFirst: (args: any) => Promise<any> };
  masteryLevelCompletion: { findUnique: (args: any) => Promise<any> };
};

/**
 * A level is unlocked when the closest earlier published level has a MasteryLevelCompletion
 * for this student. The first level is always unlocked.
 */
export async function assertLevelUnlocked(prisma: PrismaLike, userId: string, level: { id: string; order: number }): Promise<void> {
  const previous = await prisma.masteryLevel.findFirst({
    where: { published: true, order: { lt: level.order } },
    orderBy: { order: 'desc' },
    select: { id: true, order: true, title: true },
  });
  if (!previous) return;
  const done = await prisma.masteryLevelCompletion.findUnique({ where: { userId_levelId: { userId, levelId: previous.id } } });
  if (!done) {
    throw new ForbiddenException({ code: 'LEVEL_LOCKED', message: LEVEL_LOCK_MESSAGE, levelId: previous.id });
  }
}
