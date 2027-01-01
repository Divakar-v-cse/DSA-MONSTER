/**
 * Reference solutions used ONLY by the automated tests to pass the language-track final exams.
 * Python solutions come from the Arena bank (ARENA_PROBLEMS[].solution); the C, C++, Java and
 * JavaScript solutions below are written by hand for the same problems. Never imported by the API.
 */
export const EXAM_REFERENCE_SOLUTIONS: Record<string, Record<string, string>> = {
  'arena-max-in-array': {
    c: `#include <stdio.h>
int main() {
    int n, x, best = 0;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) {
        scanf("%d", &x);
        if (i == 0 || x > best) best = x;
    }
    printf("%d", best);
    return 0;
}
`,
  },
  'arena-l2-prime-check': {
    c: `#include <stdio.h>
int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    if (n < 2) { printf("NO"); return 0; }
    int prime = 1;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) { prime = 0; break; }
    }
    printf(prime ? "YES" : "NO");
    return 0;
}
`,
  },
  'arena-l2-fibonacci': {
    cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
    int n; if (!(cin >> n)) return 0;
    long long a = 0, b = 1;
    for (int i = 0; i < n; i++) { long long c = a + b; a = b; b = c; }
    cout << a;
    return 0;
}
`,
  },
  'arena-count-vowels': {
    cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
    string s; if (!(cin >> s)) return 0;
    string v = "aeiouAEIOU";
    int count = 0;
    for (char ch : s) if (v.find(ch) != string::npos) count++;
    cout << count;
    return 0;
}
`,
  },
  'arena-reverse-string': {
    java: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNext() ? sc.next() : "";
        System.out.print(new StringBuilder(s).reverse().toString());
    }
}
`,
  },
  'arena-l2-count-negatives': {
    java: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int count = 0;
        for (int i = 0; i < n; i++) if (sc.nextInt() < 0) count++;
        System.out.print(count);
    }
}
`,
  },
  'arena-sum-of-evens': {
    javascript: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
const n = data[0];
let sum = 0;
for (let i = 1; i <= n; i++) if (data[i] % 2 === 0) sum += data[i];
console.log(sum);
`,
  },
  'arena-l2-first-unique-char': {
    javascript: `const s = (require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/)[0]) || '';
const count = {};
for (const ch of s) count[ch] = (count[ch] || 0) + 1;
let ans = -1;
for (let i = 0; i < s.length; i++) if (count[s[i]] === 1) { ans = i; break; }
console.log(ans);
`,
  },
};

/** Broken programs used to prove the judge verdicts through the exam path. */
export const EXAM_BROKEN_PROGRAMS: Record<string, Record<string, string>> = {
  c: {
    wrong: `#include <stdio.h>\nint main() { printf("0"); return 0; }\n`,
    compile: `#include <stdio.h>\nint main( { return 0; }\n`,
    runtime: `#include <stdio.h>\nint main() { int *p = 0; *p = 1; printf("%d", *p); return 0; }\n`,
    timeout: `int main() { volatile long x = 0; while (1) { x++; } return 0; }\n`,
  },
  cpp: {
    wrong: `#include <iostream>\nint main() { std::cout << 0; return 0; }\n`,
    compile: `#include <iostream>\nint main( { return 0; }\n`,
    runtime: `#include <iostream>\nint main() { int *p = nullptr; *p = 1; std::cout << *p; return 0; }\n`,
    timeout: `int main() { volatile long x = 0; while (true) { x++; } return 0; }\n`,
  },
  java: {
    wrong: `public class Main { public static void main(String[] a) { System.out.print(0); } }\n`,
    compile: `public class Main { public static void main(String[] a) { oops } }\n`,
    runtime: `public class Main { public static void main(String[] a) { int x = 1 / 0; System.out.print(x); } }\n`,
    timeout: `public class Main { public static void main(String[] a) { long x = 0; while (true) { x++; } } }\n`,
  },
  javascript: {
    wrong: `console.log(0);\n`,
    compile: `function ( { not valid javascript\n`,
    runtime: `throw new Error('boom');\n`,
    timeout: `let x = 0; while (true) { x++; }\n`,
  },
};
