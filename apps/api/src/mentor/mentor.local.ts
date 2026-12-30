export type Concept = { key: string; match: RegExp; en: string; kn: string };

export const CONCEPTS: Concept[] = [
  {
    key: 'big-o',
    match: /\b(big[\s-]?o|complexity|time complexity|space complexity|efficien\w*)\b/i,
    en: 'Big O describes how running time or memory grows with input size n. The ladder is O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ). Drop constants and lower-order terms: 3n + 5 is O(n). Sequential loops add, nested loops multiply, and halving the input each step gives O(log n).',
    kn: 'ಬಿಗ್ ಓ ಎಂದರೆ ಇನ್‌ಪುಟ್ ಗಾತ್ರ n ಜೊತೆ ಸಮಯ ಅಥವಾ ಮೆಮೊರಿ ಹೇಗೆ ಬೆಳೆಯುತ್ತದೆ ಎಂಬುದು. ಏಣಿ: O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ). ಸ್ಥಿರಾಂಕ ಮತ್ತು ಸಣ್ಣ ಪದಗಳನ್ನು ಬಿಡಿ: 3n + 5 → O(n). ಅನುಕ್ರಮ ಲೂಪ್ ಸೇರುತ್ತದೆ, ಒಳಗೊಳಗಿನ ಲೂಪ್ ಗುಣಿಸುತ್ತದೆ, ಪ್ರತಿ ಹೆಜ್ಜೆಗೆ ಅರ್ಧವಾದರೆ O(log n).',
  },
  {
    key: 'two-pointers',
    match: /\b(two[\s-]?pointer|sliding window|window sum|pair sum)\b/i,
    en: 'Two pointers move two indices through the data, usually from opposite ends of a sorted array or as a left/right window. Sorted pair-sum: if arr[i] + arr[j] is too small move i right, too large move j left — O(n). Sliding window: add the entering element and remove the leaving one in O(1), so every window is processed in O(n) total.',
    kn: 'ಟೂ ಪಾಯಿಂಟರ್ ಎರಡು ಇಂಡೆಕ್ಸ್‌ಗಳನ್ನು ಡೇಟಾದ ಮೂಲಕ ಚಲಿಸುತ್ತದೆ — ಸಾಮಾನ್ಯವಾಗಿ ಸಾರ್ಟ್ ಅರೇನ ಎರಡು ತುದಿಗಳಿಂದ ಅಥವಾ ಎಡ/ಬಲ ವಿಂಡೋ ಆಗಿ. ಸಾರ್ಟ್ ಜೋಡಿ-ಮೊತ್ತ: arr[i] + arr[j] ಸಣ್ಣದಾದರೆ i ಬಲಕ್ಕೆ, ದೊಡ್ಡದಾದರೆ j ಎಡಕ್ಕೆ — O(n). ಸ್ಲೈಡಿಂಗ್ ವಿಂಡೋ: ಬರುವ ಅಂಶ ಸೇರಿಸಿ, ಹೋಗುವ ಅಂಶ ಕಳೆಯಿರಿ — ಒಟ್ಟು O(n).',
  },
  {
    key: 'arrays',
    match: /\b(array|string|subarray|substring|palindrome)\b/i,
    en: 'Arrays store equal-sized elements contiguously, so arr[i] is O(1). Inserting or deleting in the middle shifts elements: O(n). Most array problems become fast when you maintain running state (sum, max, frequency map) or use two pointers. Strings are character arrays: for palindromes compare from both ends in O(n) time and O(1) space.',
    kn: 'ಅರೇ ಅಂಶಗಳನ್ನು ನಿರಂತರವಾಗಿ ಇಡುತ್ತದೆ; ಆದ್ದರಿಂದ arr[i] O(1). ಮಧ್ಯದಲ್ಲಿ ಸೇರಿಸುವುದು/ತೆಗೆಯುವುದು ಅಂಶಗಳನ್ನು ಸರಿಸುತ್ತದೆ: O(n). ಓಟದ ಸ್ಥಿತಿ (ಮೊತ್ತ, ಗರಿಷ್ಠ, ಫ್ರೀಕ್ವೆನ್ಸಿ ಮ್ಯಾಪ್) ಅಥವಾ ಟೂ ಪಾಯಿಂಟರ್ ಬಳಸಿದರೆ ಅನೇಕ ಅರೇ ಸಮಸ್ಯೆಗಳು ವೇಗವಾಗುತ್ತವೆ. ಸ್ಟ್ರಿಂಗ್ ಎಂದರೆ ಅಕ್ಷರಗಳ ಅರೇ; ಪ್ಯಾಲಿಂಡ್ರೋಮ್‌ಗೆ ಎರಡು ತುದಿಗಳಿಂದ ಹೋಲಿಸಿ — O(n) ಸಮಯ, O(1) ಸ್ಪೇಸ್.',
  },
  {
    key: 'hashing',
    match: /\b(hash|hashing|hashmap|hash map|dictionary|set|frequency|prefix sum)\b/i,
    en: 'A hash map turns a key into a bucket, giving average O(1) insert, lookup and delete (worst O(n) if everything collides). Use a set for "have I seen this?" and a frequency map for counts. Prefix sums plus a hash map count subarrays with sum k in one pass: keep how many times each prefix sum occurred, starting with {0: 1}.',
    kn: 'ಹ್ಯಾಶ್ ಮ್ಯಾಪ್ ಕೀಲಿಯನ್ನು ಬಕೆಟ್ ಆಗಿ ಬದಲಿಸುತ್ತದೆ; ಸರಾಸರಿ O(1) ಸೇರಿಸು/ಹುಡುಕು/ತೆಗೆ (ಎಲ್ಲಾ ಘರ್ಷಿಸಿದರೆ ಕೆಟ್ಟದ್ದು O(n)). "ನೋಡಿದ್ದೇನೆಯೇ?" ಗೆ ಸೆಟ್, ಎಣಿಕೆಗೆ ಫ್ರೀಕ್ವೆನ್ಸಿ ಮ್ಯಾಪ್. ಪ್ರಿಫಿಕ್ಸ್ ಸಮ್ + ಹ್ಯಾಶ್ ಮ್ಯಾಪ್ ಒಂದೇ ಸುತ್ತಿನಲ್ಲಿ ಮೊತ್ತ k ಇರುವ ಉಪಅರೇಗಳನ್ನು ಎಣಿಸುತ್ತದೆ: ಪ್ರತಿ ಪ್ರಿಫಿಕ್ಸ್ ಎಣಿಕೆ ಇಡಿ, {0: 1} ನಿಂದ ಆರಂಭಿಸಿ.',
  },
  {
    key: 'recursion',
    match: /\b(recursion|recursive|call stack|base case|backtrack\w*|subset|permutation)\b/i,
    en: 'Every recursive function needs a base case and a recursive case that moves toward it. The call stack stores pending calls, so depth n costs O(n) space. Backtracking is recursion with undo: choose → explore → un-choose, and prune as soon as a partial state is invalid. Subsets branch include/exclude (2ⁿ leaves); permutations choose an unused element per position (n! leaves).',
    kn: 'ಪ್ರತಿ ರಿಕರ್ಸಿವ್ ಫಂಕ್ಷನ್‌ಗೆ ಬೇಸ್ ಕೇಸ್ ಮತ್ತು ಅದರ ಕಡೆಗೆ ಸಾಗುವ ರಿಕರ್ಸಿವ್ ಕೇಸ್ ಬೇಕು. ಕಾಲ್ ಸ್ಟಾಕ್ ಕಾಯುತ್ತಿರುವ ಕಾಲ್‌ಗಳನ್ನು ಇಡುತ್ತದೆ; ಆಳ n ಗೆ O(n) ಸ್ಪೇಸ್. ಬ್ಯಾಕ್‌ಟ್ರ್ಯಾಕಿಂಗ್ ಎಂದರೆ undo ಸಹಿತ ರಿಕರ್ಶನ್: ಆಯ್ಕೆ → ಅನ್ವೇಷಣೆ → ಹಿಂಪಡೆಯುವಿಕೆ; ಭಾಗಶಃ ಸ್ಥಿತಿ ಅಮಾನ್ಯವಾದ ತಕ್ಷಣ ಪ್ರೂನ್ ಮಾಡಿ. ಸಬ್‌ಸೆಟ್‌ಗಳು ಸೇರಿಸು/ಬಿಡು (2ⁿ ಎಲೆಗಳು); ಪರ್ಮ್ಯುಟೇಶನ್ ಪ್ರತಿ ಸ್ಥಾನಕ್ಕೆ ಬಳಸದ ಅಂಶ ಆರಿಸುತ್ತದೆ (n! ಎಲೆಗಳು).',
  },
  {
    key: 'linked-list',
    match: /\b(linked list|linkedlist|node|pointer reversal|cycle detection)\b/i,
    en: 'A linked list node holds a value and a next pointer. Access by index is O(n); inserting at the head is O(1). Reversal uses prev/cur and saves next before rewiring. Fast/slow pointers find the middle and detect cycles (Floyd) in O(n) time and O(1) space. A dummy head removes special cases when merging lists.',
    kn: 'ಲಿಂಕ್‌ಡ್ ಲಿಸ್ಟ್ ನೋಡ್‌ನಲ್ಲಿ ಮೌಲ್ಯ ಮತ್ತು next ಪಾಯಿಂಟರ್ ಇರುತ್ತದೆ. ಇಂಡೆಕ್ಸ್ ಪ್ರವೇಶ O(n); head ನಲ್ಲಿ ಸೇರಿಸುವುದು O(1). ರಿವರ್ಸಲ್‌ಗೆ prev/cur ಬಳಸಿ, ಪಾಯಿಂಟರ್ ಬದಲಿಸುವ ಮೊದಲು next ಉಳಿಸಿ. ವೇಗ/ನಿಧಾನ ಪಾಯಿಂಟರ್ ಮಧ್ಯ ಕಂಡುಹಿಡಿಯುತ್ತದೆ ಮತ್ತು ಸೈಕಲ್ ಪತ್ತೆ ಮಾಡುತ್ತದೆ (ಫ್ಲಾಯ್ಡ್) — O(n) ಸಮಯ, O(1) ಸ್ಪೇಸ್. ಡಮ್ಮಿ head ಮರ್ಜಿಂಗ್ ಸರಳಗೊಳಿಸುತ್ತದೆ.',
  },
  {
    key: 'stack-queue',
    match: /\b(stack|queue|deque|monotonic|parentheses|bracket|next greater)\b/i,
    en: 'A stack is LIFO: push, pop and peek are O(1). Use it for matching brackets, undo and DFS. A queue is FIFO and powers BFS; use collections.deque, not list.pop(0), for O(1) ends. A monotonic stack resolves next-greater or previous-smaller queries in O(n) amortised because each index is pushed and popped once.',
    kn: 'ಸ್ಟಾಕ್ LIFO: push, pop, peek ಎಲ್ಲವೂ O(1). ಬ್ರ್ಯಾಕೆಟ್ ಹೊಂದಾಣಿಕೆ, undo ಮತ್ತು DFS ಗೆ ಬಳಸಿ. ಕ್ಯೂ FIFO ಮತ್ತು BFS ನ ಶಕ್ತಿ; list.pop(0) ಬದಲು collections.deque ಬಳಸಿ. ಮೊನೊಟೋನಿಕ್ ಸ್ಟಾಕ್ next-greater ಅಥವಾ previous-smaller ಪ್ರಶ್ನೆಗಳನ್ನು O(n) ನಲ್ಲಿ ಪರಿಹರಿಸುತ್ತದೆ — ಪ್ರತಿ ಇಂಡೆಕ್ಸ್ ಒಮ್ಮೆ push, ಒಮ್ಮೆ pop.',
  },
  {
    key: 'trees',
    match: /\b(tree|bst|binary search tree|traversal|inorder|preorder|postorder|lca|diameter)\b/i,
    en: 'Binary tree traversals: preorder (node-left-right) copies a tree, inorder (left-node-right) yields sorted order on a BST, postorder (left-right-node) computes heights and diameters, and level order uses a queue. A BST needs global bounds (low, high) to validate, not just parent-child checks. Diameter through a node = left height + right height; return height upward while tracking a global best.',
    kn: 'ಬೈನರಿ ಟ್ರೀ ಟ್ರಾವರ್ಸಲ್: ಪ್ರೀಆರ್ಡರ್ (ನೋಡ್-ಎಡ-ಬಲ) ಮರ ನಕಲಿಸುತ್ತದೆ, ಇನ್‌ಆರ್ಡರ್ (ಎಡ-ನೋಡ್-ಬಲ) BST ಯಲ್ಲಿ ಸಾರ್ಟ್ ಕ್ರಮ ನೀಡುತ್ತದೆ, ಪೋಸ್ಟ್‌ಆರ್ಡರ್ (ಎಡ-ಬಲ-ನೋಡ್) ಎತ್ತರ/ವ್ಯಾಸ ಲೆಕ್ಕಿಸುತ್ತದೆ, ಲೆವೆಲ್ ಆರ್ಡರ್ ಕ್ಯೂ ಬಳಸುತ್ತದೆ. BST ಪರಿಶೀಲನೆಗೆ (low, high) ಮಿತಿಗಳು ಬೇಕು. ನೋಡ್ ಮೂಲಕ ವ್ಯಾಸ = ಎಡ ಎತ್ತರ + ಬಲ ಎತ್ತರ; ಮೇಲಕ್ಕೆ ಎತ್ತರ return ಮಾಡುತ್ತಾ ಗರಿಷ್ಠ ಇಡಿ.',
  },
  {
    key: 'heaps',
    match: /\b(heap|priority queue|top[\s-]?k|kth largest|kth smallest|median|trie)\b/i,
    en: 'A heap is a complete binary tree where the parent is ≤ children (min-heap) or ≥ (max-heap). Peek is O(1); push and pop are O(log n). For k largest elements keep a min-heap of size k and evict the smallest — its root is the k-th largest. For a streaming median, use a max-heap for the lower half and a min-heap for the upper half. A trie stores words by prefix with O(L) insert and search.',
    kn: 'ಹೀಪ್ ಎಂದರೆ ಪೋಷಕ ಮಕ್ಕಳಿಗಿಂತ ≤ (ಮಿನ್-ಹೀಪ್) ಅಥವಾ ≥ (ಮ್ಯಾಕ್ಸ್-ಹೀಪ್) ಇರುವ ಪೂರ್ಣ ಬೈನರಿ ಮರ. peek O(1); push/pop O(log n). k ದೊಡ್ಡ ಅಂಶಗಳಿಗೆ ಗಾತ್ರ k ಮಿನ್-ಹೀಪ್ ಇಟ್ಟು ಚಿಕ್ಕದನ್ನು ಹೊರಹಾಕಿ — ಅದರ ಮೂಲ k-ನೇ ದೊಡ್ಡದು. ಸ್ಟ್ರೀಮಿಂಗ್ ಮಧ್ಯಾಂಕಕ್ಕೆ ಕೆಳ ಅರ್ಧ ಮ್ಯಾಕ್ಸ್-ಹೀಪ್, ಮೇಲಿನ ಅರ್ಧ ಮಿನ್-ಹೀಪ್. ಟ್ರೈ ಪದಗಳನ್ನು ಪ್ರಿಫಿಕ್ಸ್ ಆಗಿ ಇಟ್ಟು O(L) ಸೇರಿಸು/ಹುಡುಕು ನೀಡುತ್ತದೆ.',
  },
  {
    key: 'graphs',
    match: /\b(graph|bfs|dfs|dijkstra|topological|union[\s-]?find|island|shortest path|course schedule)\b/i,
    en: 'Store graphs as adjacency lists (O(V + E) space). BFS with a queue finds shortest paths in unweighted graphs; DFS finds components and cycles. Topological sort (Kahn: repeatedly remove indegree-0 nodes) works only on a DAG. Dijkstra with a min-heap finds shortest paths with non-negative weights in O((V + E) log V); negative weights need Bellman-Ford.',
    kn: 'ಗ್ರಾಫ್ ಅನ್ನು ಅಡ್ಜಸೆನ್ಸಿ ಲಿಸ್ಟ್ ಆಗಿ ಇಡಿ (O(V + E) ಸ್ಪೇಸ್). ಕ್ಯೂ ಸಹಿತ BFS ತೂಕವಿಲ್ಲದ ಗ್ರಾಫ್‌ನಲ್ಲಿ ಕನಿಷ್ಠ ದಾರಿ ಕಂಡುಹಿಡಿಯುತ್ತದೆ; DFS ಘಟಕ ಮತ್ತು ಸೈಕಲ್ ಕಂಡುಹಿಡಿಯುತ್ತದೆ. ಟೋಪೋಲಾಜಿಕಲ್ ಸಾರ್ಟ್ (ಕಾನ್: indegree-0 ನೋಡ್ ತೆಗೆಯಿರಿ) DAG ಮೇಲೆ ಮಾತ್ರ. ಮಿನ್-ಹೀಪ್ ಸಹಿತ ಡೈಕ್ಸ್‌ಟ್ರಾ ಋಣೇತರ ತೂಕಗಳಲ್ಲಿ O((V + E) log V); ಋಣ ತೂಕಕ್ಕೆ ಬೆಲ್ಮನ್-ಫೋರ್ಡ್.',
  },
  {
    key: 'dp',
    match: /\b(dp|dynamic programming|memo\w*|knapsack|house robber|coin change|longest common)\b/i,
    en: 'Dynamic programming needs optimal substructure and overlapping subproblems. Define the state in one sentence (dp[i] = …), write the transition and base cases, then compute bottom-up or memoize top-down. House Robber: dp[i] = max(dp[i−1], nums[i] + dp[i−2]). 0/1 knapsack iterates capacity descending so each item is used once. Rolling variables can reduce 1D DP space to O(1).',
    kn: 'ಡೈನಾಮಿಕ್ ಪ್ರೋಗ್ರಾಮಿಂಗ್‌ಗೆ ಆಪ್ಟಿಮಲ್ ಸಬ್‌ಸ್ಟ್ರಕ್ಚರ್ ಮತ್ತು ಅತಿವ್ಯಾಪ್ತ ಉಪಸಮಸ್ಯೆಗಳು ಬೇಕು. ಸ್ಥಿತಿಯನ್ನು ಒಂದೇ ವಾಕ್ಯದಲ್ಲಿ ವ್ಯಾಖ್ಯಾನಿಸಿ (dp[i] = …), ಪರಿವರ್ತನೆ ಮತ್ತು ಮೂಲ ಪ್ರಕರಣ ಬರೆಯಿರಿ, ನಂತರ ಬಾಟಮ್-ಅಪ್ ಅಥವಾ ಮೆಮೊೈಜ್ ಮಾಡಿ. House Robber: dp[i] = max(dp[i−1], nums[i] + dp[i−2]). 0/1 ನ್ಯಾಪ್‌ಸ್ಯಾಕ್ ಸಾಮರ್ಥ್ಯ ಇಳಿಕೆ ಕ್ರಮದಲ್ಲಿ — ಪ್ರತಿ ವಸ್ತು ಒಮ್ಮೆ. ಎರಡು ವೇರಿಯೇಬಲ್‌ಗಳಿಂದ 1D DP ಸ್ಪೇಸ್ O(1).',
  },
  {
    key: 'binary-search',
    match: /\b(binary search|sorted array|log n|search space|monotonic)\b/i,
    en: 'Binary search needs sorted data or a monotonic predicate. Keep an invariant: the answer is always inside [lo, hi]. Compute mid = lo + (hi − lo) // 2, compare, then discard the impossible half. Search on answers (like minimum eating speed) binary-searches a value range where feasible(x) flips from false to true once: O(n log m).',
    kn: 'ಬೈನರಿ ಸರ್ಚ್‌ಗೆ ಸಾರ್ಟ್ ಡೇಟಾ ಅಥವಾ ಮೊನೊಟೋನಿಕ್ ಷರತ್ತು ಬೇಕು. ಇನ್‌ವೇರಿಯಂಟ್: ಉತ್ತರ ಯಾವಾಗಲೂ [lo, hi] ಒಳಗೆ. mid = lo + (hi − lo) // 2 ಲೆಕ್ಕ ಮಾಡಿ, ಹೋಲಿಸಿ, ಅಸಾಧ್ಯದ ಅರ್ಧ ತ್ಯಜಿಸಿ. ಉತ್ತರದ ಮೇಲೆ ಬೈನರಿ ಸರ್ಚ್ (ಕನಿಷ್ಠ ತಿನ್ನುವ ವೇಗದಂತೆ) feasible(x) ಒಮ್ಮೆ false ನಿಂದ true ಆಗುವ ಮೌಲ್ಯ ವ್ಯಾಪ್ತಿಯನ್ನು ಹುಡುಕುತ್ತದೆ: O(n log m).',
  },
  {
    key: 'sorting',
    match: /\b(sort|sorting|merge sort|quick sort|quicksort|mergesort|bubble)\b/i,
    en: 'Bubble, selection and insertion sort are O(n²); insertion sort is fast on nearly sorted data. Merge sort splits, sorts halves and merges in linear time: O(n log n) always, stable, O(n) extra space. Quick sort partitions around a pivot: O(n log n) average, O(n²) worst case, in-place. Python’s sort is Timsort, a stable hybrid.',
    kn: 'ಬಬಲ್, ಸೆಲೆಕ್ಷನ್, ಇನ್ಸರ್ಟಿಯನ್ ಸಾರ್ಟ್ O(n²); ಇನ್ಸರ್ಟಿಯನ್ ಬಹುತೇಕ ಸಾರ್ಟ್ ಡೇಟಾದಲ್ಲಿ ವೇಗ. ಮರ್ಜ್ ಸಾರ್ಟ್ ಅರ್ಧಕ್ಕೆ ಒಡೆದು ಸಾರ್ಟ್ ಮಾಡಿ ರೇಖೀಯ ಸಮಯದಲ್ಲಿ ಮರ್ಜ್ ಮಾಡುತ್ತದೆ: ಯಾವಾಗಲೂ O(n log n), ಸ್ಥಿರ, O(n) ಹೆಚ್ಚುವರಿ ಸ್ಪೇಸ್. ಕ್ವಿಕ್ ಸಾರ್ಟ್ ಪಿವಟ್ ಸುತ್ತ ಭಾಗಿಸುತ್ತದೆ: ಸರಾಸರಿ O(n log n), ಕೆಟ್ಟದ್ದು O(n²), ಜಾಗದಲ್ಲೇ. Python sort ಸ್ಥಿರ ಹೈಬ್ರಿಡ್ Timsort.',
  },
  {
    key: 'greedy',
    match: /\b(greedy|interval scheduling|jump game|gas station|activity selection)\b/i,
    en: 'Greedy commits to the locally best choice and never reconsiders, so it needs an exchange-argument proof. Interval scheduling: sort by end time and take compatible intervals. Jump Game II counts BFS layers with currentEnd and farthest in O(n). Greedy fails for coins {1, 3, 4} amount 6 (greedy 4+1+1, optimal 3+3) — use DP when you cannot prove the choice.',
    kn: 'ಉದ್ಗ್ರಾಂತಿ ಸ್ಥಳೀಯ ಶ್ರೇಷ್ಠ ಆಯ್ಕೆಗೆ ಬದ್ಧವಾಗಿ ಹಿಂತಿರುಗುವುದಿಲ್ಲ; ಆದ್ದರಿಂದ ವಿನಿಮಯ ವಾದದ ಸಾಧನೆ ಬೇಕು. Interval scheduling: ಅಂತ್ಯ ಸಮಯದಿಂದ ಸಾರ್ಟ್ ಮಾಡಿ ಹೊಂದುವ ಇಂಟರ್ವಲ್ ಆರಿಸಿ. Jump Game II currentEnd ಮತ್ತು farthest ನಿಂದ BFS ಪದರ ಎಣಿಸುತ್ತದೆ — O(n). ನಾಣ್ಯ {1, 3, 4} ಮೊತ್ತ 6 ಗೆ ಉದ್ಗ್ರಾಂತಿ ವಿಫಲ (4+1+1 vs ಸೂಕ್ತ 3+3) — ಸಾಧಿಸಲಾಗದಿದ್ದರೆ DP ಬಳಸಿ.',
  },
  {
    key: 'bits',
    match: /\b(bit|binary|xor|bitmask|single number|set bit)\b/i,
    en: 'x ^ x = 0, x ^ 0 = x, and XOR is commutative, so XOR-ing all numbers cancels pairs and leaves the unique one. x & 1 tests the last bit; x << 1 multiplies by 2; x & (x − 1) clears the lowest set bit and counts 1s in O(number of set bits). Bitmasks enumerate all 2ⁿ subsets.',
    kn: 'x ^ x = 0, x ^ 0 = x, ಮತ್ತು XOR ಸ್ಥಾನಾಂತರ; ಆದ್ದರಿಂದ ಎಲ್ಲಾ ಸಂಖ್ಯೆಗಳನ್ನು XOR ಮಾಡಿದರೆ ಜೋಡಿಗಳು ರದ್ದಾಗಿ ಅನನ್ಯ ಸಂಖ್ಯೆ ಉಳಿಯುತ್ತದೆ. x & 1 ಕೊನೆಯ ಬಿಟ್ ಪರೀಕ್ಷೆ; x << 1 ಎರಡರಿಂದ ಗುಣಾಕಾರ; x & (x − 1) ಕನಿಷ್ಠ ಸೆಟ್ ಬಿಟ್ ತೆಗೆಯುತ್ತದೆ ಮತ್ತು 1 ಗಳನ್ನು ಎಣಿಸುತ್ತದೆ. ಬಿಟ್‌ಮಾಸ್ಕ್ ಎಲ್ಲಾ 2ⁿ ಉಪಗುಂಪುಗಳನ್ನು ಎಣಿಸುತ್ತದೆ.',
  },
];

export const INTERVIEW_BANK = [
  {
    topic: 'Hash Map',
    question: 'Given an array of integers and a target, return the indices of two numbers that add up to the target. You may assume exactly one solution exists. Walk me through your approach and its complexity.',
    keyPoints: ['hash map', 'complement', 'target -', 'o(n)', 'one pass', 'seen'],
    model: 'Use a hash map from value to index. For each number x, check whether target − x is already in the map; if so return both indices; otherwise store x. One pass, O(n) time and O(n) space.',
  },
  {
    topic: 'Two Pointers',
    question: 'Given a string, determine whether it is a palindrome after ignoring non-alphanumeric characters and case. Aim for O(1) extra space.',
    keyPoints: ['two pointer', 'left', 'right', 'skip', 'inward', 'o(1)'],
    model: 'Keep left and right pointers, skip characters that are not letters or digits, compare lowercase characters, and move both inward. O(n) time, O(1) extra space.',
  },
  {
    topic: 'Sorting',
    question: 'Given a list of intervals, merge all overlapping intervals and return the result sorted by start time. Explain the complexity.',
    keyPoints: ['sort', 'start', 'overlap', 'extend', 'max', 'o(n log n)'],
    model: 'Sort by start time. Keep a current interval; if the next start is ≤ current end, extend the end to the maximum; otherwise push the current and start a new one. O(n log n) time.',
  },
  {
    topic: 'Sliding Window',
    question: 'Given a string, find the length of the longest substring without repeating characters. Describe the window invariant.',
    keyPoints: ['window', 'left', 'right', 'last index', 'hash map', 'jump', 'o(n)'],
    model: 'Maintain a window [left, right] with unique characters and a map of each character’s last index. If s[right] was seen at p ≥ left, move left to p + 1. Update the best length. O(n) time.',
  },
  {
    topic: 'Heap',
    question: 'Find the k-th largest element in an unsorted array. Compare a heap approach with sorting.',
    keyPoints: ['min-heap', 'size k', 'pop', 'o(n log k)', 'quickselect', 'o(n)'],
    model: 'Keep a min-heap of size k: push each value and pop when size exceeds k; the root is the k-th largest. O(n log k) time, O(k) space. Sorting is O(n log n); quickselect averages O(n).',
  },
  {
    topic: 'Graphs',
    question: 'There are n courses and prerequisite pairs (a, b) meaning b must be taken before a. Determine whether all courses can be completed.',
    keyPoints: ['graph', 'indegree', 'queue', 'topological', 'kahn', 'cycle', 'o(v + e)'],
    model: 'Build a directed graph b → a with indegrees. Run Kahn’s algorithm: queue all indegree-0 courses, pop and decrement neighbours. If the order contains all n courses, it is a DAG; otherwise a cycle blocks completion. O(V + E).',
  },
];

export const KANNADA_UI = {
  hintPrefix: 'ಸುಳಿವು',
  think: 'ಈ ಸುಳಿವನ್ನು ಬಳಸಿ ಮುಂದಿನ ಹೆಜ್ಜೆಯನ್ನು ನೀವೇ ಯೋಚಿಸಿ. ಸಿಕ್ಕಿಹಾಕಿಕೊಂಡರೆ ಇನ್ನೊಂದು ಸುಳಿವು ಕೇಳಿ.',
  reviewAsk: 'ನಿಮ್ಮ ಕೋಡ್ ಇಲ್ಲಿ ಅಂಟಿಸಿ, ನಾನು ಸಂಕೀರ್ಣತೆ, ಎಡ್ಜ್ ಕೇಸ್ ಮತ್ತು ಸುಧಾರಣೆಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತೇನೆ.',
};
