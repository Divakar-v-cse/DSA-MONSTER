import type { IoPattern, LangKey } from './track-problem-types';

/**
 * Starter scaffolds for track problems. Each scaffold reads the input in the
 * idiom of its language and leaves the actual work to the student.
 * They are intentionally incomplete: running one unchanged produces no answer.
 */

const TODO = '# TODO: compute the answer and print it';

const PY: Record<IoPattern, string> = {
  none: `import sys\n\ndef solve():\n    ${TODO}\n\nif __name__ == "__main__":\n    solve()`,
  int: `import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    n = int(data[0])\n    ${TODO}\n\nif __name__ == "__main__":\n    solve()`,
  twoInts: `import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    a, b = int(data[0]), int(data[1])\n    ${TODO}\n\nif __name__ == "__main__":\n    solve()`,
  threeInts: `import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    a, b, c = int(data[0]), int(data[1]), int(data[2])\n    ${TODO}\n\nif __name__ == "__main__":\n    solve()`,
  line: `import sys\n\ndef solve():\n    line = sys.stdin.readline().rstrip("\\r\\n")\n    ${TODO}\n\nif __name__ == "__main__":\n    solve()`,
  array: `import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    n = int(data[0])\n    arr = list(map(int, data[1:1 + n]))\n    ${TODO}\n\nif __name__ == "__main__":\n    solve()`,
  arrayK: `import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    n, k = int(data[0]), int(data[1])\n    arr = list(map(int, data[2:2 + n]))\n    ${TODO}\n\nif __name__ == "__main__":\n    solve()`,
  arrayTarget: `import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    n, target = int(data[0]), int(data[1])\n    arr = list(map(int, data[2:2 + n]))\n    ${TODO}\n\nif __name__ == "__main__":\n    solve()`,
  twoArrays: `import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    n, m = int(data[0]), int(data[1])\n    a = list(map(int, data[2:2 + n]))\n    b = list(map(int, data[2 + n:2 + n + m]))\n    ${TODO}\n\nif __name__ == "__main__":\n    solve()`,
  pairs: `import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    n = int(data[0])\n    pairs = [(int(data[1 + 2 * i]), int(data[2 + 2 * i])) for i in range(n)]\n    ${TODO}\n\nif __name__ == "__main__":\n    solve()`,
  schedule: `import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    n, m = int(data[0]), int(data[1])\n    edges = [(int(data[2 + 2 * i]), int(data[3 + 2 * i])) for i in range(m)]\n    ${TODO}\n\nif __name__ == "__main__":\n    solve()`,
  grid: `import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    r, c = int(data[0]), int(data[1])\n    grid = data[2:2 + r]\n    ${TODO}\n\nif __name__ == "__main__":\n    solve()`,
};

const C: Record<IoPattern, string> = {
  none: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    // TODO: print the required output\n    return 0;\n}`,
  int: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    int n;\n    if (scanf("%d", &n) != 1) return 0;\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  twoInts: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    int a, b;\n    if (scanf("%d %d", &a, &b) != 2) return 0;\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  threeInts: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    int a, b, c;\n    if (scanf("%d %d %d", &a, &b, &c) != 3) return 0;\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  line: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char s[100005];\n    if (!fgets(s, sizeof(s), stdin)) return 0;\n    s[strcspn(s, "\\r\\n")] = '\\0';\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  array: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    int n;\n    if (scanf("%d", &n) != 1) return 0;\n    int arr[100005];\n    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  arrayK: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    int n, k;\n    if (scanf("%d %d", &n, &k) != 2) return 0;\n    int arr[100005];\n    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  arrayTarget: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    int n, target;\n    if (scanf("%d %d", &n, &target) != 2) return 0;\n    int arr[100005];\n    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  twoArrays: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    int n, m;\n    if (scanf("%d %d", &n, &m) != 2) return 0;\n    int a[100005], b[100005];\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    for (int i = 0; i < m; i++) scanf("%d", &b[i]);\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  pairs: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    int n;\n    if (scanf("%d", &n) != 1) return 0;\n    int left[100005], right[100005];\n    for (int i = 0; i < n; i++) scanf("%d %d", &left[i], &right[i]);\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  schedule: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    int n, m;\n    if (scanf("%d %d", &n, &m) != 2) return 0;\n    int from[200005], to[200005];\n    for (int i = 0; i < m; i++) scanf("%d %d", &from[i], &to[i]);\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  grid: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    int r, c;\n    if (scanf("%d %d", &r, &c) != 2) return 0;\n    char grid[305][305];\n    for (int i = 0; i < r; i++) scanf("%s", grid[i]);\n    // TODO: compute the answer and print it\n    return 0;\n}`,
};

const CPP: Record<IoPattern, string> = {
  none: `#include <iostream>\nusing namespace std;\n\nint main() {\n    // TODO: print the required output\n    return 0;\n}`,
  int: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  twoInts: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b;\n    cin >> a >> b;\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  threeInts: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b, c;\n    cin >> a >> b >> c;\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  line: `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string s;\n    getline(cin, s);\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  array: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    vector<int> arr(n);\n    for (int i = 0; i < n; i++) cin >> arr[i];\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  arrayK: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n, k;\n    cin >> n >> k;\n    vector<int> arr(n);\n    for (int i = 0; i < n; i++) cin >> arr[i];\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  arrayTarget: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n, target;\n    cin >> n >> target;\n    vector<int> arr(n);\n    for (int i = 0; i < n; i++) cin >> arr[i];\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  twoArrays: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n, m;\n    cin >> n >> m;\n    vector<int> a(n), b(m);\n    for (int i = 0; i < n; i++) cin >> a[i];\n    for (int i = 0; i < m; i++) cin >> b[i];\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  pairs: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    vector<pair<int, int>> pairs(n);\n    for (int i = 0; i < n; i++) cin >> pairs[i].first >> pairs[i].second;\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  schedule: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n, m;\n    cin >> n >> m;\n    vector<pair<int, int>> edges(m);\n    for (int i = 0; i < m; i++) cin >> edges[i].first >> edges[i].second;\n    // TODO: compute the answer and print it\n    return 0;\n}`,
  grid: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    int r, c;\n    cin >> r >> c;\n    vector<string> grid(r);\n    for (int i = 0; i < r; i++) cin >> grid[i];\n    // TODO: compute the answer and print it\n    return 0;\n}`,
};

const JAVA_DECLS: Record<IoPattern, string> = {
  none: '',
  int: '        int n = sc.nextInt();',
  twoInts: '        int a = sc.nextInt();\n        int b = sc.nextInt();',
  threeInts: '        int a = sc.nextInt();\n        int b = sc.nextInt();\n        int c = sc.nextInt();',
  line: '        String s = sc.hasNextLine() ? sc.nextLine() : "";',
  array: '        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();',
  arrayK: '        int n = sc.nextInt();\n        int k = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();',
  arrayTarget: '        int n = sc.nextInt();\n        int target = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();',
  twoArrays: '        int n = sc.nextInt();\n        int m = sc.nextInt();\n        int[] a = new int[n];\n        int[] b = new int[m];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        for (int i = 0; i < m; i++) b[i] = sc.nextInt();',
  pairs: '        int n = sc.nextInt();\n        int[][] pairs = new int[n][2];\n        for (int i = 0; i < n; i++) {\n            pairs[i][0] = sc.nextInt();\n            pairs[i][1] = sc.nextInt();\n        }',
  schedule: '        int n = sc.nextInt();\n        int m = sc.nextInt();\n        int[][] edges = new int[m][2];\n        for (int i = 0; i < m; i++) {\n            edges[i][0] = sc.nextInt();\n            edges[i][1] = sc.nextInt();\n        }',
  grid: '        int r = sc.nextInt();\n        int c = sc.nextInt();\n        String[] grid = new String[r];\n        for (int i = 0; i < r; i++) grid[i] = sc.next();',
};

function javaStarter(io: IoPattern): string {
  const decls = JAVA_DECLS[io];
  return [
    'import java.util.*;',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Scanner sc = new Scanner(System.in);',
    decls,
    '        // TODO: compute the answer and print it',
    '    }',
    '}',
  ].join('\n');
}

const JS: Record<IoPattern, string> = {
  none: `// TODO: print the required output`,
  int: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/);\nconst n = Number(data[0]);\n// TODO: compute the answer and print it`,
  twoInts: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/);\nconst a = Number(data[0]), b = Number(data[1]);\n// TODO: compute the answer and print it`,
  threeInts: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/);\nconst a = Number(data[0]), b = Number(data[1]), c = Number(data[2]);\n// TODO: compute the answer and print it`,
  line: `const lines = require('fs').readFileSync(0, 'utf8').replace(/\\r/g, '').split('\\n');\nconst s = lines[0];\n// TODO: compute the answer and print it`,
  array: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/);\nconst n = Number(data[0]);\nconst arr = data.slice(1, 1 + n).map(Number);\n// TODO: compute the answer and print it`,
  arrayK: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/);\nconst n = Number(data[0]), k = Number(data[1]);\nconst arr = data.slice(2, 2 + n).map(Number);\n// TODO: compute the answer and print it`,
  arrayTarget: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/);\nconst n = Number(data[0]), target = Number(data[1]);\nconst arr = data.slice(2, 2 + n).map(Number);\n// TODO: compute the answer and print it`,
  twoArrays: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/);\nconst n = Number(data[0]), m = Number(data[1]);\nconst a = data.slice(2, 2 + n).map(Number);\nconst b = data.slice(2 + n, 2 + n + m).map(Number);\n// TODO: compute the answer and print it`,
  pairs: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/);\nconst n = Number(data[0]);\nconst pairs = [];\nfor (let i = 0; i < n; i++) pairs.push([Number(data[1 + 2 * i]), Number(data[2 + 2 * i])]);\n// TODO: compute the answer and print it`,
  schedule: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/);\nconst n = Number(data[0]), m = Number(data[1]);\nconst edges = [];\nfor (let i = 0; i < m; i++) edges.push([Number(data[2 + 2 * i]), Number(data[3 + 2 * i])]);\n// TODO: compute the answer and print it`,
  grid: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/);\nconst r = Number(data[0]), c = Number(data[1]);\nconst grid = data.slice(2, 2 + r);\n// TODO: compute the answer and print it`,
};

export function starterFor(lang: LangKey, io: IoPattern): string {
  switch (lang) {
    case 'python':
      return PY[io];
    case 'c':
      return C[io];
    case 'cpp':
      return CPP[io];
    case 'java':
      return javaStarter(io);
    case 'javascript':
      return JS[io];
  }
}
