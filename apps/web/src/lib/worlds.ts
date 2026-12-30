export type WorldMeta = {
  slug: string;
  order: number;
  chapter: string;
  title: string;
  subtitle: string;
  description: string;
  accent: string;
  accent2: string;
  art: string;
  icon: string;
  minLevel: number;
  tags: string[];
};

export const WORLD_META: WorldMeta[] = [
  { slug: 'code-forest', order: 1, chapter: '01', title: 'Code Forest', subtitle: 'Programming Fundamentals', description: 'Bioluminescent trees, ancient runes. Learn variables, branching and loops — the grammar of every algorithm.', accent: '#B6FF3B', accent2: '#39E6D2', art: 'forest', icon: 'Trees', minLevel: 1, tags: ['Variables', 'Control Flow', 'Functions'] },
  { slug: 'complexity-cave', order: 2, chapter: '02', title: 'Complexity Cave', subtitle: 'Time & Space Complexity', description: 'Crystal caverns where time bends. Read Big O, count operations and measure the memory bill before you code.', accent: '#39E6D2', accent2: '#A78BFA', art: 'cave', icon: 'Gauge', minLevel: 1, tags: ['Big O', 'Time', 'Space'] },
  { slug: 'array-kingdom', order: 3, chapter: '03', title: 'Array Kingdom', subtitle: 'Arrays, Strings & Two Pointers', description: 'A floating citadel of contiguous memory. Master indexing, strings, two pointers and sliding windows.', accent: '#FFD166', accent2: '#39E6D2', art: 'kingdom', icon: 'Grid2X2', minLevel: 2, tags: ['Arrays', 'Strings', 'Two Pointers'] },
  { slug: 'sorting-desert', order: 4, chapter: '04', title: 'Sorting Desert', subtitle: 'Searching, Sorting & Binary Search', description: 'Endless dunes of data. Halve the world with binary search and tame chaos with merge sort.', accent: '#FF9F43', accent2: '#B6FF3B', art: 'desert', icon: 'Telescope', minLevel: 3, tags: ['Binary Search', 'Merge Sort', 'Search on Answer'] },
  { slug: 'recursion-realm', order: 5, chapter: '05', title: 'Recursion Realm', subtitle: 'Recursion & Backtracking', description: 'A palace of mirrors where every hall contains a smaller copy of itself. Trust the call stack.', accent: '#A78BFA', accent2: '#39E6D2', art: 'realm', icon: 'RefreshCcw', minLevel: 4, tags: ['Recursion', 'Subsets', 'Backtracking'] },
  { slug: 'linked-dungeon', order: 6, chapter: '06', title: 'Linked Dungeon', subtitle: 'Linked Lists', description: 'Torchlit tunnels of glowing nodes. Reverse pointers, merge chains and catch cycles with two runners.', accent: '#FF6B9A', accent2: '#A78BFA', art: 'dungeon', icon: 'Link2', minLevel: 5, tags: ['Linked List', 'Reversal', 'Fast/Slow'] },
  { slug: 'stack-fortress', order: 7, chapter: '07', title: 'Stack Fortress', subtitle: 'Stacks, Queues & Monotonic Patterns', description: 'Battlements of LIFO and FIFO. Match brackets, schedule queues and command the monotonic stack.', accent: '#39E6D2', accent2: '#B6FF3B', art: 'fortress', icon: 'Layers', minLevel: 5, tags: ['Stack', 'Queue', 'Monotonic Stack'] },
  { slug: 'hashing-city', order: 8, chapter: '08', title: 'Hashing City', subtitle: 'Hash Maps, Sets & Prefix Hashing', description: 'A neon metropolis running on instant lookups. Turn O(n²) into O(n) with hash maps and prefix sums.', accent: '#FF4FD8', accent2: '#39E6D2', art: 'city', icon: 'Building2', minLevel: 6, tags: ['Hash Map', 'Set', 'Prefix Sum'] },
  { slug: 'tree-kingdom', order: 9, chapter: '09', title: 'Tree Kingdom', subtitle: 'Trees & Binary Search Trees', description: 'Climb the World Tree. Four traversals, BST order, LCA and diameter — all through postorder magic.', accent: '#6EE7B7', accent2: '#B6FF3B', art: 'tree', icon: 'GitBranch', minLevel: 6, tags: ['Traversals', 'BST', 'LCA'] },
  { slug: 'heap-mountain', order: 10, chapter: '10', title: 'Heap Mountain', subtitle: 'Heaps & Tries', description: 'Ascend the priority peak. Keep the best candidates on top with heaps, then master tries in the icy summit.', accent: '#60A5FA', accent2: '#A78BFA', art: 'mountain', icon: 'Mountain', minLevel: 7, tags: ['Heap', 'Top-K', 'Trie'] },
  { slug: 'graph-galaxy', order: 11, chapter: '11', title: 'Graph Galaxy', subtitle: 'Graph Algorithms', description: 'Constellations of nodes and edges. BFS, DFS, topological order, union-find and Dijkstra across the stars.', accent: '#8B5CF6', accent2: '#39E6D2', art: 'galaxy', icon: 'Orbit', minLevel: 8, tags: ['BFS', 'DFS', 'Dijkstra'] },
  { slug: 'dp-dimension', order: 12, chapter: '12', title: 'DP Dimension', subtitle: 'Dynamic Programming', description: 'Every choice echoes. Learn memoization, 1D and 2D DP to solve problems that seem impossible.', accent: '#22D3EE', accent2: '#A78BFA', art: 'dimension', icon: 'Boxes', minLevel: 9, tags: ['Memoization', '1D DP', 'Knapsack'] },
  { slug: 'greedy-empire', order: 13, chapter: '13', title: 'Greedy Empire', subtitle: 'Greedy Algorithms', description: 'Rule with bold local decisions — and learn exactly when to abandon them for DP.', accent: '#FACC15', accent2: '#FF7A59', art: 'empire', icon: 'Crown', minLevel: 10, tags: ['Greedy Choice', 'Intervals', 'Counterexamples'] },
  { slug: 'monster-arena', order: 14, chapter: '14', title: 'Monster Arena', subtitle: 'Advanced DSA & Interviews', description: 'Face The Null in the final arena. Bit magic, interview patterns and mock interviews under pressure.', accent: '#B6FF3B', accent2: '#FF4FD8', art: 'arena', icon: 'Swords', minLevel: 12, tags: ['Bit Magic', 'Interviews', 'Optimization'] },
];

export const worldBySlug = (slug: string) => WORLD_META.find((w) => w.slug === slug);
