/**
 * Problem Solving Arena — original problem bank authored for DSA MONSTER.
 * Every statement, example and test below is DSA MONSTER's own work (stdio based, so the same
 * tests run in Python, C, C++, Java and JavaScript). External platforms are referenced by link only.
 *
 * Reference solution (Python) is kept for verification and never sent to the browser.
 */
import { ARENA_PROBLEMS_B2 } from './arena-bank-2';
import { ARENA_PROBLEMS_B3 } from './arena-bank-3';
import { ARENA_PROBLEMS_B4 } from './arena-bank-4';
import { ARENA_PROBLEMS_B5 } from './arena-bank-5';
import { ARENA_PROBLEMS_B6 } from './arena-bank-6';
import { ARENA_PROBLEMS_B7 } from './arena-bank-7';

export type ArenaProblemSpec = {
  slug: string;
  title: string;
  titleKn: string;
  level: 1 | 2 | 3 | 4 | 5;
  difficulty: 'BEGINNER' | 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT';
  tags: string[];
  statement: string;
  constraints: string;
  examples: { input: string; output: string; explanation?: string }[];
  tests: { input: string; output: string }[];
  hints: string[];
  solution: string;
  timeLimitMs?: number;
  complexity?: string;
  explanation?: string;
  visualizer?: string;
};

const STARTERS: Record<string, string> = {
  python: '# Read input from stdin (sys.stdin) and print the answer to stdout.\nimport sys\n\ndata = sys.stdin.read().split()\n',
  javascript: "// Read input from stdin and print the answer to stdout.\nconst data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/);\n",
  c: '#include <stdio.h>\n\nint main(void) {\n    /* read input with scanf and print the answer with printf */\n    return 0;\n}\n',
  cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // read input with cin and print the answer with cout\n    return 0;\n}\n',
  java: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // read input with sc and print the answer with System.out\n    }\n}\n',
};

export function arenaStarter(): Record<string, string> {
  return { ...STARTERS };
}

/** External practice platforms — linked for attribution only, never scraped or presented as integrated. */
export const ARENA_REFERENCES: { name: string; url: string; note: string }[] = [
  { name: 'LeetCode', url: 'https://leetcode.com/problemset/', note: 'Problem discovery and difficulty reference' },
  { name: 'CodeChef', url: 'https://www.codechef.com/practice', note: 'Practice tracks and contest style' },
  { name: 'Codeforces', url: 'https://codeforces.com/problemset', note: 'Competitive programming problemset' },
  { name: 'HackerRank', url: 'https://www.hackerrank.com/domains/algorithms', note: 'Algorithm domain practice' },
];

const ARENA_BASE: ArenaProblemSpec[] = [
  // ------------------------------------------------------------------ LEVEL 1 — BEGINNER
  {
    slug: 'arena-max-in-array', title: 'Find the Maximum', titleKn: 'ಗರಿಷ್ಠ ಸಂಖ್ಯೆ ಕಂಡುಹಿಡಿಯಿರಿ', level: 1, difficulty: 'BEGINNER',
    tags: ['arrays', 'loops', 'comparisons'],
    statement: 'The first line contains an integer n. The second line contains n integers.\nPrint the largest number in the array.',
    constraints: '1 <= n <= 1000\n-10^9 <= each number <= 10^9',
    examples: [{ input: '5\n3 9 2 7 1', output: '9', explanation: 'Comparing each element with the current maximum: 3 → 9 → 9 → 9 → 9.' }],
    tests: [{ input: '4\n-5 -2 -9 -1', output: '-1' }, { input: '1\n42', output: '42' }, { input: '6\n10 10 7 10 3 2', output: '10' }],
    hints: ['Start with the first element as the current maximum (do not start from 0 — all numbers may be negative).', 'Loop from the second element and replace the maximum whenever you see a bigger value.', 'Print the final maximum.'],
    solution: 'n = int(input())\narr = list(map(int, input().split()))\nbest = arr[0]\nfor x in arr[1:]:\n    if x > best:\n        best = x\nprint(best)',
  },
  {
    slug: 'arena-sum-of-evens', title: 'Sum of Even Numbers', titleKn: 'ಸಮ ಸಂಖ್ಯೆಗಳ ಮೊತ್ತ', level: 1, difficulty: 'BEGINNER',
    tags: ['arrays', 'loops', 'conditions'],
    statement: 'The first line contains n. The second line contains n integers.\nPrint the sum of all even numbers in the array (print 0 if there are none).',
    constraints: '1 <= n <= 1000\n-10^4 <= each number <= 10^4',
    examples: [{ input: '6\n1 2 3 4 5 6', output: '12', explanation: 'The even numbers are 2 + 4 + 6 = 12.' }],
    tests: [{ input: '3\n1 3 5', output: '0' }, { input: '4\n-2 4 -6 7', output: '-4' }, { input: '2\n0 -8', output: '-8' }],
    hints: ['A number x is even when x % 2 == 0 (this also works for negative numbers in Python, C, C++, Java and JavaScript).', 'Keep a running total and add only the even elements.', 'Print 0 automatically when nothing was added.'],
    solution: 'n = int(input())\narr = list(map(int, input().split()))\ntotal = 0\nfor x in arr:\n    if x % 2 == 0:\n        total += x\nprint(total)',
  },
  {
    slug: 'arena-count-vowels', title: 'Count the Vowels', titleKn: 'ಸ್ವರಗಳನ್ನು ಎಣಿಸಿ', level: 1, difficulty: 'BEGINNER',
    tags: ['strings', 'loops', 'conditions'],
    statement: 'Read one word (letters only). Print how many vowels (a, e, i, o, u — in lowercase or uppercase) it contains.',
    constraints: '1 <= length of the word <= 1000',
    examples: [{ input: 'Hello', output: '2', explanation: 'e and o are vowels.' }],
    tests: [{ input: 'AEIOU', output: '5' }, { input: 'rhythm', output: '0' }, { input: 'Programming', output: '3' }],
    hints: ['Loop over every character of the word.', 'Check if the lowercase character is in "aeiou".', 'Count with a variable that starts at 0.'],
    solution: 'word = input()\ncount = 0\nfor ch in word:\n    if ch.lower() in "aeiou":\n        count += 1\nprint(count)',
  },
  {
    slug: 'arena-reverse-string', title: 'Reverse a String', titleKn: 'ಸ್ಟ್ರಿಂಗ್ ಅನ್ನು ಹಿಂತಿರುಗಿಸಿ', level: 1, difficulty: 'BEGINNER',
    tags: ['strings', 'loops'],
    statement: 'Read one word. Print the word reversed.',
    constraints: '1 <= length of the word <= 1000',
    examples: [{ input: 'monster', output: 'retsnom' }],
    tests: [{ input: 'ab', output: 'ba' }, { input: 'x', output: 'x' }, { input: 'DSA', output: 'ASD' }],
    hints: ['Start from the last character and move to the first.', 'You can build the answer with result = result + ch, or with slicing text[::-1] in Python.', 'You can also slice the whole string with text[::-1] in Python.'],
    solution: 'word = input()\nrev = ""\nfor i in range(len(word) - 1, -1, -1):\n    rev += word[i]\nprint(rev)',
  },
  {
    slug: 'arena-multiplication-table', title: 'Multiplication Table', titleKn: 'ಗುಣಾಕಾರ ಕೋಷ್ಟಕ', level: 1, difficulty: 'BEGINNER',
    tags: ['loops', 'math'],
    statement: 'Read an integer n. Print the first 5 rows of its multiplication table in the form:\n\nn x i = result\n\nfor i from 1 to 5.',
    constraints: '1 <= n <= 100',
    examples: [{ input: '3', output: '3 x 1 = 3\n3 x 2 = 6\n3 x 3 = 9\n3 x 4 = 12\n3 x 5 = 15' }],
    tests: [{ input: '7', output: '7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35' }, { input: '1', output: '1 x 1 = 1\n1 x 2 = 2\n1 x 3 = 3\n1 x 4 = 4\n1 x 5 = 5' }, { input: '10', output: '10 x 1 = 10\n10 x 2 = 20\n10 x 3 = 30\n10 x 4 = 40\n10 x 5 = 50' }],
    hints: ['Use a loop that runs 5 times.', 'Print exactly: n, space, x, space, i, space, =, space, n*i — using an f-string in Python.', 'Each row is a separate print().'],
    solution: 'n = int(input())\nfor i in range(1, 6):\n    print(f"{n} x {i} = {n * i}")',
  },

  // ------------------------------------------------------------------ LEVEL 2 — EASY
  {
    slug: 'arena-binary-search', title: 'Binary Search', titleKn: 'ಬೈನರಿ ಸರ್ಚ್', level: 2, difficulty: 'EASY',
    tags: ['arrays', 'searching', 'binary search'],
    statement: 'The first line contains n. The second line contains n integers sorted in ascending order. The third line contains the target.\nPrint the 0-based index of the target, or -1 if it is not present.',
    constraints: '1 <= n <= 10^5\n-10^9 <= numbers, target <= 10^9',
    examples: [{ input: '5\n1 3 5 7 9\n5', output: '2', explanation: 'low=0, high=4 → mid=2 → arr[2] is 5, the target. Answer: index 2.' }],
    tests: [{ input: '4\n2 4 6 8\n5', output: '-1' }, { input: '1\n10\n10', output: '0' }, { input: '6\n1 2 3 4 5 6\n1', output: '0' }],
    hints: ['Keep two indexes: low = 0 and high = n - 1.', 'mid = (low + high) // 2; if arr[mid] == target you are done.', 'If arr[mid] < target move low to mid + 1, otherwise move high to mid - 1.'],
    solution: 'n = int(input())\narr = list(map(int, input().split()))\ntarget = int(input())\nlow, high = 0, n - 1\nans = -1\nwhile low <= high:\n    mid = (low + high) // 2\n    if arr[mid] == target:\n        ans = mid\n        break\n    if arr[mid] < target:\n        low = mid + 1\n    else:\n        high = mid - 1\nprint(ans)',
  },
  {
    slug: 'arena-two-sum', title: 'Two Sum Returns', titleKn: 'ಟೂ ಸಮ್', level: 2, difficulty: 'EASY',
    tags: ['arrays', 'hash map', 'loops'],
    statement: 'The first line contains n. The second line contains n integers. The third line contains a target.\nPrint the two 0-based indexes i < j of the first pair (smallest i, then smallest j) whose values add up to the target. If no pair exists, print -1 -1.',
    constraints: '2 <= n <= 2000\n-10^9 <= numbers, target <= 10^9',
    examples: [{ input: '5\n2 7 11 15\n9', output: '0 1', explanation: 'numbers[0] + numbers[1] = 2 + 7 = 9.' }],
    tests: [{ input: '3\n3 2 4\n6', output: '1 2' }, { input: '3\n3 3\n6', output: '0 1' }, { input: '3\n1 2 3\n7', output: '-1 -1' }, { input: '2\n-3 3\n0', output: '0 1' }],
    hints: ['Try every pair with i < j using two nested loops.', 'Stop and print as soon as a pair matches — the order of loops guarantees the first pair.', 'If the loops finish without a match, print -1 -1.'],
    solution: 'n = int(input())\narr = list(map(int, input().split()))\ntarget = int(input())\nans = (-1, -1)\nfound = False\nfor i in range(n):\n    for j in range(i + 1, n):\n        if arr[i] + arr[j] == target:\n            ans = (i, j)\n            found = True\n            break\n    if found:\n        break\nprint(ans[0], ans[1])',
  },
  {
    slug: 'arena-most-frequent-char', title: 'Most Frequent Character', titleKn: 'ಅತಿ ಹೆಚ್ಚು ಬಾರಿ ಬರುವ ಅಕ್ಷರ', level: 2, difficulty: 'EASY',
    tags: ['strings', 'hash map', 'frequency counting'],
    statement: 'Read one lowercase word. Print the character that appears the most times. If several characters tie, print the one that comes first alphabetically.',
    constraints: '1 <= length of the word <= 10^5',
    examples: [{ input: 'aabbbcc', output: 'b', explanation: 'a → 2, b → 3, c → 2. b has the highest count.' }],
    tests: [{ input: 'mississippi', output: 'i' }, { input: 'zzza', output: 'z' }, { input: 'abc', output: 'a' }],
    hints: ['Count each character in a dictionary (map).', 'Track the best character while scanning the counts; on a tie keep the alphabetically smaller one.', 'Iterate over the counts and keep the best (count, character) pair.'],
    solution: 'word = input()\ncounts = {}\nfor ch in word:\n    counts[ch] = counts.get(ch, 0) + 1\nbest_ch = None\nbest_count = 0\nfor ch, cnt in counts.items():\n    if cnt > best_count or (cnt == best_count and ch < best_ch):\n        best_ch = ch\n        best_count = cnt\nprint(best_ch)',
  },
  {
    slug: 'arena-palindrome-check', title: 'Palindrome Check', titleKn: 'ಪಾಲಿಂಡ್ರೋಮ್ ಪರಿಶೀಲನೆ', level: 2, difficulty: 'EASY',
    tags: ['strings', 'two pointers'],
    statement: 'Read one lowercase word. Print YES if it reads the same forwards and backwards, otherwise print NO.',
    constraints: '1 <= length of the word <= 10^5',
    examples: [{ input: 'madam', output: 'YES' }],
    tests: [{ input: 'python', output: 'NO' }, { input: 'level', output: 'YES' }, { input: 'ab', output: 'NO' }, { input: 'aa', output: 'YES' }],
    hints: ['Compare the character at the left index with the character at the right index.', 'Move left forward and right backward until they meet.', 'If any pair differs, the answer is NO.'],
    solution: 'word = input()\nleft, right = 0, len(word) - 1\nok = True\nwhile left < right:\n    if word[left] != word[right]:\n        ok = False\n        break\n    left += 1\n    right -= 1\nprint("YES" if ok else "NO")',
  },
  {
    slug: 'arena-factorial', title: 'Factorial', titleKn: 'ಫ್ಯಾಕ್ಟೋರಿಯಲ್', level: 2, difficulty: 'EASY',
    tags: ['loops', 'math', 'recursion'],
    statement: 'Read an integer n and print n! (the product 1 × 2 × ... × n). Remember 0! = 1.',
    constraints: '0 <= n <= 12',
    examples: [{ input: '5', output: '120', explanation: '1 × 2 × 3 × 4 × 5 = 120.' }],
    tests: [{ input: '0', output: '1' }, { input: '1', output: '1' }, { input: '10', output: '3628800' }, { input: '12', output: '479001600' }],
    hints: ['Start with result = 1.', 'Multiply result by every number from 2 up to n.', 'A recursive version: fact(n) = n * fact(n - 1) with fact(0) = 1 — watch the call stack in the visualizer.'],
    solution: 'n = int(input())\nresult = 1\nfor i in range(2, n + 1):\n    result *= i\nprint(result)',
  },

  // ------------------------------------------------------------------ LEVEL 3 — INTERMEDIATE
  {
    slug: 'arena-pair-sum-sorted', title: 'Pair Sum in a Sorted Array', titleKn: 'ವಿಂಗಡಿತ ಅರೇಯಲ್ಲಿ ಜೋಡಿ ಮೊತ್ತ', level: 3, difficulty: 'MEDIUM',
    tags: ['arrays', 'two pointers'],
    statement: 'The first line contains n. The second line contains n integers sorted in ascending order. The third line contains a target.\nPrint YES if two different positions add up to the target, otherwise NO.',
    constraints: '2 <= n <= 10^5\n-10^9 <= numbers, target <= 10^9',
    examples: [{ input: '4\n1 2 4 7\n9', output: 'YES', explanation: '2 + 7 = 9.' }],
    tests: [{ input: '3\n1 5 9\n11', output: 'NO' }, { input: '2\n-3 3\n0', output: 'YES' }, { input: '5\n1 2 3 4 5\n4', output: 'YES' }],
    hints: ['Because the array is sorted, put one pointer at the start and one at the end.', 'If the sum is too small, move the left pointer right; if too large, move the right pointer left.', 'Stop when the pointers meet.'],
    solution: 'n = int(input())\narr = list(map(int, input().split()))\ntarget = int(input())\nleft, right = 0, n - 1\nfound = False\nwhile left < right:\n    s = arr[left] + arr[right]\n    if s == target:\n        found = True\n        break\n    if s < target:\n        left += 1\n    else:\n        right -= 1\nprint("YES" if found else "NO")',
  },
  {
    slug: 'arena-max-window-sum', title: 'Maximum Window Sum', titleKn: 'ಗರಿಷ್ಠ ವಿಂಡೋ ಮೊತ್ತ', level: 3, difficulty: 'MEDIUM',
    tags: ['arrays', 'sliding window'],
    statement: 'The first line contains n and k. The second line contains n integers.\nPrint the largest sum of k consecutive elements.',
    constraints: '1 <= k <= n <= 10^5\n-10^4 <= each number <= 10^4',
    examples: [{ input: '6 3\n2 1 5 1 3 2', output: '9', explanation: 'Windows: [2,1,5]=8, [1,5,1]=7, [5,1,3]=9, [1,3,2]=6. The maximum is 9.' }],
    tests: [{ input: '5 2\n-1 -2 -3 -4 -5', output: '-3' }, { input: '3 1\n4 4 4', output: '4' }, { input: '4 4\n1 1 1 1', output: '4' }],
    hints: ['Add the first k elements to get the first window sum.', 'Slide the window: add the entering element and subtract the leaving element.', 'Keep track of the best sum seen so far (initialise it with the first window, not with 0).'],
    solution: 'n, k = map(int, input().split())\narr = list(map(int, input().split()))\nwindow = sum(arr[:k])\nbest = window\nfor i in range(k, n):\n    window += arr[i] - arr[i - k]\n    if window > best:\n        best = window\nprint(best)',
  },
  {
    slug: 'arena-valid-parentheses', title: 'Valid Brackets', titleKn: 'ಮಾನ್ಯ ಬ್ರಾಕೆಟ್‌ಗಳು', level: 3, difficulty: 'MEDIUM',
    tags: ['strings', 'stack'],
    statement: 'Read a string made only of the characters ( ) [ ] { }. Print YES if every opening bracket is closed by the matching bracket in the correct order, otherwise NO. An empty input line counts as YES.',
    constraints: '0 <= length of the string <= 10^5',
    examples: [{ input: '([{}])', output: 'YES' }],
    tests: [{ input: '()[]{}', output: 'YES' }, { input: '(]', output: 'NO' }, { input: '(()', output: 'NO' }, { input: ']', output: 'NO' }],
    hints: ['Use a stack (a list where you add and remove at the end).', 'Push opening brackets. For a closing bracket, the top of the stack must be its matching opener.', 'At the end the stack must be empty.'],
    solution: 's = input()\nstack = []\npairs = {")": "(", "]": "[", "}": "{"}\nok = True\nfor ch in s:\n    if ch in "([{":\n        stack.append(ch)\n    else:\n        if not stack or stack[-1] != pairs[ch]:\n            ok = False\n            break\n        stack.pop()\nif stack:\n    ok = False\nprint("YES" if ok else "NO")',
  },

  // ------------------------------------------------------------------ LEVEL 4 — ADVANCED
  {
    slug: 'arena-climb-stairs', title: 'Climbing Stairs', titleKn: 'ಮೆಟ್ಟಿಲು ಹತ್ತುವುದು', level: 4, difficulty: 'HARD',
    tags: ['dynamic programming', 'recursion', 'math'],
    statement: 'You are climbing a staircase with n steps. Each move you can climb 1 or 2 steps. Print how many different ways you can reach the top.',
    constraints: '1 <= n <= 45',
    examples: [{ input: '3', output: '3', explanation: '1+1+1, 1+2 and 2+1 are the three ways.' }],
    tests: [{ input: '1', output: '1' }, { input: '2', output: '2' }, { input: '5', output: '8' }, { input: '10', output: '89' }],
    hints: ['The number of ways to reach step n is ways(n-1) + ways(n-2).', 'Base cases: ways(1) = 1, ways(2) = 2.', 'A plain recursion repeats work — store results in a table (bottom-up) to finish instantly.'],
    solution: 'n = int(input())\nif n <= 2:\n    print(n)\nelse:\n    a, b = 1, 2\n    for _ in range(3, n + 1):\n        a, b = b, a + b\n    print(b)',
  },
];

export const ARENA_PROBLEMS: ArenaProblemSpec[] = [...ARENA_BASE, ...ARENA_PROBLEMS_B2, ...ARENA_PROBLEMS_B3, ...ARENA_PROBLEMS_B4, ...ARENA_PROBLEMS_B5, ...ARENA_PROBLEMS_B6, ...ARENA_PROBLEMS_B7];
