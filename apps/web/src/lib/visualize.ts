/**
 * DSA visualizer engine.
 *
 * Every function here works ONLY on a real execution-trace step (the locals snapshot that the
 * sandbox tracer captured while the student's program was running). Nothing is simulated or
 * pre-scripted: if the state cannot be recognised, `detectVisual` returns kind 'none' and the UI
 * says so.
 */

export type VStep = { i: number; event: string; line: number; func: string; stack: string[]; locals: Record<string, any>; ret?: any };

export type VisualKind =
  | 'twopointers' | 'binarysearch' | 'window' | 'array' | 'string'
  | 'stack' | 'queue' | 'linkedlist' | 'tree' | 'heap'
  | 'graph' | 'dp' | 'backtrack' | 'prefix' | 'grid' | 'bst' | 'none';

export type Tone = 'lime' | 'cyan' | 'amber' | 'purple' | 'danger';
export type Pointer = { name: string; index: number; tone: Tone };

export type Visual =
  | { kind: 'twopointers' | 'binarysearch' | 'window'; items: (number | string)[]; pointers: Pointer[]; window?: { from: number; to: number }; note?: string }
  | { kind: 'array' | 'stack' | 'queue'; items: (number | string)[]; pointers: Pointer[]; head?: number }
  | { kind: 'string'; text: string; pointers: Pointer[] }
  | { kind: 'dp'; table: (number | string | null)[][]; row?: number; col?: number; oneD: boolean; label: string }
  | { kind: 'tree' | 'heap'; nodes: (number | string | null)[]; active: number | null; order: (number | string)[]; label: string }
  | { kind: 'graph'; nodes: number[]; edges: [number, number][]; visited: number[]; current: number | null; queue: number[]; order: number[]; stack?: number[] }
  | { kind: 'prefix'; source: (number | string)[]; prefix: (number | string | null)[]; index: number | null; label: string; sourceName: string }
  | { kind: 'grid'; cells: (number | string | boolean)[][]; row: number | null; col: number | null; label: string; count?: number | null }
  | { kind: 'bst'; nodes: (number | string | null)[]; active: number | null; path: (number | string)[]; order: (number | string)[]; label: string }
  | { kind: 'linkedlist'; nodes: { val: any; next: number | null }[]; pointers: { name: string; val: any }[] }
  | { kind: 'backtrack'; stack: string[]; path: any[] | null; result: any[] | null; ret?: any }
  | { kind: 'none'; note: string };

const isNum = (v: any): v is number => typeof v === 'number' && Number.isFinite(v);
const isPrimArr = (v: any): v is (number | string)[] => Array.isArray(v) && v.length > 0 && v.length <= 60 && v.every((x) => typeof x === 'number' || typeof x === 'string' || typeof x === 'boolean');
const numArr = (v: any): v is number[] => Array.isArray(v) && v.every((x) => typeof x === 'number' || typeof x === 'boolean');
const clamp = (n: number, len: number) => Math.max(0, Math.min(len - 1, n));

const POINTER_TONES: Record<string, Tone> = {
  left: 'lime', l: 'lime', low: 'lime', start: 'lime', lo: 'lime',
  right: 'cyan', r: 'cyan', high: 'cyan', end: 'cyan', hi: 'cyan',
  mid: 'amber', middle: 'amber',
  i: 'purple', j: 'amber', k: 'lime', idx: 'purple', index: 'purple', pos: 'purple',
  head: 'lime', tail: 'cyan', slow: 'lime', fast: 'cyan', prev: 'lime', cur: 'amber', current: 'amber', node: 'amber', nxt: 'cyan', next: 'cyan',
};

function pointerOf(name: string, value: any, len: number): Pointer | null {
  if (!isNum(value)) return null;
  if (value < 0 || value >= len) return null;
  return { name, index: value, tone: POINTER_TONES[name] || 'purple' };
}

function pickArray(locals: Record<string, any>, preferred: string[]): { name: string; arr: any[] } | null {
  for (const k of preferred) if (isPrimArr(locals[k]) && locals[k].length > 0) return { name: k, arr: locals[k] };
  for (const [k, v] of Object.entries(locals)) {
    if (k.length === 1 && 'ijklr'.includes(k)) continue;
    if (isPrimArr(v) && v.length > 0 && !['path', 'result', 'res', 'visited', 'order', 'queue', 'q', 'dq', 'adj', 'prefix', 'pref', 'psum', 'cumsum', 'running'].includes(k)) return { name: k, arr: v };
  }
  return null;
}

function isNodeObject(v: any): boolean {
  return v !== null && typeof v === 'object' && !Array.isArray(v) && 'next' in v && ('val' in v || 'value' in v || 'data' in v);
}

function flattenList(obj: any): { val: any; next: number | null }[] {
  const out: { val: any; next: number | null }[] = [];
  let cur: any = obj;
  let guard = 0;
  while (cur && isNodeObject(cur) && guard < 40) {
    const val = 'val' in cur ? cur.val : 'value' in cur ? cur.value : cur.data;
    out.push({ val, next: cur.next ? out.length + 1 : null });
    cur = cur.next;
    guard++;
  }
  return out;
}

function buildGraph(locals: Record<string, any>): Visual | null {
  const adjRaw = locals.adj ?? locals.graph ?? locals.g;
  if (!adjRaw) return null;
  const hasTraversalState = ['visited', 'q', 'queue', 'dq', 'order', 'dist', 'stack'].some((k) => k in locals);
  if (!hasTraversalState) return null;
  let nodes: number[] = [];
  let edges: [number, number][] = [];
  if (Array.isArray(adjRaw)) {
    nodes = adjRaw.map((_: any, i: number) => i);
    adjRaw.forEach((list: any, u: number) => {
      if (Array.isArray(list)) list.forEach((item: any) => { const v = Array.isArray(item) ? item[0] : item; if (isNum(v) && v >= 0 && v < adjRaw.length && u !== v) edges.push([u, v]); });
    });
  } else if (adjRaw && typeof adjRaw === 'object') {
    nodes = Object.keys(adjRaw).map((k) => Number(k)).filter((n) => isNum(n)).sort((a, b) => a - b);
    for (const u of nodes) {
      const list = (adjRaw as any)[String(u)];
      if (Array.isArray(list)) list.forEach((item: any) => { const v = Array.isArray(item) ? item[0] : item; if (isNum(v)) edges.push([u, v]); });
    }
  }
  if (!nodes.length) return null;
  const seen = new Set<string>();
  edges = edges.filter(([u, v]) => { const key = u < v ? `${u}-${v}` : `${v}-${u}`; if (seen.has(key)) return false; seen.add(key); return true; });
  const visited: number[] = Array.isArray(locals.visited) ? (locals.visited.every((x: any) => typeof x === 'boolean') ? locals.visited.map((x: boolean, i: number) => (x ? i : -1)).filter((i: number) => i >= 0) : locals.visited.filter(isNum)) : [];
  const order: number[] = Array.isArray(locals.order) ? locals.order.filter(isNum) : Array.isArray(locals.result) ? locals.result.filter(isNum) : [];
  const heapFrontier: number[] = Array.isArray(locals.heap) ? (locals.heap as any[]).map((x) => (Array.isArray(x) ? x[x.length - 1] : x)).filter(isNum) : [];
  const queue: number[] = Array.isArray(locals.q) ? locals.q.filter(isNum) : Array.isArray(locals.queue) ? locals.queue.filter(isNum) : Array.isArray(locals.dq) ? locals.dq.filter(isNum) : Array.isArray(locals.dq) ? [] : heapFrontier;
  let current: number | null = null;
  for (const k of ['u', 'node', 'current', 'v', 'cur']) if (isNum(locals[k]) && nodes.includes(locals[k])) { current = locals[k]; break; }
  if (current === null && queue.length) current = queue[0];
  const stack: number[] = Array.isArray(locals.stack) ? (locals.stack as any[]).filter(isNum) : [];
  return { kind: 'graph', nodes, edges, visited, current, queue, order, stack };
}

/** Prefix-sum view: the source array next to the cumulative-sum array that the code is building. */
function buildPrefix(locals: Record<string, any>): Visual | null {
  const pName = ['prefix', 'pref', 'psum', 'cumsum', 'running'].find((k) => numArr(locals[k]) && (locals[k] as any[]).length >= 1 && (locals[k] as any[]).length <= 61);
  if (!pName) return null;
  const src = pickArray(locals, ['arr', 'nums', 'a', 'list', 'data', 'values']);
  if (!src) return null;
  const prefix = (locals[pName] as any[]).map((x) => (x === null ? null : x));
  const idx = isNum(locals.i) ? locals.i : prefix.length - 1;
  return { kind: 'prefix', source: src.arr, prefix, index: idx >= 0 && idx < prefix.length ? idx : null, label: pName, sourceName: src.name };
}

/** Grid view: a 2-D matrix whose cells change in place (flood fill, grid walks, marking). */
function buildGrid(locals: Record<string, any>): Visual | null {
  const gName = ['grid', 'matrix', 'board', 'cells', 'mat'].find((k) => Array.isArray(locals[k]) && Array.isArray(locals[k][0]) && locals[k].length <= 40 && locals[k][0].length <= 40);
  if (!gName) return null;
  const raw: any[][] = locals[gName];
  if (!raw.every((r) => Array.isArray(r) && r.every((x: any) => typeof x === 'number' || typeof x === 'string' || typeof x === 'boolean'))) return null;
  let row: number | null = null;
  let col: number | null = null;
  for (const rk of ['i', 'r', 'x', 'row']) {
    for (const ck of ['j', 'c', 'y', 'col']) {
      if (isNum(locals[rk]) && isNum(locals[ck]) && locals[rk] < raw.length && locals[ck] < raw[0].length) { row = locals[rk]; col = locals[ck]; break; }
    }
    if (row !== null) break;
  }
  const count = isNum(locals.count) ? locals.count : isNum(locals.islands) ? locals.islands : null;
  return { kind: 'grid', cells: raw.map((r) => r.slice()), row, col, label: gName, count };
}

/** Flatten a dict-based binary tree ({val,left,right}) into the heap-style array the board renders. */
function flattenTree(root: any): (number | string | null)[] {
  const nodes: (number | string | null)[] = [];
  const queue: any[] = [root];
  let guard = 0;
  while (queue.length && nodes.length < 63 && guard < 200) {
    const cur = queue.shift();
    guard++;
    if (cur === null || cur === undefined || typeof cur !== 'object') { nodes.push(null); continue; }
    const val = 'val' in cur ? cur.val : 'value' in cur ? cur.value : cur.data;
    nodes.push(typeof val === 'number' || typeof val === 'string' ? val : String(val));
    queue.push(cur.left ?? null);
    queue.push(cur.right ?? null);
  }
  while (nodes.length && nodes[nodes.length - 1] === null) nodes.pop();
  return nodes;
}

/** BST / binary-tree view built from real node objects (val/left/right). */
function buildBst(locals: Record<string, any>): Visual | null {
  const isTreeNode = (v: any) => v !== null && typeof v === 'object' && !Array.isArray(v) && ('left' in v || 'right' in v) && ('val' in v || 'value' in v || 'key' in v);
  const rootKey = ['root', 'bst', 'tree', 'node', 'cur', 'head', 't'].find((k) => isTreeNode(locals[k]));
  if (!rootKey) return null;
  const nodes = flattenTree(locals[rootKey]);
  if (!nodes.length) return null;
  let active: number | null = null;
  for (const k of ['cur', 'node', 'target', 'n', 'x']) {
    if (isTreeNode(locals[k])) {
      const v = (locals[k] as any).val ?? (locals[k] as any).value ?? (locals[k] as any).key;
      const at = nodes.findIndex((z) => z === v);
      if (at >= 0) { active = at; break; }
    }
  }
  if (active === null && isNum(locals.idx)) active = locals.idx;
  const path = Array.isArray(locals.path) ? locals.path.filter((x: any) => typeof x === 'number' || typeof x === 'string') : [];
  const order = Array.isArray(locals.order) ? locals.order.filter((x: any) => typeof x === 'number' || typeof x === 'string') : Array.isArray(locals.result) ? locals.result.filter((x: any) => typeof x === 'number' || typeof x === 'string') : [];
  return { kind: 'bst', nodes, active, path, order, label: rootKey };
}

function buildDp(locals: Record<string, any>): Visual | null {
  const name = ['dp', 'table', 'memo', 'grid', 'matrix', 'board'].find((k) => Array.isArray(locals[k]) && Array.isArray(locals[k][0]));
  if (name) {
    const raw: any[][] = locals[name];
    if (!raw.length || raw.length > 40 || raw[0].length > 40) return null;
    const width = Math.max(...raw.map((r) => (Array.isArray(r) ? r.length : 0)));
    const table = raw.map((r) => Array.from({ length: width }, (_, c) => (Array.isArray(r) && r[c] !== undefined ? r[c] : null)));
    const row = isNum(locals.i) ? locals.i : isNum(locals.r) ? locals.r : isNum(locals.row) ? locals.row : undefined;
    const col = isNum(locals.j) ? locals.j : isNum(locals.c) ? locals.c : isNum(locals.col) ? locals.col : undefined;
    return { kind: 'dp', table, row: row !== undefined && row < table.length ? row : undefined, col: col !== undefined && col < width ? col : undefined, oneD: false, label: name };
  }
  const one = ['dp', 'memo', 'ways', 'best', 'cost', 'f', 'pref', 'prefix'].find((k) => Array.isArray(locals[k]) && locals[k].length > 0 && locals[k].length <= 60 && numArr(locals[k]));
  if (one) {
    const arr: any[] = locals[one];
    const idx = isNum(locals.i) ? locals.i : isNum(locals.n) ? locals.n : isNum(locals.idx) ? locals.idx : undefined;
    return { kind: 'dp', table: [arr.slice()], row: idx !== undefined && idx < arr.length ? idx : undefined, col: idx !== undefined && idx < arr.length ? idx : undefined, oneD: true, label: one };
  }
  return null;
}

export function detectVisual(step: VStep | null): Visual {
  if (!step) return { kind: 'none', note: 'Run your code to see the state of your data structures.' };
  const L = step.locals || {};

  // 1. backtracking / recursion (more than one frame on the call stack)
  const recursion = step.stack.length > 1;
  if (recursion && (Array.isArray(L.path) || Array.isArray(L.result) || Array.isArray(L.subset) || Array.isArray(L.subsets))) {
    return { kind: 'backtrack', stack: step.stack, path: Array.isArray(L.path) ? L.path : Array.isArray(L.subset) ? L.subset : null, result: Array.isArray(L.result) ? L.result : Array.isArray(L.subsets) ? L.subsets : null, ret: step.ret };
  }

  // 2. linked list (node objects or a `head` pointer)
  const headKey = ['head', 'list', 'l1', 'l2', 'node', 'cur', 'current'].find((k) => isNodeObject(L[k]));
  if (headKey) {
    const nodes = flattenList(L[headKey]);
    if (nodes.length) {
      const pointers = Object.entries(L).filter(([, v]) => isNodeObject(v)).map(([k, v]) => ({ name: k, val: (v as any).val ?? (v as any).value ?? (v as any).data }));
      return { kind: 'linkedlist', nodes, pointers };
    }
  }

  // 2b. binary search tree / binary tree made of node objects (val + left + right)
  const bst = buildBst(L);
  if (bst) return bst;

  // 3. graph
  const graph = buildGraph(L);
  if (graph) return graph;

  // 4. heap / binary tree arrays
  const heapArr = ['heap', 'min_heap', 'max_heap', 'pq'].find((k) => numArr(L[k]) && (L[k] as any[]).length > 0 && (L[k] as any[]).length <= 40);
  if (heapArr) {
    const order = Array.isArray(L.result) ? L.result : Array.isArray(L.out) ? L.out : Array.isArray(L.order) ? L.order : [];
    return { kind: 'heap', nodes: (L[heapArr] as any[]).slice(), active: null, order, label: heapArr };
  }
  const treeArr = ['tree', 'bst', 'nodes_arr'].find((k) => Array.isArray(L[k]) && (Array.isArray(L.q) || Array.isArray(L.queue) || Array.isArray(L.order) || Array.isArray(L.result) || Array.isArray(L.stack)) && (L[k] as any[]).length <= 70);
  if (treeArr) {
    const nodes = (L[treeArr] as any[]).map((x) => (x === -1 ? null : x));
    const order = Array.isArray(L.order) ? L.order : Array.isArray(L.result) ? L.result : [];
    const active = isNum(L.idx) ? L.idx : isNum(L.i) ? L.i : isNum(L.node) ? L.node : null;
    return { kind: 'tree', nodes, active, order, label: treeArr };
  }

  // 4b. grid whose cells change in place, then prefix-sum arrays
  const grid = buildGrid(L);
  if (grid) return grid;
  const prefix = buildPrefix(L);
  if (prefix) return prefix;

  // 5. dynamic programming table
  const dp = buildDp(L);
  if (dp) return dp;

  // 6. recursion without a path/result (pure recursive function): show call stack + return value
  if (recursion) return { kind: 'backtrack', stack: step.stack, path: null, result: null, ret: step.ret };

  // 7. stack
  if (Array.isArray(L.stack) && L.stack.length <= 60 && (L.stack.length === 0 || isPrimArr(L.stack))) {
    const items = (L.stack as any[]).slice();
    const pointers: Pointer[] = [];
    for (const k of ['top', 'peek']) if (isNum(L[k]) && items.length) pointers.push({ name: k, index: clamp(L[k], items.length), tone: 'amber' });
    return { kind: 'stack', items, pointers };
  }

  // 8. queue (explicit head index or canonical names)
  const qName = ['q', 'queue', 'dq', 'deque'].find((k) => Array.isArray(L[k]) && (L[k] as any[]).length <= 60 && isPrimArr(L[k]));
  if (qName) {
    const items = (L[qName] as any[]).slice();
    const head = isNum(L.head) ? clamp(L.head, Math.max(1, items.length) - 1) : 0;
    return { kind: 'queue', items, pointers: items.length ? [{ name: 'front', index: head, tone: 'lime' }] : [], head };
  }

  // 9. array-based structures: binary search, two pointers, sliding window, plain array
  const picked = pickArray(L, ['arr', 'nums', 'a', 'list', 'data', 'values']);
  if (picked) {
    const { arr } = picked;
    const len = arr.length;
    const names = Object.keys(L);
    const lowKey = ['low', 'lo', 'left', 'l', 'start', 'slow'].find((k) => isNum(L[k]) && names.includes(k));
    const highKey = ['high', 'hi', 'right', 'r', 'end', 'fast'].find((k) => isNum(L[k]) && names.includes(k));
    const midKey = ['mid', 'middle'].find((k) => isNum(L[k]) && names.includes(k));

    // binary search: low + high present and mid or a sorted search context
    const binaryNames = (lowKey === 'low' || lowKey === 'lo') && (highKey === 'high' || highKey === 'hi');
    if (lowKey && highKey && (midKey || binaryNames)) {
      const lk: string = lowKey;
      const hk: string = highKey;
      const pointers: Pointer[] = [];
      const lo = clamp(L[lk], len);
      const hi = isNum(L[hk]) && L[hk] >= 0 ? clamp(L[hk], len) : len - 1;
      pointers.push({ name: lk, index: lo, tone: 'lime' });
      if (midKey && isNum(L[midKey])) pointers.push({ name: 'mid', index: clamp(L[midKey], len), tone: 'amber' });
      pointers.push({ name: hk, index: hi, tone: 'cyan' });
      return { kind: 'binarysearch', items: arr, pointers, window: { from: lo, to: hi }, note: `search space [${lo}..${hi}]` };
    }

    // sliding window: k window size with a moving index i
    if (isNum(L.k) && isNum(L.i) && L.k > 0) {
      const to = clamp(L.i, len);
      const from = Math.max(0, to - L.k + 1);
      const pointers: Pointer[] = [{ name: 'i', index: to, tone: 'purple' }];
      if (isNum(L.best)) pointers.push({ name: 'best', index: -1, tone: 'lime' });
      return { kind: 'window', items: arr, pointers: pointers.filter((p) => p.index >= 0), window: { from, to }, note: `window size ${L.k} · sum ${L.window ?? L.sum ?? '—'} · best ${L.best ?? '—'}` };
    }
    if (lowKey && highKey && lowKey !== highKey) {
      const pointers = [
        pointerOf(lowKey, L[lowKey], len),
        pointerOf(highKey, L[highKey], len),
      ].filter(Boolean) as Pointer[];
      return { kind: 'twopointers', items: arr, pointers, note: `sum ${L.s ?? L.total ?? '—'} · target ${L.target ?? '—'}` };
    }

    const pointers: Pointer[] = [];
    for (const n of ['i', 'j', 'k', 'idx', 'index', 'pos', 'best_idx', 'max_idx']) {
      const p = pointerOf(n, L[n], len);
      if (p) pointers.push(p);
    }
    return { kind: 'array', items: arr, pointers };
  }

  // 10. strings
  const strKey = ['word', 's', 'text', 'sentence', 'str', 'pattern', 'message', 'a', 'b'].find((k) => typeof L[k] === 'string' && (L[k] as string).length > 0);
  if (strKey) {
    const text: string = L[strKey];
    const pointers: Pointer[] = [];
    for (const n of ['left', 'right', 'l', 'r', 'low', 'high', 'i', 'j']) {
      const p = pointerOf(n, L[n], text.length);
      if (p) pointers.push(p);
    }
    return { kind: 'string', text, pointers };
  }

  return { kind: 'none', note: 'No array, stack, queue, tree, graph or DP state is visible at this step.' };
}

/** All visualizer kinds that the trace actually produced (used by automated tests). */
export function traceVisualKinds(steps: VStep[]): { kind: VisualKind; count: number }[] {
  const counts = new Map<VisualKind, number>();
  for (const s of steps) {
    const v = detectVisual(s);
    counts.set(v.kind, (counts.get(v.kind) || 0) + 1);
  }
  return Array.from(counts.entries()).map(([kind, count]) => ({ kind, count }));
}
