// Reference Python solutions used ONLY by the content verification script.
// They are never sent to the browser or bundled into the public API.
export const referenceSolutions: Record<string, string> = {
  'sum-of-evens': `import sys
data = sys.stdin.read().split()
n = int(data[0]); arr = list(map(int, data[1:1+n]))
print(sum(x for x in arr if x % 2 == 0))`,

  'fizzbuzz-range': `n = int(input())
out = []
for i in range(1, n + 1):
    if i % 15 == 0: out.append("FizzBuzz")
    elif i % 3 == 0: out.append("Fizz")
    elif i % 5 == 0: out.append("Buzz")
    else: out.append(str(i))
print("\\n".join(out))`,

  'prime-count': `n = int(input())
if n < 2:
    print(0)
else:
    sieve = bytearray(b"\\x01") * (n + 1)
    sieve[0:2] = b"\\x00\\x00"
    p = 2
    while p * p <= n:
        if sieve[p]:
            sieve[p*p:n+1:p] = b"\\x00" * (((n - p*p) // p) + 1)
        p += 1
    print(sum(sieve))`,

  'count-pairs-sum': `import sys
data = sys.stdin.read().split()
n = int(data[0]); target = int(data[1]); arr = list(map(int, data[2:2+n]))
count = 0
for i in range(n):
    for j in range(i + 1, n):
        if arr[i] + arr[j] == target:
            count += 1
print(count)`,

  'collatz-steps': `n = int(input())
steps = 0
while n > 1:
    n = n // 2 if n % 2 == 0 else 3 * n + 1
    steps += 1
print(steps)`,

  'pair-sum-exists': `import sys
data = sys.stdin.read().split()
n = int(data[0]); target = int(data[1]); arr = list(map(int, data[2:2+n]))
seen = set()
ans = "NO"
for x in arr:
    if target - x in seen:
        ans = "YES"
        break
    seen.add(x)
print(ans)`,

  'second-largest': `import sys
data = sys.stdin.read().split()
n = int(data[0]); arr = list(map(int, data[1:1+n]))
largest = second = float("-inf")
for x in arr:
    if x > largest:
        second, largest = largest, x
    elif largest > x > second:
        second = x
print(second if second != float("-inf") else -1)`,

  'max-window-sum': `import sys
data = sys.stdin.read().split()
n = int(data[0]); k = int(data[1]); arr = list(map(int, data[2:2+n]))
window = sum(arr[:k]); best = window
for right in range(k, n):
    window += arr[right] - arr[right - k]
    best = max(best, window)
print(best)`,

  'longest-unique-substring': `s = input().strip()
last = {}
left = 0; best = 0
for right, ch in enumerate(s):
    if ch in last and last[ch] >= left:
        left = last[ch] + 1
    last[ch] = right
    best = max(best, right - left + 1)
print(best)`,

  'binary-search-index': `import sys
data = sys.stdin.read().split()
n = int(data[0]); target = int(data[1]); arr = list(map(int, data[2:2+n]))
lo, hi = 0, n - 1; ans = -1
while lo <= hi:
    mid = lo + (hi - lo) // 2
    if arr[mid] == target:
        ans = mid; break
    if arr[mid] < target: lo = mid + 1
    else: hi = mid - 1
print(ans)`,

  'kth-smallest': `import sys
data = sys.stdin.read().split()
n = int(data[0]); k = int(data[1]); arr = list(map(int, data[2:2+n]))
print(sorted(arr)[k - 1])`,

  'min-eating-speed': `import sys
data = sys.stdin.read().split()
n = int(data[0]); h = int(data[1]); piles = list(map(int, data[2:2+n]))
lo, hi = 1, max(piles)
while lo < hi:
    mid = (lo + hi) // 2
    hours = sum((p + mid - 1) // mid for p in piles)
    if hours <= h: hi = mid
    else: lo = mid + 1
print(lo)`,

  'digit-sum-recursive': `import sys
sys.setrecursionlimit(10000)
def digit_sum(n):
    if n < 10:
        return n
    return n % 10 + digit_sum(n // 10)
print(digit_sum(int(input())))`,

  'climb-stairs-ways': `n = int(input())
a, b = 1, 1
for _ in range(n):
    a, b = b, a + b
print(a)`,

  'n-queens-count': `n = int(input())
cols, diag, anti = set(), set(), set()
count = 0
def place(row):
    global count
    if row == n:
        count += 1
        return
    for col in range(n):
        if col in cols or (row - col) in diag or (row + col) in anti:
            continue
        cols.add(col); diag.add(row - col); anti.add(row + col)
        place(row + 1)
        cols.remove(col); diag.remove(row - col); anti.remove(row + col)
place(0)
print(count)`,

  'dedupe-sorted-list': `import sys
data = sys.stdin.read().split()
n = int(data[0]); arr = list(map(int, data[1:1+n]))
out = []
for x in arr:
    if not out or out[-1] != x:
        out.append(x)
print(" ".join(map(str, out)))`,

  'middle-node': `import sys
data = sys.stdin.read().split()
n = int(data[0]); arr = list(map(int, data[1:1+n]))
print(arr[n // 2])`,

  'merge-two-sorted-lists': `import sys
data = sys.stdin.read().split()
n = int(data[0]); m = int(data[1])
a = list(map(int, data[2:2+n])); b = list(map(int, data[2+n:2+n+m]))
out = []
i = j = 0
while i < n and j < m:
    if a[i] <= b[j]:
        out.append(a[i]); i += 1
    else:
        out.append(b[j]); j += 1
out.extend(a[i:]); out.extend(b[j:])
print(" ".join(map(str, out)))`,

  'valid-parentheses': `s = input().strip()
pairs = {")": "(", "]": "[", "}": "{"}
stack = []
ok = True
for ch in s:
    if ch in "([{":
        stack.append(ch)
    elif not stack or stack[-1] != pairs[ch]:
        ok = False; break
    else:
        stack.pop()
print("YES" if ok and not stack else "NO")`,

  'next-greater-element': `import sys
data = sys.stdin.read().split()
n = int(data[0]); arr = list(map(int, data[1:1+n]))
ans = [-1] * n
stack = []
for i, x in enumerate(arr):
    while stack and arr[stack[-1]] < x:
        ans[stack.pop()] = x
    stack.append(i)
print(" ".join(map(str, ans)))`,

  'largest-rectangle-histogram': `import sys
data = sys.stdin.read().split()
n = int(data[0]); heights = list(map(int, data[1:1+n]))
stack = []; best = 0
for i in range(n + 1):
    h = 0 if i == n else heights[i]
    while stack and heights[stack[-1]] > h:
        height = heights[stack.pop()]
        width = i if not stack else i - stack[-1] - 1
        best = max(best, height * width)
    stack.append(i) if i < n else None
print(best)`,

  'two-sum-indices': `import sys
data = sys.stdin.read().split()
n = int(data[0]); target = int(data[1]); arr = list(map(int, data[2:2+n]))
seen = {}; ans = "-1"
for j, x in enumerate(arr):
    need = target - x
    if need in seen:
        ans = f"{seen[need]} {j}"; break
    if x not in seen:
        seen[x] = j
print(ans)`,

  'first-unique-char': `from collections import Counter
s = input().strip()
count = Counter(s)
ans = -1
for i, ch in enumerate(s):
    if count[ch] == 1:
        ans = i; break
print(ans)`,

  'subarray-sum-k': `import sys
data = sys.stdin.read().split()
n = int(data[0]); k = int(data[1]); arr = list(map(int, data[2:2+n]))
prefix = 0; count = 0; seen = {0: 1}
for x in arr:
    prefix += x
    count += seen.get(prefix - k, 0)
    seen[prefix] = seen.get(prefix, 0) + 1
print(count)`,

  'tree-height': `import sys
from collections import deque
data = sys.stdin.read().split()
n = int(data[0]); tokens = data[1:1+n]
if tokens[0] == "null":
    print(0)
else:
    level = [0]; depth = 0; idx = 1
    while level:
        next_level = []
        for _node in level:
            for _k in range(2):
                if idx < n:
                    if tokens[idx] != "null":
                        next_level.append(idx)
                    idx += 1
        depth += 1
        level = next_level
    print(depth)`,

  'validate-bst': `import sys
from collections import deque
data = sys.stdin.read().split()
n = int(data[0]); tokens = data[1:1+n]
class Node:
    __slots__ = ("v", "l", "r")
    def __init__(self, v): self.v = v; self.l = None; self.r = None
if tokens[0] == "null":
    print("YES")
else:
    root = Node(int(tokens[0])); q = deque([root]); i = 1
    while q and i < n:
        cur = q.popleft()
        if i < n and tokens[i] != "null":
            cur.l = Node(int(tokens[i])); q.append(cur.l)
        i += 1
        if i < n and tokens[i] != "null":
            cur.r = Node(int(tokens[i])); q.append(cur.r)
        i += 1
    ok = True
    stack = [(root, None, None)]
    while stack and ok:
        node, low, high = stack.pop()
        if (low is not None and node.v <= low) or (high is not None and node.v >= high):
            ok = False; break
        if node.r: stack.append((node.r, node.v, high))
        if node.l: stack.append((node.l, low, node.v))
    print("YES" if ok else "NO")`,

  'diameter-of-tree': `import sys
from collections import deque
data = sys.stdin.read().split()
n = int(data[0]); tokens = data[1:1+n]
class Node:
    __slots__ = ("v", "l", "r")
    def __init__(self, v): self.v = v; self.l = None; self.r = None
if tokens[0] == "null":
    print(0)
else:
    root = Node(int(tokens[0])); q = deque([root]); i = 1
    while q and i < n:
        cur = q.popleft()
        if i < n and tokens[i] != "null":
            cur.l = Node(int(tokens[i])); q.append(cur.l)
        i += 1
        if i < n and tokens[i] != "null":
            cur.r = Node(int(tokens[i])); q.append(cur.r)
        i += 1
    order = []; stack = [root]
    while stack:
        node = stack.pop(); order.append(node)
        if node.l: stack.append(node.l)
        if node.r: stack.append(node.r)
    heights = {}; best = 0
    for node in reversed(order):
        lh = heights.get(node.l, 0); rh = heights.get(node.r, 0)
        best = max(best, lh + rh)
        heights[node] = 1 + max(lh, rh)
    print(best)`,

  'kth-largest': `import sys, heapq
data = sys.stdin.read().split()
n = int(data[0]); k = int(data[1]); arr = list(map(int, data[2:2+n]))
heap = []
for x in arr:
    heapq.heappush(heap, x)
    if len(heap) > k:
        heapq.heappop(heap)
print(heap[0])`,

  'last-stone-weight': `import sys, heapq
data = sys.stdin.read().split()
n = int(data[0]); arr = list(map(int, data[1:1+n]))
heap = [-x for x in arr]; heapq.heapify(heap)
while len(heap) > 1:
    a = -heapq.heappop(heap); b = -heapq.heappop(heap)
    if a != b:
        heapq.heappush(heap, -(a - b))
print(-heap[0] if heap else 0)`,

  'running-median-lower': `import sys, heapq
data = sys.stdin.read().split()
n = int(data[0]); arr = list(map(int, data[1:1+n]))
low = []; high = []; out = []
for x in arr:
    if not low or x <= -low[0]:
        heapq.heappush(low, -x)
    else:
        heapq.heappush(high, x)
    if len(low) > len(high) + 1:
        heapq.heappush(high, -heapq.heappop(low))
    elif len(high) > len(low):
        heapq.heappush(low, -heapq.heappop(high))
    out.append(str(-low[0]))
print(" ".join(out))`,

  'number-of-islands': `import sys
from collections import deque
data = sys.stdin.read().split()
m = int(data[0]); n = int(data[1]); grid = [list(row) for row in data[2:2+m]]
count = 0
for r in range(m):
    for c in range(n):
        if grid[r][c] == "1":
            count += 1
            grid[r][c] = "0"
            q = deque([(r, c)])
            while q:
                x, y = q.popleft()
                for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < m and 0 <= ny < n and grid[nx][ny] == "1":
                        grid[nx][ny] = "0"
                        q.append((nx, ny))
print(count)`,

  'course-schedule': `import sys
from collections import deque, defaultdict
data = sys.stdin.read().split()
n = int(data[0]); m = int(data[1])
graph = defaultdict(list); indeg = [0] * n
p = 2
for _ in range(m):
    a = int(data[p]); b = int(data[p+1]); p += 2
    graph[b].append(a); indeg[a] += 1
q = deque(i for i in range(n) if indeg[i] == 0)
taken = 0
while q:
    u = q.popleft(); taken += 1
    for v in graph[u]:
        indeg[v] -= 1
        if indeg[v] == 0:
            q.append(v)
print("YES" if taken == n else "NO")`,

  'shortest-path-weighted': `import sys, heapq
from collections import defaultdict
data = sys.stdin.read().split()
n = int(data[0]); m = int(data[1]); s = int(data[2]); t = int(data[3])
graph = defaultdict(list); p = 4
for _ in range(m):
    u = int(data[p]); v = int(data[p+1]); w = int(data[p+2]); p += 3
    graph[u].append((v, w)); graph[v].append((u, w))
INF = 10**30
dist = [INF] * n; dist[s] = 0
heap = [(0, s)]
while heap:
    d, u = heapq.heappop(heap)
    if d > dist[u]: continue
    if u == t: break
    for v, w in graph[u]:
        nd = d + w
        if nd < dist[v]:
            dist[v] = nd; heapq.heappush(heap, (nd, v))
print(dist[t] if dist[t] < INF else -1)`,

  'climb-stairs-dp': `n = int(input())
a, b = 1, 1
for _ in range(n):
    a, b = b, a + b
print(a)`,

  'house-robber': `import sys
data = sys.stdin.read().split()
n = int(data[0]); arr = list(map(int, data[1:1+n]))
prev2 = prev1 = 0
for x in arr:
    prev2, prev1 = prev1, max(prev1, prev2 + x)
print(prev1)`,

  'coin-change': `import sys
data = sys.stdin.read().split()
n = int(data[0]); amount = int(data[1]); coins = list(map(int, data[2:2+n]))
INF = amount + 1
dp = [0] + [INF] * amount
for a in range(1, amount + 1):
    for c in coins:
        if c <= a:
            dp[a] = min(dp[a], dp[a - c] + 1)
print(dp[amount] if dp[amount] <= amount else -1)`,

  'maximum-activities': `import sys
data = sys.stdin.read().split()
n = int(data[0])
intervals = []
p = 1
for _ in range(n):
    intervals.append((int(data[p]), int(data[p+1]))); p += 2
intervals.sort(key=lambda x: x[1])
count = 0; last_end = -1
for start, end in intervals:
    if start >= last_end:
        count += 1; last_end = end
print(count)`,

  'jump-game-min-jumps': `import sys
data = sys.stdin.read().split()
n = int(data[0]); nums = list(map(int, data[1:1+n]))
if n == 1:
    print(0)
else:
    jumps = 0; current_end = 0; farthest = 0; ok = False
    for i in range(n - 1):
        farthest = max(farthest, i + nums[i])
        if i == current_end:
            if farthest == current_end:
                break
            jumps += 1; current_end = farthest
            if current_end >= n - 1:
                ok = True; break
    print(jumps if ok else -1)`,

  'gas-station-start': `import sys
data = sys.stdin.read().split()
n = int(data[0]); gas = list(map(int, data[1:1+n])); cost = list(map(int, data[1+n:1+2*n]))
tank = 0; total = 0; start = 0
for i in range(n):
    diff = gas[i] - cost[i]
    tank += diff; total += diff
    if tank < 0:
        start = i + 1; tank = 0
print(start if total >= 0 and start < n else -1)`,

  'single-number': `import sys
data = sys.stdin.read().split()
n = int(data[0]); arr = list(map(int, data[1:1+n]))
r = 0
for x in arr:
    r ^= x
print(r)`,

  'merge-intervals': `import sys
data = sys.stdin.read().split()
n = int(data[0]); intervals = []; p = 1
for _ in range(n):
    intervals.append((int(data[p]), int(data[p+1]))); p += 2
intervals.sort()
merged = []
for l, r in intervals:
    if merged and l <= merged[-1][1]:
        merged[-1][1] = max(merged[-1][1], r)
    else:
        merged.append([l, r])
out = [str(len(merged))] + [f"{l} {r}" for l, r in merged]
print("\\n".join(out))`,

  'trapping-rain-water': `import sys
data = sys.stdin.read().split()
n = int(data[0]); h = list(map(int, data[1:1+n]))
l, r = 0, n - 1; left_max = right_max = 0; water = 0
while l < r:
    if h[l] < h[r]:
        left_max = max(left_max, h[l])
        water += left_max - h[l]; l += 1
    else:
        right_max = max(right_max, h[r])
        water += right_max - h[r]; r -= 1
print(water)`,
};
