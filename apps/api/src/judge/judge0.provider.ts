import { CaseResult, Evaluation, LanguageKey, LANGUAGES, ProviderStatus } from './local-sandbox';

function mapStatus(id: number): ProviderStatus {
  if (id === 3) return 'ACCEPTED';
  if (id === 4) return 'WRONG_ANSWER';
  if (id === 5) return 'TIME_LIMIT_EXCEEDED';
  if (id === 6) return 'COMPILE_ERROR';
  if (id >= 7 && id <= 12) return 'RUNTIME_ERROR';
  if (id === 14) return 'COMPILE_ERROR';
  return 'INTERNAL_ERROR';
}

/**
 * Judge0 CE client. Submissions are executed inside the isolated Judge0
 * containers (see docker-compose.yml, profile "judge0").
 */
export class Judge0Provider {
  readonly name = 'judge0' as const;
  private readonly baseUrl: string;

  constructor(url: string, private readonly apiKey?: string) {
    this.baseUrl = url.replace(/\/+$/, '');
  }

  private headers() {
    return {
      'Content-Type': 'application/json',
      ...(this.apiKey ? { 'X-Auth-Token': this.apiKey } : {}),
    };
  }

  async ping(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/about`, { headers: this.headers(), signal: AbortSignal.timeout(4000) });
      return res.ok;
    } catch {
      return false;
    }
  }

  async evaluate(
    source: string,
    language: LanguageKey,
    tests: { input: string; expected: string }[],
    opts: { timeLimitMs: number; memoryLimitMb: number },
  ): Promise<Evaluation> {
    const lang = LANGUAGES.find((l) => l.key === language);
    if (!lang) throw new Error(`Unsupported language: ${language}`);

    const results: CaseResult[] = [];
    let compileOutput: string | undefined;

    for (const test of tests) {
      const res = await fetch(`${this.baseUrl}/submissions?wait=true&base64_encoded=false`, {
        method: 'POST',
        headers: this.headers(),
        signal: AbortSignal.timeout(45000),
        body: JSON.stringify({
          source_code: source,
          language_id: lang.judge0Id,
          stdin: test.input,
          expected_output: test.expected,
          cpu_time_limit: Math.max(1, opts.timeLimitMs / 1000),
          wall_time_limit: Math.max(2, (opts.timeLimitMs / 1000) * 2),
          memory_limit: Math.max(32768, opts.memoryLimitMb * 1024),
        }),
      });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Judge0 responded ${res.status}: ${text.slice(0, 200)}`);
      }
      const data: any = await res.json();
      const statusId = data?.status?.id ?? 13;
      const status = mapStatus(statusId);
      const runtimeMs = data?.time ? Math.round(parseFloat(data.time) * 1000) : 0;
      const memoryKb = typeof data?.memory === 'number' ? data.memory : null;
      const stdout = data?.stdout || '';
      const stderr = data?.stderr || data?.message || '';
      const compile = data?.compile_output || '';
      if (compile && !compileOutput) compileOutput = compile.slice(0, 4000);
      results.push({
        status,
        stdout: stdout.slice(0, 4000),
        stderr: (compile || stderr || (status !== 'ACCEPTED' ? data?.status?.description || '' : '')).slice(0, 4000),
        runtimeMs,
        memoryKb,
      });
      if (status === 'COMPILE_ERROR') {
        compileOutput = compile || 'Compilation failed';
        while (results.length < tests.length) {
          results.push({ status: 'COMPILE_ERROR', stdout: '', stderr: compileOutput, runtimeMs: 0, memoryKb: null });
        }
        break;
      }
    }
    return { results, compileOutput };
  }
}
