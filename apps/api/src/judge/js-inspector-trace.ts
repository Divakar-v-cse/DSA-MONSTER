/**
 * JavaScript execution tracer — OUT-OF-PROCESS V8 Inspector over WebSocket.
 *
 * The student program is never run inside the API process. A short-lived Node.js child is started
 * with `--inspect-brk=127.0.0.1:0` (debugger listening on an ephemeral loopback port, paused before
 * the first statement). The API connects to the child as a WebSocket debugger client, sets a
 * breakpoint on every line of main.js, and resumes. Every `Debugger.paused` event is a real pause
 * of the real program; the locals of the paused frame are read through the protocol (Runtime
 * .getProperties / Runtime.callFunctionOn) and recorded as one trace step. Nothing is simulated:
 * the step's line, call stack and variable values come from V8 itself.
 *
 * Limits: wall-clock deadline (default = problem time limit), child memory cap, step cap.
 */
import { spawn } from 'child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import * as path from 'path';
import type { TraceRun, TraceStep } from './python-trace';

// ws is declared as a dependency of apps/api (WebSocket client used only to talk to the local child).
// eslint-disable-next-line @typescript-eslint/no-var-requires
const WebSocket: any = require('ws');

const MAX_STEPS = 2500;

/** Serializer that runs INSIDE the child, on the real JS object of a paused variable. Returns JSON. */
const SERIALIZER = `function () {
  function ser(v, d) {
    if (v === null) return null;
    if (v === undefined) return '<undefined>';
    var t = typeof v;
    if (t === 'number') return isFinite(v) ? v : String(v);
    if (t === 'boolean') return v;
    if (t === 'string') return v.length > 160 ? v.slice(0, 157) + '...' : v;
    if (t === 'bigint') return String(v);
    if (t === 'function') return '<function ' + (v.name || 'anonymous') + '>';
    if (t === 'symbol') return String(v);
    if (d > 6) return '<' + (Array.isArray(v) ? 'Array' : 'Object') + '>';
    if (Array.isArray(v)) {
      var a = [];
      for (var i = 0; i < v.length && i < 40; i++) a.push(ser(v[i], d + 1));
      return a;
    }
    if (v instanceof Set) {
      var s = [];
      var n = 0;
      v.forEach(function (x) { if (n++ < 40) s.push(ser(x, d + 1)); });
      return s;
    }
    if (v instanceof Map) {
      var m = {};
      var c = 0;
      v.forEach(function (val, key) { if (c++ < 24) { m[String(key).slice(0, 30)] = ser(val, d + 1); } });
      return m;
    }
    if (v instanceof Error) return '<' + v.name + ': ' + String(v.message).slice(0, 120) + '>';
    var o = {};
    var keys = Object.keys(v);
    for (var k = 0; k < keys.length && k < 24; k++) {
      try { o[String(keys[k]).slice(0, 30)] = ser(v[keys[k]], d + 1); } catch (e) { o[keys[k]] = '<error>'; }
    }
    return o;
  }
  return JSON.stringify(ser(this, 0));
}`;

type Cdp = {
  call: (method: string, params?: any) => Promise<any>;
  scripts: () => { scriptId: string; url: string }[];
  onPaused: (cb: (p: any) => void) => void;
  onException: (cb: (e: any) => void) => void;
  close: () => void;
};

function connect(url: string, timeoutMs: number): Promise<Cdp> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url, { perMessageDeflate: false, handshakeTimeout: timeoutMs });
    let seq = 0;
    const pending = new Map<number, { resolve: (v: any) => void; reject: (e: any) => void }>();
    let pausedCb: (p: any) => void = () => {};
    let excCb: (e: any) => void = () => {};
    const scripts: { scriptId: string; url: string }[] = [];
    const opened = setTimeout(() => reject(new Error('inspector handshake timeout')), timeoutMs);
    ws.on('open', () => {
      clearTimeout(opened);
      resolve({
        call: (method, params) =>
          new Promise((res, rej) => {
            const id = ++seq;
            pending.set(id, { resolve: res, reject: rej });
            ws.send(JSON.stringify({ id, method, params: params || {} }));
          }),
        scripts: () => scripts,
        onPaused: (cb) => { pausedCb = cb; },
        onException: (cb) => { excCb = cb; },
        close: () => { try { ws.close(); } catch { /* already closed */ } },
      });
    });
    ws.on('message', (raw: any) => {
      let msg: any;
      try { msg = JSON.parse(raw.toString('utf8')); } catch { return; }
      if (msg.id && pending.has(msg.id)) {
        const p = pending.get(msg.id)!;
        pending.delete(msg.id);
        if (msg.error) p.reject(new Error(msg.error.message || 'inspector error'));
        else p.resolve(msg.result);
      } else if (msg.method === 'Debugger.paused') {
        pausedCb(msg.params);
      } else if (msg.method === 'Debugger.scriptParsed') {
        if (msg.params && msg.params.scriptId) scripts.push({ scriptId: String(msg.params.scriptId), url: String(msg.params.url || '') });
      } else if (msg.method === 'Runtime.exceptionThrown') {
        excCb(msg.params.exceptionDetails);
      }
    });
    ws.on('error', (err: any) => { clearTimeout(opened); reject(err); });
  });
}

/** Serialize one remote value (a local variable of the paused frame) into plain JSON data. */
async function readValue(cdp: Cdp, desc: any): Promise<any> {
  if (!desc) return null;
  if (desc.type === 'undefined') return '<undefined>';
  if (desc.type === 'object' && desc.subtype === 'null') return null;
  if (desc.objectId) {
    try {
      const res: any = await cdp.call('Runtime.callFunctionOn', { objectId: desc.objectId, functionDeclaration: SERIALIZER, returnByValue: true, silent: true });
      if (res && res.result && typeof res.result.value === 'string') return JSON.parse(res.result.value);
    } catch { /* fall through */ }
    return '<unreadable>';
  }
  if (desc.type === 'number') return typeof desc.value === 'number' ? desc.value : Number(desc.description);
  if (desc.type === 'string' || desc.type === 'boolean') return desc.value;
  if (desc.type === 'function') return '<function ' + (desc.description || '').split('\n')[0].slice(0, 40) + '>';
  return desc.description !== undefined ? String(desc.description).slice(0, 160) : null;
}

/** Read the local variables of one call frame through the protocol. */
async function readLocals(cdp: Cdp, frame: any): Promise<Record<string, any>> {
  const scopes: any[] = frame.scopeChain || [];
  const wanted = scopes.filter((s) => s && s.object && s.object.objectId && (s.type === 'local' || s.type === 'block' || s.type === 'catch' || s.type === 'script' || s.type === 'module'));
  const out: Record<string, any> = {};
  const skip = ['this', 'arguments', 'exports', 'require', 'module', '__filename', '__dirname'];
  let count = 0;
  for (const scope of wanted) {
    if (count >= 20) break;
    try {
      const props: any = await cdp.call('Runtime.getProperties', { objectId: scope.object.objectId, ownProperties: true, generatePreview: false });
      for (const p of props.result || []) {
        if (!p || !p.value) continue;
        const name = p.name;
        if (!name || name.startsWith('__') || skip.includes(name) || name in out) continue;
        if (count >= 20) break;
        out[name] = await readValue(cdp, p.value);
        count++;
      }
    } catch { /* frame scope not readable */ }
  }
  return out;
}

export async function traceJavaScriptInspector(source: string, stdin: string, opts: { timeLimitMs: number; env?: NodeJS.ProcessEnv }): Promise<TraceRun> {
  const started = Date.now();
  const timeLimit = Math.max(1000, opts.timeLimitMs);
  const dir = mkdtempSync(path.join(tmpdir(), 'dsa-jsinspect-'));
  let child: any = null;
  let cdp: Cdp | null = null;
  let exitCode: number | null = null;
  let exited = false;
  let wake: (() => void) | null = null;
  try {
    writeFileSync(path.join(dir, 'main.js'), source, 'utf8');
    child = spawn(process.execPath, ['--inspect-brk=127.0.0.1:0', '--max-old-space-size=256', 'main.js'], {
      cwd: dir,
      env: opts.env || { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot || 'C:\\Windows' },
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d: any) => { if (stdout.length < 20000) stdout += d.toString('utf8'); });
    child.stderr.on('data', (d: any) => { if (stderr.length < 20000) stderr += d.toString('utf8'); });
    child.stdin.on('error', () => { /* program did not read all of stdin */ });
    try { child.stdin.write(stdin ?? ''); child.stdin.end(); } catch { /* ignore */ }

    child.on('exit', (code: number | null) => { exitCode = code; exited = true; if (wake) { const w = wake; wake = null; w(); } });

    // The inspector prints "Debugger listening on ws://127.0.0.1:PORT/UUID" on stderr.
    const wsUrl = await new Promise<string | null>((resolve) => {
      const deadline = Date.now() + 6000;
      const timer = setInterval(() => {
        const m = /ws:\/\/127\.0\.0\.1:\d+\/[A-Za-z0-9-]+/.exec(stderr);
        if (m) { clearInterval(timer); resolve(m[0]); }
        else if (exited || Date.now() > deadline) { clearInterval(timer); resolve(null); }
      }, 10);
    });
    if (!wsUrl) {
      return { available: false, reason: 'inspector_unavailable', message: 'The JavaScript debugger did not start for this program.', stdout, stderr: stderr.slice(0, 500) };
    }

    cdp = await connect(wsUrl, 5000);
    const steps: TraceStep[] = [];
    let truncated = false;
    let exception: any = null;
    const paused: any[] = [];
    cdp.onPaused((p) => { paused.push(p); if (wake) { const w = wake; wake = null; w(); } });
    cdp.onException((e) => { if (!exception) exception = e; });

    await cdp.call('Runtime.enable');
    await cdp.call('Debugger.enable');
    const lineCount = source.split(/\r?\n/).length;
    for (let line = 0; line < lineCount; line++) {
      try { await cdp.call('Debugger.setBreakpointByUrl', { lineNumber: line, urlRegex: 'main\\.js$' }); } catch { /* line not breakable (blank/comment) */ }
    }
    await cdp.call('Runtime.runIfWaitingForDebugger');

    let timedOut = false;
    let debuggerOff = false;
    let mainScriptId: string | null = null;
    while (true) {
      if (!exited && /Waiting for the debugger to disconnect/.test(stderr)) break;
      const remaining = timeLimit - (Date.now() - started);
      if (remaining <= 0) { timedOut = true; break; }
      let ev: any = null;
      if (paused.length) ev = paused.shift();
      else if (exited) break;
      else {
        ev = await new Promise<any>((resolve) => {
          const t = setTimeout(() => { if (wake) wake = null; resolve('timeout'); }, Math.min(remaining, 1000));
          wake = () => { clearTimeout(t); resolve(paused.length ? paused.shift() : (exited ? 'exit' : 'timeout')); };
        });
        if (ev === 'exit') break;
        if (ev === 'timeout') { if (/Waiting for the debugger to disconnect/.test(stderr)) break; continue; }
      }
      if (!ev || !ev.callFrames || !ev.callFrames.length) {
        if (!debuggerOff) { try { await cdp.call('Debugger.resume'); } catch { /* ignore */ } }
        continue;
      }
      if (steps.length >= MAX_STEPS) {
        truncated = true;
        debuggerOff = true;
        try { await cdp.call('Debugger.setBreakpointsActive', { active: false }); } catch { /* ignore */ }
        try { await cdp.call('Debugger.resume'); } catch { /* ignore */ }
        continue;
      }
      const allFrames: any[] = ev.callFrames.slice(0, 40);
      if (mainScriptId === null) {
        const found = cdp.scripts().find((sc) => /main\.js(\?|$)/.test(sc.url || ''));
        if (found) mainScriptId = found.scriptId;
      }
      const ownFrames = allFrames.filter((f) => mainScriptId !== null && f.location && String(f.location.scriptId) === mainScriptId);
      const frames: any[] = (ownFrames.length ? ownFrames : allFrames).slice(0, 20);
      const top = allFrames[0];
      const locals = await readLocals(cdp, top);
      const stack = frames.map((f) => f.functionName || '<module>').reverse();
      steps.push({
        i: steps.length,
        event: 'line',
        line: (top.location?.lineNumber ?? 0) + 1,
        func: top.functionName || '<module>',
        stack,
        locals,
      });
      if (!debuggerOff) { try { await cdp.call('Debugger.resume'); } catch { /* ignore */ } }
    }

    if (timedOut) { try { child.kill(); } catch { /* ignore */ } }
    try { cdp.close(); } catch { /* ignore */ }
    if (!exited && !timedOut) {
      await new Promise<void>((resolve) => {
        if (exited) return resolve();
        const t = setTimeout(() => { try { child.kill(); } catch { /* ignore */ } resolve(); }, 1500);
        child.on('exit', () => { clearTimeout(t); resolve(); });
      });
    }

    const runtimeMs = Date.now() - started;
    const stdoutText = stdout.slice(0, 8000);
    const stderrText = stderr.slice(0, 4000);
    if (timedOut) {
      return { available: true, status: 'TIME_LIMIT_EXCEEDED', stdout: stdoutText, stderr: 'Time limit exceeded', steps, truncated: true, runtimeMs, error: { type: 'Timeout', message: 'Time limit exceeded', line: null } };
    }
    let error: { type: string; message: string; line: number | null } | null = null;
    if (exception) {
      const ex = exception.exception || {};
      const msg = String(ex.description || exception.text || 'Uncaught exception').split('\n')[0].slice(0, 300);
      error = { type: String(exception.text || 'Error').split(':')[0].slice(0, 60), message: msg, line: (exception.lineNumber ?? 0) + 1 };
    } else if (exitCode !== 0) {
      const first = stderrText.split('\n').find((l) => l.trim() && !/^Debugger|^For help|^\(node:/.test(l.trim()));
      error = { type: 'RuntimeError', message: (first || 'Process exited with code ' + exitCode).slice(0, 300), line: null };
    }
    return { available: true, status: error ? 'RUNTIME_ERROR' : 'OK', stdout: stdoutText, stderr: stderrText, steps, truncated, runtimeMs, error };
  } catch (err: any) {
    try { child?.kill(); } catch { /* ignore */ }
    try { cdp?.close(); } catch { /* ignore */ }
    return { available: false, reason: 'trace_failed', message: 'A reliable JavaScript execution trace could not be produced (' + (err?.message || 'debugger error').slice(0, 120) + ').' };
  } finally {
    try { rmSync(dir, { recursive: true, force: true }); } catch { /* ignore */ }
  }
}
