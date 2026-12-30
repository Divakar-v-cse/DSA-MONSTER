export type TrackLang = 'python' | 'c' | 'cpp' | 'java' | 'javascript';

export const LOCK_MESSAGE = 'Complete the previous topic to unlock this level.';

export const LANG_META: Record<TrackLang, { label: string; monaco: string; short: string }> = {
  python: { label: 'Python', monaco: 'python', short: 'PY' },
  c: { label: 'C', monaco: 'c', short: 'C' },
  cpp: { label: 'C++', monaco: 'cpp', short: 'C++' },
  java: { label: 'Java', monaco: 'java', short: 'JV' },
  javascript: { label: 'JavaScript', monaco: 'javascript', short: 'JS' },
};

export const STAGES = [
  { key: 'concept', n: 1, label: 'Concept reading', labelKn: 'ಪರಿಕಲ್ಪನೆ ಓದುವುದು', tab: 'Read' },
  { key: 'visual', n: 2, label: 'Visual explanation', labelKn: 'ದೃಶ್ಯ ವಿವರಣೆ', tab: 'Visual' },
  { key: 'code', n: 3, label: 'Code explanation', labelKn: 'ಕೋಡ್ ವಿವರಣೆ', tab: 'Code' },
  { key: 'teacher', n: 4, label: 'Teacher example', labelKn: 'ಶಿಕ್ಷಕರ ಉದಾಹರಣೆ', tab: 'Teacher' },
  { key: 'practice', n: 5, label: 'You solve one', labelKn: 'ನೀವು ಪರಿಹರಿಸಿ', tab: 'Solve' },
  { key: 'logic', n: 6, label: 'Logic problems', labelKn: 'ತರ್ಕ ಸಮಸ್ಯೆಗಳು', tab: 'Logic' },
  { key: 'mastery', n: 7, label: 'Mastery test', labelKn: 'ಪ್ರಾವೀಣ್ಯ ಪರೀಕ್ಷೆ', tab: 'Mastery' },
] as const;

export type StageKey = (typeof STAGES)[number]['key'];
export type UiLang = 'en' | 'kn';

export type StageFlags = {
  conceptDone: boolean;
  visualDone: boolean;
  codeDone: boolean;
  teacherDone: boolean;
  practiceDone: boolean;
  logicPassed: boolean;
  masteryPassed: boolean;
};

export type LanguageInfo = {
  key: TrackLang;
  name: string;
  tagline: string;
  description: string;
  color: string;
  color2: string;
  icon: string;
  order: number;
};

export type LanguageCard = LanguageInfo & {
  totalTopics: number;
  completedTopics: number;
  percent: number;
  moduleCount?: number;
  comingSoonTopics?: number;
  selected: boolean;
  started: boolean;
};

export type RoadmapTopic = {
  id: string;
  slug: string;
  order: number;
  title: string;
  titleKn: string;
  summary: string;
  summaryKn: string;
  minutes: number;
  xpReward: number;
  evolutionPoints: number;
  moduleId: string;
  status: 'COMPLETED' | 'CURRENT' | 'LOCKED' | 'COMING_SOON';
  published?: boolean;
  stages: StageFlags | null;
  completedAt: string | null;
  badgeKey: string | null;
};

export type RoadmapModule = {
  id: string;
  order: number;
  title: string;
  titleKn: string;
  description: string;
  icon: string;
  topics: RoadmapTopic[];
};

export type RoadmapSummary = {
  totalTopics: number;
  comingSoonTopics?: number;
  completedTopics: number;
  lockedTopics: number;
  percent: number;
  allCompleted: boolean;
  xpEarned: number;
  evolutionPoints: number;
  currentTopic: {
    slug: string;
    title: string;
    titleKn: string;
    order: number;
    moduleOrder: number | null;
    moduleTitle: string | null;
    moduleTitleKn: string | null;
  } | null;
};

export type RoadmapResponse = { language: LanguageInfo; modules: RoadmapModule[]; summary: RoadmapSummary };

export type ProgressStats = {
  xpToday: number;
  topicsToday: number;
  dailyGoalXp: number;
  challengeAttempts: number;
  challengeAccepted: number;
  challengeSuccessRate: number;
  solvedProblems: number;
  streak: number;
};

export type ProgressResponse = RoadmapResponse & {
  stats: ProgressStats;
  user: { xp: number; level: number; rank: string; evolutionPoints: number; selectedLanguage: string | null };
};

export type CodeNote = { line: number; en: string; kn: string };
export type CodeLesson = {
  syntax: string;
  code: string;
  stdin?: string;
  output: string;
  explain: CodeNote[];
  execution: { en: string; kn: string }[];
  tryIt: { en: string; kn: string };
};

export type ExerciseAnswer = Record<TrackLang, string>;
export type Exercise = {
  prompt: string;
  promptKn: string;
  hints: string[];
  hintsKn: string[];
  answer: ExerciseAnswer;
  explain: string;
  explainKn: string;
};

export type VisualStep = {
  label: string;
  labelKn: string;
  detail: string;
  detailKn: string;
  values?: string[];
  highlight?: number[];
};

export type TopicVisual = { type: string; title: string; titleKn: string; steps: VisualStep[] };

export type TopicConceptSide = { what: string; why: string; real: string; how: string; rules: string[]; mistakes: string[] };
export type TopicConcept = { en: TopicConceptSide; kn: TopicConceptSide };

export type TopicTeacher = {
  problem: { en: string; kn: string };
  inputExample: string;
  outputExample: string;
  thinking: { title: string; titleKn: string; en: string; kn: string }[];
  code: string;
  stdin: string;
  expected: string;
  explain: { line: number; en: string; kn: string }[];
  verify: { en: string; kn: string };
  why: { en: string; kn: string };
  check: { question: { en: string; kn: string }; options: string[]; optionsKn?: string[] };
};

export type TopicMasteryQuestion = { kind: 'MCQ' | 'OUTPUT' | 'ERROR'; prompt: { en: string; kn: string }; options: string[] };

export type TopicContent = {
  version: number;
  language: TrackLang;
  concept: TopicConcept;
  visual: TopicVisual;
  code: CodeLesson;
  exercises: Exercise[];
  teacher?: TopicTeacher;
  mastery?: { passPercent: number; questions: TopicMasteryQuestion[] };
};

export type TopicProblem = {
  slug: string;
  title: string;
  titleKn: string;
  kind: 'GUIDED' | 'LOGIC';
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  statement: string;
  statementKn: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  examples: { input: string; output: string; explanation: string }[];
  hints: string[];
  starterCode: Record<string, string>;
  xpReward: number;
  order: number;
  solved: boolean;
  attempts: number;
};

export type TopicPayload = {
  language: LanguageInfo;
  topic: {
    id: string;
    slug: string;
    order: number;
    title: string;
    titleKn: string;
    summary: string;
    summaryKn: string;
    minutes: number;
    xpReward: number;
    evolutionPoints: number;
    module: { order: number; title: string; titleKn: string } | null;
    content: TopicContent;
    totalTopics: number;
  };
  progress: StageFlags & { status: string; attempts: { exercise: number; text: string }[]; teacherAttempts?: number; masteryAttempts?: number; bestMasteryScore?: number };
  completion: { badgeKey: string; xpAwarded: number; evolutionPoints: number; completedAt: string } | null;
  problems: TopicProblem[];
  navigation: {
    prev: { slug: string; title: string; titleKn: string } | null;
    next: { slug: string; title: string; titleKn: string; locked: boolean } | null;
  };
};

export type RewardPayload = {
  completed: boolean;
  alreadyCompleted: boolean;
  topic: { slug: string; title: string; titleKn: string; order: number; moduleOrder: number | null };
  reward: {
    xp: number;
    evolutionPoints: number;
    badgeKey: string;
    percent: number;
    completedTopics: number;
    totalTopics: number;
    nextTopic: { slug: string; title: string; titleKn: string; order: number; minutes: number; xpReward: number } | null;
    leveledUp: boolean;
    level: number;
    rank: string;
    totalXp: number;
    totalEvolutionPoints: number;
    motivation: { en: string; kn: string; subEn: string; subKn: string };
  };
  language: LanguageInfo;
};

export type RunResult = {
  mode: 'run';
  status: string;
  passedTests: number;
  totalTests: number;
  compileOutput: string | null;
  message?: string;
  results: { index: number; hidden?: boolean; status: string; passed: boolean; runtimeMs: number; input?: string; expected?: string; actual?: string; stderr?: string }[];
};

export type SubmitResult = {
  mode: 'submit';
  submissionId?: string;
  accepted: boolean;
  status: string;
  passedTests: number;
  totalTests: number;
  compileOutput: string | null;
  message?: string;
  flagged?: boolean;
  integrity?: { pastesBlocked: number; bulkInsertions: number };
  solvedCount?: number;
  totalProblems?: number;
  kind?: 'GUIDED' | 'LOGIC';
  stageFlags?: StageFlags;
  logicSolved?: number;
  logicTotal?: number;
  canComplete?: boolean;
  missingStages?: string[];
  unsolvedProblems?: string[];
  results: { index: number; hidden: boolean; status: string; passed: boolean; runtimeMs: number; input?: string; expected?: string; actual?: string; stderr?: string }[];
};

export type PlaygroundResult = {
  status: string;
  stdout: string;
  stderr: string;
  compileOutput: string | null;
  runtimeMs: number;
  memoryKb: number | null;
  message?: string;
};

export function stageDone(progress: StageFlags, key: StageKey): boolean {
  if (key === 'concept') return !!progress.conceptDone;
  if (key === 'visual') return !!progress.visualDone;
  if (key === 'code') return !!progress.codeDone;
  if (key === 'teacher') return !!progress.teacherDone;
  if (key === 'practice') return !!progress.practiceDone;
  if (key === 'logic') return !!progress.logicPassed;
  if (key === 'mastery') return !!progress.masteryPassed;
  return false;
}

export function normalizeOut(s: string | null | undefined): string {
  return (s || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .join('\n')
    .replace(/\n+$/g, '');
}
