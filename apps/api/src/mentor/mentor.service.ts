import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { CONCEPTS, INTERVIEW_BANK, KANNADA_UI } from './mentor.local';
import { rankFromLevel } from '../common/xp';

type MentorMode = 'chat' | 'hint' | 'explain' | 'review' | 'interview';

@Injectable()
export class MentorService {
  private readonly logger = new Logger(MentorService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  // ── Insights ────────────────────────────────────────────────
  async insights(userId: string) {
    const [user, submissions, progress, lessons] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, level: true, xp: true, streak: true } }),
      this.prisma.submission.findMany({
        where: { userId },
        select: { status: true, problemId: true, problem: { select: { topics: true, slug: true, title: true, difficulty: true, xpReward: true, world: { select: { title: true, accent: true } } } } },
      }),
      this.prisma.progress.findMany({ where: { userId, status: 'COMPLETED' }, select: { lessonId: true } }),
      this.prisma.lesson.findMany({
        where: { published: true },
        orderBy: [{ world: { order: 'asc' } }, { order: 'asc' }],
        select: { id: true, slug: true, title: true, minutes: true, xpReward: true, world: { select: { title: true, slug: true, accent: true, minLevel: true } } },
      }),
    ]);
    if (!user) throw new NotFoundException('User not found');

    const topicMap = new Map<string, { topic: string; attempts: number; accepted: number; wrong: number }>();
    const solvedIds = new Set<string>();
    for (const s of submissions) {
      if (s.status === 'ACCEPTED') solvedIds.add(s.problemId);
      for (const topic of s.problem.topics) {
        const t = topicMap.get(topic) || { topic, attempts: 0, accepted: 0, wrong: 0 };
        t.attempts += 1;
        if (s.status === 'ACCEPTED') t.accepted += 1;
        else t.wrong += 1;
        topicMap.set(topic, t);
      }
    }
    const all = Array.from(topicMap.values()).map((t) => ({ ...t, accuracy: Math.round((t.accepted / t.attempts) * 100) }));
    const weakAreas = all
      .filter((t) => t.wrong > 0)
      .sort((a, b) => b.wrong - a.wrong || a.accuracy - b.accuracy)
      .slice(0, 4)
      .map((t) => ({
        topic: t.topic, accuracy: t.accuracy, attempts: t.attempts, wrong: t.wrong,
        advice: `Review the ${t.topic} pattern, then retry two ${t.topic} problems slowly — write the invariant before coding.`,
      }));
    const strengths = all.filter((t) => t.accepted > 0 && t.accuracy >= 60).sort((a, b) => b.accuracy - a.accuracy).slice(0, 4);
    const weakTopics = weakAreas.map((w) => w.topic);

    const unsolved = await this.prisma.problem.findMany({
      where: { published: true, id: { notIn: Array.from(solvedIds) } },
      include: { world: { select: { title: true, slug: true, accent: true, minLevel: true } } },
      orderBy: [{ xpReward: 'asc' }],
      take: 40,
    });
    const recommended = unsolved
      .map((p) => ({ p, score: (p.topics.some((t) => weakTopics.includes(t)) ? 10 : 0) + (p.isBoss ? 0 : 2) + (p.world.minLevel <= user.level ? 2 : 0) - (p.difficulty === 'HARD' && user.level < 8 ? 2 : 0) }))
      .sort((a, b) => b.score - a.score || a.p.xpReward - b.p.xpReward)
      .slice(0, 4)
      .map(({ p }) => ({ id: p.id, slug: p.slug, title: p.title, difficulty: p.difficulty, xpReward: p.xpReward, topics: p.topics, isBoss: p.isBoss, world: p.world }));

    const doneLessons = new Set(progress.map((p) => p.lessonId));
    const nextLessons = lessons.filter((l) => !doneLessons.has(l.id) && l.world.minLevel <= user.level).slice(0, 3).map((l) => ({ slug: l.slug, title: l.title, minutes: l.minutes, xpReward: l.xpReward, world: l.world }));

    return {
      summary: {
        solved: solvedIds.size, submissions: submissions.length, lessonsCompleted: doneLessons.size,
        accuracy: submissions.length ? Math.round((submissions.filter((s) => s.status === 'ACCEPTED').length / submissions.length) * 100) : 0,
      },
      weakAreas, strengths, recommendations: recommended, nextLessons,
    };
  }

  // ── Chat ────────────────────────────────────────────────────
  async chat(userId: string, dto: { message?: string; mode?: MentorMode; language?: 'en' | 'kn'; problemSlug?: string; code?: string; hintLevel?: number; history?: { role: string; content: string }[] }) {
    const message = (dto.message || '').trim();
    if (!message && !dto.code) throw new BadRequestException('Write a message for your mentor');
    const mode: MentorMode = ['chat', 'hint', 'explain', 'review', 'interview'].includes(dto.mode || '') ? (dto.mode as MentorMode) : 'chat';
    const language = dto.language === 'kn' ? 'kn' : 'en';

    const [user, insights, problem] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.insights(userId),
      dto.problemSlug
        ? this.prisma.problem.findUnique({
            where: { slug: dto.problemSlug },
            select: { title: true, statement: true, constraints: true, hints: true, editorial: true, topics: true, difficulty: true, inputFormat: true, outputFormat: true },
          })
        : Promise.resolve(null),
    ]);
    if (!user) throw new NotFoundException('User not found');

    await this.prisma.mentorMessage.create({ data: { userId, role: 'user', content: message || '(code submitted)', mode, language } });

    let reply = '';
    let provider: 'ai' | 'local' = 'local';
    let meta: any = {};

    if (mode === 'hint') {
      const local = this.localHint(problem, dto.hintLevel || 1, language);
      reply = local.reply;
      meta = local.meta;
    } else if (mode === 'interview') {
      const local = await this.localInterview(userId, message, language, user, insights);
      reply = local.reply;
      meta = local.meta;
    } else {
      const aiReply = await this.askAi(user, insights, problem, dto, mode, language, message);
      if (aiReply) {
        reply = aiReply;
        provider = 'ai';
      } else {
        if (mode === 'review' || (mode === 'explain' && dto.code)) {
          reply = this.localReview(dto.code || '', dto.language || 'auto', problem, language, mode);
        } else if (mode === 'explain' && problem) {
          reply = this.localExplainProblem(problem, language);
        } else {
          const local = this.localConcept(message, language, user, insights, problem, dto.hintLevel);
          reply = local.reply;
          meta = local.meta;
        }
      }
    }

    const storedMode = meta.storedMode || mode;
    await this.prisma.mentorMessage.create({ data: { userId, role: 'assistant', content: reply, mode: storedMode, language } });

    return {
      reply, provider, providerLabel: provider === 'ai' ? 'Byte AI Mentor' : 'Local Mentor (rule-based)',
      mode, language, ...meta,
      suggestions: meta.suggestions || (mode === 'hint' ? ['Give me the next hint', 'Explain the pattern', 'Open a practice problem'] : ['What are my weak areas?', 'Give me a hint', 'Start a mock interview']),
    };
  }

  private async askAi(user: any, insights: any, problem: any, dto: any, mode: MentorMode, language: 'en' | 'kn', message: string): Promise<string | null> {
    const key = this.config.get<string>('AI_API_KEY');
    if (!key) return null;
    const setting = await this.prisma.setting.findUnique({ where: { key: 'ai' } });
    const aiSetting: any = setting?.value || {};
    if (aiSetting.enabled === false) return null;

    const context = [
      `Student: ${user.name}, level ${user.level} (${rankFromLevel(user.level).name}), streak ${user.streak} days.`,
      insights.weakAreas.length ? `Weak areas: ${insights.weakAreas.map((w: any) => `${w.topic} (${w.accuracy}% accuracy)`).join(', ')}.` : 'No weak areas detected yet.',
      problem ? `Active problem: "${problem.title}" (${problem.difficulty}) — ${problem.statement}\nConstraints: ${problem.constraints}\nInput: ${problem.inputFormat}\nOutput: ${problem.outputFormat}` : '',
      dto.code ? `Student code:\n\`\`\`\n${dto.code.slice(0, 7000)}\n\`\`\`` : '',
    ].filter(Boolean).join('\n');

    const modeInstruction: Record<MentorMode, string> = {
      chat: 'Answer the student’s question clearly with a small example. Keep it under 220 words.',
      hint: 'Give one progressive hint only. Do not reveal the full solution or full code.',
      explain: 'Explain what the code does, its time and space complexity, and one improvement. Do not claim to have executed it.',
      review: 'Review the code like a senior engineer: correctness risks, complexity, edge cases, readability. Do not claim to have executed it. Keep it structured and under 260 words.',
      interview: 'Act as a supportive technical interviewer. Ask one question at a time and wait for the candidate’s approach.',
    };

    const system = `${aiSetting.systemPrompt || 'You are Byte, the mentor inside DSA MONSTER.'}
You are Byte, a sharp, encouraging DSA mentor in the DSA MONSTER learning platform. ${modeInstruction[mode]}
Reply in ${language === 'kn' ? 'Kannada, keeping standard English technical terms (array, hash map, recursion, O(n)) intact' : 'English'}.
Never invent test results or claim code ran. Be accurate, concise and specific. Use short paragraphs or bullets.\n\n${context}`;

    const history = (dto.history || []).filter((h: any) => (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string').slice(-8);
    const messages = [
      { role: 'system', content: system },
      ...history.map((h: any) => ({ role: h.role, content: h.content.slice(0, 4000) })),
      { role: 'user', content: message + (dto.code && !message.includes(dto.code) ? `\n\nMy code:\n\`\`\`\n${dto.code.slice(0, 7000)}\n\`\`\`` : '') },
    ];

    try {
      const base = (this.config.get<string>('AI_BASE_URL') || 'https://api.openai.com/v1').replace(/\/+$/, '');
      const res = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(30000),
        body: JSON.stringify({
          model: this.config.get<string>('AI_MODEL') || 'gpt-4o-mini',
          messages,
          temperature: typeof aiSetting.temperature === 'number' ? aiSetting.temperature : 0.5,
          max_tokens: 700,
        }),
      });
      if (!res.ok) {
        this.logger.warn(`AI provider returned ${res.status}; falling back to local mentor`);
        return null;
      }
      const data: any = await res.json();
      const text = data?.choices?.[0]?.message?.content?.trim();
      return text || null;
    } catch (err: any) {
      this.logger.warn(`AI provider failed (${err?.message}); falling back to local mentor`);
      return null;
    }
  }

  // ── Local mentor engine ─────────────────────────────────────
  private localHint(problem: any, level: number, language: 'en' | 'kn') {
    if (!problem) {
      return {
        reply: language === 'kn' ? 'ಮೊದಲು ಒಂದು ಸಮಸ್ಯೆ ತೆರೆಯಿರಿ, ನಂತರ ಸುಳಿವು ಕೇಳಿ.' : 'Open a problem in the Arena first, then ask me for a hint.',
        meta: { hintLevel: 0, totalHints: 0 },
      };
    }
    const hints: string[] = problem.hints || [];
    if (hints.length === 0) {
      return { reply: language === 'kn' ? 'ಈ ಸಮಸ್ಯೆಗೆ ಸುಳಿವುಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಿಲ್ಲ. ಸಮಸ್ಯೆಯ ಸಣ್ಣ ಉದಾಹರಣೆಯನ್ನು ಕೈಯಿಂದ ಬರೆದು ನೋಡಿ.' : 'No hints are configured for this problem yet. Hand-trace a small example to spot the pattern.', meta: { hintLevel: 1, totalHints: 0 } };
    }
    if (level > hints.length) {
      const reply = language === 'kn'
        ? `ಎಲ್ಲಾ ${hints.length} ಸುಳಿವುಗಳನ್ನು ನೀವು ನೋಡಿದ್ದೀರಿ. ಈಗ ಪರಿಹಾರವನ್ನು ನೋಡುವ ಬದಲು ಪ್ರತಿ ಹಂತವನ್ನು ನಿಮ್ಮ ಮಾತಿನಲ್ಲಿ ಬರೆಯಿರಿ — ನಂತರ "Review my code" ಒತ್ತಿ.`
        : `You've unlocked all ${hints.length} hints. Before asking for more, write the algorithm in three plain-English steps and test it on the smallest example. Then use "Review my code" and I'll check your implementation.`;
      return { reply, meta: { hintLevel: hints.length, totalHints: hints.length, exhausted: true } };
    }
    const prefix = language === 'kn' ? `ಸುಳಿವು ${level}/${hints.length} (technical terms in English):` : `Hint ${level}/${hints.length}:`;
    const tail = language === 'kn'
      ? '\n\nಈಗ ಒಂದು ನಿಮಿಷ ನಿಲ್ಲಿಸಿ, ಈ ಸುಳಿವು ನಿಮ್ಮ ಪರಿಹಾರವನ್ನು ಹೇಗೆ ಬದಲಿಸುತ್ತದೆ ಎಂದು ಯೋಚಿಸಿ. ಸಿಕ್ಕಿಹಾಕಿಕೊಂಡರೆ ಮುಂದಿನ ಸುಳಿವು ಕೇಳಿ.'
      : '\n\nPause here and try the next step yourself. Ask for the next hint only if you are still stuck.';
    return {
      reply: `${prefix}\n${hints[level - 1]}${tail}`,
      meta: { hintLevel: level, totalHints: hints.length, hasMoreHints: level < hints.length },
    };
  }

  private localExplainProblem(problem: any, language: 'en' | 'kn') {
    const approach = problem.editorial || 'Break the problem into a smaller example, identify what must be remembered between steps, and choose the data structure that makes that lookup cheap.';
    if (language === 'kn') {
      return `**${problem.title}** (${problem.difficulty})\n\nಸಮಸ್ಯೆಯ ಮುಖ್ಯ ಅಂಶಗಳು: ${problem.topics.join(', ')}.\n\nಸೂಚಿಸಿದ ದಾರಿ: ${approach}\n\nಈ ವಿವರಣೆಯನ್ನು ಓದಿದ ಮೇಲೆ ಕೋಡ್ ನೋಡದೆ ನಿಮ್ಮದೇ ಪದಗಳಲ್ಲಿ 3 ಹೆಜ್ಜೆಗಳನ್ನು ಬರೆಯಿರಿ.`;
    }
    return `**${problem.title}** (${problem.difficulty})\n\nCore tools: ${problem.topics.join(', ')}.\n\nSuggested approach: ${approach}\n\nRead that once, then close it and write the algorithm in three steps of your own before coding.`;
  }

  private localReview(code: string, lang: string, problem: any, language: 'en' | 'kn', mode: MentorMode) {
    const trimmed = (code || '').trim();
    if (!trimmed) {
      return language === 'kn' ? KANNADA_UI.reviewAsk : 'Paste your code into the editor or the message box and I will review its structure, complexity and edge cases.';
    }
    const lines = trimmed.split(/\r?\n/);
    const loopCount = (trimmed.match(/\b(for|while)\b/g) || []).length;
    const hasSort = /\.sort\s*\(|\bsorted\s*\(/.test(trimmed);
    const hasBinary = /while\s*\(\s*(lo|left|l|low)\s*<=\s*(hi|right|r|high)/.test(trimmed) || /mid\s*=/.test(trimmed);
    const hasMemo = /lru_cache|@cache|memo|memoize/i.test(trimmed);
    const hasRecursion = /\bdef\s+(\w+)[\s\S]*?\1\s*\(/.test(trimmed) || /function\s+(\w+)[\s\S]*?\1\s*\(/.test(trimmed);
    const hasHash = /\bdict\b|\bHashMap\b|\bMap\s*\(|\bSet\s*\(|\bset\s*\(|\bCounter\b|\{\s*\}?/.test(trimmed);
    const hasHeap = /heapq|priority_queue|PriorityQueue|heapq\./.test(trimmed);
    const longLines = lines.filter((l) => l.length > 120).length;

    let complexity = 'roughly O(n) time';
    if (hasBinary) complexity = 'roughly O(log n) time';
    else if (hasSort && loopCount === 0) complexity = 'O(n log n) time from sorting';
    else if (hasSort) complexity = 'O(n log n) time from sorting, plus loop work';
    else if (hasRecursion && hasMemo) complexity = 'memoised recursion — likely polynomial; count distinct states';
    else if (hasRecursion) complexity = 'recursive branching — check whether subproblems repeat (could be exponential)';
    else if (loopCount >= 2) complexity = 'likely O(n²) or worse because of nested loops';
    else if (loopCount === 1) complexity = 'roughly O(n) time';
    else if (loopCount === 0) complexity = 'roughly O(1) time';
    const space = hasHash ? 'O(n) extra space for the hash structure' : hasRecursion ? 'O(depth) call-stack space' : hasHeap ? 'O(n) space for the heap' : 'O(1) extra space (apart from input)';

    const ds: string[] = [];
    if (hasHash) ds.push('hash map/set');
    if (hasHeap) ds.push('heap / priority queue');
    if (hasSort) ds.push('sorting');
    if (hasRecursion) ds.push('recursion');
    if (ds.length === 0) ds.push('plain loops');

    const issues: string[] = [];
    if (loopCount >= 2) issues.push('Two or more loops: confirm whether the inner loop can be replaced by a hash lookup, sorting, or two pointers.');
    if (hasRecursion && !hasMemo) issues.push('Recursion without an obvious cache: check for overlapping subproblems before submitting.');
    if (!/return|print|cout|console\.log|System\.out/.test(trimmed)) issues.push('No return or output statement found — make sure the function prints/returns the required format.');
    if (longLines > 2) issues.push(`${longLines} very long lines — split them so the logic is easier to verify.`);
    if (problem) {
      const expected = (problem.topics || []).join(', ');
      issues.push(`Problem topics: ${expected}. Make sure your code handles the stated constraints: ${problem.constraints}.`);
    }
    if (issues.length === 0) issues.push('Structure looks clean at a glance. Now test the smallest input, a single-element input, duplicates, and the largest allowed value.');

    if (language === 'kn') {
      return `**ಕೋಡ್ ವಿಮರ್ಶೆ (ಸ್ಥಿರ ವಿಶ್ಲೇಷಣೆ — ನಾನು ಕೋಡ್ ಓಡಿಸಿಲ್ಲ)**\n\n- ಭಾಷೆ: ${lang}\n- ಬಳಸಿದ ವಿಧಾನಗಳು: ${ds.join(', ')}\n- ಅಂದಾಜು ಸಮಯ: ${complexity}\n- ಅಂದಾಜು ಸ್ಪೇಸ್: ${space}\n\n**ಪರಿಶೀಲಿಸಬೇಕಾದದ್ದು**\n${issues.map((i) => `- ${i}`).join('\n')}\n\nಈ ಅಂದಾಜು ಸ್ಥಿರ ವಿಶ್ಲೇಷಣೆ; ನಿಜವಾದ ಸಮಯ/ಮೆಮೊರಿ ತಿಳಿಯಲು Run ಒತ್ತಿ.`;
    }
    return `**Code review (static estimate — I did not execute it)**\n\n- Detected language: ${lang}\n- Main tools: ${ds.join(', ')}\n- Estimated time: ${complexity}\n- Estimated extra space: ${space}\n\n**What to check before submitting**\n${issues.map((i) => `- ${i}`).join('\n')}\n\nThis is a static heuristic; press Run to measure real runtime and memory.`;
  }

  private localConcept(message: string, language: 'en' | 'kn', user: any, insights: any, problem: any, hintLevel?: number) {
    const lower = message.toLowerCase();
    const greeting = /^(hi|hello|hey|namaste|namaskara|ನಮಸ್ಕಾರ|ಹಾಯ್)\b/i.test(lower);
    const wantsPlan = /(weak|next|recommend|what should i|study|plan|roadmap)/i.test(lower);
    const wantsHint = /(hint|stuck|help|approach|how do i start|start)/i.test(lower);

    if (wantsPlan) {
      const weak = insights.weakAreas.map((w: any) => w.topic).join(', ');
      const next = insights.nextLessons[0];
      if (language === 'kn') {
        return {
          reply: `ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ನೋಡಿದೆ: ಲೆವೆಲ್ ${user.level}, ಸ್ಟ್ರೀಕ್ ${user.streak} ದಿನ.\n\nದುರ್ಬಲ ವಿಷಯಗಳು: ${weak || 'ಇನ್ನೂ ಸಾಕಷ್ಟು ಡೇಟಾ ಇಲ್ಲ'}.\nಮುಂದಿನ ಪಾಠ: ${next ? `${next.world.title} → ${next.title}` : 'ಎಲ್ಲಾ ಪಾಠ ಮುಗಿದಿವೆ, ಅರೇನಾದಲ್ಲಿ ಅಭ್ಯಾಸ ಮುಂದುವರಿಸಿ'}.\n\nಇಂದು: 1 ಪಾಠ + 2 ಸಮಸ್ಯೆ + 1 ಬಾಸ್ ಪ್ರಯತ್ನ ಮಾಡಿ.`,
          meta: { suggestions: ['Give me a hint', 'Explain big O', 'Start a mock interview'] },
        };
      }
      return {
        reply: `Here's your current readout: Level ${user.level}, ${user.streak}-day streak.\n\n**Weak areas:** ${weak || 'Not enough data yet — solve a few problems so I can spot patterns.'}\n**Next lesson:** ${next ? `${next.world.title} → ${next.title}` : 'All caught up — keep practising in the Arena.'}\n\nA balanced session today: 1 lesson, 2 problems, and 1 boss attempt.`,
        meta: { suggestions: ['Give me a hint', 'Explain big O', 'Start a mock interview'] },
      };
    }

    if (problem && wantsHint) {
      return { ...this.localHint(problem, hintLevel || 1, language), meta: { ...this.localHint(problem, hintLevel || 1, language).meta, suggestions: ['Give me the next hint', 'Explain the pattern'] } };
    }

    const concept = CONCEPTS.find((c) => c.match.test(message));
    if (concept) {
      const text = language === 'kn' ? concept.kn : concept.en;
      const tail = language === 'kn'
        ? '\n\nಇದನ್ನು ಒಂದು ಸಣ್ಣ ಉದಾಹರಣೆಯಲ್ಲಿ ಪ್ರಯತ್ನಿಸಿ. "Give me a hint" ಒತ್ತಿ ಅಥವಾ ಅರೇನಾದಲ್ಲಿ ಸಮಸ್ಯೆ ಆರಿಸಿ.'
        : '\n\nTry it on a tiny example of your own. Ask me for a hint on an Arena problem when you want to apply it.';
      return { reply: text + tail, meta: { topic: concept.key, suggestions: ['What are my weak areas?', 'Give me a hint', 'Start a mock interview'] } };
    }

    if (greeting) {
      const reply = language === 'kn'
        ? `ನಮಸ್ಕಾರ ${user.name}! ನಾನು Byte, ನಿಮ್ಮ DSA ಮೆಂಟರ್. ನಿಮ್ಮ ಲೆವೆಲ್ ${user.level}, ಸ್ಟ್ರೀಕ್ ${user.streak} ದಿನ. ಯಾವ ವಿಷಯದ ಬಗ್ಗೆ ಕಲಿಯೋಣ — arrays, recursion, DP, graphs?`
        : `Hey ${user.name}! I'm Byte, your DSA mentor. You're level ${user.level} with a ${user.streak}-day streak. What are we sharpening today — arrays, recursion, DP, graphs, or interview practice?`;
      return { reply, meta: { suggestions: ['Explain recursion', 'What are my weak areas?', 'Start a mock interview'] } };
    }

    const fallbackEn = `I'm running in **Local Mentor mode** because no AI provider key is configured, so I can answer curated DSA topics accurately rather than open-ended questions.\n\nAsk me about: Big O, arrays & strings, two pointers, hashing, recursion & backtracking, linked lists, stacks & queues, trees, heaps & tries, graphs, DP, greedy, binary search, sorting, or bit manipulation. You can also use **Explain my code**, **Review my code**, progressive hints, or a mock interview.\n\nFor unrestricted coaching, add an \`AI_API_KEY\` to \`apps/api/.env\` and the same chat will use the AI provider.`;
    const fallbackKn = `ಈಗ ನಾನು **Local Mentor mode** ನಲ್ಲಿ ಇದ್ದೇನೆ (AI ಕೀ ಸೆಟ್ ಆಗಿಲ್ಲ), ಆದ್ದರಿಂದ ಸಿದ್ಧಪಡಿಸಿದ DSA ವಿಷಯಗಳಿಗೆ ನಿಖರ ಉತ್ತರ ನೀಡಬಲ್ಲೆ.\n\nBig O, arrays, two pointers, hashing, recursion, linked list, stack/queue, trees, heaps, graphs, DP, greedy, binary search, sorting ಅಥವಾ bit manipulation ಬಗ್ಗೆ ಕೇಳಿ. **Explain my code**, **Review my code**, ಸುಳಿವುಗಳು ಮತ್ತು ಮಾಕ್ ಇಂಟರ್ವ್ಯೂ ಕೂಡ ಲಭ್ಯ.\n\nಮುಕ್ತ ಸಲಹೆಗಾಗಿ \`apps/api/.env\` ಗೆ \`AI_API_KEY\` ಸೇರಿಸಿ.`;
    return { reply: language === 'kn' ? fallbackKn : fallbackEn, meta: { localOnly: true, suggestions: ['Explain recursion', 'What are my weak areas?', 'Start a mock interview'] } };
  }

  private async localInterview(userId: string, message: string, language: 'en' | 'kn', user: any, insights: any) {
    const qCount = await this.prisma.mentorMessage.count({ where: { userId, role: 'assistant', mode: { startsWith: 'interview:q' } } });
    const lastQ = await this.prisma.mentorMessage.findFirst({ where: { userId, role: 'assistant', mode: { startsWith: 'interview:q' } }, orderBy: { createdAt: 'desc' } });
    const lastIdx = lastQ ? Number(lastQ.mode.split(':q')[1]) || 0 : -1;
    const isRequest = qCount === 0 || /^(next|start|another|new|question|begin|skip|give me|yes)\b/i.test(message.trim()) || message.trim().length < 12;

    if (isRequest) {
      const idx = qCount % INTERVIEW_BANK.length;
      const q = INTERVIEW_BANK[idx];
      const prefix = language === 'kn' ? `ಮಾಕ್ ಇಂಟರ್ವ್ಯೂ ಪ್ರಶ್ನೆ ${qCount + 1} (${q.topic}):` : `Mock interview · Question ${qCount + 1} · ${q.topic}`;
      const tail = language === 'kn'
        ? 'ಮೊದಲು ನಿಮ್ಮ ವಿಧಾನವನ್ನು ಗಟ್ಟಿಯಾಗಿ ವಿವರಿಸಿ, ನಂತರ ಸಮಯ ಸಂಕೀರ್ಣತೆ ಹೇಳಿ. ನಾನು ನಿಮ್ಮ ಉತ್ತರಕ್ಕೆ ಫೀಡ್‌ಬ್ಯಾಕ್ ಕೊಡುತ್ತೇನೆ.'
        : 'Talk me through your approach first, then state the time and space complexity. I will give feedback on your answer.';
      return { reply: `${prefix}\n\n${q.question}\n\n${tail}`, meta: { storedMode: `interview:q${idx}`, interviewTopic: q.topic, interviewIndex: idx } };
    }

    const idx = lastIdx >= 0 ? lastIdx : 0;
    const q = INTERVIEW_BANK[idx];
    const lower = message.toLowerCase();
    const matched = q.keyPoints.filter((k) => lower.includes(k.toLowerCase()));
    const missing = q.keyPoints.filter((k) => !lower.includes(k.toLowerCase()));
    const good = matched.length >= Math.min(2, q.keyPoints.length);
    const prefix = language === 'kn' ? `ಪ್ರಶ್ನೆ ${idx + 1} (${q.topic}) ಗೆ ಫೀಡ್‌ಬ್ಯಾಕ್:` : `Feedback · Question ${idx + 1} · ${q.topic}`;
    const verdict = good
      ? language === 'kn' ? 'ಒಳ್ಳೆಯ ದಾರಿ — ನೀವು ಪ್ರಮುಖ ಅಂಶಗಳನ್ನು ಹೇಳಿದ್ದೀರಿ.' : 'Good — you hit the important ideas.'
      : language === 'kn' ? 'ಆರಂಭ ಸರಿಯಾಗಿದೆ, ಆದರೆ ಕೆಲವು ಪ್ರಮುಖ ಅಂಶಗಳು ಬಿಟ್ಟುಹೋಗಿವೆ.' : 'You are on the right track, but a few key ideas are missing.';
    const modelLabel = language === 'kn' ? 'ಮಾದರಿ ಉತ್ತರ' : 'Model answer';
    const nextLabel = language === 'kn' ? '"Next question" ಎಂದು ಹೇಳಿ ಮುಂದುವರಿಯಲು.' : 'Say "next question" when you want another one.';
    return {
      reply: `${prefix}\n\n${verdict}\n${matched.length ? `You mentioned: ${matched.join(', ')}.` : ''}${missing.length ? `\nTry to also cover: ${missing.join(', ')}.` : ''}\n\n**${modelLabel}:** ${q.model}\n\n${nextLabel}`,
      meta: { storedMode: `interview:fb${idx}`, interviewTopic: q.topic, interviewIndex: idx, matched, missing, suggestions: ['Next question', 'What are my weak areas?'] },
    };
  }

  // ── Admin AI draft ──────────────────────────────────────────
  async draftLesson(topic: string, language: 'en' | 'kn') {
    const t = (topic || '').trim();
    if (t.length < 3) throw new BadRequestException('Enter a topic (at least 3 characters)');
    const key = this.config.get<string>('AI_API_KEY');
    let draft: any = null;
    let provider: 'ai' | 'local-template' = 'local-template';

    if (key) {
      try {
        const base = (this.config.get<string>('AI_BASE_URL') || 'https://api.openai.com/v1').replace(/\/+$/, '');
        const res = await fetch(`${base}/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
          signal: AbortSignal.timeout(30000),
          body: JSON.stringify({
            model: this.config.get<string>('AI_MODEL') || 'gpt-4o-mini',
            temperature: 0.4,
            max_tokens: 1400,
            messages: [
              { role: 'system', content: 'You write concise DSA lessons as strict JSON. Return ONLY JSON: {title, summary, hook, sections:[{title, body}] (3 items), keyPoints:[string] (4 items), quiz:{q, options:[4 strings], answer:0-3, explain}, code:{language:"python", caption, source}}. Code must be correct and short.' },
              { role: 'user', content: `Write a ${language === 'kn' ? 'Kannada (with English technical terms)' : 'English'} lesson draft about: ${t}` },
            ],
          }),
        });
        if (res.ok) {
          const data: any = await res.json();
          const raw = data?.choices?.[0]?.message?.content || '';
          const start = raw.indexOf('{');
          const end = raw.lastIndexOf('}');
          if (start >= 0 && end > start) {
            draft = JSON.parse(raw.slice(start, end + 1));
            provider = 'ai';
          }
        }
      } catch (err: any) {
        this.logger.warn(`AI draft failed: ${err?.message}`);
      }
    }

    if (!draft) {
      const concept = CONCEPTS.find((c) => c.match.test(t)) || CONCEPTS[0];
      const body = language === 'kn' ? concept.kn : concept.en;
      draft = {
        title: `${t}: Mentor Draft`,
        summary: `A concise lesson draft about ${t}.`,
        hook: language === 'kn' ? `${t} ಅನ್ನು ಒಂದು ಸಣ್ಣ ಉದಾಹರಣೆಯಿಂದ ಕಲಿಯೋಣ.` : `Let's learn ${t} through one small, concrete example.`,
        sections: [
          { title: language === 'kn' ? 'ಮೂಲ ಕಲ್ಪನೆ' : 'Core idea', body },
          { title: language === 'kn' ? 'ಹೇಗೆ ಗುರುತಿಸುವುದು' : 'How to recognise it', body: language === 'kn' ? 'ಸಮಸ್ಯೆಯ ಸೂಚನೆಗಳನ್ನು ಗಮನಿಸಿ, ನಂತರ ಮಾದರಿಯನ್ನು ಹೊಂದಿಸಿ.' : 'Look for signals in the problem statement, then map them to the pattern before writing code.' },
          { title: language === 'kn' ? 'ಅಭ್ಯಾಸ ಹೆಜ್ಜೆ' : 'Practice step', body: language === 'kn' ? 'ಒಂದು ಸಣ್ಣ ಉದಾಹರಣೆಯನ್ನು ಕೈಯಿಂದ ನಡೆಸಿ, ನಂತರ ಕೋಡ್ ಬರೆಯಿರಿ.' : 'Hand-trace one small example, then code it and test edge cases.' },
        ],
        keyPoints: [
          language === 'kn' ? 'ಸಮಸ್ಯೆಯ ಸೂಚನೆ ಮತ್ತು ಮಾದರಿಯನ್ನು ಮೊದಲು ಗುರುತಿಸಿ.' : 'Identify the problem signal and pattern before coding.',
          language === 'kn' ? 'ಸಮಯ ಮತ್ತು ಸ್ಪೇಸ್ ಸಂಕೀರ್ಣತೆಯನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ.' : 'State time and space complexity explicitly.',
          language === 'kn' ? 'ಎಡ್ಜ್ ಕೇಸ್‌ಗಳನ್ನು ಪರೀಕ್ಷಿಸಿ.' : 'Test edge cases: empty, single element, duplicates.',
          language === 'kn' ? 'ಸಣ್ಣ ಉದಾಹರಣೆಯನ್ನು ಕೈಯಿಂದ ನಡೆಸಿ.' : 'Dry-run a small example by hand.',
        ],
        quiz: {
          q: language === 'kn' ? 'ಸಮಸ್ಯೆಯ ಮಾದರಿಯನ್ನು ಗುರುತಿಸುವ ಮೊದಲ ಹೆಜ್ಜೆ ಯಾವುದು?' : 'What is the first step before coding a pattern-based problem?',
          options: language === 'kn' ? ['ತಕ್ಷಣ ಕೋಡ್ ಬರೆಯುವುದು', 'ಸೂಚನೆಗಳು ಮತ್ತು ಶರತ್ತುಗಳನ್ನು ಓದುವುದು', 'ಉತ್ತರವನ್ನು ಊಹಿಸುವುದು', 'ಕಂಪೈಲರ್ ಬದಲಿಸುವುದು'] : ['Start typing immediately', 'Read the signals and constraints carefully', 'Guess the output', 'Change the compiler'],
          answer: 1,
          explain: language === 'kn' ? 'ಸೂಚನೆ ಮತ್ತು ಶರತ್ತುಗಳನ್ನು ಓದಿದಾಗ ಸರಿಯಾದ ಮಾದರಿ ಮತ್ತು ಸಂಕೀರ್ಣತೆ ಸ್ಪಷ್ಟವಾಗುತ್ತದೆ.' : 'Reading the signals and constraints tells you which pattern and complexity target fit.',
        },
        code: { language: 'python', caption: 'Sketch the core idea, then replace with tested code.', source: `def solve(data):\n    # TODO: implement the ${t} pattern\n    pass` },
      };
    }
    return { draft, provider, note: provider === 'ai' ? 'Generated by the configured AI provider. Review before publishing.' : 'No AI key configured — this is a structured local template, not an AI completion.' };
  }

  async history(userId: string, limit = 40) {
    const messages = await this.prisma.mentorMessage.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      take: Math.min(100, Math.max(1, limit)),
      select: { id: true, role: true, content: true, mode: true, language: true, createdAt: true },
    });
    return { messages };
  }

  async clearHistory(userId: string) {
    await this.prisma.mentorMessage.deleteMany({ where: { userId } });
    return { ok: true };
  }
}
