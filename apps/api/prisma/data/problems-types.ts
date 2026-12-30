export type RawTest = [input: string, output: string, isSample?: boolean, explanation?: string];

export type ProblemSeed = {
  slug: string;
  title: string;
  titleKn: string;
  world: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  order: number;
  isBoss: boolean;
  xpReward: number;
  topics: string[];
  statement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  hints: string[];
  editorial: string;
  timeLimitMs: number;
  memoryLimitMb: number;
  tests: { input: string; output: string; isSample: boolean; explanation?: string }[];
  examples: { input: string; output: string; explanation?: string }[];
  starterCode: Record<string, string>;
};

type ProblemInput = Omit<ProblemSeed, 'tests' | 'examples' | 'starterCode' | 'isBoss' | 'timeLimitMs' | 'memoryLimitMb'> & {
  tests: RawTest[];
  isBoss?: boolean;
  timeLimitMs?: number;
  memoryLimitMb?: number;
};

const comment = (title: string) => `DSA MONSTER · ${title}`;

export function starters(title: string): Record<string, string> {
  const note = comment(title);
  return {
    python: `import sys\n\n# ${note}\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    # TODO: parse the input and print the answer\n    print(0)\n\nif __name__ == "__main__":\n    solve()\n`,
    javascript: `// ${note}\nconst data = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/);\nif (data.length === 0 || (data.length === 1 && data[0] === "")) process.exit(0);\n// TODO: parse the input and print the answer\nconsole.log(0);\n`,
    cpp: `// ${note}\n#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // TODO: read input and print the answer\n    cout << 0 << '\\n';\n    return 0;\n}\n`,
    c: `// ${note}\n#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main(void) {\n    /* TODO: read input and print the answer */\n    printf("0\\n");\n    return 0;\n}\n`,
    java: `// ${note}\nimport java.util.*;\nimport java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws IOException {\n        Scanner sc = new Scanner(System.in);\n        // TODO: read input and print the answer\n        System.out.println(0);\n    }\n}\n`,
  };
}

export function defineProblem(p: ProblemInput): ProblemSeed {
  const tests = p.tests.map(([input, output, isSample = false, explanation]) => ({
    input,
    output,
    isSample,
    explanation,
  }));
  const examples = tests
    .filter((t) => t.isSample)
    .map((t) => ({ input: t.input, output: t.output, explanation: t.explanation }));
  return {
    ...p,
    isBoss: p.isBoss ?? false,
    timeLimitMs: p.timeLimitMs ?? 2000,
    memoryLimitMb: p.memoryLimitMb ?? 128,
    tests,
    examples,
    starterCode: starters(p.title),
  };
}
