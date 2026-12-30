export type RankInfo = { name: string; nameKn: string; tier: string };
export type LevelProgress = { level: number; xpIntoLevel: number; xpForNext: number; xpToNext: number; percent: number; rank: RankInfo };

export type User = {
  id: string;
  name: string;
  username: string;
  email: string;
  role: 'STUDENT' | 'ADMIN';
  college: string;
  bio: string;
  avatarKey: string;
  avatarConfig: { skin?: string; horns?: string; aura?: string; title?: string };
  xp: number;
  coins: number;
  level: number;
  streak: number;
  bestStreak: number;
  rankInfo: RankInfo;
  levelProgress: LevelProgress;
  createdAt?: string;
};

export type Mission = {
  id: string;
  key: string;
  title: string;
  titleKn: string;
  description: string;
  targetType: string;
  targetCount: number;
  progress: number;
  completed: boolean;
  claimed: boolean;
  xpReward: number;
  icon: string;
  percent: number;
};

export type Quest = {
  id: string;
  key: string;
  title: string;
  description: string;
  targetType: string;
  targetCount: number;
  progress: number;
  completed: boolean;
  claimed: boolean;
  xpReward: number;
  icon: string;
  percent: number;
};

export type Achievement = {
  id: string;
  key: string;
  title: string;
  titleKn: string;
  description: string;
  icon: string;
  tier: string;
  xpReward: number;
  unlocked: boolean;
  unlockedAt: string | null;
};

export type WorldSummary = {
  id: string;
  slug: string;
  order: number;
  title: string;
  titleKn: string;
  subtitle: string;
  description?: string;
  descriptionKn?: string;
  accent: string;
  accent2: string;
  art: string;
  icon: string;
  minLevel: number;
  estimatedHours?: number;
  tags?: string[];
  lessonsTotal: number;
  lessonsCompleted: number;
  percent: number;
  status: 'LOCKED' | 'AVAILABLE' | 'IN_PROGRESS' | 'COMPLETED';
  bossDefeated: boolean;
  bossTitle?: string | null;
  boss?: { id: string; title: string; xpReward: number; requiredLevel: number; defeated: boolean } | null;
};

export type ProblemCard = {
  id: string;
  slug: string;
  title: string;
  titleKn?: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  xpReward: number;
  topics: string[];
  isBoss?: boolean;
  isDaily?: boolean;
  solved?: boolean;
  attempted?: boolean;
  world?: { title: string; slug: string; accent: string; order?: number } | null;
  acceptanceRate?: number;
  totalSubmissions?: number;
};

export type DashboardData = {
  user: User;
  stats: {
    problemsSolved: number;
    totalProblems: number;
    lessonsCompleted: number;
    totalLessons: number;
    bossesDefeated: number;
    totalBosses: number;
    totalSubmissions: number;
    acceptanceRate: number;
    weeklyXp: number;
    todayXp: number;
    rank: number;
    totalStudents: number;
  };
  continueLesson: {
    id: string; slug: string; title: string; minutes: number; xpReward: number;
    worldTitle: string; worldSlug: string; accent: string;
  } | null;
  worlds: WorldSummary[];
  dailyMissions: Mission[];
  weeklyQuests: Quest[];
  achievements: Achievement[];
  recommended: ProblemCard[];
  recentActivity: { id: string; status: string; language: string; createdAt: string; runtimeMs: number | null; problem: { title: string; slug: string; difficulty: string } }[];
  activity: { date: string; xp: number }[];
  leaderboardPreview: LeaderboardEntry[];
};

export type LeaderboardEntry = {
  rank: number;
  id: string;
  name: string;
  username: string;
  college: string;
  xp: number;
  score?: number;
  weeklyXp?: number;
  level: number;
  rankName: string;
  streak: number;
  avatarConfig: any;
  isMe?: boolean;
};

export type LeaderboardData = {
  scope: string;
  entries: LeaderboardEntry[];
  me: LeaderboardEntry | null;
  total: number;
};

export type LessonDetail = {
  lesson: {
    id: string;
    slug: string;
    order: number;
    title: string;
    titleKn: string;
    summary: string;
    summaryKn: string;
    minutes: number;
    xpReward: number;
    world: { id: string; slug: string; title: string; titleKn: string; accent: string; accent2: string; minLevel: number; order: number };
    content: {
      visual: string;
      complexity: { time: string; space: string } | null;
      code: { language: string; caption: string; source: string } | null;
      en: LocalizedLesson;
      kn: LocalizedLesson;
    };
  };
  progress: { status: string; quizScore: number; completedAt: string | null };
  prev: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
  practice: ProblemCard[];
};

export type LocalizedLesson = {
  hook: string;
  sections: [string, string][];
  keyPoints: string[];
  quiz: { q: string; options: string[] } | null;
};

export type ProblemDetail = {
  problem: {
    id: string;
    slug: string;
    title: string;
    titleKn: string;
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    statement: string;
    inputFormat: string;
    outputFormat: string;
    constraints: string;
    examples: { input: string; output: string; explanation?: string }[];
    hints: string[];
    starterCode: Record<string, string>;
    topics: string[];
    xpReward: number;
    isBoss: boolean;
    isDaily: boolean;
    world: { title: string; slug: string; accent: string; accent2: string } | null;
    timeLimitMs: number;
    memoryLimitMb: number;
    testCount: number;
    sampleTests: { input: string; output: string; explanation: string | null }[];
    editorial: string;
  };
  submissions: SubmissionRecord[];
  stats: { acceptanceRate: number; totalSubmissions: number; uniqueSolvers: number; solved: boolean };
};

export type SubmissionRecord = {
  id: string;
  language: string;
  status: string;
  passedTests: number;
  totalTests: number;
  runtimeMs: number | null;
  memoryKb: number | null;
  createdAt: string;
  sourceCode?: string;
};

export type JudgeResult = {
  mode: 'run' | 'submit';
  status: string;
  statusLabel?: string;
  passedTests: number;
  totalTests: number;
  runtimeMs: number;
  memoryKb: number;
  compileOutput?: string | null;
  errorMessage?: string | null;
  message: string;
  results: {
    index: number; isSample: boolean; passed: boolean; status: string; statusLabel: string;
    input?: string; expected?: string; actual?: string; stderr?: string; message?: string;
    runtimeMs: number; memoryKb: number | null;
  }[];
  submission?: SubmissionRecord;
  xpAwarded?: number;
  firstSolve?: boolean;
  bossDefeated?: boolean;
  award?: any;
};

export type MentorInsights = {
  summary: { solved: number; submissions: number; lessonsCompleted: number; accuracy: number };
  weakAreas: { topic: string; accuracy: number; attempts: number; wrong: number; advice: string }[];
  strengths: { topic: string; accuracy: number; attempts: number; accepted: number; wrong: number }[];
  recommendations: ProblemCard[];
  nextLessons: { slug: string; title: string; minutes: number; xpReward: number; world: { title: string; slug: string; accent: string; minLevel: number } }[];
};

export type RoomState = {
  room: {
    id: string; code: string; mode: 'SOLO_RACE' | 'TEAM_BATTLE'; status: 'WAITING' | 'ONGOING' | 'FINISHED';
    maxPlayers: number; durationSec: number; createdAt: string; startedAt: string | null; endsAt: string | null;
    hostId: string; host: { id: string; name: string; username: string; level: number; avatarConfig: any };
    teamScores: { A: number; B: number }; winnerTeam: string | null; winnerIds: string[]; timeRemainingSec: number | null; isHost: boolean;
    participants: { id: string; userId: string; name: string; username: string; level: number; avatarConfig: any; team: string; score: number; solvedAt: string | null; isMe: boolean; isHost: boolean }[];
    problem: {
      id: string; slug: string; title: string; difficulty: string; statement: string; inputFormat: string; outputFormat: string;
      constraints: string; examples: any[]; starterCode: Record<string, string>; topics: string[]; xpReward: number;
      timeLimitMs: number; memoryLimitMb: number; testCount: number; sampleTests: { input: string; output: string; explanation: string | null }[];
    };
  };
};
