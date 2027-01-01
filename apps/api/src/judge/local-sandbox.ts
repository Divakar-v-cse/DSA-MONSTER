import { spawn, spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { PYTHON_TRACE_RUNNER, type TraceRun } from './python-trace';
import { JS_TRACE_RUNNER } from './js-trace';
import { traceJavaScriptInspector } from './js-inspector-trace';

export type LanguageKey = 'python' | 'javascript' | 'cpp' | 'c' | 'java';

export const LANGUAGES: { key: LanguageKey; name: string; judge0Id: number; ext: string; monaco: string }[] = [
  { key: 'python', name: 'Python 3', judge0Id: 71, ext: 'py', monaco: 'python' },
  { key: 'javascript', name: 'JavaScript (Node)', judge0Id: 63, ext: 'js', monaco: 'javascript' },
  { key: 'cpp', name: 'C++17', judge0Id: 54, ext: 'cpp', monaco: 'cpp' },
  { key: 'c', name: 'C11', judge0Id: 50, ext: 'c', monaco: 'c' },
  { key: 'java', name: 'Java', judge0Id: 62, ext: 'java', monaco: 'java' },
];

export type ProviderStatus = 'ACCEPTED' | 'WRONG_ANSWER' | 'TIME_LIMIT_EXCEEDED' | 'RUNTIME_ERROR' | 'COMPILE_ERROR' | 'INTERNAL_ERROR';

export type CaseResult = {
  status: ProviderStatus;
  stdout: string;
  stderr: string;
  runtimeMs: number;
  memoryKb: number | null;
};

export type Evaluation = {
  results: CaseResult[];
  compileOutput?: string;
};

const OUTPUT_CAP = 64 * 1024;

export const normalizeOutput = (s: string) =>
  (s || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .join('\n')
    .replace(/\n+$/g, '');

const toolchainDir = () => {
  const candidates = [
    process.env.DSA_W64DEVKIT_BIN,
    path.resolve(__dirname, '../../../../tools/w64devkit/bin'),
    path.resolve(process.cwd(), 'tools/w64devkit/bin'),
    path.resolve(process.cwd(), '../../tools/w64devkit/bin'),
  ].filter(Boolean) as string[];
  return candidates.find((dir) => existsSync(path.join(dir, process.platform === 'win32' ? 'g++.exe' : 'g++'))) || null;
};

const checkPolicy = (source: string, language: LanguageKey): string | null => {
  const rules: Record<LanguageKey, RegExp[]> = {
    python: [
      /\b(?:import|from)\s+(?:os|subprocess|socket|shutil|ctypes|multiprocessing|threading|http|urllib|requests|ftplib|telnetlib|smtplib|pathlib|glob|tempfile|pickle|marshal)\b/,
      /\b(?:open|exec|eval|compile|__import__)\s*\(/,
      /\bos\.(?:system|popen|spawn|fork|exec|remove|unlink|rmdir)\b/,
    ],
    javascript: [
      /require\s*\(\s*['"](?:child_process|net|http|https|dgram|tls|cluster|worker_threads|vm|module|inspector|repl)['"]\s*\)/,
      /from\s+['"](?:child_process|net|http|https|dgram|tls|cluster|worker_threads|vm|module|inspector|repl)['"]/,
      /\b(?:process\.binding|process\.dlopen|import\s*\()/,
    ],
    cpp: [
      /#include\s*[<"](?:windows|winsock2?|process|unistd|sys\/socket|dlfcn|pthread)\.h[>"]/i,
      /\b(?:system|popen|execl|execv|execve|execvp|fork|socket|connect|fopen|freopen|open)\s*\(/,
    ],
    c: [
      /#include\s*[<"](?:windows|winsock2?|process|unistd|sys\/socket|dlfcn|pthread)\.h[>"]/i,
      /\b(?:system|popen|execl|execv|execve|execvp|fork|socket|connect|fopen|freopen|open)\s*\(/,
    ],
    java: [
      /\bRuntime\s*\.\s*getRuntime\s*\(/,
      /\bProcessBuilder\b/,
      /\bjava\.io\.File\b/,
      /\bjava\.nio\.file\b/,
      /\b(?:Socket|ServerSocket|URL|URI)\b/,
      /\bClass\s*\.\s*forName\b/,
      /\bSystem\s*\.\s*load/,
    ],
  };
  for (const re of rules[language]) {
    const m = source.match(re);
    if (m) return `Blocked by the sandbox policy: "${m[0].trim()}" is not allowed in submitted code.`;
  }
  return null;
};

type RunResult = { exitCode: number; stdout: string; stderr: string; timedOut: boolean; outputExceeded: boolean; runtimeMs: number };

function killTree(child: any) {
  if (!child || child.killed) return;
  try {
    if (process.platform === 'win32' && child.pid) {
      spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
    } else {
      child.kill('SIGKILL');
    }
  } catch {
    /* ignore */
  }
}

function runProcess(command: string, args: string[], options: { cwd: string; env: NodeJS.ProcessEnv; input?: string; timeoutMs: number }): Promise<RunResult> {
  return new Promise((resolve) => {
    const started = Date.now();
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let outputExceeded = false;
    let settled = false;

    let child: any;
    try {
      child = spawn(command, args, { cwd: options.cwd, env: options.env, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
    } catch (err: any) {
      resolve({ exitCode: -1, stdout: '', stderr: String(err?.message || err), timedOut: false, outputExceeded: false, runtimeMs: Date.now() - started });
      return;
    }

    const finish = (exitCode: number) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearTimeout(hardKill);
      resolve({ exitCode, stdout, stderr, timedOut, outputExceeded, runtimeMs: Date.now() - started });
    };

    const timer = setTimeout(() => {
      timedOut = true;
      killTree(child);
      hardKill = setTimeout(() => finish(-1), 1200);
    }, options.timeoutMs);
    let hardKill: NodeJS.Timeout;

    const append = (current: string, chunk: Buffer) => {
      if (current.length >= OUTPUT_CAP) return current;
      const next = current + chunk.toString('utf8');
      if (next.length > OUTPUT_CAP) {
        outputExceeded = true;
        killTree(child);
        return next.slice(0, OUTPUT_CAP);
      }
      return next;
    };

    child.stdout?.on('data', (d: Buffer) => {
      stdout = append(stdout, d);
    });
    child.stderr?.on('data', (d: Buffer) => {
      stderr = append(stderr, d);
    });
    child.on('error', (err: Error) => {
      stderr = `${stderr}${err.message}`;
      finish(-1);
    });
    child.on('close', (code: number | null) => finish(code ?? -1));
    child.stdin?.on('error', () => undefined);
    try {
      if (options.input !== undefined) child.stdin.write(options.input);
      child.stdin.end();
    } catch {
      /* ignore */
    }
  });
}

/**
 * Local development sandbox: isolated temp directory, stripped environment,
 * static policy checks, hard wall-clock timeouts and output caps.
 *
 * It is NOT a kernel-level sandbox. Production deployments should use Judge0
 * (docker compose --profile judge0 up -d) or another isolated execution service.
 */
export class LocalSandboxProvider {
  readonly name = 'local' as const;

  private availCache: { at: number; value: Record<LanguageKey, boolean> } | null = null;

  /**
   * Toolchain availability. Spawning `javac -version` on every call made health probes expensive under
   * load, so the answer is cached for SANDBOX_AVAILABILITY_TTL_MS (default 60 s). Judge runs themselves
   * are unaffected — they always execute the real toolchain.
   */
  availability(): Record<LanguageKey, boolean> {
    const ttl = Math.max(500, Number(process.env.SANDBOX_AVAILABILITY_TTL_MS || 60000));
    if (this.availCache && Date.now() - this.availCache.at < ttl) return this.availCache.value;
    const hasToolchain = Boolean(toolchainDir());
    const javaOk = spawnSync('javac', ['-version'], { windowsHide: true, timeout: 4000 }).status === 0;
    const value: Record<LanguageKey, boolean> = {
      python: true,
      javascript: true,
      cpp: hasToolchain,
      c: hasToolchain,
      java: javaOk,
    };
    this.availCache = { at: Date.now(), value };
    return value;
  }

  private baseEnv(tmp: string, withToolchain: boolean): NodeJS.ProcessEnv {
    const originalPath = process.env.PATH || process.env.Path || '';
    const tc = toolchainDir();
    return {
      PATH: withToolchain && tc ? `${tc}${path.delimiter}${originalPath}` : originalPath,
      SystemRoot: process.env.SystemRoot || 'C:\\Windows',
      windir: process.env.windir || process.env.SystemRoot || 'C:\\Windows',
      TEMP: tmp,
      TMP: tmp,
      HOME: tmp,
      USERPROFILE: tmp,
      PYTHONIOENCODING: 'utf-8',
      PYTHONDONTWRITEBYTECODE: '1',
      LANG: 'C.UTF-8',
    };
  }

  async evaluate(
    source: string,
    language: LanguageKey,
    tests: { input: string; expected: string }[],
    opts: { timeLimitMs: number; memoryLimitMb: number },
  ): Promise<Evaluation> {
    const policyError = checkPolicy(source, language);
    if (policyError) {
      return {
        compileOutput: policyError,
        results: tests.map(() => ({ status: 'COMPILE_ERROR' as ProviderStatus, stdout: '', stderr: policyError, runtimeMs: 0, memoryKb: null })),
      };
    }

    const avail = this.availability();
    if (!avail[language]) {
      const msg = `${language === 'java' ? 'Java (javac)' : 'The C/C++ compiler'} is not available on this machine. Start the isolated Judge0 cluster with "docker compose --profile judge0 up -d" and set JUDGE0_URL.`;
      return {
        compileOutput: msg,
        results: tests.map(() => ({ status: 'COMPILE_ERROR' as ProviderStatus, stdout: '', stderr: msg, runtimeMs: 0, memoryKb: null })),
      };
    }

    const tmp = path.join(tmpdir(), `dsa-judge-${randomUUID()}`);
    mkdirSync(tmp, { recursive: true });
    const env = this.baseEnv(tmp, true);

    try {
      let runCommand = '';
      let runArgs: string[] = [];
      let sourceName = '';

      if (language === 'python') {
        sourceName = 'main.py';
        writeFileSync(path.join(tmp, sourceName), source, 'utf8');
        runCommand = process.env.DSA_PYTHON_BIN || 'python';
        runArgs = ['-I', '-X', 'utf8', sourceName];
      } else if (language === 'javascript') {
        sourceName = 'main.js';
        writeFileSync(path.join(tmp, sourceName), source, 'utf8');
        runCommand = process.execPath;
        runArgs = [`--max-old-space-size=${Math.max(64, opts.memoryLimitMb)}`, sourceName];
      } else if (language === 'java') {
        sourceName = 'Main.java';
        writeFileSync(path.join(tmp, sourceName), source, 'utf8');
        const compile = await runProcess('javac', ['-encoding', 'UTF-8', sourceName], { cwd: tmp, env, timeoutMs: 20000 });
        if (compile.timedOut || compile.exitCode !== 0) {
          const msg = (compile.stderr || compile.stdout || 'Compilation failed').slice(0, 4000);
          return {
            compileOutput: msg,
            results: tests.map(() => ({ status: 'COMPILE_ERROR' as ProviderStatus, stdout: '', stderr: msg, runtimeMs: 0, memoryKb: null })),
          };
        }
        runCommand = 'java';
        runArgs = [`-Xmx${Math.max(64, opts.memoryLimitMb)}m`, '-XX:+UseSerialGC', '-cp', '.', 'Main'];
      } else {
        const isCpp = language === 'cpp';
        sourceName = isCpp ? 'main.cpp' : 'main.c';
        writeFileSync(path.join(tmp, sourceName), source, 'utf8');
        const compiler = isCpp ? 'g++' : 'gcc';
        const std = isCpp ? '-std=c++17' : '-std=c11';
        const compile = await runProcess(compiler, ['-O2', std, '-o', 'main.exe', sourceName], { cwd: tmp, env, timeoutMs: 25000 });
        if (compile.timedOut || compile.exitCode !== 0) {
          const msg = (compile.stderr || compile.stdout || 'Compilation failed').slice(0, 4000);
          return {
            compileOutput: msg,
            results: tests.map(() => ({ status: 'COMPILE_ERROR' as ProviderStatus, stdout: '', stderr: msg, runtimeMs: 0, memoryKb: null })),
          };
        }
        runCommand = path.join(tmp, 'main.exe');
        runArgs = [];
      }

      const results: CaseResult[] = [];
      for (const test of tests) {
        const run = await runProcess(runCommand, runArgs, {
          cwd: tmp,
          env,
          input: test.input,
          timeoutMs: Math.max(1000, opts.timeLimitMs),
        });
        if (run.timedOut) {
          results.push({ status: 'TIME_LIMIT_EXCEEDED', stdout: run.stdout.slice(0, 4000), stderr: 'Time limit exceeded', runtimeMs: run.runtimeMs, memoryKb: null });
        } else if (run.outputExceeded) {
          results.push({ status: 'RUNTIME_ERROR', stdout: run.stdout.slice(0, 4000), stderr: 'Output limit exceeded', runtimeMs: run.runtimeMs, memoryKb: null });
        } else if (run.exitCode !== 0) {
          results.push({ status: 'RUNTIME_ERROR', stdout: run.stdout.slice(0, 4000), stderr: (run.stderr || `Process exited with code ${run.exitCode}`).slice(0, 4000), runtimeMs: run.runtimeMs, memoryKb: null });
        } else {
          const passed = normalizeOutput(run.stdout) === normalizeOutput(test.expected);
          results.push({
            status: passed ? 'ACCEPTED' : 'WRONG_ANSWER',
            stdout: run.stdout.slice(0, 4000),
            stderr: run.stderr.slice(0, 4000),
            runtimeMs: run.runtimeMs,
            memoryKb: null,
          });
        }
      }
      return { results };
    } finally {
      try {
        rmSync(tmp, { recursive: true, force: true });
      } catch {
        /* Windows may hold the exe briefly; the temp folder is cleaned by the OS later */
      }
    }
  }

  /** Runs a Python program under sys.settrace and returns the real execution trace (never simulated). */
  async tracePython(source: string, stdin: string, opts: { timeLimitMs: number }): Promise<TraceRun> {
    const policyError = checkPolicy(source, 'python');
    if (policyError) return { available: false, reason: 'policy', message: policyError, status: 'COMPILE_ERROR' };
    const tmp = path.join(tmpdir(), 'dsa-trace-' + randomUUID());
    mkdirSync(tmp, { recursive: true });
    const env = this.baseEnv(tmp, false);
    try {
      writeFileSync(path.join(tmp, 'main.py'), source, 'utf8');
      writeFileSync(path.join(tmp, 'tracer.py'), PYTHON_TRACE_RUNNER, 'utf8');
      const run = await runProcess(process.env.DSA_PYTHON_BIN || 'python', ['-I', '-X', 'utf8', 'tracer.py'], { cwd: tmp, env, input: stdin, timeoutMs: Math.max(1000, opts.timeLimitMs) });
      let parsed: any = null;
      try {
        parsed = JSON.parse(readFileSync(path.join(tmp, 'trace.json'), 'utf8'));
      } catch {
        parsed = null;
      }
      const stdout = (run.stdout || '').slice(0, 8000);
      const stderr = (run.stderr || '').slice(0, 4000);
      if (run.timedOut) {
        return { available: true, status: 'TIME_LIMIT_EXCEEDED', stdout, stderr: 'Time limit exceeded', steps: parsed?.steps ?? [], truncated: !!parsed?.truncated, runtimeMs: run.runtimeMs, error: { type: 'Timeout', message: 'Time limit exceeded', line: null } };
      }
      if (!parsed) return { available: false, reason: 'trace_failed', message: 'A reliable execution trace could not be produced for this run.', status: 'INTERNAL_ERROR', stdout, stderr };
      const error = parsed.error || (run.exitCode !== 0 ? { type: 'RuntimeError', message: stderr.split('\n')[0] || ('Process exited with code ' + run.exitCode), line: null } : null);
      return { available: true, status: error ? 'RUNTIME_ERROR' : 'OK', stdout, stderr, steps: Array.isArray(parsed.steps) ? parsed.steps : [], truncated: !!parsed.truncated, runtimeMs: run.runtimeMs, error };
    } finally {
      try { rmSync(tmp, { recursive: true, force: true }); } catch {}
    }
  }

  /**
   * JavaScript tracing — OUT-OF-PROCESS: a separate Node child runs the program with --inspect-brk on an
   * ephemeral loopback port and the API talks to it as a WebSocket debugger client (see js-inspector-trace.ts).
   */
  async traceJavaScriptOutOfProcess(source: string, stdin: string, opts: { timeLimitMs: number }): Promise<TraceRun> {
    const policyError = checkPolicy(source, 'javascript');
    if (policyError) return { available: false, reason: 'policy', message: policyError, status: 'COMPILE_ERROR' };
    const tmp = path.join(tmpdir(), 'dsa-jsenv-' + randomUUID());
    mkdirSync(tmp, { recursive: true });
    try {
      return await traceJavaScriptInspector(source, stdin, { timeLimitMs: Math.max(1000, opts.timeLimitMs), env: this.baseEnv(tmp, false) });
    } finally {
      try { rmSync(tmp, { recursive: true, force: true }); } catch { /* ignore */ }
    }
  }

  /** Runs a JavaScript program under Node's V8 Inspector and returns the real line-by-line trace (never simulated). */
  async traceJavaScript(source: string, stdin: string, opts: { timeLimitMs: number }): Promise<TraceRun> {
    const policyError = checkPolicy(source, 'javascript');
    if (policyError) return { available: false, reason: 'policy', message: policyError, status: 'COMPILE_ERROR' };
    const tmp = path.join(tmpdir(), 'dsa-jstrace-' + randomUUID());
    mkdirSync(tmp, { recursive: true });
    const env = this.baseEnv(tmp, false);
    try {
      writeFileSync(path.join(tmp, 'main.js'), source, 'utf8');
      writeFileSync(path.join(tmp, 'tracer.cjs'), JS_TRACE_RUNNER, 'utf8');
      const run = await runProcess(process.execPath, ['--max-old-space-size=256', 'tracer.cjs'], { cwd: tmp, env, input: stdin, timeoutMs: Math.max(1000, opts.timeLimitMs) });
      let parsed: any = null;
      try {
        parsed = JSON.parse(readFileSync(path.join(tmp, 'trace.json'), 'utf8'));
      } catch {
        parsed = null;
      }
      const stdout = (run.stdout || '').slice(0, 8000);
      const stderr = (run.stderr || '').slice(0, 4000);
      if (run.timedOut) {
        return { available: true, status: 'TIME_LIMIT_EXCEEDED', stdout, stderr: 'Time limit exceeded', steps: parsed?.steps ?? [], truncated: !!parsed?.truncated, runtimeMs: run.runtimeMs, error: { type: 'Timeout', message: 'Time limit exceeded', line: null } };
      }
      if (!parsed) return { available: false, reason: 'trace_failed', message: 'A reliable execution trace could not be produced for this run.', status: 'INTERNAL_ERROR', stdout, stderr };
      const error = parsed.error || (run.exitCode !== 0 && run.exitCode !== null ? { type: 'RuntimeError', message: stderr.split('\n')[0] || ('Process exited with code ' + run.exitCode), line: null } : null);
      return { available: true, status: error ? 'RUNTIME_ERROR' : 'OK', stdout, stderr, steps: Array.isArray(parsed.steps) ? parsed.steps : [], truncated: !!parsed.truncated, runtimeMs: run.runtimeMs, error };
    } finally {
      try { rmSync(tmp, { recursive: true, force: true }); } catch {}
    }
  }
}
