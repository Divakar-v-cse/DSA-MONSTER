/**
 * Visualizer-specific automated test.
 *
 * For every Arena problem it runs the reference solution under the REAL Python tracer and feeds the
 * captured trace steps into the same detectVisual() engine the UI uses. It asserts that the
 * problem-specific visualizer (two pointers, sliding window, binary search, stack, queue, linked
 * list, tree, heap, graph, DP table, recursion/backtracking, array, string) is actually produced
 * by the executed code — not by a scripted animation.
 *
 *   npx tsx scripts/test-visualizers.ts
 */
import { ARENA_PROBLEMS } from '../apps/api/src/arena/arena-bank';
import { ARENA_META } from '../apps/api/src/arena/arena-meta';
import { LocalSandboxProvider } from '../apps/api/src/judge/local-sandbox';
import { detectVisual, traceVisualKinds, type VStep, type VisualKind } from '../apps/web/src/lib/visualize';

const provider = new LocalSandboxProvider();
let passed = 0;
const fails: string[] = [];
const kindsSeen = new Map<string, number>();

async function main() {
  for (const p of ARENA_PROBLEMS) {
    const expected = (p.visualizer || ARENA_META[p.slug]?.visualizer || 'none') as VisualKind;
    const input = p.examples[0]?.input ?? '';
    const tr: any = await provider.tracePython(p.solution, input, { timeLimitMs: 5000 });
    if (!tr.available) {
      fails.push(`${p.slug}: tracer unavailable (${tr.reason})`);
      console.log(`  FAIL  ${p.slug}: tracer unavailable`);
      continue;
    }
    const steps = tr.steps as VStep[];
    const kinds = traceVisualKinds(steps);
    for (const k of kinds) kindsSeen.set(k.kind, (kindsSeen.get(k.kind) || 0) + k.count);
    const has = kinds.some((k) => k.kind === expected && k.count > 0);

    // Extra structural assertions per visualizer so the check is not just a label.
    let detailOk = true;
    let detail = '';
    const withKind = steps.map((s) => ({ s, v: detectVisual(s) })).filter((x) => x.v.kind === expected);
    if (expected === 'twopointers' || expected === 'binarysearch' || expected === 'window') {
      const anyV: any = withKind.find((x) => (x.v as any).pointers?.length >= 2 || (x.v as any).window)?.v;
      detailOk = !!anyV && Array.isArray(anyV.items) && anyV.items.length > 0;
      if (expected === 'binarysearch') detailOk = detailOk && withKind.some((x: any) => x.v.pointers.some((pt: any) => pt.name === 'mid') && x.v.window);
      if (expected === 'window') detailOk = detailOk && withKind.some((x: any) => x.v.window && x.v.window.to - x.v.window.from + 1 <= (x.s.locals.k ?? 99));
    } else if (expected === 'stack' || expected === 'queue' || expected === 'heap') {
      detailOk = withKind.some((x: any) => (x.v.items?.length > 0) || (x.v.nodes?.length > 0));
    } else if (expected === 'graph') {
      detailOk = withKind.some((x: any) => x.v.nodes.length >= 2 && x.v.edges.length >= 1) && withKind.some((x: any) => x.v.order.length > 0 || x.v.queue.length > 0);
    } else if (expected === 'dp') {
      detailOk = withKind.some((x: any) => x.v.table.length >= 1 && x.v.table[0].length >= 1);
    } else if (expected === 'tree') {
      detailOk = withKind.some((x: any) => x.v.nodes.length >= 1) && withKind.some((x: any) => x.v.order.length > 0 || x.v.active !== null);
    } else if (expected === 'linkedlist') {
      detailOk = withKind.some((x: any) => x.v.nodes.length >= 2 && x.v.pointers.length >= 1 && x.v.nodes.every((n: any, i: number) => (n.next === null) === (i === x.v.nodes.length - 1)));
    } else if (expected === 'backtrack') {
      detailOk = withKind.some((x: any) => x.v.stack.length >= 2);
    } else if (expected === 'prefix') {
      detailOk = withKind.some((x: any) => x.v.prefix.length >= 2 && x.v.source.length >= 1 && x.v.index !== null);
    } else if (expected === 'grid') {
      detailOk = withKind.some((x: any) => x.v.cells.length >= 1 && x.v.cells[0].length >= 1);
    } else if (expected === 'bst') {
      detailOk = withKind.some((x: any) => x.v.nodes.length >= 2 && x.v.nodes.some((n: any) => n !== null));
    } else if (expected === 'array' || expected === 'string') {
      detailOk = withKind.some((x: any) => (x.v.items?.length > 0) || (x.v.text?.length > 0));
    }

    if (has && detailOk) {
      passed++;
      console.log(`  PASS  ${p.slug} → ${expected} (${kinds.find((k) => k.kind === expected)?.count} steps)${tr.status !== 'OK' ? ' [status ' + tr.status + ']' : ''}`);
    } else {
      fails.push(`${p.slug}: expected ${expected}, observed [${kinds.map((k) => k.kind + ':' + k.count).join(', ')}]${has ? ' (payload check failed)' : ''}`);
      console.log(`  FAIL  ${p.slug}: expected ${expected}, observed [${kinds.map((k) => k.kind + ':' + k.count).join(', ')}]`);
    }
  }

  console.log(`\nVisualizer kinds observed from real traces: ${Array.from(kindsSeen.entries()).sort((a, b) => b[1] - a[1]).map(([k, c]) => `${k}=${c}`).join(', ')}`);
  console.log(`Visualizer tests: ${passed}/${ARENA_PROBLEMS.length} passed, ${fails.length} failed`);
  if (fails.length) {
    console.log(fails.slice(0, 25).map((f) => ' - ' + f).join('\n'));
    process.exit(1);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
