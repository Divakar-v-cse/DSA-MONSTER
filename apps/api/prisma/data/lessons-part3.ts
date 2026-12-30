import type { LessonSeed } from './types';

export const lessonsPart3: LessonSeed[] = [
  // ───────────────────────── 11. GRAPH GALAXY ─────────────────────────
  {
    world: 'graph-galaxy',
    slug: 'graph-bfs-dfs',
    order: 1,
    title: 'Graphs & BFS / DFS',
    titleKn: 'ಗ್ರಾಫ್ ಮತ್ತು BFS / DFS',
    summary: 'Represent connections and explore them layer by layer or branch by branch.',
    summaryKn: 'ಸಂಪರ್ಕಗಳನ್ನು ಪ್ರತಿನಿಧಿಸಿ ಮತ್ತು ಪದರವಾಗಿ ಅಥವಾ ಕವಲಾಗಿ ಅನ್ವೇಷಿಸಿ.',
    minutes: 14,
    xpReward: 95,
    visual: 'graph',
    complexity: { time: 'O(V + E)', space: 'O(V)' },
    code: {
      language: 'python',
      caption: 'BFS explores by distance; the first visit is the shortest unweighted path.',
      source: `from collections import deque, defaultdict

def bfs_shortest(graph, start, target):
    q = deque([(start, 0)])
    visited = {start}
    while q:
        node, dist = q.popleft()
        if node == target:
            return dist
        for nei in graph[node]:
            if nei not in visited:
                visited.add(nei)
                q.append((nei, dist + 1))
    return -1

g = defaultdict(list, {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []})
print(bfs_shortest(g, "A", "D"))  # 2`,
    },
    en: {
      hook: 'A graph is the most honest data structure: it simply records who is connected to whom. Social networks, maps, dependencies and the internet are all graphs.',
      sections: [
        ['Adjacency list: the default', 'Store `graph[u] = [v1, v2, ...]` for every edge u → v. Space is O(V + E). An adjacency matrix uses O(V²) but answers "is there an edge?" in O(1) — useful for dense graphs.'],
        ['BFS: shortest in unweighted graphs', 'Put the start node in a queue, mark it visited, and expand level by level. Because all edges cost one, nodes are reached in non-decreasing distance, so the first time you see a node is via a shortest path.'],
        ['DFS: components and structure', 'Go as deep as possible before backtracking, using recursion or an explicit stack. DFS is the tool for counting connected components, detecting cycles, topological sorting and finding bridges. Always mark visited before pushing neighbours to avoid duplicates.'],
      ],
      keyPoints: [
        'Adjacency list uses O(V + E) space.',
        'BFS finds shortest paths in unweighted graphs using a queue.',
        'Both BFS and DFS run in O(V + E) with a visited set.',
      ],
      quiz: {
        q: 'Which algorithm finds the shortest path from a start node in an unweighted graph?',
        options: ['Depth-first search', 'Breadth-first search', 'Binary search', 'Heap sort'],
        answer: 1,
        explain: 'BFS explores nodes in increasing number of edges from the start, so the first time it reaches a node is along a shortest unweighted path.',
      },
    },
    kn: {
      hook: 'ಗ್ರಾಫ್ ಅತ್ಯಂತ ಪ್ರಾಮಾಣಿಕ ಡೇಟಾ ಸ್ಟ್ರಕ್ಚರ್: ಯಾರು ಯಾರಿಗೆ ಸಂಪರ್ಕದಲ್ಲಿದ್ದಾರೆ ಎಂದಷ್ಟೇ ದಾಖಲಿಸುತ್ತದೆ. ಸಾಮಾಜಿಕ ಜಾಲ, ನಕ್ಷೆ, ಅವಲಂಬನೆ, ಇಂಟರ್ನೆಟ್ — ಎಲ್ಲವೂ ಗ್ರಾಫ್.',
      sections: [
        ['ಅಡ್ಜಸೆನ್ಸಿ ಲಿಸ್ಟ್: ಸಾಮಾನ್ಯ ಆಯ್ಕೆ', 'ಪ್ರತಿ ಅಂಚು u → v ಗೆ `graph[u] = [v1, v2, ...]` ಇಡಿ. ಸ್ಪೇಸ್ O(V + E). ಅಡ್ಜಸೆನ್ಸಿ ಮ್ಯಾಟ್ರಿಕ್ಸ್ O(V²) ಆದರೆ "ಅಂಚು ಇದೆಯೇ?" ಗೆ O(1) — ದಟ್ಟ ಗ್ರಾಫ್‌ಗಳಿಗೆ ಉಪಯುಕ್ತ.'],
        ['BFS: ತೂಕವಿಲ್ಲದ ಗ್ರಾಫ್‌ನಲ್ಲಿ ಕನಿಷ್ಠ ದಾರಿ', 'ಆರಂಭ ನೋಡ್ ಅನ್ನು ಕ್ಯೂಗೆ ಹಾಕಿ, visited ಗುರುತಿಸಿ, ಪದರ ಪದರವಾಗಿ ವಿಸ್ತರಿಸಿ. ಎಲ್ಲಾ ಅಂಚುಗಳ ವೆಚ್ಚ 1 ಆದ್ದರಿಂದ ದೂರ ಏರಿಕೆ ಕ್ರಮದಲ್ಲಿ ನೋಡ್ ತಲುಪುತ್ತವೆ; ಮೊದಲ ಭೇಟಿಯೇ ಕನಿಷ್ಠ ದಾರಿ.'],
        ['DFS: ಘಟಕಗಳು ಮತ್ತು ರಚನೆ', 'ಹಿಂತಿರುಗುವ ಮೊದಲು ಆದಷ್ಟು ಆಳಕ್ಕೆ ಹೋಗಿ — ರಿಕರ್ಶನ್ ಅಥವಾ ಸ್ಪಷ್ಟ ಸ್ಟಾಕ್. ಸಂಪರ್ಕಿತ ಘಟಕ ಎಣಿಕೆ, ಸೈಕಲ್ ಪತ್ತೆ, ಟೋಪೋಲಾಜಿಕಲ್ ಸಾರ್ಟ್, ಬ್ರಿಡ್ಜ್‌ಗಳಿಗೆ DFS ಸೂಕ್ತ. ನಕಲು ತಪ್ಪಿಸಲು ನೆರೆಹೊರೆಯವರನ್ನು push ಮಾಡುವ ಮೊದಲೇ visited ಗುರುತಿಸಿ.'],
      ],
      keyPoints: [
        'ಅಡ್ಜಸೆನ್ಸಿ ಲಿಸ್ಟ್ O(V + E) ಸ್ಪೇಸ್ ಬಳಸುತ್ತದೆ.',
        'BFS ಕ್ಯೂ ಬಳಸಿ ತೂಕವಿಲ್ಲದ ಗ್ರಾಫ್‌ನಲ್ಲಿ ಕನಿಷ್ಠ ದಾರಿ ಕಂಡುಹಿಡಿಯುತ್ತದೆ.',
        'BFS ಮತ್ತು DFS ಎರಡೂ visited ಸೆಟ್‌ನೊಂದಿಗೆ O(V + E).',
      ],
      quiz: {
        q: 'ತೂಕವಿಲ್ಲದ ಗ್ರಾಫ್‌ನಲ್ಲಿ ಆರಂಭ ನೋಡ್‌ನಿಂದ ಕನಿಷ್ಠ ದಾರಿ ಕಂಡುಹಿಡಿಯುವ ಅಲ್ಗಾರಿದಮ್ ಯಾವುದು?',
        options: ['ಡೆಪ್ತ್-ಫಸ್ಟ್ ಸರ್ಚ್', 'ಬ್ರೆಡ್ತ್-ಫಸ್ಟ್ ಸರ್ಚ್', 'ಬೈನರಿ ಸರ್ಚ್', 'ಹೀಪ್ ಸಾರ್ಟ್'],
        answer: 1,
        explain: 'BFS ಆರಂಭದಿಂದ ಅಂಚುಗಳ ಸಂಖ್ಯೆ ಹೆಚ್ಚುತ್ತಿರುವ ಕ್ರಮದಲ್ಲಿ ನೋಡ್‌ಗಳನ್ನು ನೋಡುತ್ತದೆ; ಆದ್ದರಿಂದ ಮೊದಲ ಭೇಟಿಯೇ ಕನಿಷ್ಠ ದಾರಿ.',
      },
    },
  },
  {
    world: 'graph-galaxy',
    slug: 'topological-sort-union-find',
    order: 2,
    title: 'Topological Sort & Union-Find',
    titleKn: 'ಟೋಪೋಲಾಜಿಕಲ್ ಸಾರ್ಟ್ ಮತ್ತು ಯೂನಿಯನ್-ಫೈಂಡ್',
    summary: 'Order dependencies and merge connected sets near-constantly.',
    summaryKn: 'ಅವಲಂಬನೆಗಳನ್ನು ಕ್ರಮಪಡಿಸಿ ಮತ್ತು ಸಂಪರ್ಕಿತ ಸೆಟ್‌ಗಳನ್ನು ಬಹುತೇಕ ಸ್ಥಿರ ಸಮಯದಲ್ಲಿ ಸೇರಿಸಿ.',
    minutes: 15,
    xpReward: 100,
    visual: 'graph',
    complexity: { time: 'Topo O(V + E) · DSU ~O(α(V))', space: 'O(V)' },
    code: {
      language: 'python',
      caption: 'Kahn’s algorithm: repeatedly take a node with no remaining prerequisites.',
      source: `from collections import deque, defaultdict

def can_finish(num_courses, prerequisites):
    graph = defaultdict(list)
    indegree = [0] * num_courses
    for course, pre in prerequisites:
        graph[pre].append(course)
        indegree[course] += 1

    q = deque(i for i in range(num_courses) if indegree[i] == 0)
    taken = 0
    while q:
        node = q.popleft()
        taken += 1
        for nxt in graph[node]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                q.append(nxt)
    return taken == num_courses   # False means a cycle exists

print(can_finish(2, [[1, 0]]))  # True`,
    },
    en: {
      hook: 'Some graphs have a direction: course A must come before B, task X before Y. A topological order is a valid schedule for all such constraints.',
      sections: [
        ['Kahn’s algorithm', 'Compute each node’s indegree (number of prerequisites). Start a queue with every node of indegree 0. Pop a node, append it to the order, and decrement the indegree of its outgoing neighbours; enqueue any that reach 0. If the order contains all nodes, the graph is a DAG. Otherwise a cycle blocks the rest.'],
        ['DFS postorder alternative', 'Run DFS and append each node after exploring all its descendants. Reversing that postorder gives a topological order. Use a three-colour visited array to detect a back edge, which signals a cycle.'],
        ['Union-Find (DSU)', 'DSU maintains disjoint sets under two operations: find(x) returns the representative of x’s set; union(a, b) merges two sets. Path compression flattens trees during find, and union by rank keeps trees shallow, giving near-constant amortised time. Perfect for connectivity and Kruskal’s MST.'],
      ],
      keyPoints: [
        'Kahn’s algorithm produces a topological order by repeatedly removing indegree-0 nodes.',
        'A topological order exists if and only if the directed graph is acyclic.',
        'DSU supports near-O(1) union and connectivity checks with path compression.',
      ],
      quiz: {
        q: 'A directed graph has a valid topological ordering if and only if it is what?',
        options: ['Connected', 'Acyclic (a DAG)', 'Bipartite', 'Complete'],
        answer: 1,
        explain: 'Any directed cycle creates a circular prerequisite (A before B before A), so no linear order can satisfy it. Conversely, every DAG has a topological order.',
      },
    },
    kn: {
      hook: 'ಕೆಲವು ಗ್ರಾಫ್‌ಗಳಿಗೆ ದಿಕ್ಕು ಇರುತ್ತದೆ: ಕೋರ್ಸ್ A ಮೊದಲು B, ಕೆಲಸ X ಮೊದಲು Y. ಟೋಪೋಲಾಜಿಕಲ್ ಕ್ರಮ ಅಂತಹ ಎಲ್ಲಾ ಷರತ್ತುಗಳಿಗೆ ಸರಿಯಾದ ವೇಳಾಪಟ್ಟಿ.',
      sections: [
        ['ಕಾನ್ ಅಲ್ಗಾರಿದಮ್', 'ಪ್ರತಿ ನೋಡ್‌ನ indegree (ಎಷ್ಟು ಪೂರ್ವಾಪೇಕ್ಷೆಗಳು) ಲೆಕ್ಕ ಮಾಡಿ. indegree 0 ಇರುವ ಎಲ್ಲಾ ನೋಡ್‌ಗಳನ್ನು ಕ್ಯೂಗೆ ಹಾಕಿ. ಒಂದನ್ನು pop ಮಾಡಿ ಕ್ರಮಕ್ಕೆ ಸೇರಿಸಿ, ಅದರ ಹೊರಹೋಗುವ ನೆರೆಹೊರೆಯವರ indegree ಕಡಿಮೆ ಮಾಡಿ; 0 ಆದವನ್ನು ಕ್ಯೂಗೆ ಸೇರಿಸಿ. ಕ್ರಮದಲ್ಲಿ ಎಲ್ಲಾ ನೋಡ್‌ಗಳಿದ್ದರೆ ಗ್ರಾಫ್ DAG; ಇಲ್ಲದಿದ್ದರೆ ಸೈಕಲ್ ಉಳಿದವನ್ನು ತಡೆಯುತ್ತದೆ.'],
        ['DFS ಪೋಸ್ಟ್‌ಆರ್ಡರ್ ಪರ್ಯಾಯ', 'DFS ಓಡಿಸಿ, ಎಲ್ಲಾ ವಂಶಜರನ್ನು ನೋಡಿದ ನಂತರ ಪ್ರತಿ ನೋಡ್ ಅನ್ನು ಸೇರಿಸಿ. ಆ ಪೋಸ್ಟ್‌ಆರ್ಡರ್ ಅನ್ನು ಉಲ್ಟಾ ಮಾಡಿದರೆ ಟೋಪೋಲಾಜಿಕಲ್ ಕ್ರಮ. ಮೂರು-ಬಣ್ಣ visited ಇಟ್ಟು back edge ಪತ್ತೆ ಮಾಡಿ — ಅದು ಸೈಕಲ್ ಸೂಚನೆ.'],
        ['ಯೂನಿಯನ್-ಫೈಂಡ್ (DSU)', 'DSU ಎರಡು ಕಾರ್ಯಗಳಿಂದ ಡಿಸ್‌ಜಾಯಿಂಟ್ ಸೆಟ್‌ಗಳನ್ನು ನಿರ್ವಹಿಸುತ್ತದೆ: find(x) x ಇರುವ ಸೆಟ್‌ನ ಪ್ರತಿನಿಧಿ ನೀಡುತ್ತದೆ; union(a, b) ಎರಡು ಸೆಟ್ ಸೇರಿಸುತ್ತದೆ. ಪಾತ್ ಕಂಪ್ರೆಶನ್ ಮರಗಳನ್ನು ಚಪ್ಪಟೆ ಮಾಡುತ್ತದೆ, union by rank ಆಳ ಕಡಿಮೆ ಇಡುತ್ತದೆ — ಬಹುತೇಕ ಸ್ಥಿರ ಸಮಯ. ಸಂಪರ್ಕ ಮತ್ತು ಕ್ರುಸ್ಕಲ್ MST ಗೆ ಸೂಕ್ತ.'],
      ],
      keyPoints: [
        'ಕಾನ್ ಅಲ್ಗಾರಿದಮ್ indegree-0 ನೋಡ್ ತೆಗೆದು ಟೋಪೋಲಾಜಿಕಲ್ ಕ್ರಮ ನೀಡುತ್ತದೆ.',
        'ನಿರ್ದೇಶಿತ ಗ್ರಾಫ್ ಸೈಕಲ್-ರಹಿತ (DAG) ಆಗಿದ್ದರೆ ಮಾತ್ರ ಟೋಪೋಲಾಜಿಕಲ್ ಕ್ರಮ ಇರುತ್ತದೆ.',
        'DSU ಪಾತ್ ಕಂಪ್ರೆಶನ್‌ನಿಂದ ಬಹುತೇಕ O(1) union ಮತ್ತು ಸಂಪರ್ಕ ಪರೀಕ್ಷೆ ನೀಡುತ್ತದೆ.',
      ],
      quiz: {
        q: 'ನಿರ್ದೇಶಿತ ಗ್ರಾಫ್‌ಗೆ ಸರಿಯಾದ ಟೋಪೋಲಾಜಿಕಲ್ ಕ್ರಮ ಇರಲು ಅದು ಯಾವ ಗುಣ ಹೊಂದಿರಬೇಕು?',
        options: ['ಸಂಪರ್ಕಿತ', 'ಸೈಕಲ್-ರಹಿತ (DAG)', 'ಬೈಪಾರ್ಟೈಟ್', 'ಪೂರ್ಣ'],
        answer: 1,
        explain: 'ಯಾವುದೇ ನಿರ್ದೇಶಿತ ಸೈಕಲ್ (A ಮೊದಲು B, B ಮೊದಲು A) ರೇಖೀಯ ಕ್ರಮಕ್ಕೆ ಅಸಾಧ್ಯ. ಆದರೆ ಪ್ರತಿ DAG ಗೆ ಟೋಪೋಲಾಜಿಕಲ್ ಕ್ರಮ ಇರುತ್ತದೆ.',
      },
    },
  },
  {
    world: 'graph-galaxy',
    slug: 'dijkstra-shortest-paths',
    order: 3,
    title: 'Dijkstra & Shortest Paths',
    titleKn: 'ಡೈಕ್ಸ್‌ಟ್ರಾ ಮತ್ತು ಕನಿಷ್ಠ ದಾರಿಗಳು',
    summary: 'Find cheapest paths in weighted graphs with a min-heap.',
    summaryKn: 'ಮಿನ್-ಹೀಪ್ ಬಳಸಿ ತೂಕದ ಗ್ರಾಫ್‌ಗಳಲ್ಲಿ ಅಗ್ಗದ ದಾರಿ ಕಂಡುಹಿಡಿಯಿರಿ.',
    minutes: 15,
    xpReward: 105,
    visual: 'graph',
    complexity: { time: 'O((V + E) log V)', space: 'O(V + E)' },
    code: {
      language: 'python',
      caption: 'Always settle the closest unsettled node; skip stale heap entries.',
      source: `import heapq
from collections import defaultdict

def dijkstra(n, edges, src):
    graph = defaultdict(list)
    for u, v, w in edges:
        graph[u].append((v, w))
        graph[v].append((u, w))
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    heap = [(0, src)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:
            continue                 # stale entry
        for v, w in graph[u]:
            nd = d + w
            if nd < dist[v]:
                dist[v] = nd
                heapq.heappush(heap, (nd, v))
    return dist

print(dijkstra(4, [(0,1,1),(1,2,2),(0,2,5),(2,3,1)], 0))  # [0, 1, 3, 4]`,
    },
    en: {
      hook: 'When roads have different costs, the fewest edges is not the cheapest route. Dijkstra grows a region of known shortest distances from the source.',
      sections: [
        ['Greedy settlement', 'Keep a distance array initialised to infinity, with dist[source] = 0. Repeatedly pick the unsettled node with the smallest tentative distance. Because all edge weights are non-negative, no later path can improve it — so it is final.'],
        ['Relax outgoing edges', 'For each neighbour v with weight w, if dist[u] + w < dist[v], update dist[v] and push (newDist, v) into a min-heap. With a heap, each edge relaxation costs O(log V), giving O((V + E) log V).'],
        ['Why negative weights break it', 'Dijkstra assumes a settled node can never be improved. A negative edge could create a cheaper path to an already-settled node. Use Bellman-Ford for negative edges (O(VE)) and detect negative cycles with it; Floyd-Warshall handles all-pairs in O(V³).'],
      ],
      keyPoints: [
        'Dijkstra settles the closest unsettled node using a min-heap.',
        'Relaxation: if dist[u] + w < dist[v], update v and push it.',
        'Requires non-negative weights; use Bellman-Ford for negative edges.',
      ],
      quiz: {
        q: 'Why does Dijkstra’s algorithm fail when a graph contains negative edge weights?',
        options: ['Heaps cannot store negative numbers', 'A settled node’s distance could later be improved by a negative edge', 'It becomes too fast', 'It only works on trees'],
        answer: 1,
        explain: 'Dijkstra finalises a node once popped, assuming no later path can be shorter. A negative edge can violate that assumption, so the finalised distance may be wrong.',
      },
    },
    kn: {
      hook: 'ರಸ್ತೆಗಳ ವೆಚ್ಚ ಬೇರೆ ಬೇರೆಯಾದಾಗ ಕಡಿಮೆ ಅಂಚುಗಳ ದಾರಿಯೇ ಅಗ್ಗದ ದಾರಿ ಆಗುವುದಿಲ್ಲ. ಡೈಕ್ಸ್‌ಟ್ರಾ ಮೂಲದಿಂದ ಗೊತ್ತಿರುವ ಕನಿಷ್ಠ ದೂರಗಳ ಪ್ರದೇಶವನ್ನು ಬೆಳೆಸುತ್ತದೆ.',
      sections: [
        ['ಉದ್ಗ್ರಾಂತಿ ಸ್ಥಿರೀಕರಣ', 'ದೂರ ಅರೇ ಅನಂತದಿಂದ ಆರಂಭಿಸಿ, dist[source] = 0. ಪ್ರತಿ ಬಾರಿ ಚಿಕ್ಕ ತಾತ್ಕಾಲಿಕ ದೂರ ಇರುವ ಸ್ಥಿರವಾಗದ ನೋಡ್ ಆರಿಸಿ. ಎಲ್ಲಾ ಅಂಚಿನ ತೂಕಗಳು ಋಣೇತರವಾದ್ದರಿಂದ ಮುಂದಿನ ಯಾವ ದಾರಿಯೂ ಅದನ್ನು ಸುಧಾರಿಸಲಾರದು — ಅದು ಅಂತಿಮ.'],
        ['ಹೊರಹೋಗುವ ಅಂಚುಗಳ relaxation', 'ನೆರೆಹೊರೆಯ v ತೂಕ w ಗೆ, dist[u] + w < dist[v] ಆದರೆ dist[v] ಅಪ್‌ಡೇಟ್ ಮಾಡಿ (newDist, v) ಅನ್ನು ಮಿನ್-ಹೀಪ್‌ಗೆ push ಮಾಡಿ. ಹೀಪ್‌ನಿಂದ ಪ್ರತಿ relaxation O(log V) → ಒಟ್ಟು O((V + E) log V).'],
        ['ಋಣ ತೂಕ ಏಕೆ ಮುರಿಯುತ್ತದೆ', 'ಡೈಕ್ಸ್‌ಟ್ರಾ ಸ್ಥಿರವಾದ ನೋಡ್ ಇನ್ನು ಸುಧಾರಿಸಲಾಗದು ಎಂದು ಊಹಿಸುತ್ತದೆ. ಋಣ ಅಂಚು ಈಗಾಗಲೇ ಸ್ಥಿರವಾದ ನೋಡ್‌ಗೆ ಅಗ್ಗದ ದಾರಿ ಸೃಷ್ಟಿಸಬಹುದು. ಋಣ ಅಂಚುಗಳಿಗೆ ಬೆಲ್ಮನ್-ಫೋರ್ಡ್ (O(VE)) ಬಳಸಿ; ಋಣ ಸೈಕಲ್ ಪತ್ತೆ ಮಾಡಬಹುದು. ಎಲ್ಲಾ ಜೋಡಿಗಳಿಗೆ ಫ್ಲಾಯ್ಡ್-ವಾರ್ಶಲ್ O(V³).'],
      ],
      keyPoints: [
        'ಡೈಕ್ಸ್‌ಟ್ರಾ ಮಿನ್-ಹೀಪ್‌ನಿಂದ ಹತ್ತಿರದ ಸ್ಥಿರವಾಗದ ನೋಡ್ ಆರಿಸುತ್ತದೆ.',
        'Relaxation: dist[u] + w < dist[v] ಆದರೆ v ಅಪ್‌ಡೇಟ್ ಮಾಡಿ heap ಗೆ push.',
        'ಋಣೇತರ ತೂಕ ಬೇಕು; ಋಣ ಅಂಚುಗಳಿಗೆ ಬೆಲ್ಮನ್-ಫೋರ್ಡ್.',
      ],
      quiz: {
        q: 'ಋಣ ಅಂಚಿನ ತೂಕಗಳಿದ್ದಾಗ ಡೈಕ್ಸ್‌ಟ್ರಾ ಏಕೆ ವಿಫಲವಾಗುತ್ತದೆ?',
        options: ['ಹೀಪ್ ಋಣ ಸಂಖ್ಯೆ ಇಡಲಾರದು', 'ಸ್ಥಿರವಾದ ನೋಡ್‌ನ ದೂರವನ್ನು ಋಣ ಅಂಚು ನಂತರ ಸುಧಾರಿಸಬಹುದು', 'ಅದು ತುಂಬಾ ವೇಗವಾಗುತ್ತದೆ', 'ಅದು ಮರಗಳಲ್ಲಿ ಮಾತ್ರ ಕೆಲಸ ಮಾಡುತ್ತದೆ'],
        answer: 1,
        explain: 'ಡೈಕ್ಸ್‌ಟ್ರಾ pop ಆದ ನೋಡ್ ಅನ್ನು ಅಂತಿಮ ಎಂದು ಭಾವಿಸುತ್ತದೆ; ಋಣ ಅಂಚು ಆ ಊಹೆ ಮುರಿದು ಅಂತಿಮ ದೂರ ತಪ್ಪಾಗಬಹುದು.',
      },
    },
  },

  // ───────────────────────── 12. DP DIMENSION ─────────────────────────
  {
    world: 'dp-dimension',
    slug: 'memoization-dont-repeat',
    order: 1,
    title: 'Memoization: Don’t Repeat Yourself',
    titleKn: 'ಮೆಮೊೈಜೇಶನ್: ನಿಮ್ಮನ್ನು ಪುನರಾವರ್ತಿಸಬೇಡಿ',
    summary: 'Cache recursive answers and collapse exponential trees into linear work.',
    summaryKn: 'ರಿಕರ್ಸಿವ್ ಉತ್ತರಗಳನ್ನು ಸಂಗ್ರಹಿಸಿ ಎಕ್ಸ್‌ಪೊನೆನ್ಶಿಯಲ್ ಮರವನ್ನು ರೇಖೀಯ ಕೆಲಸಕ್ಕೆ ಇಳಿಸಿ.',
    minutes: 13,
    xpReward: 95,
    visual: 'dp',
    complexity: { time: 'O(n)', space: 'O(n)' },
    code: {
      language: 'python',
      caption: 'The cache turns repeated subproblems into one-time lookups.',
      source: `from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(50))  # 12586269025, computed instantly

# Manual memo
def fib_memo(n, memo={}):
    if n in memo: return memo[n]
    if n < 2: return n
    memo[n] = fib_memo(n - 1, memo) + fib_memo(n - 2, memo)
    return memo[n]`,
    },
    en: {
      hook: 'Dynamic programming is not a new language feature. It is refusing to solve the same subproblem twice.',
      sections: [
        ['Overlapping subproblems', 'Naive fib(5) computes fib(3) twice, fib(2) three times, and so on — O(2ⁿ) calls. Once a subproblem’s answer is known, recomputing it is pure waste. Memoization stores each answer in a table keyed by the subproblem’s arguments.'],
        ['Top-down is recursion + cache', 'Keep the natural recursive solution, add a lookup at the start and a store before returning. The first call for each distinct state does real work; every repeat is O(1). Fib becomes O(n) time and O(n) space.'],
        ['When memoization applies', 'Two conditions: (1) the problem has optimal substructure — the answer is built from answers to smaller subproblems; (2) those subproblems overlap. If subproblems never repeat, caching adds overhead without benefit.'],
      ],
      keyPoints: [
        'DP = optimal substructure + overlapping subproblems.',
        'Memoization = recursion + a cache keyed by state.',
        'Naive Fibonacci is O(2ⁿ); memoized Fibonacci is O(n).',
      ],
      quiz: {
        q: 'What is the time complexity of computing the n-th Fibonacci number with memoization?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(2ⁿ)'],
        answer: 2,
        explain: 'There are only n distinct states (0…n), and each is computed once and cached, so the total work is O(n).',
      },
    },
    kn: {
      hook: 'ಡೈನಾಮಿಕ್ ಪ್ರೋಗ್ರಾಮಿಂಗ್ ಹೊಸ ಭಾಷಾ ವೈಶಿಷ್ಟ್ಯವಲ್ಲ. ಅದೇ ಉಪಸಮಸ್ಯೆಯನ್ನು ಎರಡು ಬಾರಿ ಪರಿಹರಿಸದಿರುವುದಷ್ಟೇ.',
      sections: [
        ['ಅತಿವ್ಯಾಪ್ತ ಉಪಸಮಸ್ಯೆಗಳು', 'ಸಾಮಾನ್ಯ fib(5) fib(3) ಎರಡು ಬಾರಿ, fib(2) ಮೂರು ಬಾರಿ ಲೆಕ್ಕ ಮಾಡುತ್ತದೆ — O(2ⁿ) ಕಾಲ್‌ಗಳು. ಉಪಸಮಸ್ಯೆಯ ಉತ್ತರ ಗೊತ್ತಾದ ಮೇಲೆ ಮತ್ತೆ ಲೆಕ್ಕ ಮಾಡುವುದು ವ್ಯರ್ಥ. ಮೆಮೊೈಜೇಶನ್ ಪ್ರತಿ ಉತ್ತರವನ್ನು ಆರ್ಗ್ಯುಮೆಂಟ್‌ಗಳ ಕೀಲಿಯಿಂದ ಟೇಬಲ್‌ನಲ್ಲಿ ಇಡುತ್ತದೆ.'],
        ['ಟಾಪ್-ಡೌನ್ = ರಿಕರ್ಶನ್ + ಕ್ಯಾಶ್', 'ಸಹಜ ರಿಕರ್ಸಿವ್ ಪರಿಹಾರ ಇಟ್ಟುಕೊಂಡು ಆರಂಭದಲ್ಲಿ lookup ಮತ್ತು return ಮೊದಲು store ಸೇರಿಸಿ. ಪ್ರತಿ ವಿಭಿನ್ನ ಸ್ಥಿತಿಗೆ ಮೊದಲ ಕಾಲ್ ನಿಜ ಕೆಲಸ; ಉಳಿದವು O(1). ಫಿಬೊನಾಚಿ O(n) ಸಮಯ, O(n) ಸ್ಪೇಸ್.'],
        ['ಮೆಮೊೈಜೇಶನ್ ಯಾವಾಗ ಅನ್ವಯ', 'ಎರಡು ಷರತ್ತು: (1) ಸಮಸ್ಯೆಗೆ ಆಪ್ಟಿಮಲ್ ಸಬ್‌ಸ್ಟ್ರಕ್ಚರ್ — ಉತ್ತರ ಚಿಕ್ಕ ಉಪಸಮಸ್ಯೆಗಳ ಉತ್ತರಗಳಿಂದ ರೂಪುಗೊಳ್ಳುತ್ತದೆ; (2) ಆ ಉಪಸಮಸ್ಯೆಗಳು ಪುನರಾವರ್ತಿಯಾಗುತ್ತವೆ. ಪುನರಾವರ್ತನೆ ಇಲ್ಲದಿದ್ದರೆ ಕ್ಯಾಶ್ ಹೆಚ್ಚುವರಿ ಭಾರ ಅಷ್ಟೇ.'],
      ],
      keyPoints: [
        'DP = ಆಪ್ಟಿಮಲ್ ಸಬ್‌ಸ್ಟ್ರಕ್ಚರ್ + ಅತಿವ್ಯಾಪ್ತ ಉಪಸಮಸ್ಯೆಗಳು.',
        'ಮೆಮೊೈಜೇಶನ್ = ರಿಕರ್ಶನ್ + ಸ್ಥಿತಿ-ಕೀಲಿಯ ಕ್ಯಾಶ್.',
        'ಸಾಮಾನ್ಯ ಫಿಬೊನಾಚಿ O(2ⁿ); ಮೆಮೊ ಫಿಬೊನಾಚಿ O(n).',
      ],
      quiz: {
        q: 'ಮೆಮೊೈಜೇಶನ್ ಬಳಸಿ n-ನೇ ಫಿಬೊನಾಚಿ ಸಂಖ್ಯೆ ಲೆಕ್ಕ ಮಾಡುವ ಸಮಯ ಸಂಕೀರ್ಣತೆ?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(2ⁿ)'],
        answer: 2,
        explain: '0…n ಎಂಬ n ವಿಭಿನ್ನ ಸ್ಥಿತಿಗಳಷ್ಟೇ ಇವೆ; ಪ್ರತಿಯೊಂದೂ ಒಮ್ಮೆ ಲೆಕ್ಕವಾಗಿ ಕ್ಯಾಶ್ ಆಗುತ್ತದೆ — ಒಟ್ಟು O(n).',
      },
    },
  },
  {
    world: 'dp-dimension',
    slug: 'one-dimensional-dp',
    order: 2,
    title: '1D DP: Climb & Rob',
    titleKn: '1D DP: ಏರಿ ಮತ್ತು ದೋಚಿ',
    summary: 'Write a recurrence, set base cases, and roll the array.',
    summaryKn: 'ಪುನರಾವರ್ತನೆ ಬರೆಯಿರಿ, ಮೂಲ ಪ್ರಕರಣ ಇಡಿ, ಮತ್ತು ಅರೇ ಉರುಳಿಸಿ.',
    minutes: 14,
    xpReward: 100,
    visual: 'dp',
    complexity: { time: 'O(n)', space: 'O(1) with rolling variables' },
    code: {
      language: 'python',
      caption: 'At house i: rob it (plus best up to i−2) or skip it.',
      source: `def rob(nums):
    prev2, prev1 = 0, 0          # best up to i-2, i-1
    for x in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1

def climb_stairs(n):
    a, b = 1, 1                  # ways(0), ways(1)
    for _ in range(n):
        a, b = b, a + b
    return a

print(rob([2, 7, 9, 3, 1]))    # 12  (2 + 9 + 1)
print(climb_stairs(5))          # 8`,
    },
    en: {
      hook: 'Every DP solution starts with one sentence: “the answer for state i depends on the answers for smaller states.”',
      sections: [
        ['Define the state precisely', 'For House Robber, let dp[i] be the maximum loot from houses 0…i. For Climbing Stairs, let dp[i] be the number of ways to reach step i. A precise state definition is half the solution.'],
        ['Write the transition and bases', 'House Robber: either skip house i (dp[i−1]) or rob it (nums[i] + dp[i−2]). So dp[i] = max(dp[i−1], nums[i] + dp[i−2]). Bases: dp[0] = nums[0], dp[1] = max(nums[0], nums[1]). Climbing Stairs: dp[i] = dp[i−1] + dp[i−2], dp[0] = dp[1] = 1.'],
        ['Roll the state', 'Since dp[i] only needs the previous two values, keep two variables instead of an array. Time stays O(n), extra space drops to O(1). Always compute a few small cases by hand to verify the recurrence before coding.'],
      ],
      keyPoints: [
        'Define dp[i] in one precise sentence.',
        'Transition + base cases completely determine the algorithm.',
        'Rolling two variables reduces 1D DP space to O(1).',
      ],
      quiz: {
        q: 'In House Robber (cannot rob two adjacent houses), which recurrence is correct?',
        options: ['dp[i] = dp[i−1] + nums[i]', 'dp[i] = max(dp[i−1], nums[i] + dp[i−2])', 'dp[i] = max(nums[i], dp[i−2])', 'dp[i] = nums[i] + dp[i−1] + dp[i−2]'],
        answer: 1,
        explain: 'For house i you either skip it and keep dp[i−1], or rob it and add nums[i] to the best up to i−2. Take the better of the two.',
      },
    },
    kn: {
      hook: 'ಪ್ರತಿ DP ಪರಿಹಾರವೂ ಒಂದೇ ವಾಕ್ಯದಿಂದ ಆರಂಭ: "ಸ್ಥಿತಿ i ಯ ಉತ್ತರ ಚಿಕ್ಕ ಸ್ಥಿತಿಗಳ ಉತ್ತರಗಳ ಮೇಲೆ ಅವಲಂಬಿತ."',
      sections: [
        ['ಸ್ಥಿತಿಯನ್ನು ನಿಖರವಾಗಿ ವ್ಯಾಖ್ಯಾನಿಸಿ', 'House Robber ನಲ್ಲಿ dp[i] = ಮನೆ 0…i ಯಿಂದ ಗರಿಷ್ಠ ದೋಚಿಕೆ. Climbing Stairs ನಲ್ಲಿ dp[i] = ಹೆಜ್ಜೆ i ತಲುಪುವ ದಾರಿಗಳ ಸಂಖ್ಯೆ. ನಿಖರ ಸ್ಥಿತಿ ವ್ಯಾಖ್ಯಾನ ಅರ್ಧ ಪರಿಹಾರ.'],
        ['ಪರಿವರ್ತನೆ ಮತ್ತು ಮೂಲ ಪ್ರಕರಣ ಬರೆಯಿರಿ', 'House Robber: ಮನೆ i ಬಿಡಿ (dp[i−1]) ಅಥವಾ ದೋಚಿ (nums[i] + dp[i−2]). ಆದ್ದರಿಂದ dp[i] = max(dp[i−1], nums[i] + dp[i−2]). ಮೂಲ: dp[0] = nums[0], dp[1] = max(nums[0], nums[1]). Climbing Stairs: dp[i] = dp[i−1] + dp[i−2], dp[0] = dp[1] = 1.'],
        ['ಸ್ಥಿತಿ ಉರುಳಿಸಿ', 'dp[i] ಗೆ ಹಿಂದಿನ ಎರಡು ಮೌಲ್ಯಗಳಷ್ಟೇ ಬೇಕಾದ್ದರಿಂದ ಅರೇ ಬದಲು ಎರಡು ವೇರಿಯೇಬಲ್ ಇಡಿ. ಸಮಯ O(n), ಹೆಚ್ಚುವರಿ ಸ್ಪೇಸ್ O(1). ಕೋಡ್ ಮೊದಲು ಕೆಲವು ಸಣ್ಣ ಉದಾಹರಣೆಗಳನ್ನು ಕೈಯಿಂದ ಲೆಕ್ಕ ಮಾಡಿ.'],
      ],
      keyPoints: [
        'dp[i] ಅನ್ನು ಒಂದೇ ನಿಖರ ವಾಕ್ಯದಲ್ಲಿ ವ್ಯಾಖ್ಯಾನಿಸಿ.',
        'ಪರಿವರ್ತನೆ + ಮೂಲ ಪ್ರಕರಣ ಸಂಪೂರ್ಣ ಅಲ್ಗಾರಿದಮ್ ನಿರ್ಧರಿಸುತ್ತವೆ.',
        'ಎರಡು ವೇರಿಯೇಬಲ್ ಉರುಳಿಸಿದರೆ 1D DP ಸ್ಪೇಸ್ O(1).',
      ],
      quiz: {
        q: 'House Robber ನಲ್ಲಿ (ಪಕ್ಕದ ಎರಡು ಮನೆ ದೋಚುವಂತಿಲ್ಲ) ಸರಿಯಾದ ಪುನರಾವರ್ತನೆ ಯಾವುದು?',
        options: ['dp[i] = dp[i−1] + nums[i]', 'dp[i] = max(dp[i−1], nums[i] + dp[i−2])', 'dp[i] = max(nums[i], dp[i−2])', 'dp[i] = nums[i] + dp[i−1] + dp[i−2]'],
        answer: 1,
        explain: 'ಮನೆ i ಬಿಟ್ಟರೆ dp[i−1], ದೋಚಿದರೆ nums[i] + dp[i−2]. ಎರಡರಲ್ಲಿ ದೊಡ್ಡದನ್ನು ಆರಿಸಿ.',
      },
    },
  },
  {
    world: 'dp-dimension',
    slug: 'two-dimensional-dp-knapsack',
    order: 3,
    title: '2D DP: Grids & Knapsack',
    titleKn: '2D DP: ಗ್ರಿಡ್ ಮತ್ತು ನ್ಯಾಪ್‌ಸ್ಯಾಕ್',
    summary: 'Fill a table from top-left to bottom-right, or capacity by capacity.',
    summaryKn: 'ಮೇಲಿನ-ಎಡದಿಂದ ಕೆಳಗಿನ-ಬಲಕ್ಕೆ ಅಥವಾ ಸಾಮರ್ಥ್ಯದಿಂದ ಸಾಮರ್ಥ್ಯಕ್ಕೆ ಟೇಬಲ್ ತುಂಬಿ.',
    minutes: 15,
    xpReward: 105,
    visual: 'dp',
    complexity: { time: 'O(m·n)', space: 'O(n) rolling row' },
    code: {
      language: 'python',
      caption: 'Unique Paths: ways to a cell = ways from above + ways from left.',
      source: `def unique_paths(m, n):
    dp = [1] * n
    for _ in range(1, m):
        for j in range(1, n):
            dp[j] += dp[j - 1]
    return dp[-1]

def knapsack(weights, values, capacity):
    dp = [0] * (capacity + 1)
    for w, v in zip(weights, values):
        for c in range(capacity, w - 1, -1):   # descending: use item once
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[capacity]

print(unique_paths(3, 7))                 # 28
print(knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7))  # 9`,
    },
    en: {
      hook: 'A 2D DP table is a map of answers. Each cell asks a small question whose answer is already written in its neighbours.',
      sections: [
        ['Grid paths', 'Let dp[r][c] be the number of paths to cell (r, c) moving only right or down. You arrive either from above or from the left: dp[r][c] = dp[r−1][c] + dp[r][c−1]. First row and column are 1 because there is only one straight path.'],
        ['0/1 Knapsack', 'Process items one by one. For each item, update capacities from high to low: dp[c] = max(dp[c], dp[c−w] + v). Descending order ensures each item is used at most once, because dp[c−w] still belongs to the previous item’s row.'],
        ['Space optimisation and variants', 'Many 2D tables only need the previous row, so you can roll to 1D. Unbounded knapsack (coin change) iterates capacity ascending, allowing reuse. LCS and edit distance use the same idea over two strings: match → diagonal + 1, mismatch → best of top/left.'],
      ],
      keyPoints: [
        'Grid DP: cell = top + left; initialise first row/column.',
        '0/1 knapsack iterates capacity descending so each item is used once.',
        'Unbounded knapsack iterates capacity ascending to allow reuse.',
      ],
      quiz: {
        q: 'In 0/1 knapsack with a 1D dp array, why must capacity be iterated in descending order?',
        options: ['To make it faster', 'So each item is used at most once', 'Because weights are negative', 'To sort the items'],
        answer: 1,
        explain: 'Descending order means dp[c−w] still holds the value from before the current item was considered, so the item cannot be picked twice.',
      },
    },
    kn: {
      hook: '2D DP ಟೇಬಲ್ ಉತ್ತರಗಳ ನಕ್ಷೆ. ಪ್ರತಿ ಸೆಲ್ ಸಣ್ಣ ಪ್ರಶ್ನೆ ಕೇಳುತ್ತದೆ; ಅದರ ಉತ್ತರ ನೆರೆಹೊರೆಯ ಸೆಲ್‌ಗಳಲ್ಲಿ ಈಗಾಗಲೇ ಬರೆದಿದೆ.',
      sections: [
        ['ಗ್ರಿಡ್ ದಾರಿಗಳು', 'dp[r][c] = ಬಲ ಅಥವಾ ಕೆಳಗೆ ಮಾತ್ರ ಚಲಿಸಿ (r, c) ತಲುಪುವ ದಾರಿಗಳ ಸಂಖ್ಯೆ. ಮೇಲಿನಿಂದ ಅಥವಾ ಎಡದಿಂದ ಬರುತ್ತೀರಿ: dp[r][c] = dp[r−1][c] + dp[r][c−1]. ಮೊದಲ ಸಾಲು ಮತ್ತು ಕಾಲಮ್ 1 — ನೇರ ದಾರಿ ಒಂದೇ.'],
        ['0/1 ನ್ಯಾಪ್‌ಸ್ಯಾಕ್', 'ವಸ್ತುಗಳನ್ನು ಒಂದೊಂದಾಗಿ ನೋಡಿ. ಪ್ರತಿ ವಸ್ತುವಿಗೆ ಸಾಮರ್ಥ್ಯಗಳನ್ನು ದೊಡ್ಡದಿಂದ ಚಿಕ್ಕಕ್ಕೆ ಅಪ್‌ಡೇಟ್: dp[c] = max(dp[c], dp[c−w] + v). ಇಳಿಕೆ ಕ್ರಮವು ಪ್ರತಿ ವಸ್ತು ಹೆಚ್ಚೆಂದರೆ ಒಮ್ಮೆ ಬಳಕೆಯಾಗುವುದನ್ನು ಖಾತರಿಪಡಿಸುತ್ತದೆ; dp[c−w] ಇನ್ನೂ ಹಿಂದಿನ ವಸ್ತುವಿನ ಸಾಲಿನದ್ದೇ.'],
        ['ಸ್ಪೇಸ್ ಆಪ್ಟಿಮೈಜೇಶನ್ ಮತ್ತು ರೂಪಾಂತರ', 'ಅನೇಕ 2D ಟೇಬಲ್‌ಗಳಿಗೆ ಹಿಂದಿನ ಸಾಲು ಮಾತ್ರ ಬೇಕು — 1D ಗೆ ಉರುಳಿಸಬಹುದು. ಅನ್‌ಬೌಂಡೆಡ್ ನ್ಯಾಪ್‌ಸ್ಯಾಕ್ (ನಾಣ್ಯ ಬದಲಾವಣೆ) ಸಾಮರ್ಥ್ಯವನ್ನು ಏರಿಕೆ ಕ್ರಮದಲ್ಲಿ ಸುತ್ತುತ್ತದೆ; ಮರುಬಳಕೆ ಸಾಧ್ಯ. LCS ಮತ್ತು edit distance ಎರಡು ಸ್ಟ್ರಿಂಗ್‌ಗಳ ಮೇಲೆ ಅದೇ ಕಲ್ಪನೆ: ಹೊಂದಿಕೆ → ಕರ್ಣ + 1, ಇಲ್ಲ → ಮೇಲಿನ/ಎಡದ ಗರಿಷ್ಠ.'],
      ],
      keyPoints: [
        'ಗ್ರಿಡ್ DP: ಸೆಲ್ = ಮೇಲಿನ + ಎಡ; ಮೊದಲ ಸಾಲು/ಕಾಲಮ್ ಆರಂಭಿಸಿ.',
        '0/1 ನ್ಯಾಪ್‌ಸ್ಯಾಕ್ ಸಾಮರ್ಥ್ಯ ಇಳಿಕೆ ಕ್ರಮದಲ್ಲಿ — ಪ್ರತಿ ವಸ್ತು ಒಮ್ಮೆ.',
        'ಅನ್‌ಬೌಂಡೆಡ್ ನ್ಯಾಪ್‌ಸ್ಯಾಕ್ ಏರಿಕೆ ಕ್ರಮದಲ್ಲಿ — ಮರುಬಳಕೆ ಸಾಧ್ಯ.',
      ],
      quiz: {
        q: '1D dp ಅರೇ ಇರುವ 0/1 ನ್ಯಾಪ್‌ಸ್ಯಾಕ್‌ನಲ್ಲಿ ಸಾಮರ್ಥ್ಯವನ್ನು ಇಳಿಕೆ ಕ್ರಮದಲ್ಲಿ ಏಕೆ ಸುತ್ತಬೇಕು?',
        options: ['ವೇಗವಾಗಲು', 'ಪ್ರತಿ ವಸ್ತು ಹೆಚ್ಚೆಂದರೆ ಒಮ್ಮೆ ಬಳಕೆಯಾಗಲು', 'ತೂಕಗಳು ಋಣವಾಗಿರುವುದರಿಂದ', 'ವಸ್ತುಗಳನ್ನು ಸಾರ್ಟ್ ಮಾಡಲು'],
        answer: 1,
        explain: 'ಇಳಿಕೆ ಕ್ರಮದಲ್ಲಿ dp[c−w] ಇನ್ನೂ ಪ್ರಸ್ತುತ ವಸ್ತುವಿಗೆ ಮೊದಲಿನ ಮೌಲ್ಯವನ್ನೇ ಹೊಂದಿದೆ; ಆದ್ದರಿಂದ ಅದೇ ವಸ್ತು ಎರಡು ಬಾರಿ ಆಯ್ಕೆಯಾಗಲಾರದು.',
      },
    },
  },

  // ───────────────────────── 13. GREEDY EMPIRE ─────────────────────────
  {
    world: 'greedy-empire',
    slug: 'greedy-choice',
    order: 1,
    title: 'Greedy Choice: Local Best',
    titleKn: 'ಉದ್ಗ್ರಾಂತಿ ಆಯ್ಕೆ: ಸ್ಥಳೀಯ ಶ್ರೇಷ್ಠ',
    summary: 'Commit to the best-looking move now — when you can prove it is safe.',
    summaryKn: 'ಈಗ ಅತ್ಯುತ್ತಮ ಕಾಣುವ ನಡೆ ಹಾಕಿ — ಅದು ಸುರಕ್ಷಿತ ಎಂದು ಸಾಧಿಸಬಲ್ಲಾಗ.',
    minutes: 12,
    xpReward: 90,
    visual: 'greedy',
    complexity: { time: 'O(n log n) due to sorting', space: 'O(1) extra' },
    code: {
      language: 'python',
      caption: 'Interval scheduling: earliest finishing activity leaves the most room.',
      source: `def max_activities(intervals):
    intervals.sort(key=lambda x: x[1])   # sort by end time
    count, last_end = 0, float("-inf")
    for start, end in intervals:
        if start >= last_end:
            count += 1
            last_end = end
    return count

print(max_activities([(1, 3), (2, 4), (3, 5), (0, 6), (5, 7), (8, 9)]))  # 4`,
    },
    en: {
      hook: 'Greedy algorithms are optimistic: make the choice that looks best right now and never look back. Sometimes that is provably optimal; sometimes it is a trap.',
      sections: [
        ['The greedy blueprint', 'Sort or preprocess the input, then scan once making a locally optimal choice. Interval scheduling sorts by end time and picks every interval that starts after the last chosen end. Each choice leaves the maximum possible room for the future.'],
        ['Proof by exchange argument', 'To prove greedy is optimal, take any optimal solution and show you can replace its first choice with the greedy choice without making the solution worse. Then induction handles the rest. If such an exchange is impossible, greedy may be wrong.'],
        ['Greedy vs DP', 'Greedy commits to one choice and forgets alternatives; DP keeps all relevant states. Greedy is faster (often O(n log n)) but needs a proof. When you cannot justify the local choice, that is your cue to switch to DP.'],
      ],
      keyPoints: [
        'Greedy makes one locally optimal choice per step and never revisits it.',
        'Interval scheduling: sort by end time, take non-overlapping intervals.',
        'An exchange argument is how you prove a greedy choice is safe.',
      ],
      quiz: {
        q: 'For the activity-selection problem (maximum number of non-overlapping intervals), which greedy sorting key is optimal?',
        options: ['Sort by start time', 'Sort by interval length', 'Sort by earliest finish time', 'Sort by latest start time'],
        answer: 2,
        explain: 'Choosing the activity that finishes earliest leaves the most remaining time for future activities, which an exchange argument proves optimal.',
      },
    },
    kn: {
      hook: 'ಉದ್ಗ್ರಾಂತಿ ಅಲ್ಗಾರಿದಮ್ ಆಶಾವಾದಿ: ಈಗ ಅತ್ಯುತ್ತಮ ಕಾಣುವ ಆಯ್ಕೆ ಮಾಡಿ, ಹಿಂತಿರುಗಿ ನೋಡಬೇಡಿ. ಕೆಲವೊಮ್ಮೆ ಅದು ಸಾಧಿಸಬಹುದಾದಂತೆ ಶ್ರೇಷ್ಠ; ಕೆಲವೊಮ್ಮೆ ಬಲೆ.',
      sections: [
        ['ಉದ್ಗ್ರಾಂತಿ ಮಾದರಿ', 'ಇನ್‌ಪುಟ್ ಸಾರ್ಟ್ ಅಥವಾ ಸಿದ್ಧಪಡಿಸಿ, ನಂತರ ಒಂದೇ ಸುತ್ತಿನಲ್ಲಿ ಸ್ಥಳೀಯ ಶ್ರೇಷ್ಠ ಆಯ್ಕೆ ಮಾಡಿ. Interval scheduling ಅಂತ್ಯ ಸಮಯದಿಂದ ಸಾರ್ಟ್ ಮಾಡಿ, ಕೊನೆಯ ಆಯ್ಕೆಯ ಅಂತ್ಯದ ನಂತರ ಆರಂಭವಾಗುವ ಪ್ರತಿ ಇಂಟರ್ವಲ್ ಆರಿಸುತ್ತದೆ. ಪ್ರತಿ ಆಯ್ಕೆ ಭವಿಷ್ಯಕ್ಕೆ ಗರಿಷ್ಠ ಜಾಗ ಬಿಡುತ್ತದೆ.'],
        ['ವಿನಿಮಯ ವಾದದಿಂದ ಸಾಧನೆ', 'ಉದ್ಗ್ರಾಂತಿ ಶ್ರೇಷ್ಠ ಎಂದು ಸಾಧಿಸಲು, ಯಾವುದೇ ಶ್ರೇಷ್ಠ ಪರಿಹಾರ ತೆಗೆದುಕೊಂಡು ಅದರ ಮೊದಲ ಆಯ್ಕೆಯನ್ನು ಉದ್ಗ್ರಾಂತಿ ಆಯ್ಕೆಯಿಂದ ಬದಲಿಸಿ ಪರಿಹಾರ ಕೆಟ್ಟದಾಗದಂತೆ ತೋರಿಸಿ. ನಂತರ ಇಂಡಕ್ಷನ್ ಉಳಿದದ್ದನ್ನು ನಿಭಾಯಿಸುತ್ತದೆ. ಅಂತಹ ವಿನಿಮಯ ಅಸಾಧ್ಯವಾದರೆ ಉದ್ಗ್ರಾಂತಿ ತಪ್ಪಾಗಿರಬಹುದು.'],
        ['ಉದ್ಗ್ರಾಂತಿ vs DP', 'ಉದ್ಗ್ರಾಂತಿ ಒಂದು ಆಯ್ಕೆಗೆ ಬದ್ಧವಾಗಿ ಪರ್ಯಾಯಗಳನ್ನು ಮರೆಯುತ್ತದೆ; DP ಎಲ್ಲಾ ಸಂಬಂಧಿತ ಸ್ಥಿತಿಗಳನ್ನು ಇಟ್ಟುಕೊಳ್ಳುತ್ತದೆ. ಉದ್ಗ್ರಾಂತಿ ವೇಗ (ಸಾಮಾನ್ಯವಾಗಿ O(n log n)) ಆದರೆ ಸಾಧನೆ ಬೇಕು. ಸ್ಥಳೀಯ ಆಯ್ಕೆ ಸಮರ್ಥಿಸಲಾಗದಿದ್ದರೆ DP ಗೆ ಬದಲಾಯಿಸಿ.'],
      ],
      keyPoints: [
        'ಉದ್ಗ್ರಾಂತಿ ಪ್ರತಿ ಹೆಜ್ಜೆಗೆ ಒಂದು ಸ್ಥಳೀಯ ಶ್ರೇಷ್ಠ ಆಯ್ಕೆ ಮಾಡಿ ಹಿಂತಿರುಗುವುದಿಲ್ಲ.',
        'Interval scheduling: ಅಂತ್ಯ ಸಮಯದಿಂದ ಸಾರ್ಟ್, ಅತಿಕ್ರಮವಿಲ್ಲದ ಇಂಟರ್ವಲ್ ಆರಿಸಿ.',
        'ವಿನಿಮಯ ವಾದದಿಂದ ಉದ್ಗ್ರಾಂತಿ ಆಯ್ಕೆ ಸುರಕ್ಷಿತ ಎಂದು ಸಾಧಿಸಿ.',
      ],
      quiz: {
        q: 'Activity-selection ಸಮಸ್ಯೆಗೆ (ಗರಿಷ್ಠ ಅತಿಕ್ರಮವಿಲ್ಲದ ಇಂಟರ್ವಲ್‌ಗಳು) ಯಾವ ಉದ್ಗ್ರಾಂತಿ ಸಾರ್ಟಿಂಗ್ ಕೀಲಿ ಸೂಕ್ತ?',
        options: ['ಆರಂಭ ಸಮಯದಿಂದ ಸಾರ್ಟ್', 'ಇಂಟರ್ವಲ್ ಉದ್ದದಿಂದ ಸಾರ್ಟ್', 'ಅತಿ ಬೇಗ ಮುಗಿಯುವ ಸಮಯದಿಂದ ಸಾರ್ಟ್', 'ಅತಿ ತಡ ಆರಂಭದಿಂದ ಸಾರ್ಟ್'],
        answer: 2,
        explain: 'ಅತಿ ಬೇಗ ಮುಗಿಯುವ ಚಟುವಟಿಕೆ ಆರಿಸಿದರೆ ಭವಿಷ್ಯಕ್ಕೆ ಹೆಚ್ಚು ಸಮಯ ಉಳಿಯುತ್ತದೆ; ವಿನಿಮಯ ವಾದ ಇದನ್ನು ಸಾಧಿಸುತ್ತದೆ.',
      },
    },
  },
  {
    world: 'greedy-empire',
    slug: 'interval-scheduling-jump-game',
    order: 2,
    title: 'Interval Scheduling & Jump Game',
    titleKn: 'ಇಂಟರ್ವಲ್ ಶೆಡ್ಯೂಲಿಂಗ್ ಮತ್ತು ಜಂಪ್ ಗೇಮ್',
    summary: 'Track the farthest you can reach and expand it layer by layer.',
    summaryKn: 'ತಲುಪಬಹುದಾದ ದೂರವನ್ನು ಗಮನಿಸಿ ಮತ್ತು ಪದರ ಪದರವಾಗಿ ವಿಸ್ತರಿಸಿ.',
    minutes: 13,
    xpReward: 95,
    visual: 'greedy',
    complexity: { time: 'O(n)', space: 'O(1)' },
    code: {
      language: 'python',
      caption: 'Jump Game II: BFS layers without a queue — expand the current range.',
      source: `def jump(nums):
    jumps = 0
    current_end = 0
    farthest = 0
    for i in range(len(nums) - 1):
        farthest = max(farthest, i + nums[i])
        if i == current_end:
            jumps += 1
            current_end = farthest
    return jumps

print(jump([2, 3, 1, 1, 4]))  # 2  (0 → 1 → 4)
print(jump([2, 3, 0, 1, 4]))  # 2`,
    },
    en: {
      hook: 'When a problem asks for the minimum number of jumps, think in layers: which indices can I reach in one jump? In two? In three?',
      sections: [
        ['Intervals sorted by end', 'To schedule the most non-overlapping meetings, sort by end time and greedily accept a meeting if it starts after the last accepted end. A shorter meeting that ends earlier is always at least as good as one that ends later.'],
        ['Jump Game I: reachability', 'Scan left to right maintaining the farthest index reachable. If the current index is beyond that reach, you are stuck. If the farthest reaches the last index, return True.'],
        ['Jump Game II: minimum jumps', 'Treat the array as a BFS graph: from the current layer [start, currentEnd], compute the farthest index any node can reach. That becomes the end of the next layer, and jumps increases by one. Each index is scanned once: O(n) time, O(1) space.'],
      ],
      keyPoints: [
        'Sort intervals by end time for maximum non-overlapping selection.',
        'Jump Game: maintain the farthest reachable index.',
        'Jump Game II counts BFS layers with two boundary pointers in O(n).',
      ],
      quiz: {
        q: 'In Jump Game II, what does `farthest` represent during the scan?',
        options: ['The largest value in the array', 'The farthest index reachable from any index in the current jump layer', 'The number of jumps taken', 'The previous index'],
        answer: 1,
        explain: 'For every index in the current layer, i + nums[i] is a reachable index. The maximum of these is the right boundary of the next layer.',
      },
    },
    kn: {
      hook: 'ಕನಿಷ್ಠ ಎಷ್ಟು ಜಂಪ್ ಬೇಕು ಎಂದು ಕೇಳಿದಾಗ ಪದರಗಳಲ್ಲಿ ಯೋಚಿಸಿ: ಒಂದು ಜಂಪ್‌ನಲ್ಲಿ ಯಾವ ಇಂಡೆಕ್ಸ್ ತಲುಪಬಹುದು? ಎರಡರಲ್ಲಿ? ಮೂರರಲ್ಲಿ?',
      sections: [
        ['ಅಂತ್ಯದಿಂದ ಸಾರ್ಟ್ ಆದ ಇಂಟರ್ವಲ್', 'ಗರಿಷ್ಠ ಅತಿಕ್ರಮವಿಲ್ಲದ ಸಭೆಗಳನ್ನು ಯೋಜಿಸಲು ಅಂತ್ಯ ಸಮಯದಿಂದ ಸಾರ್ಟ್ ಮಾಡಿ, ಕೊನೆಯ ಸ್ವೀಕೃತ ಅಂತ್ಯದ ನಂತರ ಆರಂಭವಾದರೆ ಆ ಸಭೆ ಸ್ವೀಕರಿಸಿ. ಬೇಗ ಮುಗಿಯುವ ಚಿಕ್ಕ ಸಭೆ ತಡ ಮುಗಿಯುವ ಸಭೆಗಿಂತ ಯಾವಾಗಲೂ ಕಡಿಮೆಯಿಲ್ಲ.'],
        ['ಜಂಪ್ ಗೇಮ್ I: ತಲುಪುವಿಕೆ', 'ಎಡದಿಂದ ಬಲಕ್ಕೆ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ತಲುಪಬಹುದಾದ ಗರಿಷ್ಠ ಇಂಡೆಕ್ಸ್ ಇಟ್ಟುಕೊಳ್ಳಿ. ಪ್ರಸ್ತುತ ಇಂಡೆಕ್ಸ್ ಆ ಮಿತಿಯ ಆಚೆಗಿದ್ದರೆ ಸಿಕ್ಕಿಹಾಕಿಕೊಂಡಿದ್ದೀರಿ. ಗರಿಷ್ಠ ತಲುಪುವಿಕೆ ಕೊನೆಯ ಇಂಡೆಕ್ಸ್ ತಲುಪಿದರೆ True.'],
        ['ಜಂಪ್ ಗೇಮ್ II: ಕನಿಷ್ಠ ಜಂಪ್', 'ಅರೇಯನ್ನು BFS ಗ್ರಾಫ್ ಎಂದು ನೋಡಿ: ಪ್ರಸ್ತುತ ಪದರ [start, currentEnd] ನಿಂದ ಯಾವುದೇ ನೋಡ್ ತಲುಪಬಹುದಾದ ಗರಿಷ್ಠ ಇಂಡೆಕ್ಸ್ ಲೆಕ್ಕ ಮಾಡಿ. ಅದೇ ಮುಂದಿನ ಪದರದ ಅಂತ್ಯ, jumps ಒಂದು ಹೆಚ್ಚು. ಪ್ರತಿ ಇಂಡೆಕ್ಸ್ ಒಮ್ಮೆ ಸ್ಕ್ಯಾನ್: O(n) ಸಮಯ, O(1) ಸ್ಪೇಸ್.'],
      ],
      keyPoints: [
        'ಗರಿಷ್ಠ ಅತಿಕ್ರಮವಿಲ್ಲದ ಆಯ್ಕೆಗೆ ಇಂಟರ್ವಲ್ ಅಂತ್ಯ ಸಮಯದಿಂದ ಸಾರ್ಟ್ ಮಾಡಿ.',
        'ಜಂಪ್ ಗೇಮ್: ತಲುಪಬಹುದಾದ ಗರಿಷ್ಠ ಇಂಡೆಕ್ಸ್ ಇಟ್ಟುಕೊಳ್ಳಿ.',
        'ಜಂಪ್ ಗೇಮ್ II ಎರಡು ಗಡಿ ಪಾಯಿಂಟರ್‌ಗಳಿಂದ BFS ಪದರ ಎಣಿಸುತ್ತದೆ — O(n).',
      ],
      quiz: {
        q: 'ಜಂಪ್ ಗೇಮ್ II ನಲ್ಲಿ ಸ್ಕ್ಯಾನ್ ಸಮಯದಲ್ಲಿ `farthest` ಏನನ್ನು ಸೂಚಿಸುತ್ತದೆ?',
        options: ['ಅರೇಯ ದೊಡ್ಡ ಮೌಲ್ಯ', 'ಪ್ರಸ್ತುತ ಜಂಪ್ ಪದರದ ಯಾವುದೇ ಇಂಡೆಕ್ಸ್‌ನಿಂದ ತಲುಪಬಹುದಾದ ಗರಿಷ್ಠ ಇಂಡೆಕ್ಸ್', 'ತೆಗೆದುಕೊಂಡ ಜಂಪ್‌ಗಳ ಸಂಖ್ಯೆ', 'ಹಿಂದಿನ ಇಂಡೆಕ್ಸ್'],
        answer: 1,
        explain: 'ಪ್ರಸ್ತುತ ಪದರದ ಪ್ರತಿ ಇಂಡೆಕ್ಸ್ i ಗೆ i + nums[i] ತಲುಪಬಹುದಾದ ಇಂಡೆಕ್ಸ್; ಅವುಗಳ ಗರಿಷ್ಠವೇ ಮುಂದಿನ ಪದರದ ಬಲ ಗಡಿ.',
      },
    },
  },
  {
    world: 'greedy-empire',
    slug: 'when-greedy-fails',
    order: 3,
    title: 'When Greedy Fails',
    titleKn: 'ಉದ್ಗ್ರಾಂತಿ ಯಾವಾಗ ವಿಫಲವಾಗುತ್ತದೆ',
    summary: 'Find counterexamples, then let DP handle the hard cases.',
    summaryKn: 'ಪ್ರತಿ-ಉದಾಹರಣೆ ಹುಡುಕಿ, ನಂತರ ಕಠಿಣ ಪ್ರಕರಣಗಳನ್ನು DP ಗೆ ಬಿಡಿ.',
    minutes: 13,
    xpReward: 100,
    visual: 'greedy',
    complexity: { time: 'Coin change DP O(amount · coins)', space: 'O(amount)' },
    code: {
      language: 'python',
      caption: 'Greedy takes 4+1+1 = 3 coins for 6; DP finds 3+3 = 2 coins.',
      source: `def coin_change(coins, amount):
    INF = amount + 1
    dp = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return -1 if dp[amount] > amount else dp[amount]

print(coin_change([1, 3, 4], 6))   # 2  (3 + 3), greedy gives 3
print(coin_change([2], 3))         # -1`,
    },
    en: {
      hook: 'A greedy idea can look perfect on small examples and fail on the one case that matters. Your job is to hunt for that case before the interviewer does.',
      sections: [
        ['Classic counterexample', 'Coins {1, 3, 4}, amount 6. Greedy picks the largest coin: 4, then 1, then 1 — three coins. The optimal answer is 3 + 3 — two coins. Taking the biggest coin early destroyed the better combination.'],
        ['Why knapsack breaks greedy', 'For 0/1 knapsack, sorting by value or value/weight ratio can be wrong because items are indivisible and capacity is limited. A slightly less efficient item may fit exactly where the greedy item leaves unusable space.'],
        ['The safe move: switch to DP', 'When a problem asks for a minimum or maximum over choices and greedy has no exchange proof, define a state and transition. Coin change: dp[a] = 1 + min(dp[a − c]) over coins c ≤ a. It is O(amount × coins), still fast for typical constraints.'],
      ],
      keyPoints: [
        'Greedy coin change fails for {1, 3, 4} and amount 6.',
        '0/1 knapsack needs DP; greedy ratios are not always optimal.',
        'If you cannot prove the greedy choice, model the problem as DP.',
      ],
      quiz: {
        q: 'For coins {1, 3, 4} and amount 6, how many coins does the optimal solution use?',
        options: ['1', '2', '3', 'Impossible'],
        answer: 1,
        explain: '3 + 3 = 6 uses two coins. Greedy would take 4 + 1 + 1 = 3 coins, which is suboptimal.',
      },
    },
    kn: {
      hook: 'ಉದ್ಗ್ರಾಂತಿ ಕಲ್ಪನೆ ಸಣ್ಣ ಉದಾಹರಣೆಗಳಲ್ಲಿ ಪರಿಪೂರ್ಣ ಕಾಣಬಹುದು, ಆದರೆ ಮುಖ್ಯವಾದ ಒಂದೇ ಪ್ರಕರಣದಲ್ಲಿ ವಿಫಲವಾಗಬಹುದು. ಇಂಟರ್ವ್ಯೂವರ್ ಮೊದಲೇ ಹುಡುಕುವ ಮೊದಲು ನೀವೇ ಆ ಪ್ರಕರಣ ಹುಡುಕಿ.',
      sections: [
        ['ಸಾಂಪ್ರದಾಯಿಕ ಪ್ರತಿ-ಉದಾಹರಣೆ', 'ನಾಣ್ಯಗಳು {1, 3, 4}, ಮೊತ್ತ 6. ಉದ್ಗ್ರಾಂತಿ ದೊಡ್ಡ ನಾಣ್ಯ ಆರಿಸುತ್ತದೆ: 4, ನಂತರ 1, ನಂತರ 1 — ಮೂರು ನಾಣ್ಯ. ಸೂಕ್ತ ಉತ್ತರ 3 + 3 — ಎರಡು ನಾಣ್ಯ. ದೊಡ್ಡ ನಾಣ್ಯ ಬೇಗ ಆರಿಸಿದ್ದು ಉತ್ತಮ ಸಂಯೋಜನೆಯನ್ನು ಹಾಳು ಮಾಡಿತು.'],
        ['ನ್ಯಾಪ್‌ಸ್ಯಾಕ್ ಉದ್ಗ್ರಾಂತಿಯನ್ನು ಏಕೆ ಮುರಿಯುತ್ತದೆ', '0/1 ನ್ಯಾಪ್‌ಸ್ಯಾಕ್‌ನಲ್ಲಿ ಮೌಲ್ಯ ಅಥವಾ ಮೌಲ್ಯ/ತೂಕ ಅನುಪಾತದಿಂದ ಸಾರ್ಟ್ ಮಾಡುವುದು ತಪ್ಪಾಗಬಹುದು — ವಸ್ತುಗಳು ವಿಭಜಿಸಲಾಗದವು ಮತ್ತು ಸಾಮರ್ಥ್ಯ ಸೀಮಿತ. ಸ್ವಲ್ಪ ಕಡಿಮೆ ಸಮರ್ಥ ವಸ್ತು ಉದ್ಗ್ರಾಂತಿ ಬಿಟ್ಟ ಜಾಗಕ್ಕೆ ನಿಖರವಾಗಿ ಹೊಂದಬಹುದು.'],
        ['ಸುರಕ್ಷಿತ ನಡೆ: DP ಗೆ ಬದಲಾಯಿಸಿ', 'ಆಯ್ಕೆಗಳ ಮೇಲೆ ಕನಿಷ್ಠ/ಗರಿಷ್ಠ ಕೇಳಿ ಉದ್ಗ್ರಾಂತಿಗೆ ವಿನಿಮಯ ಸಾಧನೆ ಇಲ್ಲದಿದ್ದರೆ ಸ್ಥಿತಿ ಮತ್ತು ಪರಿವರ್ತನೆ ವ್ಯಾಖ್ಯಾನಿಸಿ. Coin change: dp[a] = 1 + min(dp[a − c]) (c ≤ a). ಇದು O(amount × coins), ಸಾಮಾನ್ಯ ಮಿತಿಗಳಿಗೆ ವೇಗ.'],
      ],
      keyPoints: [
        'Coin change {1, 3, 4}, ಮೊತ್ತ 6 ಗೆ ಉದ್ಗ್ರಾಂತಿ ವಿಫಲ.',
        '0/1 ನ್ಯಾಪ್‌ಸ್ಯಾಕ್‌ಗೆ DP ಬೇಕು; ಉದ್ಗ್ರಾಂತಿ ಅನುಪಾತ ಯಾವಾಗಲೂ ಸೂಕ್ತವಲ್ಲ.',
        'ಉದ್ಗ್ರಾಂತಿ ಆಯ್ಕೆ ಸಾಧಿಸಲಾಗದಿದ್ದರೆ ಸಮಸ್ಯೆಯನ್ನು DP ಆಗಿ ಮಾದರಿ ಮಾಡಿ.',
      ],
      quiz: {
        q: 'ನಾಣ್ಯಗಳು {1, 3, 4}, ಮೊತ್ತ 6 ಗೆ ಸೂಕ್ತ ಪರಿಹಾರ ಎಷ್ಟು ನಾಣ್ಯ ಬಳಸುತ್ತದೆ?',
        options: ['1', '2', '3', 'ಅಸಾಧ್ಯ'],
        answer: 1,
        explain: '3 + 3 = 6 ಎರಡು ನಾಣ್ಯ. ಉದ್ಗ್ರಾಂತಿ 4 + 1 + 1 = ಮೂರು ನಾಣ್ಯ ತೆಗೆದುಕೊಳ್ಳುತ್ತದೆ, ಅದು ಸೂಕ್ತವಲ್ಲ.',
      },
    },
  },

  // ───────────────────────── 14. MONSTER ARENA ─────────────────────────
  {
    world: 'monster-arena',
    slug: 'bit-manipulation',
    order: 1,
    title: 'Bit Manipulation: Think in Binary',
    titleKn: 'ಬಿಟ್ ಮ್ಯಾನಿಪುಲೇಶನ್: ಬೈನರಿಯಲ್ಲಿ ಯೋಚಿಸಿ',
    summary: 'Use XOR, shifts and bitmasks to solve problems in O(1) space.',
    summaryKn: 'XOR, ಶಿಫ್ಟ್ ಮತ್ತು ಬಿಟ್‌ಮಾಸ್ಕ್ ಬಳಸಿ O(1) ಸ್ಪೇಸ್‌ನಲ್ಲಿ ಪರಿಹರಿಸಿ.',
    minutes: 13,
    xpReward: 100,
    visual: 'binary',
    complexity: { time: 'O(n) or O(1)', space: 'O(1)' },
    code: {
      language: 'python',
      caption: 'Pairs cancel under XOR; the lone number remains.',
      source: `def single_number(nums):
    result = 0
    for x in nums:
        result ^= x
    return result

def count_bits(n):
    count = 0
    while n:
        n &= n - 1       # clear the lowest set bit
        count += 1
    return count

print(single_number([4, 1, 2, 1, 2]))  # 4
print(count_bits(13))                   # 3  (1101)`,
    },
    en: {
      hook: 'Binary is not a low-level curiosity. Bit tricks turn whole loops into single operations and make your solutions feel like magic.',
      sections: [
        ['XOR: the cancellation operator', 'x ^ x = 0, x ^ 0 = x, and XOR is commutative and associative. If every number appears twice except one, XOR-ing all of them cancels the pairs and leaves the unique number. O(n) time, O(1) space.'],
        ['Shifts and masks', 'x << 1 multiplies by 2; x >> 1 divides by 2. x & 1 checks the last bit (odd/even). x & (x − 1) clears the lowest set bit, which counts set bits in O(number of 1s). Bit i is checked with (x >> i) & 1.'],
        ['Subsets as bitmasks', 'For n elements, every subset corresponds to an n-bit mask: bit i is 1 if element i is included. Iterating mask from 0 to (1 << n) − 1 enumerates all 2ⁿ subsets. This is the same decision tree as backtracking, written as arithmetic.'],
      ],
      keyPoints: [
        'x ^ x = 0; XOR all numbers to find the one appearing once.',
        'x & (x − 1) clears the lowest set bit.',
        'Bitmasks enumerate all 2ⁿ subsets.',
      ],
      quiz: {
        q: 'What is x ^ x for any integer x?',
        options: ['x', '0', '1', '2x'],
        answer: 1,
        explain: 'XOR returns 1 only where bits differ. A number compared with itself has identical bits everywhere, so every bit becomes 0.',
      },
    },
    kn: {
      hook: 'ಬೈನರಿ ಕೇವಲ ಲೋ-ಲೆವೆಲ್ ಕುತೂಹಲವಲ್ಲ. ಬಿಟ್ ತಂತ್ರಗಳು ಇಡೀ ಲೂಪ್‌ಗಳನ್ನು ಒಂದೇ ಕಾರ್ಯಾಚರಣೆಗೆ ಬದಲಿಸಿ ಪರಿಹಾರವನ್ನು ಮಾಯೆಯಂತೆ ಮಾಡುತ್ತವೆ.',
      sections: [
        ['XOR: ರದ್ದುಗೊಳಿಸುವ ಆಪರೇಟರ್', 'x ^ x = 0, x ^ 0 = x, ಮತ್ತು XOR ಸ್ಥಾನಾಂತರ ಮತ್ತು ಸಹಯೋಗಿ. ಒಂದನ್ನು ಬಿಟ್ಟು ಎಲ್ಲಾ ಸಂಖ್ಯೆಗಳು ಎರಡು ಬಾರಿ ಬಂದರೆ, ಎಲ್ಲವನ್ನೂ XOR ಮಾಡಿದರೆ ಜೋಡಿಗಳು ರದ್ದಾಗಿ ಅನನ್ಯ ಸಂಖ್ಯೆ ಉಳಿಯುತ್ತದೆ. O(n) ಸಮಯ, O(1) ಸ್ಪೇಸ್.'],
        ['ಶಿಫ್ಟ್ ಮತ್ತು ಮಾಸ್ಕ್', 'x << 1 ಎರಡರಿಂದ ಗುಣಿಸುತ್ತದೆ; x >> 1 ಎರಡರಿಂದ ಭಾಗಿಸುತ್ತದೆ. x & 1 ಕೊನೆಯ ಬಿಟ್ ಪರೀಕ್ಷೆ (ಸರಿ/ಬೆಸ). x & (x − 1) ಕನಿಷ್ಠ ಸೆಟ್ ಬಿಟ್ ತೆಗೆಯುತ್ತದೆ — 1 ಗಳ ಸಂಖ್ಯೆಯನ್ನು O(1 ಗಳ ಸಂಖ್ಯೆ) ನಲ್ಲಿ ಎಣಿಸಬಹುದು. ಬಿಟ್ i ಪರೀಕ್ಷೆ (x >> i) & 1.'],
        ['ಸಬ್‌ಸೆಟ್ ಬಿಟ್‌ಮಾಸ್ಕ್ ಆಗಿ', 'n ಅಂಶಗಳಿಗೆ ಪ್ರತಿ ಉಪಗುಂಪಿಗೂ n-ಬಿಟ್ ಮಾಸ್ಕ್: ಅಂಶ i ಸೇರಿದ್ದರೆ ಬಿಟ್ i = 1. mask ಅನ್ನು 0 ರಿಂದ (1 << n) − 1 ವರೆಗೆ ಸುತ್ತಿದರೆ ಎಲ್ಲಾ 2ⁿ ಉಪಗುಂಪುಗಳು. ಇದೇ ಬ್ಯಾಕ್‌ಟ್ರ್ಯಾಕಿಂಗ್ ನಿರ್ಧಾರ ಮರ, ಲೆಕ್ಕಾಚಾರದ ರೂಪದಲ್ಲಿ.'],
      ],
      keyPoints: [
        'x ^ x = 0; ಒಮ್ಮೆ ಬರುವ ಸಂಖ್ಯೆಗೆ ಎಲ್ಲವನ್ನೂ XOR ಮಾಡಿ.',
        'x & (x − 1) ಕನಿಷ್ಠ ಸೆಟ್ ಬಿಟ್ ತೆಗೆಯುತ್ತದೆ.',
        'ಬಿಟ್‌ಮಾಸ್ಕ್ ಎಲ್ಲಾ 2ⁿ ಉಪಗುಂಪುಗಳನ್ನು ಎಣಿಸುತ್ತದೆ.',
      ],
      quiz: {
        q: 'ಯಾವುದೇ ಪೂರ್ಣಾಂಕ x ಗೆ x ^ x ಎಷ್ಟು?',
        options: ['x', '0', '1', '2x'],
        answer: 1,
        explain: 'XOR ಬಿಟ್‌ಗಳು ಭಿನ್ನವಾದಲ್ಲಿ ಮಾತ್ರ 1 ನೀಡುತ್ತದೆ. ಸಂಖ್ಯೆ ತನ್ನೊಂದಿಗೆ ಹೋಲಿಸಿದಾಗ ಎಲ್ಲಾ ಬಿಟ್ ಒಂದೇ ಆಗಿರುವುದರಿಂದ ಎಲ್ಲಾ 0 ಆಗುತ್ತವೆ.',
      },
    },
  },
  {
    world: 'monster-arena',
    slug: 'interview-patterns-playbook',
    order: 2,
    title: 'Interview Patterns: The Monster Playbook',
    titleKn: 'ಇಂಟರ್ವ್ಯೂ ಮಾದರಿಗಳು: ಮಾನ್ಸ್ಟರ್ ಪ್ಲೇಬುಕ್',
    summary: 'A repeatable process and a map from problem signals to patterns.',
    summaryKn: 'ಪುನರಾವರ್ತಿಸಬಹುದಾದ ಪ್ರಕ್ರಿಯೆ ಮತ್ತು ಸಮಸ್ಯೆಯ ಸೂಚನೆಗಳಿಂದ ಮಾದರಿಗಳ ನಕ್ಷೆ.',
    minutes: 14,
    xpReward: 105,
    visual: 'arena',
    complexity: { time: 'Aim: O(n) or O(n log n) with clear trade-offs', space: 'State it explicitly' },
    code: {
      language: 'python',
      caption: 'The UMPIRE loop, compressed into six habits.',
      source: `# 1 Understand   → restate, ask about constraints & edge cases
# 2 Match        → "sorted" → two pointers / binary search
#                  "contiguous" → sliding window / prefix sum
#                  "shortest path" → BFS (unweighted) / Dijkstra
#                  "all possibilities" → backtracking
#                  "optimal + overlapping" → DP
# 3 Plan         → brute force first, then optimise
# 4 Implement    → clean names, small helper functions
# 5 Review       → dry-run a small case by hand
# 6 Evaluate     → time & space complexity, trade-offs

def two_sum_sorted(nums, target):
    i, j = 0, len(nums) - 1
    while i < j:
        s = nums[i] + nums[j]
        if s == target: return [i, j]
        if s < target: i += 1
        else: j -= 1
    return []`,
    },
    en: {
      hook: 'Strong candidates do not memorise 500 solutions. They recognise a small set of patterns and apply a calm, repeatable process.',
      sections: [
        ['Clarify before you code', 'Restate the problem in your own words. Ask about input size, value ranges, duplicates, sortedness, empty input and expected output format. Two minutes of questions can save twenty minutes of solving the wrong problem.'],
        ['Signal → pattern', 'Sorted array + pair → two pointers. Contiguous subarray → sliding window or prefix sums. Top/nearest k → heap. Tree path → postorder DFS. Grid or dependencies → BFS/topological sort. “All ways” → backtracking. Optimal with overlapping choices → DP.'],
        ['Talk while you think', 'State the brute force and its complexity first, then say what you would optimise and why. Interviewers grade communication and problem-solving, not silent typing. If you get stuck, name the pattern you are trying and what is blocking you.'],
      ],
      keyPoints: [
        'Clarify constraints and edge cases before writing code.',
        'Map signals like sorted, contiguous, top-k and all-ways to known patterns.',
        'State brute force → optimisation → complexity out loud.',
      ],
      quiz: {
        q: 'A problem asks for the length of the longest contiguous subarray with sum ≤ k in a positive integer array. Which pattern fits best?',
        options: ['Backtracking', 'Sliding window', 'Topological sort', 'Trie'],
        answer: 1,
        explain: 'All numbers are positive, so the window sum grows as the right edge moves and shrinks as the left edge moves. A variable-size sliding window finds the answer in O(n).',
      },
    },
    kn: {
      hook: 'ಬಲವಾದ ಅಭ್ಯರ್ಥಿಗಳು 500 ಪರಿಹಾರಗಳನ್ನು ಕಂಠಪಾಠ ಮಾಡುವುದಿಲ್ಲ. ಕೆಲವು ಮಾದರಿಗಳನ್ನು ಗುರುತಿಸಿ ಶಾಂತ, ಪುನರಾವರ್ತಿಸಬಹುದಾದ ಪ್ರಕ್ರಿಯೆ ಅನ್ವಯಿಸುತ್ತಾರೆ.',
      sections: [
        ['ಕೋಡ್ ಮೊದಲು ಸ್ಪಷ್ಟಪಡಿಸಿ', 'ಸಮಸ್ಯೆಯನ್ನು ನಿಮ್ಮ ಮಾತಿನಲ್ಲಿ ಮರುಹೇಳಿ. ಇನ್‌ಪುಟ್ ಗಾತ್ರ, ಮೌಲ್ಯ ವ್ಯಾಪ್ತಿ, ನಕಲುಗಳು, ಸಾರ್ಟ್ ಆಗಿದೆಯೇ, ಖಾಲಿ ಇನ್‌ಪುಟ್, ಔಟ್‌ಪುಟ್ ಸ್ವರೂಪ ಕೇಳಿ. ಎರಡು ನಿಮಿಷದ ಪ್ರಶ್ನೆ ಇಪ್ಪತ್ತು ನಿಮಿಷದ ತಪ್ಪು ಪರಿಹಾರ ತಪ್ಪಿಸಬಹುದು.'],
        ['ಸೂಚನೆ → ಮಾದರಿ', 'ಸಾರ್ಟ್ ಅರೇ + ಜೋಡಿ → ಟೂ ಪಾಯಿಂಟರ್. ನಿರಂತರ ಉಪಅರೇ → ಸ್ಲೈಡಿಂಗ್ ವಿಂಡೋ/ಪ್ರಿಫಿಕ್ಸ್ ಸಮ್. ಟಾಪ್/ಹತ್ತಿರದ k → ಹೀಪ್. ಟ್ರೀ ದಾರಿ → ಪೋಸ್ಟ್‌ಆರ್ಡರ್ DFS. ಗ್ರಿಡ್/ಅವಲಂಬನೆ → BFS/ಟೋಪೋಲಾಜಿಕಲ್. "ಎಲ್ಲಾ ದಾರಿಗಳು" → ಬ್ಯಾಕ್‌ಟ್ರ್ಯಾಕಿಂಗ್. ಅತಿವ್ಯಾಪ್ತ ಆಯ್ಕೆಗಳೊಂದಿಗೆ ಸೂಕ್ತ → DP.'],
        ['ಯೋಚಿಸುತ್ತಾ ಮಾತನಾಡಿ', 'ಮೊದಲು ಸಾಮಾನ್ಯ ಪರಿಹಾರ ಮತ್ತು ಸಂಕೀರ್ಣತೆ ಹೇಳಿ, ನಂತರ ಏನನ್ನು ಏಕೆ ಸುಧಾರಿಸುತ್ತೀರಿ ಹೇಳಿ. ಇಂಟರ್ವ್ಯೂವರ್ ಸಂವಹನ ಮತ್ತು ಸಮಸ್ಯಾ ಪರಿಹಾರವನ್ನು ಗ್ರೇಡ್ ಮಾಡುತ್ತಾರೆ, ಮೌನ ಟೈಪಿಂಗ್ ಅಲ್ಲ. ಸಿಕ್ಕಿಹಾಕಿಕೊಂಡರೆ ಪ್ರಯತ್ನಿಸುತ್ತಿರುವ ಮಾದರಿ ಮತ್ತು ಅಡ್ಡಿ ಏನು ಎಂದು ಹೇಳಿ.'],
      ],
      keyPoints: [
        'ಕೋಡ್ ಮೊದಲು ಷರತ್ತು ಮತ್ತು ಎಡ್ಜ್ ಕೇಸ್ ಸ್ಪಷ್ಟಪಡಿಸಿ.',
        'ಸಾರ್ಟ್, ನಿರಂತರ, ಟಾಪ್-k, ಎಲ್ಲಾ ದಾರಿಗಳು — ಸೂಚನೆಗಳನ್ನು ಮಾದರಿಗಳಿಗೆ ಜೋಡಿಸಿ.',
        'ಸಾಮಾನ್ಯ → ಸುಧಾರಣೆ → ಸಂಕೀರ್ಣತೆ ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ.',
      ],
      quiz: {
        q: 'ಧನಾತ್ಮಕ ಪೂರ್ಣಾಂಕ ಅರೇನಲ್ಲಿ ಮೊತ್ತ ≤ k ಇರುವ ದೀರ್ಘತಮ ನಿರಂತರ ಉಪಅರೇ ಉದ್ದ ಕೇಳಿದರೆ ಯಾವ ಮಾದರಿ ಸೂಕ್ತ?',
        options: ['ಬ್ಯಾಕ್‌ಟ್ರ್ಯಾಕಿಂಗ್', 'ಸ್ಲೈಡಿಂಗ್ ವಿಂಡೋ', 'ಟೋಪೋಲಾಜಿಕಲ್ ಸಾರ್ಟ್', 'ಟ್ರೈ'],
        answer: 1,
        explain: 'ಎಲ್ಲಾ ಸಂಖ್ಯೆಗಳು ಧನಾತ্মಕವಾದ್ದರಿಂದ ಬಲ ಗಡಿ ಸರಿದಾಗ ಮೊತ್ತ ಹೆಚ್ಚುತ್ತದೆ, ಎಡ ಗಡಿ ಸರಿದಾಗ ಕಡಿಮೆಯಾಗುತ್ತದೆ. ವೇರಿಯಬಲ್ ಸ್ಲೈಡಿಂಗ್ ವಿಂಡೋ O(n) ನಲ್ಲಿ ಉತ್ತರ ನೀಡುತ್ತದೆ.',
      },
    },
  },
  {
    world: 'monster-arena',
    slug: 'mock-interview-optimize-out-loud',
    order: 3,
    title: 'Mock Interview: Optimize Out Loud',
    titleKn: 'ಮಾಕ್ ಇಂಟರ್ವ್ಯೂ: ಗಟ್ಟಿಯಾಗಿ ಆಪ್ಟಿಮೈಸ್ ಮಾಡಿ',
    summary: 'Handle pressure, edge cases and follow-up questions like a pro.',
    summaryKn: 'ಒತ್ತಡ, ಎಡ್ಜ್ ಕೇಸ್ ಮತ್ತು ಫಾಲೋ-ಅಪ್ ಪ್ರಶ್ನೆಗಳನ್ನು ವೃತ್ತಿಪರರಂತೆ ನಿಭಾಯಿಸಿ.',
    minutes: 15,
    xpReward: 110,
    visual: 'arena',
    complexity: { time: 'Merge intervals O(n log n)', space: 'O(n)' },
    code: {
      language: 'python',
      caption: 'Merge intervals: sort by start, then extend or emit.',
      source: `def merge(intervals):
    intervals.sort(key=lambda x: x[0])
    merged = []
    for start, end in intervals:
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged

print(merge([[1, 3], [2, 6], [8, 10], [15, 18]]))
# [[1, 6], [8, 10], [15, 18]]`,
    },
    en: {
      hook: 'The interview does not end when your code passes. It ends when you have shown how you think, test and improve under uncertainty.',
      sections: [
        ['Start with a worked example', 'Before coding, walk through a small input by hand and write the expected output. This exposes misunderstandings early and gives you a concrete target for your algorithm.'],
        ['Optimize in steps, not leaps', 'State a brute force, its complexity, and the bottleneck. Then propose one improvement: a hash map, sorting, two pointers, a heap. After coding, dry-run an edge case — empty input, single element, all duplicates, maximum size.'],
        ['Follow-ups and trade-offs', 'Expect “what if the input does not fit in memory?”, “what if it is a stream?” or “can you reduce space?”. Answer with trade-offs, not guesses: external sorting, two heaps, rolling variables. For behavioural questions, use STAR: Situation, Task, Action, Result.'],
      ],
      keyPoints: [
        'Walk through a small example before coding.',
        'Improve from brute force one bottleneck at a time.',
        'Test edge cases and explain trade-offs in follow-ups.',
      ],
      quiz: {
        q: 'You have written a working O(n²) solution and have time left. What is the best next move?',
        options: ['Rewrite everything from scratch silently', 'Identify the bottleneck, propose one targeted optimisation, and verify edge cases', 'Add more comments', 'Submit immediately and stop talking'],
        answer: 1,
        explain: 'Interviewers want to see structured optimisation and verification. Name the bottleneck, improve it, and test edge cases while explaining your reasoning.',
      },
    },
    kn: {
      hook: 'ನಿಮ್ಮ ಕೋಡ್ ಪಾಸ್ ಆದ ಕೂಡಲೇ ಇಂಟರ್ವ್ಯೂ ಮುಗಿಯುವುದಿಲ್ಲ. ಅನಿಶ್ಚಿತತೆಯಲ್ಲಿ ನೀವು ಹೇಗೆ ಯೋಚಿಸಿ, ಪರೀಕ್ಷಿಸಿ, ಸುಧಾರಿಸುತ್ತೀರಿ ಎಂದು ತೋರಿಸಿದಾಗ ಮುಗಿಯುತ್ತದೆ.',
      sections: [
        ['ಕೆಲಸ ಮಾಡುವ ಉದಾಹರಣೆಯಿಂದ ಆರಂಭಿಸಿ', 'ಕೋಡ್ ಮೊದಲು ಸಣ್ಣ ಇನ್‌ಪುಟ್ ಅನ್ನು ಕೈಯಿಂದ ನಡೆಸಿ ನಿರೀಕ್ಷಿತ ಔಟ್‌ಪುಟ್ ಬರೆಯಿರಿ. ಇದು ತಪ್ಪು ಗ್ರಹಿಕೆಯನ್ನು ಬೇಗ ಹೊರಗೆ ತರುತ್ತದೆ ಮತ್ತು ಅಲ್ಗಾರಿದಮ್‌ಗೆ ಸ್ಪಷ್ಟ ಗುರಿ ನೀಡುತ್ತದೆ.'],
        ['ಜಿಗಿತವಲ್ಲ, ಹೆಜ್ಜೆ ಹೆಜ್ಜೆ ಸುಧಾರಣೆ', 'ಸಾಮಾನ್ಯ ಪರಿಹಾರ, ಅದರ ಸಂಕೀರ್ಣತೆ ಮತ್ತು ಅಡ್ಡಿ ಹೇಳಿ. ನಂತರ ಒಂದು ಸುಧಾರಣೆ ಸೂಚಿಸಿ: ಹ್ಯಾಶ್ ಮ್ಯಾಪ್, ಸಾರ್ಟಿಂಗ್, ಟೂ ಪಾಯಿಂಟರ್, ಹೀಪ್. ಕೋಡ್ ನಂತರ ಎಡ್ಜ್ ಕೇಸ್ ಕೈಯಿಂದ ಓಡಿಸಿ — ಖಾಲಿ ಇನ್‌ಪುಟ್, ಒಂದೇ ಅಂಶ, ಎಲ್ಲಾ ನಕಲು, ಗರಿಷ್ಠ ಗಾತ್ರ.'],
        ['ಫಾಲೋ-ಅಪ್ ಮತ್ತು ವಿನಿಮಯ', '"ಇನ್‌ಪುಟ್ ಮೆಮೊರಿಗೆ ಹಿಡಿಯದಿದ್ದರೆ?", "ಸ್ಟ್ರೀಮ್ ಆದರೆ?", "ಸ್ಪೇಸ್ ಕಡಿಮೆ ಮಾಡಬಹುದೇ?" ಎಂದು ಕೇಳುತ್ತಾರೆ. ಊಹೆಯಲ್ಲ, ವಿನಿಮಯದೊಂದಿಗೆ ಉತ್ತರಿಸಿ: ಎಕ್ಸ್‌ಟರ್ನಲ್ ಸಾರ್ಟಿಂಗ್, ಎರಡು ಹೀಪ್, ಉರುಳುವ ವೇರಿಯೇಬಲ್. ವರ್ತನೆಯ ಪ್ರಶ್ನೆಗಳಿಗೆ STAR: Situation, Task, Action, Result.'],
      ],
      keyPoints: [
        'ಕೋಡ್ ಮೊದಲು ಸಣ್ಣ ಉದಾಹರಣೆ ಕೈಯಿಂದ ನಡೆಸಿ.',
        'ಸಾಮಾನ್ಯ ಪರಿಹಾರದಿಂದ ಒಂದೊಂದೇ ಅಡ್ಡಿ ಸುಧಾರಿಸಿ.',
        'ಎಡ್ಜ್ ಕೇಸ್ ಪರೀಕ್ಷಿಸಿ ಮತ್ತು ಫಾಲೋ-ಅಪ್‌ನಲ್ಲಿ ವಿನಿಮಯ ವಿವರಿಸಿ.',
      ],
      quiz: {
        q: 'O(n²) ಪರಿಹಾರ ಬರೆದು ಸಮಯ ಉಳಿದಿದೆ. ಮುಂದೆ ಉತ್ತಮ ನಡೆ ಏನು?',
        options: ['ಮೌನವಾಗಿ ಎಲ್ಲವನ್ನೂ ಮತ್ತೆ ಬರೆಯುವುದು', 'ಅಡ್ಡಿಯನ್ನು ಗುರುತಿಸಿ, ಒಂದು ಗುರಿಯುತ ಸುಧಾರಣೆ ಸೂಚಿಸಿ, ಎಡ್ಜ್ ಕೇಸ್ ಪರಿಶೀಲಿಸುವುದು', 'ಹೆಚ್ಚು ಕಾಮೆಂಟ್ ಸೇರಿಸುವುದು', 'ತಕ್ಷಣ ಸಬ್‌ಮಿಟ್ ಮಾಡಿ ಮಾತು ನಿಲ್ಲಿಸುವುದು'],
        answer: 1,
        explain: 'ಇಂಟರ್ವ್ಯೂವರ್ ರಚನಾತ್ಮಕ ಸುಧಾರಣೆ ಮತ್ತು ಪರಿಶೀಲನೆ ನೋಡಲು ಬಯಸುತ್ತಾರೆ. ಅಡ್ಡಿ ಹೇಳಿ, ಸುಧಾರಿಸಿ, ಕಾರಣ ವಿವರಿಸುತ್ತಾ ಎಡ್ಜ್ ಕೇಸ್ ಪರೀಕ್ಷಿಸಿ.',
      },
    },
  },
];
