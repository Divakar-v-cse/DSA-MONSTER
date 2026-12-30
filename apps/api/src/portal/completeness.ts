/**
 * Content completeness rules shared by the admin portal lists, the publish gates and the dashboard.
 * A topic or problem can only be published when every REQUIRED flag is present; the same flags drive
 * the "Complete / Missing …" badges in the admin UI.
 */

export const VISUAL_KINDS = [
  'twopointers', 'binarysearch', 'window', 'array', 'string', 'stack', 'queue', 'linkedlist',
  'tree', 'heap', 'graph', 'dp', 'backtrack', 'prefix', 'grid', 'bst', 'none',
];

export const STARTER_LANGS = ['python', 'javascript', 'cpp', 'c', 'java'];

const txt = (v: any): boolean => typeof v === 'string' && v.trim().length > 0;

export type TopicFlagKey = 'explanation' | 'kannada' | 'codeExample' | 'visual' | 'teacher' | 'practice' | 'mastery';

export const TOPIC_FLAG_LABEL: Record<TopicFlagKey, string> = {
  explanation: 'Missing English explanation',
  kannada: 'Missing Kannada translation',
  codeExample: 'Missing code example',
  visual: 'Missing visual explanation',
  teacher: 'Missing teacher example',
  practice: 'Missing practice problems',
  mastery: 'Missing mastery test',
};

export type TopicCompleteness = {
  status: 'PUBLISHED' | 'COMPLETE' | 'INCOMPLETE' | 'NOT_VALIDATED';
  flags: Record<TopicFlagKey, boolean>;
  optional: { flowchart: boolean; resources: boolean };
  missing: string[];
  authored: boolean;
};

export function topicCompleteness(topic: { content: any; published: boolean }): TopicCompleteness {
  const c: any = topic?.content && typeof topic.content === 'object' ? topic.content : {};
  const planned = !!c.planned;
  const flags: Record<TopicFlagKey, boolean> = {
    explanation: txt(c?.concept?.en?.what) && txt(c?.concept?.en?.why) && txt(c?.concept?.en?.how),
    kannada: txt(c?.concept?.kn?.what) && txt(c?.concept?.kn?.why) && txt(c?.concept?.kn?.how),
    codeExample: txt(c?.code?.code) && txt(c?.code?.output),
    visual: Array.isArray(c?.visual?.steps) && c.visual.steps.length > 0,
    teacher: txt(c?.teacher?.code) && txt(c?.teacher?.problem?.en),
    practice: Array.isArray(c?.exercises) && c.exercises.length >= 2 && c.exercises.every((e: any) => txt(e?.prompt) && txt(e?.promptKn)),
    mastery: Array.isArray(c?.mastery?.questions) && c.mastery.questions.length >= 3 && c.mastery.questions.every((q: any) => txt(q?.prompt?.en) && txt(q?.prompt?.kn)),
  };
  const missing = (Object.keys(flags) as TopicFlagKey[]).filter((k) => !flags[k]).map((k) => TOPIC_FLAG_LABEL[k]);
  const optional = {
    flowchart: Array.isArray(c?.flowchart?.steps) && c.flowchart.steps.length > 0,
    resources: Array.isArray(c?.resources) && c.resources.some((r: any) => txt(r?.title) && txt(r?.url)),
  };
  const status: TopicCompleteness['status'] = planned || !Object.values(flags).some(Boolean)
    ? 'NOT_VALIDATED'
    : missing.length
      ? 'INCOMPLETE'
      : topic.published
        ? 'PUBLISHED'
        : 'COMPLETE';
  return { status, flags, optional, missing, authored: !planned && !missing.length };
}

export type ProblemFlagKey = 'statement' | 'constraints' | 'examples' | 'testCases' | 'hiddenTests' | 'hints' | 'starters' | 'explanation' | 'complexity' | 'visualizer' | 'tags';

export const PROBLEM_FLAG_LABEL: Record<ProblemFlagKey, string> = {
  statement: 'Missing statement',
  constraints: 'Missing constraints',
  examples: 'Missing examples',
  testCases: 'Missing test cases',
  hiddenTests: 'Missing hidden tests',
  hints: 'Missing hints',
  starters: 'Missing starter code',
  explanation: 'Missing explanation',
  complexity: 'Missing complexity',
  visualizer: 'Missing visualizer mapping',
  tags: 'Missing topic tags',
};

export type ProblemCompleteness = {
  status: 'PUBLISHED' | 'COMPLETE' | 'INCOMPLETE';
  flags: Record<ProblemFlagKey, boolean>;
  missing: string[];
  sampleCount: number;
  hiddenCount: number;
};

export function problemCompleteness(p: any): ProblemCompleteness {
  const tests: any[] = Array.isArray(p?.tests) ? p.tests : [];
  const sampleCount = tests.filter((t) => t.isSample).length;
  const hiddenCount = tests.length - sampleCount;
  const examples: any[] = Array.isArray(p?.examples) ? p.examples : [];
  const flags: Record<ProblemFlagKey, boolean> = {
    statement: txt(p?.title) && txt(p?.statement),
    constraints: txt(p?.constraints),
    examples: examples.length > 0 && examples.every((e) => txt(e?.input) && txt(e?.output)),
    testCases: tests.length >= 4 && sampleCount >= 1,
    hiddenTests: hiddenCount >= 1,
    hints: Array.isArray(p?.hints) && p.hints.length >= 3 && p.hints.every((h: any) => txt(h)),
    starters: STARTER_LANGS.every((l) => txt(p?.starterCode?.[l])),
    explanation: txt(p?.explanation),
    complexity: txt(p?.complexity),
    visualizer: typeof p?.visualizer === 'string' && VISUAL_KINDS.includes(p.visualizer),
    tags: Array.isArray(p?.tags) && p.tags.length > 0,
  };
  const missing = (Object.keys(flags) as ProblemFlagKey[]).filter((k) => !flags[k]).map((k) => PROBLEM_FLAG_LABEL[k]);
  const status: ProblemCompleteness['status'] = missing.length ? 'INCOMPLETE' : p?.published ? 'PUBLISHED' : 'COMPLETE';
  return { status, flags, missing, sampleCount, hiddenCount };
}
