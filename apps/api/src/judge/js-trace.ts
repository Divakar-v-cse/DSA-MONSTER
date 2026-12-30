/**
 * JavaScript execution tracer for the live visualizer.
 *
 * The student's program runs in the sandbox subprocess under Node's built-in V8 Inspector
 * (node:inspector). The tracer sets a breakpoint on the first line, then uses the real debugger
 * stepping protocol (Debugger.stepInto + Debugger.paused events) to record every executed line,
 * the call stack and the local variables (arrays/objects serialised with Runtime.callFunctionOn).
 * Sequencing uses synchronous inspector callbacks because microtasks do not run while the V8
 * debugger is paused. Nothing is simulated: an exception ends the trace at the throwing line.
 */
export const JS_TRACE_RUNNER = String.raw`
'use strict';
const fs = require('fs');
const path = require('path');
const inspector = require('node:inspector');
const { pathToFileURL } = require('url');

const MAX_STEPS = 4000;
const main = path.resolve('main.js');
const mainPath = require.resolve(main);
const mainUrl = pathToFileURL(main).href;
const steps = [];
let truncated = false;
let error = null;
let finished = false;
let busy = false;

const session = new inspector.Session();
session.connect();

// Frames that belong to the tracer / Node module loader below the student's module.
const BOUNDARY = new Set(['require', 'go', 'wrapModuleLoad', 'Module._load', 'executeUserEntryPoint', '#onMessage', 'post']);

function isMainUrl(url) {
  // V8 reports an empty url for the required CommonJS module on Windows, so an empty url also means main.js.
  return !url || /main\.js$/i.test(String(url));
}

function buildChain(frames) {
  const chain = [];
  for (const f of frames) {
    if (!isMainUrl(f.url)) break;
    const name = f.functionName || '<module>';
    if (BOUNDARY.has(name) || name.startsWith('processTicks')) break;
    chain.push(name);
  }
  return chain.reverse();
}

function toDisplay(v) {
  if (v === null || v === undefined) return null;
  if (v.type === 'string' || v.type === 'number' || v.type === 'boolean') return v.value;
  if (v.type === 'undefined') return null;
  if (v.unserializableValue) {
    const raw = v.unserializableValue;
    if (raw === 'NaN') return 'NaN';
    if (raw === 'Infinity' || raw === '-Infinity') return raw;
    return Number(raw);
  }
  if (v.type === 'function') return '<function>';
  return '<' + (v.className || 'object') + '>';
}

session.on('Debugger.paused', (msg) => {
  if (finished || busy) return;
  const params = msg.params || {};
  if (params.reason === 'exception') {
    session.post('Debugger.resume');
    return;
  }
  const frames = params.callFrames || [];
  const top = frames[0];
  if (!top || !isMainUrl(top.url)) {
    session.post('Debugger.stepOut');
    return;
  }
  busy = true;
  const chain = buildChain(frames);
  const fnName = top.functionName || '<module>';
  const scopes = top.scopeChain || [];
  const local = scopes.find((s) => s.type === 'local') || scopes.find((s) => s.type === 'closure') || scopes[0];

  const afterCollect = (locals) => {
    steps.push({ i: steps.length, event: 'line', line: top.location.lineNumber + 1, func: fnName, stack: chain, locals: locals });
    busy = false;
    if (steps.length >= MAX_STEPS) {
      truncated = true;
      session.post('Debugger.disable', () => {});
      session.post('Debugger.resume');
      return;
    }
    session.post('Debugger.stepInto');
  };

  if (!local || !local.object || !local.object.objectId) {
    afterCollect({});
    return;
  }
  session.post('Runtime.getProperties', { objectId: local.object.objectId, ownProperties: true }, (err, res) => {
    const props = ((res && res.result) || []).filter((p) => p.value && !String(p.name).startsWith('__')).slice(0, 20);
    const locals = {};
    let pendingObjects = 0;
    let handedOver = false;
    const maybeDone = () => {
      if (handedOver && pendingObjects === 0) afterCollect(locals);
    };
    for (const p of props) {
      const v = p.value;
      if (v.type === 'object' && v.objectId) {
        pendingObjects++;
        const fn = 'function(){ try { if (Array.isArray(this)) return JSON.stringify(this.slice(0,40)); const o={}; for (const k of Object.keys(this).slice(0,24)) { const x=this[k]; if (x===null||["number","string","boolean"].includes(typeof x)||Array.isArray(x)) o[k]=x; } return JSON.stringify(o); } catch(e) { return JSON.stringify(String(this)); } }';
        session.post('Runtime.callFunctionOn', { objectId: v.objectId, functionDeclaration: fn, returnByValue: true }, (e2, r2) => {
          try { locals[p.name] = r2 && r2.result ? JSON.parse(r2.result.value) : '<' + (v.className || 'object') + '>'; } catch (e3) { locals[p.name] = '<' + (v.className || 'object') + '>'; }
          pendingObjects--;
          maybeDone();
        });
      } else {
        locals[p.name] = toDisplay(v);
      }
    }
    handedOver = true;
    maybeDone();
  });
});

const start = () => {
  try {
    require(mainPath);
  } catch (e) {
    const stack = String((e && e.stack) || '');
    const hit = stack.split('\n').find((l) => l.includes('main.js:'));
    const m = hit && hit.match(/main\.js:(\d+)/);
    error = { type: (e && e.name) || 'Error', message: String((e && e.message) || e).slice(0, 300), line: m ? Number(m[1]) : null };
    process.exitCode = 1;
    try { process.stderr.write(error.type + ': ' + error.message + '\n'); } catch (x) {}
  } finally {
    finished = true;
    try { session.post('Debugger.disable', () => {}); } catch (x) {}
  }
};

session.post('Debugger.enable', () => {
  session.post('Runtime.enable', () => {
    const urls = Array.from(new Set([mainUrl, mainPath, main, main.replace(/\\/g, '/')]));
    let pending = urls.length;
    urls.forEach((u) => session.post('Debugger.setBreakpointByUrl', { url: u, lineNumber: 0, columnNumber: 0 }, () => { if (--pending === 0) start(); }));
  });
});

process.on('exit', () => {
  try { fs.writeFileSync('trace.json', JSON.stringify({ steps: steps, error: error, truncated: truncated })); } catch (e) {}
});
`;
