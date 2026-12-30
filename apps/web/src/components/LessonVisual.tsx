import { cn } from '@/lib/utils';

const BOX = 'flex items-center justify-center rounded-xl border font-mono text-xs font-bold transition';

function ArrayBoxes({ values, highlight = [], pointers, accent = '#B44CFF', accent2 = '#3D8BFF' }: { values: (string | number)[]; highlight?: number[]; pointers?: Record<string, number>; accent?: string; accent2?: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="flex flex-wrap justify-center gap-1.5">
        {values.map((v, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <div className={cn(BOX, 'h-10 w-10 text-sm')} style={highlight.includes(i) ? { borderColor: accent, background: `${accent}1c`, color: accent, boxShadow: `0 0 18px ${accent}33` } : { borderColor: 'rgba(255,255,255,0.09)', background: 'rgba(255,255,255,0.03)', color: '#D7E3EE' }}>{v}</div>
            <span className="font-mono text-[9px] text-muted/70">{i}</span>
          </div>
        ))}
      </div>
      {pointers && (
        <div className="mt-1 flex flex-wrap justify-center gap-3 text-[10px] font-bold">
          {Object.entries(pointers).map(([name, idx], k) => <span key={name} style={{ color: k % 2 ? accent2 : accent }}>{name} → index {idx}</span>)}
        </div>
      )}
    </div>
  );
}

export function LessonVisual({ type, accent = '#B44CFF', accent2 = '#3D8BFF', labels }: { type: string; accent?: string; accent2?: string; labels?: string[] }) {
  const title = labels?.[0] || 'Visual model';
  let body: React.ReactNode;

  switch (type) {
    case 'variables':
      body = (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {[['hero', '"Byte"', 'str'], ['level', '8', 'int'], ['xp', '2480', 'int'], ['is_awake', 'True', 'bool']].map(([name, val, tp], i) => (
            <div key={name} className="flex items-center gap-2">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-center">
                <p className="font-mono text-[10px] text-muted">{name}</p>
                <p className="mt-1 font-mono text-sm font-bold" style={{ color: i % 2 ? accent2 : accent }}>{val}</p>
                <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-wider text-muted/60">{tp}</p>
              </div>
              {i < 3 && <span className="text-muted/40">→</span>}
            </div>
          ))}
        </div>
      );
      break;
    case 'branch':
      body = (
        <div className="flex flex-col items-center gap-3">
          <div className="rounded-xl border px-4 py-2 font-mono text-xs font-bold" style={{ borderColor: `${accent2}55`, background: `${accent2}14`, color: accent2 }}>if xp &gt;= 100 ?</div>
          <div className="flex items-start gap-10 sm:gap-20">
            <div className="flex flex-col items-center gap-2"><span className="text-[10px] font-bold text-lime">True</span><span className="h-5 w-px bg-lime/40" /><div className="rounded-xl border border-lime/35 bg-lime/10 px-3 py-2 text-xs font-bold text-lime">Level up!</div></div>
            <div className="flex flex-col items-center gap-2"><span className="text-[10px] font-bold text-muted">False</span><span className="h-5 w-px bg-white/15" /><div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-bold text-muted">Keep training</div></div>
          </div>
        </div>
      );
      break;
    case 'loop':
      body = (
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-2 rounded-2xl border px-4 py-2.5 font-mono text-[11px]" style={{ borderColor: `${accent}44`, background: `${accent}0f` }}>
            <span className="text-purple">for</span> level <span className="text-purple">in</span> range(1, n+1):
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {[1, 2, 3, 4, 5, '…', 'n'].map((v, i) => <span key={i} className={cn(BOX, 'h-8 w-8 text-[11px]')} style={{ borderColor: `${accent2}35`, background: `${accent2}10`, color: accent2 }}>{v}</span>)}
          </div>
          <p className="text-[10.5px] text-muted">Same body, new value each iteration → one loop replaces n copies of code.</p>
        </div>
      );
      break;
    case 'bigo':
      body = (
        <svg viewBox="0 0 420 190" className="mx-auto h-[190px] w-full max-w-[460px]" aria-hidden>
          <line x1="40" y1="160" x2="405" y2="160" stroke="rgba(255,255,255,0.18)" />
          <line x1="40" y1="20" x2="40" y2="160" stroke="rgba(255,255,255,0.18)" />
          <text x="398" y="176" textAnchor="end" fill="#66717f" fontSize="9">input size n →</text>
          <text x="14" y="28" fill="#66717f" fontSize="9">work</text>
          <path d="M42 150 H400" stroke="#B44CFF" strokeWidth="2" strokeDasharray="4 4" fill="none" />
          <path d="M42 145 C130 120 250 95 400 66" stroke="#3D8BFF" strokeWidth="2.2" fill="none" />
          <path d="M42 156 C120 154 200 138 400 70" stroke="#C084FC" strokeWidth="2.2" fill="none" />
          <path d="M42 158 C100 150 160 120 400 24" stroke="#FFC24D" strokeWidth="2.4" fill="none" />
          <text x="300" y="60" fill="#3D8BFF" fontSize="10" fontWeight="700">O(log n)</text>
          <text x="230" y="136" fill="#C084FC" fontSize="10" fontWeight="700">O(n)</text>
          <text x="318" y="38" fill="#FFC24D" fontSize="10" fontWeight="700">O(n²)</text>
          <text x="260" y="150" fill="#B44CFF" fontSize="10" fontWeight="700">O(1)</text>
        </svg>
      );
      break;
    case 'array':
      body = <ArrayBoxes values={[3, 1, 4, 1, 5, 9, 2]} highlight={[2]} pointers={{ 'arr[2]': 2 }} accent={accent} accent2={accent2} />;
      break;
    case 'string':
      body = (
        <div className="flex flex-col items-center gap-2">
          <div className="flex justify-center gap-1.5">
            {['r', 'a', 'c', 'e', 'c', 'a', 'r'].map((ch, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className={cn(BOX, 'h-10 w-10 text-sm')} style={i === 0 || i === 6 ? { borderColor: accent, background: `${accent}1a`, color: accent } : i === 1 || i === 5 ? { borderColor: accent2, background: `${accent2}18`, color: accent2 } : { borderColor: 'rgba(255,255,255,0.09)', background: 'rgba(255,255,255,0.03)', color: '#D7E3EE' }}>{ch}</span>
                {i <= 3 ? <span className="text-[10px] font-bold text-lime">i→</span> : <span className="text-[10px] font-bold text-cyan">←j</span>}
              </div>
            ))}
          </div>
          <p className="text-[10.5px] text-muted">Compare both ends, move inward: O(n) time, O(1) extra space.</p>
        </div>
      );
      break;
    case 'pointer':
      body = <ArrayBoxes values={[2, 1, 5, 1, 3, 2]} highlight={[2, 3, 4]} pointers={{ left: 2, right: 4 }} accent={accent} accent2={accent2} />;
      break;
    case 'binarysearch':
      body = (
        <div className="flex flex-col items-center gap-2">
          <ArrayBoxes values={[1, 3, 5, 7, 9, 11, 13]} highlight={[3]} pointers={{ lo: 0, mid: 3, hi: 6 }} accent={accent} accent2={accent2} />
          <p className="text-[10.5px] text-muted">7 &lt; 9 → discard the left half including mid. One comparison removes 4 candidates.</p>
        </div>
      );
      break;
    case 'sort':
      body = (
        <div className="flex items-end justify-center gap-6">
          {[['Before', [5, 2, 9, 1, 5, 6]], ['After', [1, 2, 5, 5, 6, 9]]].map(([label, arr]: any) => (
            <div key={label} className="text-center">
              <div className="flex h-[92px] items-end justify-center gap-1.5">
                {arr.map((v: number, i: number) => <span key={i} className="w-5 rounded-t-md" style={{ height: `${v * 9 + 8}px`, background: label === 'After' ? `linear-gradient(to top, ${accent}, ${accent2})` : 'rgba(255,255,255,0.16)' }} />)}
              </div>
              <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-muted">{label}</p>
            </div>
          ))}
        </div>
      );
      break;
    case 'recursion':
      body = (
        <div className="flex flex-col items-center gap-2 font-mono text-[11px]">
          {[['factorial(3)', '3 × factorial(2)', accent], ['factorial(2)', '2 × factorial(1)', accent2], ['factorial(1)', 'base case → 1', '#C084FC']].map(([call, expr, color]: any, i) => (
            <div key={call} className="flex w-full max-w-[330px] items-center justify-between rounded-xl border px-3.5 py-2.5" style={{ marginLeft: i * 18, borderColor: `${color}35`, background: `${color}0d` }}>
              <span style={{ color }}>{call}</span><span className="text-muted">{expr}</span>
            </div>
          ))}
          <p className="mt-1 text-[10px] text-muted">Calls pause on the stack until the base case returns, then unwind.</p>
        </div>
      );
      break;
    case 'backtrack':
      body = (
        <svg viewBox="0 0 420 180" className="mx-auto h-[180px] w-full max-w-[440px]" aria-hidden>
          {[[210, 22, 'root'], [110, 76, 'skip 1'], [310, 76, 'take 1'], [60, 136, 'skip 2'], [160, 136, 'take 2'], [260, 136, 'skip 2'], [360, 136, 'take 2']].map(([x, y, label], i) => (
            <g key={i}>
              <line x1={i === 0 ? 210 : i <= 2 ? 210 : i <= 4 ? 110 : 310} y1={i === 0 ? 40 : i <= 2 ? 94 : 112} x2={x} y2={(y as number) - 16} stroke="rgba(255,255,255,0.15)" />
              <rect x={(x as number) - 42} y={(y as number) - 16} width="84" height="30" rx="9" fill={i >= 3 ? `${accent}14` : 'rgba(255,255,255,0.035)'} stroke={i >= 3 ? `${accent}66` : 'rgba(255,255,255,0.12)'} />
              <text x={x as number} y={(y as number) + 3} textAnchor="middle" fill={i >= 3 ? accent : '#C7D4E2'} fontSize="9.5" fontWeight="700">{label}</text>
            </g>
          ))}
          <text x="210" y="172" textAnchor="middle" fill="#66717f" fontSize="9">2ⁿ leaves → O(n · 2ⁿ) work for subsets</text>
        </svg>
      );
      break;
    case 'linked':
      body = (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {['head', '1', '2', '3', '4', 'None'].map((v, i) => (
            <div key={i} className="flex items-center gap-2">
              {i > 0 && <span className="text-muted/50">→</span>}
              <div className={cn('rounded-xl border px-3 py-2 font-mono text-[11px] font-bold', i === 0 || i === 5 ? 'border-white/10 bg-white/[0.03] text-muted' : '')} style={i > 0 && i < 5 ? { borderColor: `${accent}44`, background: `${accent}12`, color: accent } : undefined}>{v}</div>
            </div>
          ))}
          <p className="mt-2 w-full text-center text-[10.5px] text-muted">Each node: value + next pointer. Access is O(n); inserting at head is O(1).</p>
        </div>
      );
      break;
    case 'stack':
      body = (
        <div className="flex items-center justify-center gap-8">
          <div className="flex flex-col-reverse gap-1.5">
            {['(', '[', '{'].map((v, i) => <div key={v} className={cn(BOX, 'h-9 w-20 text-sm')} style={{ borderColor: `${accent}44`, background: `${accent}12`, color: accent }}>{v}</div>)}
          </div>
          <div className="space-y-2 text-[10.5px] text-muted">
            <p><span className="font-mono font-bold text-lime">push(x)</span> → add to top</p>
            <p><span className="font-mono font-bold text-cyan">pop()</span> → remove from top</p>
            <p><span className="font-mono font-bold text-purple">peek()</span> → read top</p>
            <p className="text-muted/70">LIFO · all O(1)</p>
          </div>
        </div>
      );
      break;
    case 'queue':
      body = (
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-cyan">front ↓</span><span className="w-12" /><span className="text-[10px] font-bold text-purple">↓ rear</span>
          </div>
          <div className="flex items-center gap-1.5">
            {['Byte', 'Nova', 'Koko', 'Zed'].map((v, i) => <div key={v} className={cn(BOX, 'h-10 w-16 text-[11px]')} style={i === 0 ? { borderColor: accent2, background: `${accent2}16`, color: accent2 } : { borderColor: 'rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', color: '#D7E3EE' }}>{v}</div>)}
          </div>
          <p className="text-[10.5px] text-muted">enqueue at rear → dequeue at front. FIFO is what makes BFS explore level by level.</p>
        </div>
      );
      break;
    case 'hash':
      body = (
        <div className="flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-[11px]">
            <span className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">key: <span className="text-cyan">"mango"</span></span>
            <span className="text-muted/50">→ hash() →</span>
            <span className="rounded-xl border px-3 py-2" style={{ borderColor: `${accent}44`, background: `${accent}12`, color: accent }}>7</span>
            <span className="text-muted/50">% 5 →</span>
            <span className="rounded-xl border px-3 py-2" style={{ borderColor: `${accent2}44`, background: `${accent2}12`, color: accent2 }}>bucket 2</span>
          </div>
          <div className="flex gap-1.5">
            {[0, 1, 2, 3, 4].map((b) => (
              <div key={b} className="flex h-14 w-16 flex-col items-center justify-center rounded-xl border text-[9px]" style={b === 2 ? { borderColor: `${accent}66`, background: `${accent}10` } : { borderColor: 'rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)' }}>
                <span className="font-mono text-[9px] text-muted">[{b}]</span>
                <span className="mt-1 font-mono font-bold" style={{ color: b === 2 ? accent : '#66717f' }}>{b === 2 ? '"mango"' : '—'}</span>
              </div>
            ))}
          </div>
          <p className="text-[10.5px] text-muted">Average lookup O(1). Collisions chain or probe; worst case O(n).</p>
        </div>
      );
      break;
    case 'tree':
      body = (
        <svg viewBox="0 0 420 190" className="mx-auto h-[190px] w-full max-w-[450px]" aria-hidden>
          {[[210, 28, 8], [130, 82, 3], [290, 82, 10], [85, 140, 1], [175, 140, 6], [250, 140, 14]].map(([x, y, v], i) => (
            <g key={i}>
              {i > 0 && <line x1={i <= 2 ? 210 : i <= 4 ? 130 : 290} y1={i <= 2 ? 42 : 96} x2={x} y2={(y as number) - 16} stroke="rgba(255,255,255,0.18)" />}
              <circle cx={x} cy={y} r="18" fill={i === 0 ? `${accent}22` : 'rgba(255,255,255,0.035)'} stroke={i === 0 ? accent : `${accent2}66`} strokeWidth="1.5" />
              <text x={x} y={(y as number) + 4} textAnchor="middle" fill={i === 0 ? accent : '#D7E3EE'} fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">{v}</text>
            </g>
          ))}
          <text x="210" y="178" textAnchor="middle" fill="#66717f" fontSize="9">BST: left &lt; node &lt; right → inorder gives 1, 3, 6, 8, 10, 14</text>
        </svg>
      );
      break;
    case 'trie':
      body = (
        <svg viewBox="0 0 420 170" className="mx-auto h-[170px] w-full max-w-[450px]" aria-hidden>
          {[[210, 24, 'root'], [140, 72, 'c'], [90, 122, 'o'], [140, 156, 'd'], [240, 72, 'b'], [290, 122, 'i'], [330, 156, 't']].map(([x, y, v], i) => (
            <g key={i}>
              {i > 0 && <line x1={i === 1 || i === 4 ? 210 : i === 2 ? 140 : i === 3 ? 90 : i === 5 ? 240 : 290} y1={i === 1 || i === 4 ? 38 : i === 2 ? 86 : i === 3 ? 136 : 86} x2={x} y2={(y as number) - 14} stroke="rgba(255,255,255,0.16)" />}
              <circle cx={x} cy={y} r="15" fill={i === 3 || i === 6 ? `${accent}20` : 'rgba(255,255,255,0.035)'} stroke={i === 3 || i === 6 ? accent : 'rgba(255,255,255,0.15)'} />
              <text x={x} y={(y as number) + 3.5} textAnchor="middle" fill={i === 3 || i === 6 ? accent : '#D7E3EE'} fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">{v}</text>
            </g>
          ))}
          <text x="210" y="166" textAnchor="middle" fill="#66717f" fontSize="9">shared prefix "co" → insert/search O(L)</text>
        </svg>
      );
      break;
    case 'heap':
      body = (
        <svg viewBox="0 0 420 170" className="mx-auto h-[170px] w-full max-w-[440px]" aria-hidden>
          {[[210, 26, 1], [130, 80, 3], [290, 80, 5], [85, 134, 7], [175, 134, 9], [250, 134, 8]].map(([x, y, v], i) => (
            <g key={i}>
              {i > 0 && <line x1={i <= 2 ? 210 : i <= 4 ? 130 : 290} y1={i <= 2 ? 40 : 94} x2={x} y2={(y as number) - 17} stroke="rgba(255,255,255,0.18)" />}
              <circle cx={x} cy={y} r="19" fill={i === 0 ? `${accent}22` : 'rgba(255,255,255,0.035)'} stroke={i === 0 ? accent : `${accent2}55`} strokeWidth="1.5" />
              <text x={x} y={(y as number) + 4} textAnchor="middle" fill={i === 0 ? accent : '#D7E3EE'} fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">{v}</text>
            </g>
          ))}
          <text x="210" y="166" textAnchor="middle" fill="#66717f" fontSize="9">min-heap: parent ≤ children · peek O(1) · push/pop O(log n)</text>
        </svg>
      );
      break;
    case 'graph':
      body = (
        <svg viewBox="0 0 420 180" className="mx-auto h-[180px] w-full max-w-[450px]" aria-hidden>
          {[['A', 60, 70], ['B', 160, 34], ['C', 160, 132], ['D', 272, 60], ['E', 350, 120], ['F', 272, 150]].map(([label, x, y], i) => (
            <g key={label as string}>
              {[[0, 1], [0, 2], [1, 3], [2, 3], [2, 5], [3, 4], [4, 5]].map(([a, b], k) => {
                const pts = [[60, 70], [160, 34], [160, 132], [272, 60], [350, 120], [272, 150]];
                return a === i || b === i ? <line key={k} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={i < 3 ? `${accent}66` : 'rgba(255,255,255,0.16)'} strokeWidth="1.6" /> : null;
              })}
              <circle cx={x as number} cy={y as number} r="19" fill={i === 0 ? `${accent}25` : i < 3 ? `${accent}10` : 'rgba(255,255,255,0.035)'} stroke={i === 0 ? accent : i < 3 ? `${accent}66` : 'rgba(255,255,255,0.16)'} />
              <text x={x as number} y={(y as number) + 4} textAnchor="middle" fill={i === 0 ? accent : '#D7E3EE'} fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">{label}</text>
            </g>
          ))}
          <text x="210" y="176" textAnchor="middle" fill="#66717f" fontSize="9">BFS from A visits B, C → then D → E, F: shortest in edges</text>
        </svg>
      );
      break;
    case 'dp':
      body = (
        <div className="flex flex-col items-center gap-3">
          <div className="flex flex-wrap justify-center gap-2">
            {[2, 7, 9, 3, 1].map((v, i) => <div key={i} className="text-center"><div className={cn(BOX, 'h-9 w-12')} style={{ borderColor: 'rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', color: '#D7E3EE' }}>{v}</div><p className="mt-1 font-mono text-[9px] text-muted">house {i}</p></div>)}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {[2, 7, 11, 11, 12].map((v, i) => <div key={i} className={cn(BOX, 'h-9 w-12')} style={i === 4 ? { borderColor: accent, background: `${accent}1c`, color: accent } : { borderColor: `${accent2}35`, background: `${accent2}0d`, color: accent2 }}>{v}</div>)}
          </div>
          <p className="font-mono text-[10px] text-muted">dp[i] = max(dp[i−1], nums[i] + dp[i−2]) → <span className="text-lime">12</span></p>
        </div>
      );
      break;
    case 'greedy':
      body = (
        <div className="flex flex-col items-center gap-3">
          <div className="relative h-[96px] w-full max-w-[360px]">
            {[[1, 3, 0, true], [2, 4, 1, false], [3, 5, 2, false], [0, 6, 3, false], [5, 7, 4, true], [8, 9, 5, true]].map(([s, e, row, chosen]: any) => (
              <div key={row} className="absolute h-3.5 rounded-full" style={{ left: `${(s / 10) * 100}%`, width: `${((e - s) / 10) * 100}%`, top: row * 15, background: chosen ? `linear-gradient(90deg, ${accent}, ${accent2})` : 'rgba(255,255,255,0.12)', boxShadow: chosen ? `0 0 12px ${accent}55` : undefined }} />
            ))}
          </div>
          <div className="flex justify-between w-full max-w-[360px] font-mono text-[9px] text-muted"><span>0</span><span>2</span><span>4</span><span>6</span><span>8</span><span>10</span></div>
          <p className="text-[10.5px] text-muted">Sorted by end time: choose 1–3, then 5–7, then 8–9 → 3 activities.</p>
        </div>
      );
      break;
    case 'binary':
      body = (
        <div className="flex flex-col items-center gap-3">
          <div className="flex gap-1.5">
            {['1', '0', '1', '1', '0', '1', '0', '0'].map((b, i) => (
              <div key={i} className="text-center"><div className={cn(BOX, 'h-10 w-10 text-sm')} style={b === '1' ? { borderColor: `${accent}55`, background: `${accent}16`, color: accent } : { borderColor: 'rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.025)', color: '#66717f' }}>{b}</div><p className="mt-1 font-mono text-[8.5px] text-muted/60">{2 ** (7 - i)}</p></div>
            ))}
          </div>
          <p className="font-mono text-[11px] text-muted">10110100₂ = 128 + 32 + 16 + 4 = <span style={{ color: accent }}>180</span></p>
          <p className="text-[10.5px] text-muted">x ^ x = 0 · x &amp; (x − 1) clears the lowest set bit</p>
        </div>
      );
      break;
    case 'arena':
    default:
      body = (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {['Clarify', 'Example', 'Brute force', 'Optimize', 'Code', 'Test'].map((step, i) => (
            <div key={step} className="flex items-center gap-2">
              <div className="rounded-xl border px-3 py-2 text-[11px] font-bold" style={i === 3 ? { borderColor: accent, background: `${accent}16`, color: accent } : { borderColor: 'rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', color: '#C7D4E2' }}><span className="mr-1.5 font-mono text-[9px] text-muted">{i + 1}</span>{step}</div>
              {i < 5 && <span className="text-muted/40">→</span>}
            </div>
          ))}
        </div>
      );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#080C12] p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-muted"><span className="h-1.5 w-1.5 rounded-full" style={{ background: accent, boxShadow: `0 0 8px ${accent}` }} /> {title}</span>
        <span className="font-mono text-[9px] uppercase tracking-wider text-muted/50">visual model</span>
      </div>
      <div className="overflow-x-auto py-2">{body}</div>
    </div>
  );
}
