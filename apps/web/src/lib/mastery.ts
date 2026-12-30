export type UiLang = 'en' | 'kn';
export type Bi = { en: string; kn: string };

export function pick(bi: Bi | string | undefined | null, lang: UiLang): string {
  if (!bi) return '';
  if (typeof bi === 'string') return bi;
  return bi[lang] || bi.en || '';
}

export const STAGE_META = [
  { key: 'read', n: 1, label: 'Read & Understand', labelKn: 'ಓದಿ ಅರ್ಥ ಮಾಡಿಕೊಳ್ಳಿ', short: 'Read' },
  { key: 'visual', n: 2, label: 'Visual Explanation', labelKn: 'ದೃಶ್ಯ ವಿವರಣೆ', short: 'Visual' },
  { key: 'code', n: 3, label: 'How to Write Code', labelKn: 'ಕೋಡ್ ಬರೆಯುವುದು', short: 'Code' },
  { key: 'teacher', n: 4, label: 'Teacher Solves a Problem', labelKn: 'ಶಿಕ್ಷಕ ಪರಿಹರಿಸುವ ಸಮಸ್ಯೆ', short: 'Teacher' },
  { key: 'independent', n: 5, label: 'Write Code Independently', labelKn: 'ಸ್ವತಂತ್ರವಾಗಿ ಕೋಡ್ ಬರೆಯಿರಿ', short: 'Independent' },
  { key: 'logic', n: 6, label: 'Logic Building Problems', labelKn: 'ತರ್ಕ ಕಟ್ಟುವ ಸಮಸ್ಯೆಗಳು', short: 'Logic' },
  { key: 'mastery', n: 7, label: 'Topic Mastery Test', labelKn: 'ವಿಷಯ ಪ್ರಾವೀಣ್ಯ ಪರೀಕ್ಷೆ', short: 'Mastery' },
] as const;

export type StageKey = (typeof STAGE_META)[number]['key'];

export const STAGE_TAGLINE: Record<StageKey, { en: string; kn: string }> = {
  read: { en: 'Understand the idea before you see any code.', kn: 'ಕೋಡ್ ನೋಡುವ ಮೊದಲು ಕಲ್ಪನೆಯನ್ನು ಅರ್ಥ ಮಾಡಿಕೊಳ್ಳಿ.' },
  visual: { en: 'Watch the concept run, one step at a time.', kn: 'ಒಂದೊಂದು ಹೆಜ್ಜೆಯಾಗಿ ಕಲ್ಪನೆ ಹೇಗೆ ಓಡುತ್ತದೆ ಎಂದು ನೋಡಿ.' },
  code: { en: 'Turn the idea into Python and run it for real.', kn: 'ಕಲ್ಪನೆಯನ್ನು Python ಆಗಿ ಬದಲಿಸಿ ನಿಜವಾಗಿ ಓಡಿಸಿ.' },
  teacher: { en: 'Watch your teacher think, plan and solve one full problem.', kn: 'ಶಿಕ್ಷಕರು ಯೋಚಿಸಿ, ಯೋಜಿಸಿ ಒಂದು ಪೂರ್ಣ ಸಮಸ್ಯೆ ಪರಿಹರಿಸುವುದನ್ನು ನೋಡಿ.' },
  independent: { en: 'Now solve a similar problem on your own. No solution is shown.', kn: 'ಈಗ ಇದೇ ರೀತಿಯ ಸಮಸ್ಯೆಯನ್ನು ನೀವೇ ಪರಿಹರಿಸಿ. ಪರಿಹಾರ ತೋರಿಸುವುದಿಲ್ಲ.' },
  logic: { en: 'Build real thinking power with fresh problems, easy to hard.', kn: 'ಸುಲಭದಿಂದ ಕಠಿಣಕ್ಕೆ ಹೊಸ ಸಮಸ್ಯೆಗಳಿಂದ ತರ್ಕಶಕ್ತಿ ಬೆಳೆಸಿ.' },
  mastery: { en: 'Prove you understand this topic. Score 80% or more to pass.', kn: 'ಈ ವಿಷಯ ಅರ್ಥವಾಗಿದೆ ಎಂದು ಸಾಬೀತು ಮಾಡಿ. ಉತ್ತೀರ್ಣಕ್ಕೆ 80% ಅಥವಾ ಹೆಚ್ಚು ಅಗತ್ಯ.' },
};

export type ProblemView = {
  slug: string;
  title: string;
  titleKn: string;
  kind?: string;
  order?: number;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  xpReward: number;
  statement: string;
  statementKn: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  examples: { input: string; output: string; explanation?: string }[];
  hints: string[];
  starterCode: string;
  solved: boolean;
};

export type ProgressFlags = {
  readDone: boolean;
  visualDone: boolean;
  codeDone: boolean;
  teacherDone: boolean;
  independentPassed: boolean;
  logicPassed: boolean;
  masteryPassed: boolean;
  readAttempts: number;
  visualAttempts: number;
  teacherAttempts: number;
  masteryAttempts: number;
  bestMasteryScore: number;
  remediationRequired: boolean;
};

export type StageState = 'LOCKED' | 'AVAILABLE' | 'DONE';

export type TopicView = {
  slug: string;
  order: number;
  title: string;
  titleKn: string;
  summary: string;
  summaryKn: string;
  minutes: number;
  xpReward: number;
  evolutionPoints: number;
  level: { id: string; key: string; order: number; title: string; titleKn: string; color: string; color2: string; evolutionStage: string; icon: string };
  module: { id: string; order: number; title: string; titleKn: string } | null;
  progress: ProgressFlags;
  stages: { stage: StageKey; label: string; status: StageState }[];
  activeStage: StageKey | null;
  completed: boolean;
  completion: { masteryScore: number; completedAt: string; badgeKey: string } | null;
  problems: { slug: string; title: string; titleKn: string; kind: 'INDEPENDENT' | 'LOGIC'; order: number; difficulty: string; xpReward: number; solved: boolean }[];
  position: { completedInLevel: number; totalTopics: number };
  examUnlocked: boolean;
};

export type TopicReward = {
  completed: boolean;
  alreadyCompleted: boolean;
  topic: { slug: string; title: string; titleKn: string; order: number };
  level: { key: string; order: number; title: string; titleKn: string; color: string; color2: string; evolutionStage: string; icon: string };
  badgeKey: string;
  xpAwarded: number;
  evolutionPoints: number;
  masteryScore: number;
  user: { xp: number; level: number; rank: string | null; evolutionPoints: number; leveledUp: boolean; unlockedAchievements: { name?: string; title?: string; icon?: string }[] };
  skills: string[];
  completedTopicsInLevel: number;
  totalTopicsInLevel: number;
  percentInLevel: number;
  nextTopic: { slug: string; title: string; titleKn: string; order: number } | null;
  examUnlocked: boolean;
  exam: { title: string; titleKn: string; durationMinutes: number; passPercent: number; questionCount: number } | null;
  message: string;
};

export type MasteryOverview = {
  user: { name: string | null; xp: number; level: number; rank: string | null; evolutionPoints: number };
  totals: { completedTopics: number; totalTopics: number; levelsCompleted: number; totalLevels: number; badges: number; averageMastery: number };
  current: { levelKey: string; topicSlug: string; title: string } | null;
  levels: any[];
  recent: { topicId: string; masteryScore: number; completedAt: string; badgeKey: string; xpAwarded: number }[];
};

/** The remaining levels of the published curriculum plan. Content for these levels is not authored yet. */
export const PLANNED_LEVELS: { order: number; title: string; modules: string; topics: number; focus: string }[] = [
  { order: 2, title: 'Logic Building', modules: 'Conditions · Loops · Patterns', topics: 13, focus: 'Boolean logic, if/elif/else, for & while loops, range, break/continue/pass, nested loops, pattern programming.' },
  { order: 3, title: 'Core Python', modules: 'Strings · Lists · Tuples & Sets · Dictionaries', topics: 17, focus: 'Indexing, slicing, methods, iteration, nested collections, list and dictionary comprehensions.' },
  { order: 4, title: 'Functions & Modular Programming', modules: 'Functions · Arguments · Functional tools · Modules', topics: 16, focus: 'Parameters, return values, scope, lambda, map/filter/reduce, modules, packages and imports.' },
  { order: 5, title: 'Intermediate Python', modules: 'Exceptions · Files · JSON · OOP', topics: 19, focus: 'try/except/finally, custom exceptions, file I/O, OOP, inheritance, encapsulation and magic methods.' },
  { order: 6, title: 'Advanced Python', modules: 'Iterators · Decorators · Regex · Runtime · Testing · Concurrency', topics: 20, focus: 'Generators, decorators, context managers, regex, memory model, typing, dataclasses, unittest, APIs, SQLite, async, threading.' },
  { order: 7, title: 'Practical Python Development', modules: '10 guided projects', topics: 10, focus: 'Calculator, number guessing, quiz app, student management, expense tracker, to-do list, file organizer, contact book, weather API app, database app.' },
  { order: 8, title: 'Python for Problem Solving & DSA', modules: 'Complexity · Structures · Algorithms', topics: 20, focus: 'Complexity, arrays, strings, searching, sorting, recursion, backtracking, linked lists, stacks, queues, hash maps, trees, BSTs, heaps, graphs, greedy, DP.' },
];
