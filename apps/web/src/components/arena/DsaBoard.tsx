'use client';

import * as React from 'react';
import { ArrowRight, Boxes, CircleDot, GitBranch, Layers, ListTree, Network, Table2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Pointer, Visual } from '@/lib/visualize';

/**
 * Renders the data structure recognised from the CURRENT execution-trace step.
 * It is a pure projection of the tracer's locals snapshot — no timers, no scripted animation.
 */

const TONE_BORDER: Record<string, string> = {
  lime: 'border-lime text-lime bg-lime/15',
  cyan: 'border-cyan text-cyan bg-cyan/15',
  amber: 'border-amber text-amber bg-amber/15',
  purple: 'border-purple text-purple bg-purple/15',
  danger: 'border-danger text-danger bg-danger/15',
};

function PointerRow({ pointers, count }: { pointers: Pointer[]; count: number }) {
  if (!pointers.length) return null;
  return (
    <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${count}, minmax(34px, 1fr))` }}>
      {Array.from({ length: count }, (_, idx) => {
        const here = pointers.filter((p) => p.index === idx);
        return (
          <div key={idx} className="flex min-h-[22px] flex-wrap justify-center gap-1">
            {here.map((p) => (
              <span key={p.name} className={cn('rounded-md border px-1.5 py-0.5 text-[10px] font-bold leading-none', TONE_BORDER[p.tone] || TONE_BORDER.purple)}>{p.name}</span>
            ))}
            {here.length > 0 && <span className="text-[10px] leading-none text-muted">▼</span>}
          </div>
        );
      })}
    </div>
  );
}

function Cells({ items, pointers = [], window, highlight }: { items: (number | string)[]; pointers?: Pointer[]; window?: { from: number; to: number }; highlight?: number[] }) {
  return (
    <div className="space-y-1">
      <PointerRow pointers={pointers} count={items.length} />
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(34px, 1fr))` }}>
        {items.map((v, idx) => {
          const inWindow = window && idx >= window.from && idx <= window.to;
          const pointed = pointers.some((p) => p.index === idx);
          const hot = highlight?.includes(idx);
          return (
            <div
              key={idx}
              className={cn(
                'flex h-11 items-center justify-center rounded-lg border font-mono text-[12px] transition-colors',
                hot ? 'border-cyan bg-cyan/20 text-frost' : inWindow ? 'border-lime/60 bg-lime/10 text-lime' : pointed ? 'border-amber/50 bg-amber/10 text-frost' : 'border-white/10 bg-white/[0.03] text-frost/85',
              )}
            >
              {typeof v === 'string' ? v : String(v)}
            </div>
          );
        })}
      </div>
      <div className="grid gap-1 text-center" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(34px, 1fr))` }}>
        {items.map((_, idx) => <span key={idx} className="font-mono text-[9.5px] text-muted/70">{idx}</span>)}
      </div>
    </div>
  );
}

function Header({ icon: Icon, label, meta }: { icon: any; label: string; meta?: string }) {
  return (
    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
      <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted"><Icon className="h-3.5 w-3.5 text-cyan" /> {label}</p>
      {meta && <span className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10.5px] text-frost/80">{meta}</span>}
    </div>
  );
}

export function DsaBoard({ visual }: { visual: Visual }) {
  if (visual.kind === 'none') {
    return (
      <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-3 text-xs leading-relaxed text-muted">
        <span className="font-semibold text-frost/80">Structure view: </span>{visual.note}
      </div>
    );
  }

  if (visual.kind === 'twopointers' || visual.kind === 'binarysearch' || visual.kind === 'window') {
    const label = visual.kind === 'twopointers' ? 'Two pointers' : visual.kind === 'binarysearch' ? 'Binary search' : 'Sliding window';
    const Icon = visual.kind === 'binarysearch' ? CircleDot : visual.kind === 'window' ? Boxes : Layers;
    return (
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
        <Header icon={Icon} label={label} meta={visual.note} />
        <Cells items={visual.items} pointers={visual.pointers} window={visual.window} />
        {visual.kind === 'binarysearch' && visual.window && (
          <p className="mt-2 text-[11px] text-muted">Elements inside the search space are highlighted; everything outside is already eliminated.</p>
        )}
        {visual.kind === 'window' && visual.window && (
          <p className="mt-2 font-mono text-[11px] text-lime/90">window = arr[{visual.window.from}..{visual.window.to}]</p>
        )}
      </div>
    );
  }

  if (visual.kind === 'array') {
    return (
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
        <Header icon={Layers} label="Array" meta={`length ${visual.items.length}`} />
        <Cells items={visual.items} pointers={visual.pointers} />
      </div>
    );
  }

  if (visual.kind === 'string') {
    const chars = Array.from(visual.text);
    return (
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
        <Header icon={Table2} label="String" meta={`length ${chars.length}`} />
        <Cells items={chars} pointers={visual.pointers} />
      </div>
    );
  }

  if (visual.kind === 'stack' || visual.kind === 'queue') {
    const isStack = visual.kind === 'stack';
    const items = visual.items;
    return (
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
        <Header icon={isStack ? Layers : ArrowRight} label={isStack ? 'Stack (top on the right)' : 'Queue (front on the left)'} meta={`${items.length} item${items.length === 1 ? '' : 's'}`} />
        {items.length === 0 ? (
          <p className="text-xs text-muted">{isStack ? 'Stack is empty right now.' : 'Queue is empty right now.'}</p>
        ) : isStack ? (
          <>
            <div className="flex flex-wrap items-end gap-1.5">
              {items.map((v, idx) => (
                <div key={idx} className={cn('flex h-10 min-w-[40px] items-center justify-center rounded-lg border px-2.5 font-mono text-[13px]', idx === items.length - 1 ? 'border-lime/60 bg-lime/15 text-lime' : 'border-white/10 bg-white/[0.03] text-frost/85')}>{typeof v === 'string' ? v : String(v)}</div>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-lime/90">top = {String(items[items.length - 1])}</p>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              {items.map((v, idx) => (
                <div key={idx} className={cn('flex h-10 min-w-[40px] items-center justify-center rounded-lg border px-2.5 font-mono text-[13px]', idx === (visual.head ?? 0) ? 'border-lime/60 bg-lime/15 text-lime' : 'border-white/10 bg-white/[0.03] text-frost/85')}>{typeof v === 'string' ? v : String(v)}</div>
              ))}
              <span className="text-[11px] text-muted">← front, new items enter at the right →</span>
            </div>
          </>
        )}
      </div>
    );
  }

  if (visual.kind === 'linkedlist') {
    return (
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
        <Header icon={GitBranch} label="Linked list" meta={`${visual.nodes.length} node${visual.nodes.length === 1 ? '' : 's'}`} />
        <div className="flex flex-wrap items-center gap-1.5">
          {visual.nodes.map((n, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <div className={cn('flex flex-col items-center rounded-lg border px-2.5 py-1.5 font-mono text-[12.5px]', idx === visual.nodes.length - 1 ? 'border-cyan/50 bg-cyan/10 text-cyan' : 'border-white/10 bg-white/[0.03] text-frost/85')}>
                <span>{String(n.val)}</span>
                <span className="text-[9px] text-muted">#{idx}</span>
              </div>
              {n.next !== null ? <ArrowRight className="h-3.5 w-3.5 text-muted" /> : <span className="font-mono text-[10px] text-muted">None</span>}
            </div>
          ))}
        </div>
        {visual.pointers.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {visual.pointers.map((p, i) => <span key={i} className="rounded-md border border-amber/40 bg-amber/10 px-1.5 py-0.5 font-mono text-[10.5px] text-amber">{p.name} → {String(p.val)}</span>)}
          </div>
        )}
      </div>
    );
  }

  if (visual.kind === 'tree' || visual.kind === 'heap') {
    const nodes = visual.nodes;
    const rows: number[][] = [];
    let levelStart = 0;
    let width = 1;
    while (levelStart < nodes.length && rows.length < 6) {
      rows.push(Array.from({ length: width }, (_, i) => levelStart + i).filter((i) => i < nodes.length));
      levelStart += width;
      width *= 2;
    }
    return (
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
        <Header icon={ListTree} label={visual.kind === 'heap' ? 'Heap (array → tree)' : 'Binary tree (array → tree)'} meta={visual.kind === 'heap' ? `${nodes.length} elements` : `${nodes.filter((n) => n !== null).length} nodes`} />
        <div className="space-y-1.5">
          {rows.map((row, r) => (
            <div key={r} className="flex justify-center gap-2">
              {row.map((idx) => {
                const v = nodes[idx];
                const isActive = visual.kind === 'tree' ? visual.active === idx : false;
                const inOrder = visual.order.map((x) => String(x)).includes(String(v)) && v !== null;
                return (
                  <div key={idx} className={cn('flex h-9 min-w-[36px] items-center justify-center rounded-full border px-2 font-mono text-[12px]', isActive ? 'border-lime bg-lime/20 text-lime' : inOrder ? 'border-cyan/50 bg-cyan/10 text-cyan' : v === null ? 'border-dashed border-white/10 text-muted/50' : 'border-white/12 bg-white/[0.04] text-frost/85')}>
                    {v === null ? '∅' : String(v)}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        {visual.order.length > 0 && <p className="mt-2 font-mono text-[11px] text-cyan">visited order: {visual.order.map((x) => String(x)).join(' → ')}</p>}
        <p className="mt-1 text-[10px] text-muted">Array index i has children 2i+1 and 2i+2; ∅ marks missing nodes.</p>
      </div>
    );
  }

  if (visual.kind === 'graph') {
    const size = Math.min(300, Math.max(170, visual.nodes.length * 46));
    const cx = size / 2;
    const cy = size / 2;
    const R = size / 2 - 24;
    const pos = new Map<number, { x: number; y: number }>();
    visual.nodes.forEach((n, i) => {
      const ang = (2 * Math.PI * i) / visual.nodes.length - Math.PI / 2;
      pos.set(n, { x: cx + R * Math.cos(ang), y: cy + R * Math.sin(ang) });
    });
    return (
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
        <Header icon={Network} label="Graph traversal" meta={`${visual.nodes.length} vertices · ${visual.edges.length} edges`} />
        <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto block w-full max-w-[330px]">
          {visual.edges.map(([u, v], i) => {
            const a = pos.get(u);
            const b = pos.get(v);
            if (!a || !b) return null;
            const bothVisited = visual.visited.includes(u) && visual.visited.includes(v);
            return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={bothVisited ? '#B44CFF' : '#3A4654'} strokeWidth={bothVisited ? 2 : 1.2} strokeOpacity={bothVisited ? 0.75 : 0.8} />;
          })}
          {visual.nodes.map((n) => {
            const p = pos.get(n)!;
            const visited = visual.visited.includes(n);
            const current = visual.current === n;
            return (
              <g key={n}>
                <circle cx={p.x} cy={p.y} r={15} fill={current ? '#B44CFF' : visited ? 'rgba(180,76,255,0.18)' : '#111923'} stroke={current ? '#B44CFF' : visited ? '#8FD62B' : '#3A4654'} strokeWidth={1.6} />
                <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={12} fontFamily="monospace" fill={current ? '#07090D' : visited ? '#D7FFA0' : '#C9D4E0'}>{n}</text>
              </g>
            );
          })}
        </svg>
        <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
          {visual.queue.length > 0 && <span className="rounded-md border border-amber/40 bg-amber/10 px-1.5 py-0.5 font-mono text-amber">queue: [{visual.queue.join(', ')}]</span>}
          {(visual.stack?.length ?? 0) > 0 && <span className="rounded-md border border-amber/40 bg-amber/10 px-1.5 py-0.5 font-mono text-amber">stack: [{visual.stack!.join(', ')}]</span>}
          {visual.order.length > 0 && <span className="rounded-md border border-cyan/40 bg-cyan/10 px-1.5 py-0.5 font-mono text-cyan">order: {visual.order.join(' → ')}</span>}
          <span className="rounded-md border border-white/10 px-1.5 py-0.5 font-mono text-muted">visited: {visual.visited.length ? visual.visited.join(', ') : '—'}</span>
        </div>
      </div>
    );
  }

  if (visual.kind === 'dp') {
    const width = visual.table[0]?.length ?? 0;
    return (
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
        <Header icon={Table2} label={visual.oneD ? `${visual.label} (1-D DP)` : `${visual.label} (state table)`} meta={`${visual.table.length} × ${width}`} />
        <div className="overflow-x-auto">
          <div className="inline-grid gap-1" style={{ gridTemplateColumns: `repeat(${width}, minmax(36px, 1fr))` }}>
            {visual.table.map((row, r) =>
              row.map((v, c) => {
                const hot = (visual.oneD && (visual.col === c || visual.row === c)) || (!visual.oneD && visual.row === r && (visual.col === undefined || visual.col === c));
                const rowHot = !visual.oneD && visual.row === r && !hot;
                return (
                  <div key={`${r}-${c}`} className={cn('flex h-9 min-w-[36px] items-center justify-center rounded-md border px-1.5 font-mono text-[11.5px]', hot ? 'border-lime bg-lime/20 text-lime' : rowHot ? 'border-cyan/40 bg-cyan/[0.06] text-frost/85' : 'border-white/10 bg-white/[0.03] text-frost/80')}>
                    {v === null || v === undefined ? '·' : String(v)}
                  </div>
                );
              }),
            )}
          </div>
        </div>
        <p className="mt-2 text-[10.5px] text-muted">{visual.oneD ? 'Highlighted cell = the state currently being computed.' : 'Highlighted row/cell = the state currently being computed; · means not computed yet.'}</p>
      </div>
    );
  }

  if (visual.kind === 'prefix') {
    const pref = visual.prefix.map((v) => (v === null || v === undefined ? '·' : v));
    return (
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
        <Header icon={Layers} label="Prefix sums" meta={`${visual.label} has ${visual.prefix.length} cells`} />
        <p className="mb-1 font-mono text-[10.5px] text-muted">{visual.sourceName} (input)</p>
        <Cells items={visual.source} />
        <p className="mb-1 mt-3 font-mono text-[10.5px] text-cyan">{visual.label} (cumulative)</p>
        <Cells items={pref} highlight={visual.index !== null ? [visual.index] : []} />
        <p className="mt-2 text-[10.5px] text-muted">{visual.label}[k] holds the sum of the first k elements of {visual.sourceName}; the highlighted cell is the one the code is writing or has just written.</p>
      </div>
    );
  }

  if (visual.kind === 'grid') {
    const cols = Math.max(...visual.cells.map((r) => r.length));
    return (
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
        <Header icon={Table2} label="Grid" meta={`${visual.cells.length} × ${cols}${visual.count !== null && visual.count !== undefined ? ` · count ${visual.count}` : ''}`} />
        <div className="inline-grid gap-1" style={{ gridTemplateColumns: `repeat(${cols}, minmax(30px, 1fr))` }}>
          {visual.cells.map((row, r) =>
            Array.from({ length: cols }, (_, c) => {
              const v = row[c];
              const active = visual.row === r && visual.col === c;
              const land = v === 1 || v === '1' || v === true;
              return (
                <div key={`${r}-${c}`} className={cn('flex h-8 min-w-[30px] items-center justify-center rounded-md border font-mono text-[11.5px]', active ? 'border-cyan bg-cyan/25 text-frost' : land ? 'border-lime/50 bg-lime/15 text-lime' : 'border-white/10 bg-white/[0.02] text-muted/70')}>
                  {v === undefined || v === null ? '·' : String(v)}
                </div>
              );
            }),
          )}
        </div>
        <p className="mt-2 text-[10.5px] text-muted">Every cell shows its live value; the cyan cell is the position the code is working on right now. Filled cells are non-zero (land / marked).</p>
      </div>
    );
  }

  if (visual.kind === 'bst') {
    const nodes = visual.nodes;
    const rows: number[][] = [];
    let levelStart = 0;
    let width = 1;
    while (levelStart < nodes.length && rows.length < 6) {
      rows.push(Array.from({ length: width }, (_, i) => levelStart + i).filter((i) => i < nodes.length));
      levelStart += width;
      width *= 2;
    }
    return (
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
        <Header icon={ListTree} label="Binary search tree" meta={`${nodes.filter((n) => n !== null).length} nodes · root ${String(nodes[0] ?? '—')}`} />
        <div className="space-y-1.5">
          {rows.map((row, r) => (
            <div key={r} className="flex justify-center gap-2">
              {row.map((idx) => {
                const v = nodes[idx];
                const isActive = visual.active === idx;
                const inOrder = v !== null && visual.order.some((x) => String(x) === String(v));
                const onPath = v !== null && visual.path.some((x) => String(x) === String(v));
                return (
                  <div key={idx} className={cn('flex h-9 min-w-[36px] items-center justify-center rounded-full border px-2 font-mono text-[12px]', isActive ? 'border-lime bg-lime/20 text-lime' : onPath ? 'border-amber/60 bg-amber/15 text-amber' : inOrder ? 'border-cyan/50 bg-cyan/10 text-cyan' : v === null ? 'border-dashed border-white/10 text-muted/50' : 'border-white/12 bg-white/[0.04] text-frost/85')}>
                    {v === null ? '∅' : String(v)}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        {visual.path.length > 0 && <p className="mt-2 font-mono text-[11px] text-amber">path: {visual.path.map((x) => String(x)).join(' → ')}</p>}
        {visual.order.length > 0 && <p className="mt-1 font-mono text-[11px] text-cyan">order: {visual.order.map((x) => String(x)).join(' → ')}</p>}
        <p className="mt-1 text-[10px] text-muted">Shape is rebuilt from the live left/right links at this step: after an insertion, deletion or rotation the tree below changes immediately.</p>
      </div>
    );
  }

  if (visual.kind === 'backtrack') {
    return (
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
        <Header icon={GitBranch} label="Recursion / backtracking" meta={`depth ${visual.stack.length}${visual.ret !== undefined ? ` · returns ${JSON.stringify(visual.ret)}` : ''}`} />
        <div className="flex flex-wrap items-center gap-1.5">
          {visual.stack.map((f, i) => (
            <span key={i} className="flex items-center gap-1.5">
              <span className={cn('rounded-lg border px-2 py-1 font-mono text-[11px]', i === visual.stack.length - 1 ? 'border-lime/50 bg-lime/15 text-lime' : 'border-white/10 bg-white/[0.03] text-frost/70')}>{f}()</span>
              {i < visual.stack.length - 1 && <ArrowRight className="h-3 w-3 text-muted" />}
            </span>
          ))}
        </div>
        {(visual.path || visual.result) && (
          <div className="mt-2 space-y-1 font-mono text-[11px]">
            {visual.path && <p className="text-amber">path: [{visual.path.map((x) => JSON.stringify(x)).join(', ')}]</p>}
            {visual.result && <p className="text-cyan">result: [{visual.result.map((x) => JSON.stringify(x)).join(', ')}]</p>}
          </div>
        )}
      </div>
    );
  }

  return null;
}
