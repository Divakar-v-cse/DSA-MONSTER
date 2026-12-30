import { PrismaClient, Role, ProgressStatus, SubmissionStatus, Difficulty } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { worldsSeed } from './data/worlds';
import { lessonsSeed, lessonId } from './data/lessons';
import { lessonContent } from './data/types';
import { problemsSeed } from './data/problems';
import { bossesSeed } from './data/bosses';
import { EVOLUTION_BY_MODULE } from './data/tracks-seed';
import { buildLangTrackSeed } from './data/langtrack-seed';
import { ARENA_PROBLEMS, arenaStarter } from './data/arena-problems';
import { ARENA_META } from '../src/arena/arena-meta';
import { MASTERY_LEVELS } from './data/mastery-levels';
import { starterFor } from './data/track-starters';
import { levelFromXp, dateKey, weekKey } from '../src/common/xp';

const prisma = new PrismaClient();
const DAY = 86400000;
const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * DAY);

const ACHIEVEMENTS = [
  { key: 'first-blood', title: 'First Blood', titleKn: 'ಮೊದಲ ರಕ್ತ', description: 'Solve your very first problem.', icon: 'Sword', tier: 'BRONZE', xpReward: 25, criteria: { type: 'solves', count: 1 } },
  { key: 'first-steps', title: 'First Steps', titleKn: 'ಮೊದಲ ಹೆಜ್ಜೆ', description: 'Complete your first lesson.', icon: 'Footprints', tier: 'BRONZE', xpReward: 25, criteria: { type: 'lessons', count: 1 } },
  { key: 'streak-3', title: 'Warming Up', titleKn: 'ಬೆಚ್ಚಗಾಗುತ್ತಿದೆ', description: 'Keep a 3-day learning streak.', icon: 'Flame', tier: 'BRONZE', xpReward: 40, criteria: { type: 'streak', count: 3 } },
  { key: 'streak-7', title: 'Unbroken', titleKn: 'ಮುರಿಯದವರು', description: 'Keep a 7-day learning streak.', icon: 'Flame', tier: 'SILVER', xpReward: 80, criteria: { type: 'streak', count: 7 } },
  { key: 'solves-10', title: 'Problem Hunter', titleKn: 'ಸಮಸ್ಯೆ ಬೇಟೆಗಾರ', description: 'Solve 10 problems in the Arena.', icon: 'Target', tier: 'SILVER', xpReward: 60, criteria: { type: 'solves', count: 10 } },
  { key: 'solves-25', title: 'Arena Veteran', titleKn: 'ಅರೇನಾ ಅನುಭವಿ', description: 'Solve 25 problems in the Arena.', icon: 'Crosshair', tier: 'GOLD', xpReward: 120, criteria: { type: 'solves', count: 25 } },
  { key: 'boss-1', title: 'Giant Slayer', titleKn: 'ದೈತ್ಯ ಸಂಹಾರಕ', description: 'Defeat your first world boss.', icon: 'Skull', tier: 'SILVER', xpReward: 50, criteria: { type: 'bosses', count: 1 } },
  { key: 'boss-5', title: 'Titan Breaker', titleKn: 'ಟೈಟನ್ ಭೇದಕ', description: 'Defeat five world bosses.', icon: 'Crown', tier: 'GOLD', xpReward: 150, criteria: { type: 'bosses', count: 5 } },
  { key: 'scholar-10', title: 'Lore Keeper', titleKn: 'ಜ್ಞಾನ ರಕ್ಷಕ', description: 'Complete 10 lessons.', icon: 'GraduationCap', tier: 'SILVER', xpReward: 80, criteria: { type: 'lessons', count: 10 } },
  { key: 'world-clear', title: 'World Conqueror', titleKn: 'ಜಗತ್ತಿನ ವಿಜೇತ', description: 'Complete every lesson and boss in a world.', icon: 'Globe2', tier: 'GOLD', xpReward: 100, criteria: { type: 'worlds_complete', count: 1 } },
  { key: 'xp-1000', title: 'Power Surge', titleKn: 'ಶಕ್ತಿ ಉತ್ಕರ್ಷ', description: 'Earn 1,000 XP.', icon: 'Zap', tier: 'SILVER', xpReward: 60, criteria: { type: 'xp', count: 1000 } },
  { key: 'level-10', title: 'Double Digits', titleKn: 'ಎರಡಂಕಿ ಮಟ್ಟ', description: 'Reach level 10.', icon: 'Star', tier: 'PLATINUM', xpReward: 150, criteria: { type: 'level', count: 10 } },
  { key: 'boss-null', title: 'The Null Slayer', titleKn: 'ನಲ್ ಸಂಹಾರಕ', description: 'Defeat The Null in the Monster Arena.', icon: 'Trophy', tier: 'LEGENDARY', xpReward: 300, criteria: { type: 'boss_key', count: 1, key: 'boss-the-null' } },
];

const MISSIONS = [
  { key: 'solve-2', title: 'Warm-up Rumble', titleKn: 'ವಾರ್ಮ್-ಅಪ್ ಕದನ', description: 'Solve 2 problems in the Arena.', targetType: 'solve', targetCount: 2, xpReward: 40, icon: 'Sword' },
  { key: 'complete-lesson', title: 'Scroll Seeker', titleKn: 'ಸುರುಳಿ ಹುಡುಕಿ', description: 'Complete 1 lesson.', targetType: 'lesson', targetCount: 1, xpReward: 35, icon: 'BookOpen' },
  { key: 'earn-xp-150', title: 'XP Hunter', titleKn: 'XP ಬೇಟೆಗಾರ', description: 'Earn 150 XP today.', targetType: 'xp', targetCount: 150, xpReward: 30, icon: 'Zap' },
  { key: 'perfect-quiz', title: 'Quiz Assassin', titleKn: 'ಕ್ವಿಜ್ ಹಂತಕ', description: 'Ace any lesson quiz on the first try.', targetType: 'perfect_quiz', targetCount: 1, xpReward: 30, icon: 'Brain' },
  { key: 'boss-attempt', title: 'Boss Scout', titleKn: 'ಬಾಸ್ ಸ್ಕೌಟ್', description: 'Face any world boss once.', targetType: 'boss_attempt', targetCount: 1, xpReward: 60, icon: 'Skull' },
];

const QUESTS = [
  { key: 'solve-7', title: 'Weekly Gauntlet', description: 'Solve 7 problems this week.', targetType: 'solve', targetCount: 7, xpReward: 150, icon: 'Swords' },
  { key: 'lessons-5', title: 'Lore Master', description: 'Complete 5 lessons this week.', targetType: 'lesson', targetCount: 5, xpReward: 120, icon: 'BookOpen' },
  { key: 'bosses-2', title: 'Titan Slayer', description: 'Defeat 2 world bosses this week.', targetType: 'boss', targetCount: 2, xpReward: 200, icon: 'Skull' },
  { key: 'xp-600', title: 'XP Overdrive', description: 'Earn 600 XP this week.', targetType: 'xp', targetCount: 600, xpReward: 100, icon: 'Zap' },
];

const SKILLS = [
  { key: 'fundamentals', name: 'Rune Basics', description: 'Variables, branches, loops and functions.', tier: 1, worldId: 'code-forest', parentKey: null, requiredLevel: 1 },
  { key: 'complexity', name: 'Complexity Sight', description: 'Read time and space growth at a glance.', tier: 1, worldId: 'complexity-cave', parentKey: null, requiredLevel: 1 },
  { key: 'arrays', name: 'Contiguous Power', description: 'Index, traverse and reshape arrays and strings.', tier: 2, worldId: 'array-kingdom', parentKey: 'fundamentals', requiredLevel: 2 },
  { key: 'sorting', name: 'Order Magic', description: 'Sort, search and binary-search answers.', tier: 2, worldId: 'sorting-desert', parentKey: 'arrays', requiredLevel: 3 },
  { key: 'two-pointers', name: 'Twin Blades', description: 'Two pointers and sliding windows.', tier: 2, worldId: 'array-kingdom', parentKey: 'arrays', requiredLevel: 3 },
  { key: 'binary-search', name: 'Half-World Sight', description: 'Search sorted spaces and monotonic predicates.', tier: 3, worldId: 'sorting-desert', parentKey: 'sorting', requiredLevel: 3 },
  { key: 'recursion', name: 'Echo Mind', description: 'Trust the call stack and recurse with confidence.', tier: 2, worldId: 'recursion-realm', parentKey: 'fundamentals', requiredLevel: 3 },
  { key: 'backtracking', name: 'Mirror Court', description: 'Choose, explore, un-choose.', tier: 3, worldId: 'recursion-realm', parentKey: 'recursion', requiredLevel: 5 },
  { key: 'linked-list', name: 'Chain Walker', description: 'Pointer surgery, reversal and fast/slow runners.', tier: 2, worldId: 'linked-dungeon', parentKey: 'fundamentals', requiredLevel: 4 },
  { key: 'stack-queue', name: 'Fortress Keeper', description: 'LIFO, FIFO and monotonic stacks.', tier: 2, worldId: 'stack-fortress', parentKey: 'arrays', requiredLevel: 4 },
  { key: 'hashing', name: 'Instant Lookup', description: 'Hash maps, sets and prefix hashing.', tier: 3, worldId: 'hashing-city', parentKey: 'arrays', requiredLevel: 5 },
  { key: 'trees', name: 'World Tree', description: 'Traversals, BST invariants and tree DP.', tier: 3, worldId: 'tree-kingdom', parentKey: 'recursion', requiredLevel: 6 },
  { key: 'heaps', name: 'Priority Peak', description: 'Heaps, top-k and two-heap streaming.', tier: 4, worldId: 'heap-mountain', parentKey: 'trees', requiredLevel: 7 },
  { key: 'tries', name: 'Prefix Power', description: 'Tries for autocomplete and prefix queries.', tier: 4, worldId: 'heap-mountain', parentKey: 'trees', requiredLevel: 8 },
  { key: 'graphs', name: 'Constellation Map', description: 'BFS, DFS, topological sort and Dijkstra.', tier: 4, worldId: 'graph-galaxy', parentKey: 'hashing', requiredLevel: 8 },
  { key: 'dp', name: 'Echo Dimension', description: 'Memoization, 1D and 2D dynamic programming.', tier: 4, worldId: 'dp-dimension', parentKey: 'recursion', requiredLevel: 9 },
  { key: 'greedy', name: 'Bold Decree', description: 'Greedy choice with exchange proofs.', tier: 4, worldId: 'greedy-empire', parentKey: 'sorting', requiredLevel: 10 },
  { key: 'bit-magic', name: 'Binary Runes', description: 'XOR, shifts and bitmask enumeration.', tier: 5, worldId: 'monster-arena', parentKey: 'complexity', requiredLevel: 10 },
  { key: 'interviews', name: 'Monster Mode', description: 'Interview patterns and optimisation under pressure.', tier: 5, worldId: 'monster-arena', parentKey: 'dp', requiredLevel: 12 },
];

const STORE_ITEMS = [
  { key: 'skin-lime', name: 'Lime Rookie', description: 'The classic Byte finish.', slot: 'skin', price: 0, rarity: 'COMMON', colors: { body: '#B6FF3B', glow: '#39E6D2' }, icon: 'Sparkles', requiredLevel: 1 },
  { key: 'skin-ember', name: 'Ember Hide', description: 'Molten orange scales with a warm glow.', slot: 'skin', price: 140, rarity: 'RARE', colors: { body: '#FF7A59', glow: '#FACC15' }, icon: 'Flame', requiredLevel: 2 },
  { key: 'skin-glacier', name: 'Glacier Scale', description: 'Frozen cyan armour from Complexity Cave.', slot: 'skin', price: 180, rarity: 'RARE', colors: { body: '#7DD3FC', glow: '#E0F2FE' }, icon: 'Snowflake', requiredLevel: 3 },
  { key: 'skin-void', name: 'Void Walker', description: 'A violet shimmer stolen from The Null.', slot: 'skin', price: 260, rarity: 'EPIC', colors: { body: '#A78BFA', glow: '#FF4FD8' }, icon: 'Moon', requiredLevel: 5 },
  { key: 'skin-solar', name: 'Solar Sovereign', description: 'Gold-plated scales that radiate confidence.', slot: 'skin', price: 320, rarity: 'LEGENDARY', colors: { body: '#FACC15', glow: '#FF9F43' }, icon: 'Sun', requiredLevel: 8 },
  { key: 'horns-crystal', name: 'Crystal Horns', description: 'Default amethyst horns.', slot: 'horns', price: 0, rarity: 'COMMON', colors: { color: '#A78BFA' }, icon: 'Gem', requiredLevel: 1 },
  { key: 'horns-obsidian', name: 'Obsidian Horns', description: 'Dark horns forged in Linked Dungeon.', slot: 'horns', price: 120, rarity: 'RARE', colors: { color: '#334155' }, icon: 'Shield', requiredLevel: 3 },
  { key: 'horns-golden', name: 'Golden Horns', description: 'For monsters who like to shine.', slot: 'horns', price: 240, rarity: 'LEGENDARY', colors: { color: '#FDE047' }, icon: 'Crown', requiredLevel: 8 },
  { key: 'aura-spark', name: 'Static Spark', description: 'A subtle cyan crackle.', slot: 'aura', price: 0, rarity: 'COMMON', colors: { color: '#39E6D2' }, icon: 'Zap', requiredLevel: 1 },
  { key: 'aura-emerald', name: 'Emerald Aura', description: 'Neon green energy trails.', slot: 'aura', price: 100, rarity: 'RARE', colors: { color: '#B6FF3B' }, icon: 'Wind', requiredLevel: 2 },
  { key: 'aura-plasma', name: 'Plasma Field', description: 'A violet storm orbiting your avatar.', slot: 'aura', price: 180, rarity: 'EPIC', colors: { color: '#A78BFA' }, icon: 'Orbit', requiredLevel: 5 },
  { key: 'aura-aurora', name: 'Aurora Crown', description: 'A shifting aurora for legends.', slot: 'aura', price: 300, rarity: 'LEGENDARY', colors: { color: '#22D3EE' }, icon: 'Sparkles', requiredLevel: 10 },
  { key: 'title-rookie', name: 'Rookie', description: 'Everyone starts somewhere.', slot: 'title', price: 0, rarity: 'COMMON', colors: { text: 'Rookie' }, icon: 'Tag', requiredLevel: 1 },
  { key: 'title-bug-slayer', name: 'Bug Slayer', description: 'Displayed under your name.', slot: 'title', price: 100, rarity: 'RARE', colors: { text: 'Bug Slayer' }, icon: 'Bug', requiredLevel: 2 },
  { key: 'title-recursion-royalty', name: 'Recursion Royalty', description: 'For those who trust the stack.', slot: 'title', price: 180, rarity: 'EPIC', colors: { text: 'Recursion Royalty' }, icon: 'Repeat', requiredLevel: 5 },
  { key: 'title-null-slayer', name: 'The Null Slayer', description: 'Only those who defeat The Null may wear it.', slot: 'title', price: 500, rarity: 'LEGENDARY', colors: { text: 'The Null Slayer' }, icon: 'Trophy', requiredLevel: 15 },
];

const STUDENTS = [
  { name: 'Ananya Shetty', username: 'ananya', email: 'ananya@dsamonster.in', college: 'BMS College of Engineering', xp: 7350, coins: 520, streak: 14, bestStreak: 21, weekly: 1620 },
  { name: 'Rohan Mehta', username: 'rohan', email: 'rohan@dsamonster.in', college: 'IIT Bombay', xp: 6890, coins: 480, streak: 9, bestStreak: 17, weekly: 1480 },
  { name: 'Kavya Nair', username: 'kavya', email: 'kavya@dsamonster.in', college: 'NIT Surathkal', xp: 5620, coins: 410, streak: 5, bestStreak: 12, weekly: 1200 },
  { name: 'Aditya Verma', username: 'aditya', email: 'aditya@dsamonster.in', college: 'VIT Vellore', xp: 4980, coins: 360, streak: 3, bestStreak: 9, weekly: 980 },
  { name: 'Meera Iyer', username: 'meera', email: 'meera@dsamonster.in', college: 'PES University', xp: 4210, coins: 330, streak: 8, bestStreak: 15, weekly: 880 },
  { name: 'Sahil Khan', username: 'sahil', email: 'sahil@dsamonster.in', college: 'MS Ramaiah Institute of Technology', xp: 3770, coins: 290, streak: 2, bestStreak: 8, weekly: 760 },
  { name: 'Diya Patel', username: 'diya', email: 'diya@dsamonster.in', college: 'BIT Bangalore', xp: 3140, coins: 250, streak: 4, bestStreak: 11, weekly: 640 },
  { name: 'Karthik Reddy', username: 'karthik', email: 'karthik@dsamonster.in', college: 'CBIT Hyderabad', xp: 2680, coins: 220, streak: 1, bestStreak: 7, weekly: 540 },
  { name: 'Sneha Kulkarni', username: 'sneha', email: 'sneha@dsamonster.in', college: 'COEP Pune', xp: 2210, coins: 190, streak: 6, bestStreak: 13, weekly: 430 },
  { name: 'Farhan Ali', username: 'farhan', email: 'farhan@dsamonster.in', college: 'Jamia Millia Islamia', xp: 1760, coins: 160, streak: 0, bestStreak: 6, weekly: 360 },
  { name: 'Ishita Bose', username: 'ishita', email: 'ishita@dsamonster.in', college: 'Jadavpur University', xp: 1380, coins: 140, streak: 2, bestStreak: 5, weekly: 290 },
  { name: 'Nikhil Jain', username: 'nikhil', email: 'nikhil@dsamonster.in', college: 'Manipal Institute of Technology', xp: 960, coins: 110, streak: 1, bestStreak: 4, weekly: 220 },
  { name: 'Tanvi Desai', username: 'tanvi', email: 'tanvi@dsamonster.in', college: 'DAIICT Gandhinagar', xp: 540, coins: 90, streak: 0, bestStreak: 3, weekly: 150 },
  { name: 'Riya Sharma', username: 'riya', email: 'riya@dsamonster.in', college: 'RV College of Engineering', xp: 260, coins: 70, streak: 2, bestStreak: 2, weekly: 90 },
  { name: 'Vihaan Rao', username: 'vihaan', email: 'vihaan@dsamonster.in', college: 'RV College of Engineering', xp: 140, coins: 60, streak: 1, bestStreak: 1, weekly: 40 },
];

async function main() {
  console.log('Resetting DSA MONSTER database…');
  await prisma.masteryExamEvent.deleteMany();
  await prisma.masteryExamAttempt.deleteMany();
  await prisma.masteryExam.deleteMany();
  await prisma.masteryLevelCompletion.deleteMany();
  await prisma.masterySubmission.deleteMany();
  await prisma.masteryTopicCompletion.deleteMany();
  await prisma.masteryProgress.deleteMany();
  await prisma.masteryTestCase.deleteMany();
  await prisma.masteryProblem.deleteMany();
  await prisma.masteryTopic.deleteMany();
  await prisma.masteryModule.deleteMany();
  await prisma.masteryLevel.deleteMany();
  await prisma.arenaSubmission.deleteMany();
  await prisma.arenaTestCase.deleteMany();
  await prisma.arenaProblem.deleteMany();
  await prisma.trackSubmission.deleteMany();
  await prisma.topicCompletion.deleteMany();
  await prisma.trackProgress.deleteMany();
  await prisma.trackTestCase.deleteMany();
  await prisma.trackProblem.deleteMany();
  await prisma.trackTopic.deleteMany();
  await prisma.trackModule.deleteMany();
  await prisma.language.deleteMany();
  await prisma.roomParticipant.deleteMany();
  await prisma.room.deleteMany();
  await prisma.mentorMessage.deleteMany();
  await prisma.userInventory.deleteMany();
  await prisma.userSkill.deleteMany();
  await prisma.bossCompletion.deleteMany();
  await prisma.userQuest.deleteMany();
  await prisma.userMission.deleteMany();
  await prisma.userAchievement.deleteMany();
  await prisma.xpEvent.deleteMany();
  await prisma.progress.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.friendship.deleteMany();
  await prisma.testCase.deleteMany();
  await prisma.bossBattle.deleteMany();
  await prisma.problem.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.storeItem.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.mission.deleteMany();
  await prisma.quest.deleteMany();
  await prisma.world.deleteMany();
  await prisma.user.deleteMany();
  await prisma.setting.deleteMany();

  // ── Settings ────────────────────────────────────────────────
  await prisma.setting.createMany({
    data: [
      { key: 'xp', value: { lessonBase: 60, problemBase: 50, bossBase: 150, perfectQuizBonus: 15, streakBonus: 10, firstSolveBonus: 10 } },
      { key: 'ai', value: { systemPrompt: 'You are Byte, the DSA MONSTER mentor. Explain with clarity, use small examples, never reveal full solutions to active problems unless asked for a review.', model: process.env.AI_MODEL || 'local-mentor', temperature: 0.6, enabled: true } },
      { key: 'platform', value: { season: 'Season 01', registrationOpen: true, maintenance: false, announcement: 'The Null has awoken in the Monster Arena. Season 01 is live.' } },
    ],
  });

  // ── Worlds, lessons, problems ───────────────────────────────
  for (const w of worldsSeed) {
    await prisma.world.create({ data: w });
  }
  console.log(`  worlds: ${worldsSeed.length}`);

  for (const l of lessonsSeed) {
    await prisma.lesson.create({
      data: {
        id: lessonId(l.world, l.slug),
        worldId: l.world,
        slug: l.slug,
        order: l.order,
        title: l.title,
        titleKn: l.titleKn,
        summary: l.summary,
        summaryKn: l.summaryKn,
        content: lessonContent(l) as any,
        xpReward: l.xpReward,
        minutes: l.minutes,
      },
    });
  }
  console.log(`  lessons: ${lessonsSeed.length}`);

  const problemIdBySlug = new Map<string, string>();
  for (const p of problemsSeed) {
    const created = await prisma.problem.create({
      data: {
        id: p.slug,
        slug: p.slug,
        title: p.title,
        titleKn: p.titleKn,
        difficulty: p.difficulty as Difficulty,
        statement: p.statement,
        inputFormat: p.inputFormat,
        outputFormat: p.outputFormat,
        constraints: p.constraints,
        examples: p.examples as any,
        hints: p.hints as any,
        starterCode: p.starterCode as any,
        topics: p.topics,
        xpReward: p.xpReward,
        worldId: p.world,
        isBoss: p.isBoss,
        isDaily: ['sum-of-evens', 'two-sum-indices', 'binary-search-index', 'single-number'].includes(p.slug),
        editorial: p.editorial,
        timeLimitMs: p.timeLimitMs,
        memoryLimitMb: p.memoryLimitMb,
        order: p.order,
        testCases: {
          create: p.tests.map((t, i) => ({
            input: t.input,
            expectedOutput: t.output,
            isSample: t.isSample,
            explanation: t.explanation ?? null,
            order: i,
          })),
        },
      },
    });
    problemIdBySlug.set(p.slug, created.id);
  }
  console.log(`  problems: ${problemsSeed.length} (with ${problemsSeed.reduce((s, p) => s + p.tests.length, 0)} test cases)`);

  for (const b of bossesSeed) {
    await prisma.bossBattle.create({
      data: {
        id: `boss--${b.worldId}`,
        worldId: b.worldId,
        title: b.title,
        description: b.description,
        problemId: problemIdBySlug.get(b.problemSlug)!,
        requiredLevel: b.requiredLevel,
        xpReward: b.xpReward,
        badgeKey: b.badgeKey,
      },
    });
  }

  // ── Gamification config ─────────────────────────────────────
  for (const a of ACHIEVEMENTS) {
    await prisma.achievement.create({ data: { id: `ach--${a.key}`, ...a, criteria: a.criteria as any } });
  }
  for (const m of MISSIONS) {
    await prisma.mission.create({ data: { id: `mission--${m.key}`, ...m } });
  }
  for (const q of QUESTS) {
    await prisma.quest.create({ data: { id: `quest--${q.key}`, ...q } });
  }
  for (const s of SKILLS) {
    await prisma.skill.create({ data: { id: `skill--${s.key}`, ...s } });
  }
  for (const item of STORE_ITEMS) {
    await prisma.storeItem.create({ data: { id: `item--${item.key}`, ...item, colors: item.colors as any } });
  }

  // ── Users ───────────────────────────────────────────────────
  const adminHash = await bcrypt.hash('Admin@123', 10);
  const studentHash = await bcrypt.hash('Student@123', 10);
  const admin = await prisma.user.create({
    data: {
      id: 'user--admin',
      email: 'admin@dsamonster.in',
      username: 'admin',
      passwordHash: adminHash,
      name: 'Monster Admin',
      role: Role.ADMIN,
      college: 'DSA MONSTER HQ',
      avatarKey: 'byte',
      xp: 0,
      level: 1,
      coins: 999,
      bio: 'Keeper of the DSA MONSTER universe.',
    },
  });
  const demo = await prisma.user.create({
    data: {
      id: 'user--arjun',
      email: 'student@dsamonster.in',
      username: 'arjun',
      passwordHash: studentHash,
      name: 'Arjun Rao',
      role: Role.STUDENT,
      college: 'RV College of Engineering',
      avatarKey: 'byte',
      avatarConfig: { skin: 'lime', horns: 'crystal', aura: 'emerald', title: 'Bug Slayer' },
      xp: 2480,
      coins: 340,
      level: levelFromXp(2480),
      streak: 7,
      bestStreak: 12,
      lastActiveDate: now,
      bio: 'Leveling up one problem at a time. Currently hunting bosses in the Sorting Desert.',
    },
  });
  const studentIds: string[] = [];
  for (const s of STUDENTS) {
    const u = await prisma.user.create({
      data: {
        id: `user--${s.username}`,
        email: s.email,
        username: s.username,
        passwordHash: studentHash,
        name: s.name,
        role: Role.STUDENT,
        college: s.college,
        xp: s.xp,
        level: levelFromXp(s.xp),
        coins: s.coins,
        streak: s.streak,
        bestStreak: s.bestStreak,
        lastActiveDate: s.streak > 0 ? daysAgo(0) : daysAgo(2),
        avatarConfig: { skin: 'lime', horns: 'crystal', aura: 'spark', title: 'Rookie' },
      },
    });
    studentIds.push(u.id);
    await prisma.xpEvent.create({
      data: { userId: u.id, amount: s.weekly, reason: 'Weekly XP', sourceType: 'weekly', createdAt: daysAgo(1) },
    });
  }
  console.log(`  users: ${STUDENTS.length + 2}`);

  // Weekly XP events for demo (sum 1330)
  for (const [i, amount] of [260, 190, 210, 220, 180, 150, 120].entries()) {
    await prisma.xpEvent.create({
      data: { userId: demo.id, amount, reason: i % 2 === 0 ? 'Problem solved' : 'Lesson completed', sourceType: i % 2 === 0 ? 'problem' : 'lesson', createdAt: daysAgo(i) },
    });
  }

  // ── Demo progress ───────────────────────────────────────────
  const lessonsByWorld = new Map<string, typeof lessonsSeed>();
  for (const l of lessonsSeed) {
    const list = lessonsByWorld.get(l.world) ?? [];
    list.push(l);
    lessonsByWorld.set(l.world, list);
  }
  const completeLessonSlugs = new Set<string>([
    ...(lessonsByWorld.get('code-forest') ?? []).map((l) => l.slug),
    ...(lessonsByWorld.get('complexity-cave') ?? []).map((l) => l.slug),
    ...(lessonsByWorld.get('array-kingdom') ?? []).map((l) => l.slug),
    ...(lessonsByWorld.get('sorting-desert') ?? []).slice(0, 2).map((l) => l.slug),
    ...(lessonsByWorld.get('recursion-realm') ?? []).slice(0, 1).map((l) => l.slug),
  ]);
  let dayOffset = 18;
  for (const l of lessonsSeed) {
    if (completeLessonSlugs.has(l.slug)) {
      await prisma.progress.create({
        data: { userId: demo.id, lessonId: lessonId(l.world, l.slug), status: ProgressStatus.COMPLETED, quizScore: 100, completedAt: daysAgo(dayOffset), updatedAt: daysAgo(dayOffset) },
      });
      dayOffset = Math.max(1, dayOffset - 1);
    } else if (l.world === 'sorting-desert' && l.order === 3) {
      await prisma.progress.create({
        data: { userId: demo.id, lessonId: lessonId(l.world, l.slug), status: ProgressStatus.IN_PROGRESS, quizScore: 0, updatedAt: daysAgo(0) },
      });
    }
  }

  // ── Demo submissions ────────────────────────────────────────
  const acceptedSlugs = [
    ['sum-of-evens', 16], ['fizzbuzz-range', 15], ['prime-count', 14],
    ['count-pairs-sum', 13], ['pair-sum-exists', 12], ['second-largest', 11],
    ['max-window-sum', 10], ['longest-unique-substring', 9], ['binary-search-index', 8],
    ['kth-smallest', 7], ['min-eating-speed', 5], ['digit-sum-recursive', 4],
    ['climb-stairs-ways', 2],
  ] as const;
  for (const [slug, d] of acceptedSlugs) {
    const p = problemsSeed.find((x) => x.slug === slug)!;
    await prisma.submission.create({
      data: {
        userId: demo.id,
        problemId: slug,
        language: 'python',
        sourceCode: '# Accepted reference attempt\nprint("accepted")',
        status: SubmissionStatus.ACCEPTED,
        passedTests: p.tests.length,
        totalTests: p.tests.length,
        runtimeMs: 24 + ((slug.length * 7) % 60),
        memoryKb: 6200 + ((slug.length * 131) % 4200),
        results: p.tests.map((t) => ({ passed: true, input: t.input.slice(0, 80), expected: t.output.slice(0, 80), actual: t.output.slice(0, 80), runtimeMs: 18 })),
        createdAt: daysAgo(d),
      },
    });
  }
  const wrongAttempts = [
    ['kth-smallest', 7.2, SubmissionStatus.WRONG_ANSWER, 3, 5],
    ['min-eating-speed', 5.3, SubmissionStatus.TIME_LIMIT_EXCEEDED, 4, 5],
    ['longest-unique-substring', 9.4, SubmissionStatus.WRONG_ANSWER, 2, 6],
  ] as const;
  for (const [slug, d, status, passed, total] of wrongAttempts) {
    await prisma.submission.create({
      data: {
        userId: demo.id,
        problemId: slug,
        language: 'python',
        sourceCode: '# Attempt that needs another look\nprint(0)',
        status,
        passedTests: passed,
        totalTests: total,
        runtimeMs: status === SubmissionStatus.TIME_LIMIT_EXCEEDED ? 2000 : 31,
        memoryKb: 7100,
        errorMessage: status === SubmissionStatus.TIME_LIMIT_EXCEEDED ? 'Time limit exceeded' : 'Output mismatch on a hidden test case',
        createdAt: daysAgo(d),
      },
    });
  }

  // Other students' submissions (for acceptance rates and activity charts)
  const sampleProblems = ['sum-of-evens', 'two-sum-indices', 'binary-search-index', 'kth-largest', 'house-robber', 'valid-parentheses', 'single-number', 'climb-stairs-dp', 'merge-intervals', 'tree-height'];
  for (const [i, uid] of studentIds.entries()) {
    const count = Math.min(6, 2 + (i % 4));
    for (let j = 0; j < count; j++) {
      const slug = sampleProblems[(i + j * 3) % sampleProblems.length];
      const p = problemsSeed.find((x) => x.slug === slug)!;
      const accepted = (i + j) % 4 !== 0;
      await prisma.submission.create({
        data: {
          userId: uid,
          problemId: slug,
          language: j % 2 === 0 ? 'python' : 'cpp',
          sourceCode: '// contestant submission',
          status: accepted ? SubmissionStatus.ACCEPTED : SubmissionStatus.WRONG_ANSWER,
          passedTests: accepted ? p.tests.length : Math.max(1, p.tests.length - 2),
          totalTests: p.tests.length,
          runtimeMs: 30 + ((i * 17 + j * 11) % 90),
          memoryKb: 6500 + ((i * 211 + j * 97) % 3000),
          createdAt: daysAgo((i + j * 2) % 14),
        },
      });
    }
  }

  // ── Demo achievements, bosses, skills, inventory, missions, quests ──
  const demoAchievements = ['first-blood', 'first-steps', 'streak-3', 'streak-7', 'solves-10', 'boss-1', 'scholar-10', 'xp-1000'];
  for (const [i, key] of demoAchievements.entries()) {
    await prisma.userAchievement.create({ data: { userId: demo.id, achievementId: `ach--${key}`, unlockedAt: daysAgo(14 - i) } });
  }
  for (const worldId of ['code-forest', 'complexity-cave', 'array-kingdom', 'sorting-desert']) {
    await prisma.bossCompletion.create({ data: { userId: demo.id, bossId: `boss--${worldId}`, completedAt: daysAgo(worldId === 'sorting-desert' ? 4 : 12) } });
  }
  const unlockedSkills = ['fundamentals', 'complexity', 'arrays', 'sorting', 'two-pointers', 'binary-search', 'recursion', 'linked-list', 'stack-queue', 'hashing', 'greedy', 'bit-magic'];
  for (const [i, key] of unlockedSkills.entries()) {
    await prisma.userSkill.create({ data: { userId: demo.id, skillId: `skill--${key}`, unlockedAt: daysAgo(20 - i) } });
  }
  for (const key of ['aura-emerald', 'title-bug-slayer', 'horns-obsidian', 'skin-ember']) {
    await prisma.userInventory.create({ data: { userId: demo.id, itemId: `item--${key}`, acquiredAt: daysAgo(6) } });
  }
  // owned skin-ember isn't equipped, equipped items must exist in inventory (defaults are free)
  const today = dateKey(now);
  const dayIndex = Math.floor(now.getTime() / DAY);
  const todaysMissions = [MISSIONS[dayIndex % MISSIONS.length], MISSIONS[(dayIndex + 1) % MISSIONS.length], MISSIONS[(dayIndex + 2) % MISSIONS.length]];
  for (const m of todaysMissions) {
    let progress = 0;
    if (m.key === 'solve-2') progress = 1;
    if (m.key === 'earn-xp-150') progress = 120;
    await prisma.userMission.create({
      data: { userId: demo.id, missionId: `mission--${m.key}`, date: today, progress, completed: progress >= m.targetCount },
    });
  }
  const wk = weekKey(now);
  for (const q of QUESTS) {
    const progress = q.key === 'solve-7' ? 4 : q.key === 'lessons-5' ? 2 : q.key === 'bosses-2' ? 1 : 380;
    await prisma.userQuest.create({ data: { userId: demo.id, questId: `quest--${q.key}`, weekKey: wk, progress } });
  }

  // ── Friends ─────────────────────────────────────────────────
  const mutual = ['ananya', 'kavya', 'meera', 'sahil'];
  for (const uname of mutual) {
    await prisma.friendship.create({ data: { followerId: demo.id, followingId: `user--${uname}` } });
    await prisma.friendship.create({ data: { followerId: `user--${uname}`, followingId: demo.id } });
  }
  await prisma.friendship.create({ data: { followerId: demo.id, followingId: 'user--rohan' } });
  await prisma.friendship.create({ data: { followerId: 'user--ananya', followingId: 'user--rohan' } });
  await prisma.friendship.create({ data: { followerId: 'user--rohan', followingId: 'user--ananya' } });

  // ── Multiplayer lobby rooms ─────────────────────────────────
  const raceRoom = await prisma.room.create({
    data: {
      code: 'RACE01',
      hostId: 'user--ananya',
      problemId: 'max-window-sum',
      mode: 'SOLO_RACE',
      status: 'WAITING',
      maxPlayers: 8,
      durationSec: 900,
      participants: { create: [{ userId: 'user--ananya' }, { userId: 'user--rohan' }] },
    },
  });
  const teamRoom = await prisma.room.create({
    data: {
      code: 'TEAM01',
      hostId: 'user--rohan',
      problemId: 'kth-largest',
      mode: 'TEAM_BATTLE',
      status: 'WAITING',
      maxPlayers: 8,
      durationSec: 1200,
      participants: {
        create: [
          { userId: 'user--rohan', team: 'A' },
          { userId: 'user--kavya', team: 'A' },
          { userId: 'user--aditya', team: 'B' },
          { userId: 'user--meera', team: 'B' },
        ],
      },
    },
  });
  console.log(`  rooms: ${raceRoom.code}, ${teamRoom.code}`);

  // ---------------------------------------------------------------- learning tracks
  const tracks = buildLangTrackSeed();
  await prisma.language.createMany({ data: tracks.languages });
  await prisma.trackModule.createMany({ data: tracks.modules });
  await prisma.trackTopic.createMany({ data: tracks.topics.map(({ content, ...t }) => ({ ...t, content: content as any })) });
  await prisma.trackProblem.createMany({ data: tracks.problems.map(({ solution, ...p }) => ({ ...p, examples: p.examples as any, hints: p.hints as any, starterCode: p.starterCode as any, difficulty: p.difficulty as any })) });
  await prisma.trackTestCase.createMany({ data: tracks.tests });
  console.log(`  tracks: ${tracks.languages.length} languages, ${tracks.modules.length} modules, ${tracks.topics.length} topics, ${tracks.problems.length} problems, ${tracks.tests.length} tests`);
  await prisma.arenaProblem.createMany({
    data: ARENA_PROBLEMS.map((p, i) => ({
      id: `arena--${p.slug}`, slug: p.slug, title: p.title, titleKn: p.titleKn, level: p.level, difficulty: p.difficulty,
      tags: p.tags as any, statement: p.statement, constraints: p.constraints, examples: p.examples as any, hints: p.hints as any,
      starterCode: arenaStarter() as any, order: i + 1, timeLimitMs: p.timeLimitMs ?? 3000, published: true,
      complexity: p.complexity ?? ARENA_META[p.slug]?.complexity ?? null,
      explanation: p.explanation ?? ARENA_META[p.slug]?.explanation ?? null,
      visualizer: p.visualizer ?? ARENA_META[p.slug]?.visualizer ?? null,
    })),
  });
  const arenaTests: any[] = [];
  for (const p of ARENA_PROBLEMS) {
    const id = `arena--${p.slug}`;
    p.examples.forEach((e, i) => arenaTests.push({ id: `arenatc--${p.slug}--s${i}`, problemId: id, input: e.input, expectedOutput: e.output, isSample: true, order: i }));
    p.tests.forEach((t, i) => arenaTests.push({ id: `arenatc--${p.slug}--h${i}`, problemId: id, input: t.input, expectedOutput: t.output, isSample: false, order: 100 + i }));
  }
  await prisma.arenaTestCase.createMany({ data: arenaTests });
  console.log(`  arena: ${ARENA_PROBLEMS.length} problems, ${arenaTests.length} tests`);

  // Demo learner: Arjun follows the Python track and already conquered the first two topics.
  const solutionBySlug = new Map(tracks.problems.map((p) => [p.slug, p.solution]));
  const pythonTopics = tracks.topics.filter((t) => t.languageId === 'lang--python').sort((a, b) => a.order - b.order);
  await prisma.user.update({ where: { id: 'user--arjun' }, data: { selectedLanguage: 'python', evolutionPoints: EVOLUTION_BY_MODULE[1] + EVOLUTION_BY_MODULE[1] } });
  for (const topic of pythonTopics.slice(0, 2)) {
    await prisma.trackProgress.create({
      data: {
        userId: 'user--arjun', languageId: 'lang--python', topicId: topic.id, status: 'COMPLETED',
        conceptDone: true, visualDone: true, codeDone: true, practiceDone: true,
        exerciseResults: { attempts: [{ exercise: 0, text: 'Attempted in guided practice' }, { exercise: 1, text: 'Attempted in guided practice' }] } as any,
        completedAt: daysAgo(1),
      },
    });
    await prisma.topicCompletion.create({
      data: { userId: 'user--arjun', languageId: 'lang--python', topicId: topic.id, badgeKey: `badge--python--${topic.slug}`, xpAwarded: topic.xpReward, evolutionPoints: topic.evolutionPoints, completedAt: daysAgo(1) },
    });
    const problems = tracks.problems.filter((p) => p.topicId === topic.id);
    for (const problem of problems) {
      const total = tracks.tests.filter((t) => t.problemId === problem.id).length;
      await prisma.trackSubmission.create({
        data: { userId: 'user--arjun', problemId: problem.id, language: 'python', sourceCode: solutionBySlug.get(problem.slug) ?? '', status: 'ACCEPTED', passedTests: total, totalTests: total, runtimeMs: 18, createdAt: daysAgo(1) },
      });
    }
  }
  await prisma.trackProgress.create({ data: { userId: 'user--arjun', languageId: 'lang--python', topicId: pythonTopics[2].id, status: 'IN_PROGRESS' } });
  console.log('  demo track progress: Arjun completed 2 Python topics, topic 3 in progress');


  // ---------------------------------------------------------------- python mastery engine
  for (const level of MASTERY_LEVELS) {
    const levelId = `mlevel--${level.key}`;
    await prisma.masteryLevel.create({
      data: {
        id: levelId, key: level.key, order: level.order, title: level.title, titleKn: level.titleKn, tagline: level.tagline,
        description: level.description, descriptionKn: level.descriptionKn, color: level.color, color2: level.color2,
        icon: level.icon, xpReward: level.xp, evolutionStage: level.evolutionStage,
      },
    });
    await prisma.masteryModule.createMany({
      data: level.modules.map((m) => ({ id: `mmodule--${level.key}--${m.order}`, levelId, order: m.order, title: m.title, titleKn: m.titleKn, description: m.description })),
    });
    for (const t of level.topics) {
      const topicId = `mtopic--${level.key}--${t.slug}`;
      await prisma.masteryTopic.create({
        data: {
          id: topicId, levelId, moduleId: `mmodule--${level.key}--${t.module}`, slug: t.slug, order: t.order, title: t.title, titleKn: t.titleKn,
          summary: t.summary, summaryKn: t.summaryKn, minutes: t.minutes, xpReward: t.xp, evolutionPoints: t.ep,
          content: { reading: t.reading, visual: t.visual, code: t.code, teacher: t.teacher, mastery: t.mastery } as any,
        },
      });
      const problems = [{ kind: 'INDEPENDENT', order: 0, p: t.independent }, ...t.logic.map((p, i) => ({ kind: 'LOGIC', order: i + 1, p }))];
      for (const { kind, order, p } of problems) {
        const problemId = `mproblem--${p.slug}`;
        await prisma.masteryProblem.create({
          data: {
            id: problemId, topicId, slug: p.slug, kind, order, title: p.title, titleKn: p.titleKn, difficulty: p.difficulty as any,
            statement: p.statement, statementKn: p.statementKn, inputFormat: p.inputFormat, outputFormat: p.outputFormat, constraints: p.constraints,
            examples: p.examples as any, hints: p.hints as any, starterCode: starterFor('python', p.io), xpReward: kind === 'INDEPENDENT' ? 35 : 30,
          },
        });
        await prisma.masteryTestCase.createMany({
          data: [
            ...p.examples.map((e, i) => ({ id: `mtc--${p.slug}--s${i}`, problemId, input: e.input, expectedOutput: e.output, isSample: true, order: i })),
            ...p.tests.map((x, i) => ({ id: `mtc--${p.slug}--h${i}`, problemId, input: x.input, expectedOutput: x.output, isSample: false, order: 100 + i })),
          ],
        });
      }
    }
    await prisma.masteryExam.create({
      data: {
        id: `mexam--${level.key}`, levelId, title: level.exam.title, titleKn: level.exam.titleKn, description: level.exam.description,
        durationMinutes: level.exam.durationMinutes, passPercent: level.exam.passPercent, maxViolations: level.exam.maxViolations,
        violationPolicy: level.exam.violationPolicy, questions: level.exam.questions as any,
      },
    });
    console.log(`  mastery ${level.key}: ${level.topics.length} topics, ${level.topics.reduce((n, t) => n + 1 + t.logic.length, 0)} problems, ${level.exam.questions.length} exam questions`);
  }

  // Demo learner: Arjun conquered the first two Python Mastery topics and started topic 3.
  const masteryLevel = MASTERY_LEVELS[0];
  const masteryLevelId = `mlevel--${masteryLevel.key}`;
  for (const t of masteryLevel.topics.filter((x) => x.order <= 2)) {
    const topicId = `mtopic--${masteryLevel.key}--${t.slug}`;
    await prisma.masteryProgress.create({
      data: {
        id: `mprog--arjun--${t.slug}`, userId: 'user--arjun', levelId: masteryLevelId, topicId, readDone: true, visualDone: true, codeDone: true, teacherDone: true,
        independentPassed: true, logicPassed: true, masteryPassed: true, readAttempts: 1, visualAttempts: 1, teacherAttempts: 1,
        masteryAttempts: 1, bestMasteryScore: 100, completedAt: daysAgo(1),
      },
    });
    await prisma.masteryTopicCompletion.create({
      data: { id: `mcomp--arjun--${t.slug}`, userId: 'user--arjun', levelId: masteryLevelId, topicId, badgeKey: `pybadge--${t.slug}`, xpAwarded: t.xp, evolutionPoints: t.ep, masteryScore: 100, completedAt: daysAgo(1) },
    });
    for (const p of [t.independent, ...t.logic]) {
      const total = p.examples.length + p.tests.length;
      await prisma.masterySubmission.create({
        data: { id: `msub--arjun--${p.slug}`, userId: 'user--arjun', problemId: `mproblem--${p.slug}`, sourceCode: p.solution, status: 'ACCEPTED', passedTests: total, totalTests: total, runtimeMs: 14, createdAt: daysAgo(1) },
      });
    }
  }
  const thirdTopic = masteryLevel.topics.find((t) => t.order === 3)!;
  await prisma.masteryProgress.create({
    data: { id: `mprog--arjun--${thirdTopic.slug}`, userId: 'user--arjun', levelId: masteryLevelId, topicId: `mtopic--${masteryLevel.key}--${thirdTopic.slug}`, readDone: true, readAttempts: 1 },
  });
  console.log('  mastery demo: Arjun completed 2 Python topics, topic 3 in progress');

  console.log('\nSeed complete.');
  console.log('Admin  → admin@dsamonster.in / Admin@123');
  console.log('Student → student@dsamonster.in / Student@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
