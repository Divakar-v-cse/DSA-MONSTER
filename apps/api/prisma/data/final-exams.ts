/**
 * G2 — Final examination definitions (source of truth, server-side only).
 *
 * Five language-track finals (python, c, cpp, java, javascript) and one comprehensive DSA final.
 * Question kinds: MCQ (options + answer index), OUTPUT (predict printed output), DEBUG (fix the bug —
 * type the corrected fragment), CODING (judged by the Arena sandbox judge against the problem's tests).
 * `answer` values are stored in the database and are NEVER included in student-facing payloads.
 * Seeded idempotently by scripts/seed-final-exams.ts.
 */
export type FinalExamQuestionSeed = {
  kind: 'MCQ' | 'OUTPUT' | 'DEBUG' | 'CODING';
  prompt: string;
  promptKn?: string;
  options?: string[];
  answer?: string;
  explanation?: string;
  points?: number;
  language?: string; // coding: python | c | cpp | java | javascript | any
  arenaProblemSlug?: string;
  starterCode?: string;
};

export type FinalExamSeed = {
  slug: string;
  kind: 'TRACK' | 'DSA';
  scope: string;
  languageKey?: string;
  title: string;
  titleKn: string;
  description: string;
  durationMin: number;
  passPercent: number;
  maxAttempts: number;
  requiresTopicsOf?: string;
  requiresCertsOf?: string;
  questions: FinalExamQuestionSeed[];
};

const TRACK_PASS = 70;

export const FINAL_EXAMS: FinalExamSeed[] = [
  {
    slug: 'final-python',
    kind: 'TRACK',
    scope: 'python',
    languageKey: 'python',
    title: 'Python Track Final Examination',
    titleKn: 'ಪೈಥಾನ್ ಟ್ರ್ಯಾಕ್ ಅಂತಿಮ ಪರೀಕ್ಷೆ',
    description: 'Final assessment for the Python track: syntax, types, output prediction, debugging and two judged coding tasks.',
    durationMin: 45,
    passPercent: TRACK_PASS,
    maxAttempts: 3,
    requiresTopicsOf: 'python',
    questions: [
      { kind: 'MCQ', prompt: 'Which keyword defines a function in Python?', options: ['func', 'def', 'function', 'fn'], answer: '1', explanation: 'Functions are introduced with the def keyword.' },
      { kind: 'MCQ', prompt: 'What is the type of the value returned by len("hello")?', options: ['int', 'str', 'float', 'bool'], answer: '0', explanation: 'len() always returns an int.' },
      { kind: 'MCQ', prompt: 'Which of these built-in types is immutable?', options: ['list', 'dict', 'tuple', 'set'], answer: '2', explanation: 'Tuples cannot be changed after creation.' },
      { kind: 'MCQ', prompt: 'What does 10 // 3 evaluate to?', options: ['3', '3.33', '4', '1'], answer: '0', explanation: '// is floor division: 10 / 3 = 3.33… floored to 3.' },
      { kind: 'OUTPUT', prompt: 'What does this print?\nprint([1, 2, 3][::-1])', answer: '[3, 2, 1]', points: 2, explanation: 'Slicing with a step of -1 reverses the list.' },
      { kind: 'OUTPUT', prompt: 'What does this print?\nx = [1, 2, 3]\nx.append(x)\nprint(len(x))', answer: '4', points: 2, explanation: 'append adds the list to itself as one more element, so the length becomes 4.' },
      { kind: 'DEBUG', prompt: 'This loop should print 1 2 3 but also prints 4:\nfor i in range(1, 5):\n    print(i)\nType the corrected range(...) call.', answer: 'range(1, 4)', points: 2, explanation: 'The stop value of range is exclusive, so it must be 4.' },
      { kind: 'DEBUG', prompt: 'This function should return the sum of squares but returns None:\ndef sq(n):\n    total = 0\n    for i in range(n):\n        total += i * i\n    print(total)\nType the keyword that must replace print.', answer: 'return', points: 2, explanation: 'print only displays; return hands the value back to the caller.' },
      { kind: 'CODING', prompt: 'Coding task — Second Largest: read n and n integers, print the second largest distinct value (or -1). All tests must pass.', language: 'python', arenaProblemSlug: 'arena-second-largest', points: 6 },
      { kind: 'CODING', prompt: 'Coding task — Rotate Left by K: rotate the array left by k positions and print the result. All tests must pass.', language: 'python', arenaProblemSlug: 'arena-l2-rotate-left', points: 6 },
    ],
  },
  {
    slug: 'final-c',
    kind: 'TRACK',
    scope: 'c',
    languageKey: 'c',
    title: 'C Track Final Examination',
    titleKn: 'ಸಿ ಟ್ರ್ಯಾಕ್ ಅಂತಿಮ ಪರೀಕ್ಷೆ',
    description: 'Final assessment for the C track: stdio, types, pointers, struct access, output prediction, debugging and two judged coding tasks.',
    durationMin: 45,
    passPercent: TRACK_PASS,
    maxAttempts: 3,
    requiresTopicsOf: 'c',
    questions: [
      { kind: 'MCQ', prompt: 'Which header declares printf?', options: ['<stdlib.h>', '<stdio.h>', '<string.h>', '<math.h>'], answer: '1', explanation: 'printf is declared in <stdio.h>.' },
      { kind: 'MCQ', prompt: 'On a typical 32/64-bit platform, what is sizeof(int) in bytes?', options: ['1', '2', '4', '8'], answer: '2', explanation: 'int is 4 bytes on the usual LP64/LLP64 data models.' },
      { kind: 'MCQ', prompt: 'What does sizeof(char) evaluate to?', options: ['1', '2', '4', 'Depends on the compiler'], answer: '0', explanation: 'sizeof(char) is 1 by definition.' },
      { kind: 'MCQ', prompt: 'Which operator accesses a struct member through a pointer?', options: ['.', '->', '::', '&'], answer: '1', explanation: 'ptr->member is shorthand for (*ptr).member.' },
      { kind: 'OUTPUT', prompt: 'What does this print?\nint x = 7;\nprintf("%d", x / 2);', answer: '3', points: 2, explanation: 'Integer division truncates towards zero.' },
      { kind: 'OUTPUT', prompt: 'What does this print?\nint a[3] = {2, 4, 6};\nprintf("%d", a[1] + a[2]);', answer: '10', points: 2, explanation: 'a[1] is 4 and a[2] is 6.' },
      { kind: 'DEBUG', prompt: 'This loop should print 0 1 2 but prints 0 1 2 3:\nfor (int i = 0; i <= 3; i++) printf("%d ", i);\nType the corrected loop condition only.', answer: 'i < 3', points: 2, explanation: 'The upper bound is exclusive: i < 3.' },
      { kind: 'DEBUG', prompt: 'swap should exchange the caller\'s two ints, but values do not change:\nvoid swap(int a, int b);\nType the corrected parameter list only.', answer: 'int *a, int *b', points: 2, explanation: 'Pass pointers so the function can modify the caller\'s variables.' },
      { kind: 'CODING', prompt: 'Coding task — Find the Maximum: read n and n integers, print the largest. All tests must pass.', language: 'c', arenaProblemSlug: 'arena-max-in-array', points: 6 },
      { kind: 'CODING', prompt: 'Coding task — Prime Check: read n and print YES if n is prime, else NO. All tests must pass.', language: 'c', arenaProblemSlug: 'arena-l2-prime-check', points: 6 },
    ],
  },
  {
    slug: 'final-cpp',
    kind: 'TRACK',
    scope: 'cpp',
    languageKey: 'cpp',
    title: 'C++ Track Final Examination',
    titleKn: 'ಸಿ++ ಟ್ರ್ಯಾಕ್ ಅಂತಿಮ ಪರೀಕ್ಷೆ',
    description: 'Final assessment for the C++ track: STL, references, classes, output prediction, debugging and two judged coding tasks.',
    durationMin: 45,
    passPercent: TRACK_PASS,
    maxAttempts: 3,
    requiresTopicsOf: 'cpp',
    questions: [
      { kind: 'MCQ', prompt: 'Which header provides std::vector?', options: ['<vector>', '<array>', '<list>', '<map>'], answer: '0', explanation: 'std::vector lives in <vector>.' },
      { kind: 'MCQ', prompt: 'Which operator allocates an object on the heap in C++?', options: ['malloc', 'new', 'alloc', 'create'], answer: '1', explanation: 'new allocates and runs the constructor.' },
      { kind: 'MCQ', prompt: 'What does std::endl do?', options: ['Ends the program', 'Inserts a newline and flushes the stream', 'Clears the stream buffer', 'Nothing at all'], answer: '1', explanation: 'endl writes "\\n" and flushes.' },
      { kind: 'MCQ', prompt: 'Which access specifier hides members from outside the class?', options: ['public', 'private', 'protected', 'friend'], answer: '1', explanation: 'private members are only visible inside the class.' },
      { kind: 'OUTPUT', prompt: 'What does this print?\ncout << 7 % 3;', answer: '1', points: 2, explanation: '7 modulo 3 is 1.' },
      { kind: 'OUTPUT', prompt: 'What does this print?\nint a = 5;\nint &r = a;\nr = 9;\ncout << a;', answer: '9', points: 2, explanation: 'r is a reference to a; assigning through it changes a itself.' },
      { kind: 'DEBUG', prompt: 'This loop over v should touch every element once but reads out of bounds:\nfor (int i = 0; i <= v.size(); i++)\nType the corrected loop condition only.', answer: 'i < v.size()', points: 2, explanation: 'Valid indices are 0 .. size-1.' },
      { kind: 'DEBUG', prompt: 'get() returns a reference to a local variable (dangling):\nint& get() { int x = 5; return x; }\nType the return type that fixes it (return by value).', answer: 'int', points: 2, explanation: 'Returning by value copies the local before it is destroyed.' },
      { kind: 'CODING', prompt: 'Coding task — Fibonacci: read n and print the n-th Fibonacci number (F0=0, F1=1). All tests must pass.', language: 'cpp', arenaProblemSlug: 'arena-l2-fibonacci', points: 6 },
      { kind: 'CODING', prompt: 'Coding task — Count Vowels: count vowels (a e i o u, both cases) in the given string. All tests must pass.', language: 'cpp', arenaProblemSlug: 'arena-count-vowels', points: 6 },
    ],
  },
  {
    slug: 'final-java',
    kind: 'TRACK',
    scope: 'java',
    languageKey: 'java',
    title: 'Java Track Final Examination',
    titleKn: 'ಜಾವಾ ಟ್ರ್ಯಾಕ್ ಅಂತಿಮ ಪರೀಕ್ಷೆ',
    description: 'Final assessment for the Java track: classes, collections, String semantics, output prediction, debugging and two judged coding tasks.',
    durationMin: 45,
    passPercent: TRACK_PASS,
    maxAttempts: 3,
    requiresTopicsOf: 'java',
    questions: [
      { kind: 'MCQ', prompt: 'Which keyword declares a class in Java?', options: ['struct', 'class', 'object', 'type'], answer: '1', explanation: 'class introduces a new type.' },
      { kind: 'MCQ', prompt: 'Which is a valid Java entry point?', options: ['public void main(String[] a)', 'public static void main(String[] args)', 'static main(String args)', 'void main()'], answer: '1', explanation: 'main must be public static void and take String[].' },
      { kind: 'MCQ', prompt: 'Which collection does NOT allow duplicate elements?', options: ['ArrayList', 'LinkedList', 'HashSet', 'Vector'], answer: '2', explanation: 'Set implementations reject duplicates.' },
      { kind: 'MCQ', prompt: 'Which statement about String is true?', options: ['It is mutable', 'It is immutable', 'It is a primitive type', 'It cannot be null'], answer: '1', explanation: 'String objects never change after creation.' },
      { kind: 'OUTPUT', prompt: 'What does this print?\nSystem.out.println(10 % 4);', answer: '2', points: 2, explanation: '10 divided by 4 leaves remainder 2.' },
      { kind: 'OUTPUT', prompt: 'What does this print?\nint x = 3;\nSystem.out.println(x++ + ++x);', answer: '8', points: 2, explanation: 'x++ yields 3 (x becomes 4), then ++x makes 5: 3 + 5 = 8.' },
      { kind: 'DEBUG', prompt: 'This loop over arr should visit every element once but throws ArrayIndexOutOfBounds:\nfor (int i = 0; i <= arr.length; i++)\nType the corrected loop condition only.', answer: 'i < arr.length', points: 2, explanation: 'The last valid index is arr.length - 1.' },
      { kind: 'DEBUG', prompt: 'This countdown should print 5 4 3 2 1 but also prints 0:\nfor (int i = 5; i >= 0; i--)\nType the corrected loop condition only.', answer: 'i >= 1', points: 2, explanation: 'To stop at 1 the condition must be i >= 1.' },
      { kind: 'CODING', prompt: 'Coding task — Reverse a String: print the input string reversed. All tests must pass.', language: 'java', arenaProblemSlug: 'arena-reverse-string', points: 6 },
      { kind: 'CODING', prompt: 'Coding task — Count Negatives: print how many numbers in the array are negative. All tests must pass.', language: 'java', arenaProblemSlug: 'arena-l2-count-negatives', points: 6 },
    ],
  },
  {
    slug: 'final-javascript',
    kind: 'TRACK',
    scope: 'javascript',
    languageKey: 'javascript',
    title: 'JavaScript Track Final Examination',
    titleKn: 'ಜಾವಾಸ್ಕ್ರಿಪ್ಟ್ ಟ್ರ್ಯಾಕ್ ಅಂತಿಮ ಪರೀಕ್ಷೆ',
    description: 'Final assessment for the JavaScript track: scope, types, array methods, output prediction, debugging and two judged coding tasks.',
    durationMin: 45,
    passPercent: TRACK_PASS,
    maxAttempts: 3,
    requiresTopicsOf: 'javascript',
    questions: [
      { kind: 'MCQ', prompt: 'Which keyword declares a block-scoped variable that cannot be reassigned?', options: ['var', 'let', 'const', 'static'], answer: '2', explanation: 'const is block-scoped and cannot be reassigned.' },
      { kind: 'MCQ', prompt: 'What does typeof [] return?', options: ['"object"', '"array"', '"list"', '"undefined"'], answer: '0', explanation: 'Arrays are objects in JavaScript.' },
      { kind: 'MCQ', prompt: 'Which array method returns a new array with only the elements that pass a test?', options: ['map', 'filter', 'reduce', 'forEach'], answer: '1', explanation: 'filter keeps the elements for which the callback is truthy.' },
      { kind: 'MCQ', prompt: 'What is the value of 0.1 + 0.2 === 0.3?', options: ['true', 'false', 'undefined', 'NaN'], answer: '1', explanation: 'IEEE-754 floating point makes 0.1 + 0.2 equal 0.30000000000000004.' },
      { kind: 'OUTPUT', prompt: 'What does this print?\nconsole.log([1, 2, 3].map((x) => x * 2).join(""));', answer: '246', points: 2, explanation: 'map doubles each value and join("") concatenates without separators.' },
      { kind: 'OUTPUT', prompt: 'What does this print?\nconst a = [1, 2, 3];\na.push(a.length);\nconsole.log(a.join(","));', answer: '1,2,3,3', points: 2, explanation: 'a.length is 3 before the push, so 3 is appended.' },
      { kind: 'DEBUG', prompt: 'This loop should print 0 1 2 3 4 but prints 0..5:\nfor (let i = 0; i <= 5; i++)\nType the corrected loop condition only.', answer: 'i < 5', points: 2, explanation: 'To stop at 4 the condition must be i < 5.' },
      { kind: 'DEBUG', prompt: 'This logs undefined instead of the name:\nconst o = { name: "DSA" };\nconsole.log(o.Name);\nType the corrected argument to console.log only.', answer: 'o.name', points: 2, explanation: 'Property names are case-sensitive.' },
      { kind: 'CODING', prompt: 'Coding task — Sum of Evens: read n and n integers, print the sum of the even ones. All tests must pass.', language: 'javascript', arenaProblemSlug: 'arena-sum-of-evens', points: 6 },
      { kind: 'CODING', prompt: 'Coding task — First Unique Character: print the first character that appears exactly once, or -1. All tests must pass.', language: 'javascript', arenaProblemSlug: 'arena-l2-first-unique-char', points: 6 },
    ],
  },
  {
    slug: 'final-dsa',
    kind: 'DSA',
    scope: 'DSA',
    title: 'DSA MONSTER Final Examination',
    titleKn: 'ಡಿಎಸ್‌ಎ ಮಾನ್ಸ್ಟರ್ ಅಂತಿಮ ಪರೀಕ್ಷೆ',
    description: 'Comprehensive DSA final: complexity, data structures, algorithms, output prediction, debugging and three judged coding tasks (any language).',
    durationMin: 60,
    passPercent: TRACK_PASS,
    maxAttempts: 3,
    requiresTopicsOf: 'ALL',
    requiresCertsOf: 'ALL',
    questions: [
      { kind: 'MCQ', prompt: 'What is the time complexity of binary search on a sorted array of n elements?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: '1', explanation: 'The search space halves every step.' },
      { kind: 'MCQ', prompt: 'Which data structure works LIFO (last in, first out)?', options: ['Queue', 'Stack', 'Heap', 'Graph'], answer: '1', explanation: 'A stack removes the most recently added element first.' },
      { kind: 'MCQ', prompt: 'What is the worst-case time complexity of quicksort?', options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'], answer: '2', explanation: 'Maximally unbalanced partitions cost O(n^2).' },
      { kind: 'MCQ', prompt: 'Which traversal of a BST visits keys in ascending order?', options: ['Preorder', 'Inorder', 'Postorder', 'Level order'], answer: '1', explanation: 'Inorder visits left subtree, node, right subtree.' },
      { kind: 'MCQ', prompt: 'Dijkstra\'s algorithm is NOT guaranteed to work with which edge weights?', options: ['Zero', 'Positive', 'Negative', 'All equal'], answer: '2', explanation: 'Negative edges break the greedy assumption.' },
      { kind: 'OUTPUT', prompt: 'What does this print?\ndef f(n):\n    return 0 if n == 0 else 1 + f(n // 2)\nprint(f(8))', answer: '4', points: 2, explanation: 'f counts how many times 8 can be halved until 0: 8→4→2→1→0.' },
      { kind: 'OUTPUT', prompt: 'What does this print?\ns = "abba"\nprint(s == s[::-1], len(set(s)))', answer: 'True 2', points: 2, explanation: 'The string is a palindrome and has 2 distinct characters.' },
      { kind: 'OUTPUT', prompt: 'What does this print?\nprint(sum(range(1, 5)))', answer: '10', points: 2, explanation: 'range(1, 5) yields 1, 2, 3, 4 whose sum is 10.' },
      { kind: 'DEBUG', prompt: 'This binary search loops forever when the target is absent:\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if arr[mid] < target:\n        lo = mid\n    else:\n        hi = mid - 1\nType the corrected assignment for lo.', answer: 'lo = mid + 1', points: 2, explanation: 'lo must move past mid to make progress.' },
      { kind: 'DEBUG', prompt: 'This loop skips the last element of the array:\nfor i in range(len(a) - 1):\nType the corrected range(...) call.', answer: 'range(len(a))', points: 2, explanation: 'range(len(a)) visits every index.' },
      { kind: 'CODING', prompt: 'Coding task — Valid Parentheses (any language): decide if the bracket string is valid and print YES or NO. All tests must pass.', language: 'any', arenaProblemSlug: 'arena-valid-parentheses', points: 6 },
      { kind: 'CODING', prompt: 'Coding task — Climb Stairs (any language): count distinct ways to climb n steps taking 1 or 2 steps. All tests must pass.', language: 'any', arenaProblemSlug: 'arena-climb-stairs', points: 6 },
      { kind: 'CODING', prompt: 'Coding task — Longest Increasing Subsequence (any language): print the LIS length. All tests must pass.', language: 'any', arenaProblemSlug: 'arena-lis', points: 6 },
    ],
  },
];
