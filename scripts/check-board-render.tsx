/**
 * Renders the real DsaBoard component (React server render) for every trace step of selected
 * problems, using the trace captured from the real Python sandbox. Fails if any visualizer kind
 * throws or renders nothing.
 *
 *   npx tsx --tsconfig apps/web/tsconfig.json scripts/check-board-render.tsx
 */
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ARENA_PROBLEMS } from '../apps/api/src/arena/arena-bank';
import { LocalSandboxProvider } from '../apps/api/src/judge/local-sandbox';
import { detectVisual, type VStep, type VisualKind } from '../apps/web/src/lib/visualize';
import { DsaBoard } from '../apps/web/src/components/arena/DsaBoard';

const provider = new LocalSandboxProvider();
const mustHave: VisualKind[] = ['bst', 'grid', 'prefix', 'tree', 'heap', 'stack', 'queue', 'linkedlist', 'graph', 'dp', 'backtrack', 'twopointers', 'window', 'binarysearch', 'array', 'string'];
const seen = new Map<VisualKind, { slug: string; html: string }>();

async function main() {
  for (const p of ARENA_PROBLEMS) {
    const tr: any = await provider.tracePython(p.solution, p.examples[0]?.input ?? '', { timeLimitMs: 5000 });
    if (!tr.available) continue;
    for (const s of tr.steps as VStep[]) {
      const v = detectVisual(s);
      if (v.kind === 'none' || seen.has(v.kind)) continue;
      const html = renderToStaticMarkup(React.createElement(DsaBoard, { visual: v }));
      if (!html || html.length < 40) throw new Error(`${p.slug}: empty render for ${v.kind}`);
      seen.set(v.kind, { slug: p.slug, html });
    }
  }
  for (const k of mustHave) {
    const hit = seen.get(k);
    console.log(`  ${hit ? 'PASS' : 'FAIL'}  ${k}${hit ? ` ← ${hit.slug} (${hit.html.length} chars of markup)` : ''}`);
  }
  const missing = mustHave.filter((k) => !seen.has(k));
  console.log(`Board render checks: ${mustHave.length - missing.length}/${mustHave.length} kinds rendered`);
  if (missing.length) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
