/**
 * Independent validation of the out-of-process JavaScript tracer (V8 Inspector over WebSocket).
 * Seven required cases: correct code, wrong output, runtime error, loops, arrays, function calls,
 * nested calls. Each check is grounded in the REAL trace captured from the child process.
 *
 *   npx tsx scripts/validate-js-tracer.ts
 */
import { execFileSync } from 'child_process';
import { traceJavaScriptInspector } from '../apps/api/src/judge/js-inspector-trace';

const env = { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot || 'C:\\Windows' };
let pass = 0;
let fail = 0;
function check(name: string, ok: boolean, info?: any) {
  if (ok) { pass++; console.log(`  PASS  ${name}`); } else { fail++; console.log(`  FAIL  ${name}  ${info !== undefined ? JSON.stringify(info).slice(0, 240) : ''}`); }
}
const runTrace = (src: string, input: string) => traceJavaScriptInspector(src, input, { timeLimitMs: 4000, env });
const nodeRun = (src: string, input: string) => {
  try { return execFileSync(process.execPath, ['-e', src], { input, encoding: 'utf8', timeout: 4000 }).trim(); }
  catch (e: any) { return 'ERR:' + String(e.stdout || '').trim(); }
};

async function main() {
  // 1. correct code
  const sumSrc = 'const data = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\nlet n = data[0];\nlet sum = 0;\nfor (let i = 1; i <= n; i++) {\n  sum += data[i];\n}\nconsole.log(sum);\n';
  const t1: any = await runTrace(sumSrc, '4\n10 20 30 40\n');
  check('1. correct code: exits OK with no error', t1.available === true && t1.status === 'OK' && t1.error === null, { status: t1.status, error: t1.error });
  check('1. correct code: stdout matches a plain node run (100)', t1.stdout.trim() === '100' && t1.stdout.trim() === nodeRun(sumSrc, '4\n10 20 30 40\n'));
  check('1. correct code: trace is synchronized with the real state (final sum local = 100)', t1.steps.length > 5 && t1.steps[t1.steps.length - 1].locals.sum === 100, { steps: t1.steps.length, last: t1.steps[t1.steps.length - 1]?.locals });
  check('1. correct code: every step line is inside the file', t1.steps.every((s: any) => s.line >= 1 && s.line <= 8));

  // 2. wrong output (logic bug) — runs cleanly, prints the wrong answer, trace stays real
  const wrongSrc = sumSrc.replace('console.log(sum);', 'console.log(sum + 1);');
  const t2: any = await runTrace(wrongSrc, '4\n10 20 30 40\n');
  check('2. wrong output: program runs fine but prints 101 (not 100)', t2.status === 'OK' && t2.stdout.trim() === '101' && t2.stdout.trim() !== '100', { out: t2.stdout });
  check('2. wrong output: trace still shows the real sum = 100', t2.steps.length > 5 && t2.steps[t2.steps.length - 1].locals.sum === 100);

  // 3. runtime error
  const errSrc = 'let arr = [1, 2, 3];\nconsole.log(arr[1]);\nthrow new Error("boom from student code");\nconsole.log("never");\n';
  const t3: any = await runTrace(errSrc, '');
  check('3. runtime error: reported as RUNTIME_ERROR with the real message', t3.status === 'RUNTIME_ERROR' && /boom from student code/.test(t3.error?.message || ''), t3.error);
  check('3. runtime error: steps before the throw are captured and the line is real', t3.steps.length >= 2 && t3.steps.some((s: any) => s.line === 2 && Array.isArray(s.locals.arr)), { n: t3.steps.length });

  // 3b. runtime error from a bad operation (reference error)
  const t3b: any = await runTrace('const x = 1;\nconsole.log(missingVariable + 1);\n', '');
  check('3b. reference error is reported as RUNTIME_ERROR', t3b.status === 'RUNTIME_ERROR' && /missingVariable/.test(t3b.error?.message || ''), t3b.error);

  // 4. loops
  const loopSrc = 'let total = 0;\nfor (let i = 1; i <= 5; i++) {\n  total += i;\n}\nconsole.log(total);\n';
  const t4: any = await runTrace(loopSrc, '');
  const isSeen = new Set(t4.steps.map((s: any) => s.locals.i));
  check('4. loops: loop variable i takes every value 1..5 in the trace', [1, 2, 3, 4, 5].every((v) => isSeen.has(v)), Array.from(isSeen));
  check('4. loops: total grows 0 -> 15 and matches the printed output', t4.stdout.trim() === '15' && t4.steps[t4.steps.length - 1].locals.total === 15);

  // 5. arrays
  const arrSrc = 'let arr = [3, 1, 4, 1, 5];\nlet i = 0;\nlet j = arr.length - 1;\nwhile (i < j) {\n  let t = arr[i];\n  arr[i] = arr[j];\n  arr[j] = t;\n  i++;\n  j--;\n}\nconsole.log(arr.join(" "));\n';
  const t5: any = await runTrace(arrSrc, '');
  const states = new Set(t5.steps.filter((s: any) => Array.isArray(s.locals.arr)).map((s: any) => JSON.stringify(s.locals.arr)));
  check('5. arrays: the traced array really mutates (>= 3 distinct states)', states.size >= 3, states.size);
  check('5. arrays: last traced array equals the program output', JSON.stringify(t5.steps[t5.steps.length - 1].locals.arr) === JSON.stringify(t5.stdout.trim().split(' ').map(Number)), { last: t5.steps[t5.steps.length - 1].locals.arr, out: t5.stdout.trim() });

  // 6. function calls
  const fnSrc = 'function add(a, b) {\n  let s = a + b;\n  return s;\n}\nlet result = add(2, 3);\nconsole.log(result);\n';
  const t6: any = await runTrace(fnSrc, '');
  const inAdd = t6.steps.filter((s: any) => s.func === 'add');
  check('6. function calls: steps inside add() with real parameters a=2, b=3', inAdd.length >= 2 && inAdd.some((s: any) => s.locals.a === 2 && s.locals.b === 3), inAdd.slice(0, 2));
  check('6. function calls: call stack shows add() inside <module>', inAdd.some((s: any) => s.stack.join('>') === '<module>>add'), inAdd[0]?.stack);
  check('6. function calls: result = 5 in the caller and in stdout', t6.steps.some((s: any) => s.func === '<module>' && s.locals.result === 5) && t6.stdout.trim() === '5');

  // 7. nested calls
  const nestSrc = 'function inner(x) {\n  let y = x * 2;\n  return y + 1;\n}\nfunction outer(n) {\n  let r = inner(n) + inner(n + 1);\n  return r;\n}\nlet answer = outer(3);\nconsole.log(answer);\n';
  const t7: any = await runTrace(nestSrc, '');
  const deep = t7.steps.filter((s: any) => s.stack.length >= 3);
  check('7. nested calls: depth-3 frames <module> > outer > inner are captured', deep.length >= 2 && deep.some((s: any) => s.stack.join('>') === '<module>>outer>inner'), deep[0]?.stack);
  check('7. nested calls: inner locals are real (x=3 -> y=6), outer returns 16', t7.steps.some((s: any) => s.func === 'inner' && s.locals.x === 3 && s.locals.y === 6) && t7.steps.some((s: any) => s.locals.answer === 16) && t7.stdout.trim() === '16', t7.stdout);

  // 8. infinite loop is stopped by the time limit (isolated process is killed)
  const t8: any = await runTrace('let k = 0;\nwhile (true) {\n  k++;\n}\n', '');
  check('8. infinite loop: killed at the time limit and reported as TIME_LIMIT_EXCEEDED', t8.status === 'TIME_LIMIT_EXCEEDED' && t8.runtimeMs < 8000, { status: t8.status, ms: t8.runtimeMs, steps: t8.steps?.length });

  console.log(`\nJavaScript tracer validation: ${pass} passed, ${fail} failed`);
  if (fail) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });

