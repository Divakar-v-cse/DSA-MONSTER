/**
 * Python execution tracer for the live visualizer.
 *
 * The student's program runs in the sandbox subprocess, wrapped by a sys.settrace tracer that records
 * real line/call/return events with local-variable snapshots, then writes them to trace.json.
 * Nothing is simulated: if the program raises, the trace ends at the failing line with the real error.
 */
export type TraceStep = {
  i: number;
  event: 'call' | 'line' | 'return';
  line: number;
  func: string;
  stack: string[];
  locals: Record<string, any>;
  ret?: any;
};

export type TraceRun =
  | {
      available: true;
      status: 'OK' | 'RUNTIME_ERROR' | 'TIME_LIMIT_EXCEEDED' | 'INTERNAL_ERROR';
      stdout: string;
      stderr: string;
      steps: TraceStep[];
      truncated: boolean;
      runtimeMs: number;
      error: { type: string; message: string; line: number | null } | null;
    }
  | { available: false; reason: string; message: string; status?: string; stdout?: string; stderr?: string };

export const PYTHON_TRACE_RUNNER = String.raw`
import sys, json, traceback, types

MAX_STEPS = 6000
SOURCE = open('main.py', encoding='utf-8').read()
steps = []
meta = {'truncated': False}
SKIP = (types.ModuleType, types.FunctionType, types.BuiltinFunctionType, type)


def simple(v, depth=0):
    if v is None or isinstance(v, bool) or isinstance(v, int):
        return v
    if isinstance(v, float):
        if v != v or v == float('inf') or v == float('-inf'):
            return str(v)
        return v
    if isinstance(v, str):
        return v if len(v) <= 160 else v[:157] + '...'
    if depth > 2:
        return '<' + type(v).__name__ + '>'
    if isinstance(v, (list, tuple)):
        return [simple(x, depth + 1) for x in list(v)[:40]]
    if isinstance(v, dict):
        out = {}
        for k, x in list(v.items())[:24]:
            out[str(k)[:30]] = simple(x, depth + 1)
        return out
    if isinstance(v, (set, frozenset)):
        return [simple(x, depth + 1) for x in list(v)[:40]]
    return '<' + type(v).__name__ + '>'


def stack_names(frame):
    names = []
    f = frame
    while f is not None:
        if f.f_code.co_filename.endswith('main.py'):
            names.append(f.f_code.co_name)
        f = f.f_back
    names.reverse()
    return names


def snap_locals(frame):
    out = {}
    for k, v in list(frame.f_locals.items())[:20]:
        if k.startswith('__'):
            continue
        if isinstance(v, SKIP):
            continue
        out[k] = simple(v)
    return out


def tracer(frame, event, arg):
    if not frame.f_code.co_filename.endswith('main.py'):
        return None
    if len(steps) >= MAX_STEPS:
        meta['truncated'] = True
        sys.settrace(None)
        return None
    if event == 'line':
        steps.append({'i': len(steps), 'event': 'line', 'line': frame.f_lineno, 'func': frame.f_code.co_name, 'stack': stack_names(frame), 'locals': snap_locals(frame)})
        return tracer
    if event == 'call':
        if frame.f_code.co_name == '<module>':
            return tracer
        steps.append({'i': len(steps), 'event': 'call', 'line': frame.f_lineno, 'func': frame.f_code.co_name, 'stack': stack_names(frame), 'locals': snap_locals(frame)})
        return tracer
    if event == 'return':
        steps.append({'i': len(steps), 'event': 'return', 'line': frame.f_lineno, 'func': frame.f_code.co_name, 'stack': stack_names(frame), 'locals': snap_locals(frame), 'ret': simple(arg)})
        return tracer
    return tracer


result = {'steps': steps, 'error': None, 'truncated': False}
g = {'__name__': '__main__', '__file__': 'main.py', '__builtins__': __builtins__}
sys.settrace(tracer)
try:
    exec(compile(SOURCE, 'main.py', 'exec'), g)
except SystemExit:
    pass
except BaseException as e:
    line = None
    tb = e.__traceback__
    while tb is not None:
        if tb.tb_frame.f_code.co_filename.endswith('main.py'):
            line = tb.tb_lineno
        tb = tb.tb_next
    result['error'] = {'type': type(e).__name__, 'message': str(e)[:300], 'line': line}
finally:
    sys.settrace(None)
    result['truncated'] = meta['truncated']
    try:
        with open('trace.json', 'w', encoding='utf-8') as fh:
            json.dump(result, fh)
    except Exception:
        pass
    if result['error'] is not None:
        sys.stderr.write(result['error']['type'] + ': ' + result['error']['message'] + '\n')
`;
