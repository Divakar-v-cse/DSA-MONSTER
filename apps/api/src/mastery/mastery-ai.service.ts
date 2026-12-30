import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { JudgeService } from '../judge/judge.service';
import { AiHelpDto } from './mastery.dto';
import { STAGE_LOCK_MESSAGE, assertLevelUnlocked, stageStates } from './mastery.shared';

type Lang = 'en' | 'kn';

/**
 * Bilingual teacher grounded in the real topic content stored in the database.
 * Without an AI key every answer is assembled deterministically from that content.
 * With AI_API_KEY configured, open-ended questions are sent to the model together with
 * the same content as context; the model never grades code and never invents test results.
 */
@Injectable()
export class MasteryAiService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly judge: JudgeService,
  ) {}

  private async loadTopic(userId: string, slug: string) {
    const topic: any = await this.prisma.masteryTopic.findUnique({ where: { slug }, include: { level: true } });
    if (!topic || !topic.published || !topic.level?.published) throw new NotFoundException('Topic not found');
    await assertLevelUnlocked(this.prisma as any, userId, topic.level);
    const progress: any = await this.prisma.masteryProgress.findUnique({ where: { userId_topicId: { userId, topicId: topic.id } } });
    if (!progress) {
      const earlier = await this.prisma.masteryTopic.findMany({ where: { levelId: topic.levelId, published: true, order: { lt: topic.order } }, select: { id: true } });
      if (earlier.length) {
        const done = await this.prisma.masteryTopicCompletion.count({ where: { userId, topicId: { in: earlier.map((e) => e.id) } } });
        if (done < earlier.length) throw new ForbiddenException({ code: 'TOPIC_LOCKED', message: 'Complete the previous topic to unlock this level.' });
      }
    }
    return { topic, progress };
  }

  private async llm(system: string, user: string): Promise<string | null> {
    const key = this.config.get<string>('AI_API_KEY');
    if (!key) return null;
    try {
      const base = (this.config.get<string>('AI_BASE_URL') || 'https://api.openai.com/v1').replace(/\/+$/, '');
      const res = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(25000),
        body: JSON.stringify({
          model: this.config.get<string>('AI_MODEL') || 'gpt-4o-mini',
          temperature: 0.3,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user },
          ],
        }),
      });
      if (!res.ok) return null;
      const data: any = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      return typeof text === 'string' && text.trim() ? text.trim() : null;
    } catch {
      return null;
    }
  }

  async help(userId: string, dto: AiHelpDto) {
    const lang: Lang = dto.lang === 'kn' ? 'kn' : 'en';
    const { topic, progress } = await this.loadTopic(userId, dto.topicSlug);
    const content: any = topic.content || {};
    const reading = content.reading || {};
    const side = reading[lang] || reading.en || {};
    const title = lang === 'kn' ? topic.titleKn || topic.title : topic.title;
    const sources: string[] = [];
    let reply = '';
    let teacher: 'local' | 'ai' = 'local';
    let hint: { index: number; total: number; text: string } | null = null;

    const L = (en: string, kn: string) => (lang === 'kn' ? kn : en);

    const loadProblem = async () => {
      if (!dto.problemSlug) return null;
      const problem: any = await this.prisma.masteryProblem.findFirst({ where: { topicId: topic.id, slug: dto.problemSlug, published: true } });
      if (!problem) throw new NotFoundException('Problem not found in this topic');
      const flags = progress
        ? {
            readDone: !!progress.readDone, visualDone: !!progress.visualDone, codeDone: !!progress.codeDone, teacherDone: !!progress.teacherDone,
            independentPassed: !!progress.independentPassed, logicPassed: !!progress.logicPassed, masteryPassed: !!progress.masteryPassed,
          }
        : { readDone: false, visualDone: false, codeDone: false, teacherDone: false, independentPassed: false, logicPassed: false, masteryPassed: false };
      const states = stageStates(flags);
      if (problem.kind === 'INDEPENDENT' && states.independent === 'LOCKED') throw new ForbiddenException({ code: 'STAGE_LOCKED', stage: 'independent', message: STAGE_LOCK_MESSAGE });
      if (problem.kind === 'LOGIC' && states.logic === 'LOCKED') throw new ForbiddenException({ code: 'STAGE_LOCKED', stage: 'logic', message: STAGE_LOCK_MESSAGE });
      return problem;
    };

    const hintReply = (problem: any, indexInput: number) => {
      const hints: string[] = Array.isArray(problem.hints) ? problem.hints : [];
      if (!hints.length) {
        hint = null;
        reply = L('No hints are stored for this problem. Re-read the sample tests and trace the expected output by hand.', 'ಈ ಸಮಸ್ಯೆಗೆ ಸೂಚನೆಗಳಿಲ್ಲ. ಮಾದರಿ ಪರೀಕ್ಷೆಗಳನ್ನು ಮತ್ತೆ ಓದಿ, ನಿರೀಕ್ಷಿತ ಔಟ್‌ಪುಟ್ ಅನ್ನು ಕೈಯಿಂದ ಬರೆದು ನೋಡಿ.');
        return;
      }
      const index = Math.max(0, Math.min(hints.length - 1, Number.isFinite(indexInput) ? indexInput : 0));
      hint = { index, total: hints.length, text: hints[index] };
      sources.push(`problem.hints[${index}]`);
      reply =
        L(`Hint ${index + 1} of ${hints.length}: `, `ಸೂಚನೆ ${index + 1}/${hints.length}: `) +
        hints[index] +
        (index + 1 < hints.length
          ? L('\n\nTry it now. If you are still stuck, ask for the next hint.', '\n\nಈಗ ಪ್ರಯತ್ನಿಸಿ. ಇನ್ನೂ ಸಿಕ್ಕಿಹಾಕಿಕೊಂಡರೆ ಮುಂದಿನ ಸೂಚನೆ ಕೇಳಿ.')
          : L('\n\nThat is the last hint. Now write the code yourself — the AI teacher will not hand you the full answer.', '\n\nಇದೇ ಕೊನೆಯ ಸೂಚನೆ. ಈಗ ನೀವೇ ಕೋಡ್ ಬರೆಯಿರಿ — ಪೂರ್ಣ ಉತ್ತರವನ್ನು ಶಿಕ್ಷಕ ಕೊಡುವುದಿಲ್ಲ.'));
    };

    if (dto.mode === 'hint') {
      const problem = await loadProblem();
      if (!problem) throw new BadRequestException('A problem is required for hints');
      hintReply(problem, dto.hintIndex ?? 0);
      teacher = 'local';
    } else if (dto.mode === 'simpler') {
      sources.push('reading.analogy', 'reading.what', 'reading.example');
      reply = [
        L(`Let us say it in the simplest way possible — ${title}:`, `ಅತಿ ಸರಳವಾಗಿ ಹೇಳೋಣ — ${title}:`),
        side.analogy || '',
        side.what || '',
        side.example || '',
        L('If this still feels hard, open the Visual Explanation stage and step through it one frame at a time.', 'ಇನ್ನೂ ಕಷ್ಟ ಅನಿಸಿದರೆ, ದೃಶ್ಯ ವಿವರಣೆ ಹಂತ ತೆರೆದು ಒಂದೊಂದು ಹೆಜ್ಜೆಯಾಗಿ ನೋಡಿ.'),
      ].filter(Boolean).join('\n\n');
    } else if (dto.mode === 'example') {
      sources.push('reading.example', 'reading.analogy', 'code.tryIt');
      reply = [
        L('Another example from this topic:', 'ಈ ವಿಷಯದಿಂದ ಇನ್ನೊಂದು ಉದಾಹರಣೆ:'),
        side.example || '',
        L('A different way to picture it:', 'ಇದನ್ನು ಬೇರೆ ರೀತಿಯಲ್ಲಿ ಊಹಿಸಿ:'),
        side.analogy || '',
        L('Now change the lesson code yourself: ', 'ಈಗ ಪಾಠದ ಕೋಡ್ ಅನ್ನು ನೀವೇ ಬದಲಿಸಿ: ') + (content.code?.tryIt?.[lang] || content.code?.tryIt?.en || ''),
      ].filter(Boolean).join('\n\n');
    } else if (dto.mode === 'why') {
      sources.push('reading.why', 'reading.internal');
      reply = [L('Why this matters:', 'ಇದು ಏಕೆ ಮುಖ್ಯ:'), side.why || '', L('What happens inside the computer:', 'ಕಂಪ್ಯೂಟರ್ ಒಳಗೆ ಏನಾಗುತ್ತದೆ:'), side.internal || ''].filter(Boolean).join('\n\n');
    } else {
      // mode === 'ask' — keyword routing over the stored topic content
      const msg = (dto.message || '').toLowerCase();
      if (dto.problemSlug && /hint|stuck|start|begin|clue|help/.test(msg) && /hint|stuck|clue/.test(msg)) {
        const problem = await loadProblem();
        if (problem) hintReply(problem, dto.hintIndex ?? 0);
      }
      if (!reply) {
        const pick = (re: RegExp) => re.test(msg);
        if (pick(/mistake|error|wrong|bug|avoid|trap/)) {
          sources.push('reading.mistakes');
          reply = [L('Common mistakes to avoid in this topic:', 'ಈ ವಿಷಯದಲ್ಲಿ ತಪ್ಪಿಸಬೇಕಾದ ಸಾಮಾನ್ಯ ತಪ್ಪುಗಳು:'), ...(side.mistakes || []).map((m: string) => `• ${m}`)].join('\n');
        } else if (pick(/when|where|real|used|application|use case/)) {
          sources.push('reading.when', 'reading.real');
          reply = [L('When to use it:', 'ಯಾವಾಗ ಬಳಸಬೇಕು:'), side.when || '', L('Where it is used in real applications:', 'ನಿಜ ಜೀವನದಲ್ಲಿ ಎಲ್ಲಿ ಬಳಸಲಾಗುತ್ತದೆ:'), side.real || ''].filter(Boolean).join('\n\n');
        } else if (pick(/why|need|important|purpose/)) {
          sources.push('reading.why');
          reply = [L('Why we need it:', 'ಇದು ಏಕೆ ಬೇಕು:'), side.why || ''].filter(Boolean).join('\n\n');
        } else if (pick(/rule|remember|must|should/)) {
          sources.push('reading.rules');
          reply = [L('Important rules for this topic:', 'ಈ ವಿಷಯದ ಮುಖ್ಯ ನಿಯಮಗಳು:'), ...(side.rules || []).map((m: string) => `• ${m}`)].join('\n');
        } else if (pick(/inside|internal|memory|behind/)) {
          sources.push('reading.internal');
          reply = [L('What happens internally:', 'ಒಳಗೆ ಏನಾಗುತ್ತದೆ:'), side.internal || ''].filter(Boolean).join('\n\n');
        } else if (pick(/example|sample|demo/)) {
          sources.push('reading.example');
          reply = [L('A real-world example:', 'ನಿಜ ಜೀವನದ ಉದಾಹರಣೆ:'), side.example || ''].filter(Boolean).join('\n\n');
        } else if (pick(/analogy|simple|easy|understand/)) {
          sources.push('reading.analogy');
          reply = [L('Think of it like this:', 'ಇದನ್ನು ಹೀಗೆ ಊಹಿಸಿ:'), side.analogy || ''].filter(Boolean).join('\n\n');
        } else if (pick(/how|work|explain|what is|what are/)) {
          sources.push('reading.how', 'reading.what');
          reply = [side.what || '', side.how || ''].filter(Boolean).join('\n\n');
        } else {
          sources.push('reading.what', 'reading.analogy');
          reply = [
            side.what || '',
            side.analogy || '',
            L(
              `You can ask me about the rules, common mistakes, a real-world example, what happens internally, or "why" / "when" for ${title}.`,
              `${title} ಬಗ್ಗೆ ನಿಯಮಗಳು, ಸಾಮಾನ್ಯ ತಪ್ಪುಗಳು, ನಿಜ ಜೀವನದ ಉದಾಹರಣೆ, ಒಳಗೆ ಏನಾಗುತ್ತದೆ, "ಏಕೆ" / "ಯಾವಾಗ" ಎಂದು ಕೇಳಬಹುದು.`,
            ),
          ].filter(Boolean).join('\n\n');
        }
      }

      // Optional LLM polish, strictly grounded in the same content and only for open-ended questions.
      if (msg.length > 12 && this.config.get<string>('AI_API_KEY')) {
        const context = [
          `Topic: ${topic.title}`,
          `What: ${side.what}`,
          `Why: ${side.why}`,
          `How: ${side.how}`,
          `When: ${side.when}`,
          `Real use: ${side.real}`,
          `Internal: ${side.internal}`,
          `Rules: ${(side.rules || []).join(' | ')}`,
          `Mistakes: ${(side.mistakes || []).join(' | ')}`,
          `Example: ${side.example}`,
          `Analogy: ${side.analogy}`,
        ].join('\n');
        const llmReply = await this.llm(
          `You are the DSA MONSTER Python teacher. Answer using ONLY the lesson context below, in ${lang === 'kn' ? 'Kannada' : 'simple English'}. If the question is outside this topic, say it is outside this lesson. Never give the full solution to the current exercise; give a hint instead. Keep it under 140 words.\n\n${context}`,
          dto.message || '',
        );
        if (llmReply) {
          reply = llmReply;
          teacher = 'ai';
          sources.push('ai:topic-context');
        }
      }
    }

    return {
      teacher,
      mode: dto.mode,
      lang,
      reply,
      hint,
      sources,
      suggestions: [
        L('Explain it more simply', 'ಇನ್ನೂ ಸರಳವಾಗಿ ಹೇಳಿ'),
        L('Give another example', 'ಇನ್ನೊಂದು ಉದಾಹರಣೆ ಕೊಡಿ'),
        L('What are the common mistakes?', 'ಸಾಮಾನ್ಯ ತಪ್ಪುಗಳು ಯಾವುವು?'),
        L('Why do we need this?', 'ಇದು ಏಕೆ ಬೇಕು?'),
      ],
      disclaimer: L(
        'Answers are built from this topic’s verified lesson content.',
        'ಉತ್ತರಗಳನ್ನು ಈ ವಿಷಯದ ಪರಿಶೀಲಿತ ಪಾಠ ವಿಷಯದಿಂದಲೇ ರಚಿಸಲಾಗಿದೆ.',
      ),
    };
  }

  /**
   * Recommends the next practice problem. If an AI key is configured it first asks the model for a
   * brand-new problem and only returns it after its reference solution passes every example and hidden
   * test in the sandbox judge. Otherwise it returns a verified problem from the topic bank.
   */
  async generateQuestion(userId: string, topicSlug: string, langInput?: string) {
    const lang: Lang = langInput === 'kn' ? 'kn' : 'en';
    const { topic } = await this.loadTopic(userId, topicSlug);
    const content: any = topic.content || {};
    const side = (content.reading?.[lang] || content.reading?.en || {}) as any;

    const bank: any[] = await this.prisma.masteryProblem.findMany({
      where: { topicId: topic.id, published: true, kind: { in: ['INDEPENDENT', 'LOGIC'] } },
      orderBy: [{ kind: 'desc' }, { order: 'asc' }],
    });
    const accepted = await this.prisma.masterySubmission.findMany({
      where: { userId, status: 'ACCEPTED', problemId: { in: bank.map((p) => p.id) } },
      select: { problemId: true },
    });
    const solved = new Set(accepted.map((a) => a.problemId));

    const LLM = this.config.get<string>('AI_API_KEY');
    if (LLM && bank.length) {
      const drafted = await this.draftWithAi(topic, side, lang);
      if (drafted) {
        return { source: 'ai', validated: true, validation: drafted.validation, problem: drafted.problem };
      }
    }

    const pool = bank.filter((p) => !solved.has(p.id));
    const chosen = pool[0] || [...bank].sort((a, b) => (a.order || 0) - (b.order || 0))[0];
    if (!chosen) throw new NotFoundException('No practice problems are available for this topic yet');
    return {
      source: 'bank',
      validated: true,
      validation: { note: 'Selected from problems whose reference solutions pass every example and hidden test in the sandbox.' },
      problem: {
        slug: chosen.slug, title: chosen.title, titleKn: chosen.titleKn, kind: chosen.kind, difficulty: chosen.difficulty,
        statement: chosen.statement, statementKn: chosen.statementKn, inputFormat: chosen.inputFormat, outputFormat: chosen.outputFormat,
        constraints: chosen.constraints, examples: chosen.examples, hints: chosen.hints, starterCode: chosen.starterCode,
        solved: false, alreadyPractised: solved.has(chosen.id),
      },
      message:
        lang === 'kn'
          ? 'ಈ ವಿಷಯದ ಪರಿಶೀಲಿತ ಸಮಸ್ಯೆಗಳಿಂದ ನಿಮ್ಮ ಮುಂದಿನ ಅಭ್ಯಾಸ ಸಮಸ್ಯೆ.'
          : 'Your next practice problem from this topic’s verified problem bank.',
    };
  }

  private async draftWithAi(topic: any, side: any, lang: Lang): Promise<{ problem: any; validation: any } | null> {
    const system = `You write beginner Python practice problems for a course. Return ONLY valid JSON with this exact shape:
{"title":"...","statement":"...","inputFormat":"...","outputFormat":"...","constraints":"...","examples":[{"input":"...","output":"..."}],"hints":["...","...","..."],"tests":[{"input":"...","output":"..."}],"solution":"python source that reads stdin and prints stdout"}
The problem must be solvable in 5-15 lines of Python using only: ${side.rules?.join(' / ') || topic.title}. Input is read with input(). Provide 1-2 examples and at least 3 hidden tests (different inputs, same rules). The solution must pass all of them. No markdown, JSON only.`;
    const raw = await this.llm(system, `Write one new practice problem for the topic "${topic.title}": ${topic.summary}`);
    if (!raw) return null;
    try {
      const json = JSON.parse(raw.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim());
      const examples = Array.isArray(json.examples) ? json.examples : [];
      const tests = Array.isArray(json.tests) ? json.tests : [];
      if (!json.title || !json.statement || !json.solution || examples.length === 0 || tests.length < 2) return null;
      const all = [...examples.map((e: any) => ({ input: String(e.input ?? ''), expected: String(e.output ?? '') })), ...tests.map((t: any) => ({ input: String(t.input ?? ''), expected: String(t.output ?? '') }))];
      const evaluation: any = await this.judge.evaluateCode('python', json.solution, all, { timeLimitMs: 3000, memoryLimitMb: 256 });
      const passedAll = evaluation.results.every((r: any) => r.status === 'ACCEPTED');
      if (!passedAll) return null;
      return {
        problem: {
          slug: null, title: json.title, titleKn: json.title, kind: 'LOGIC', difficulty: 'MEDIUM',
          statement: json.statement, statementKn: json.statement, inputFormat: json.inputFormat || 'See statement',
          outputFormat: json.outputFormat || 'See statement', constraints: json.constraints || '', examples, hints: Array.isArray(json.hints) ? json.hints : [],
          starterCode: '# Read input with input()\n', solved: false, generated: true,
        },
        validation: { testsRun: all.length, passed: all.length, method: 'Reference solution executed against every example and hidden test in the sandbox.' },
      };
    } catch {
      return null;
    }
  }
}
