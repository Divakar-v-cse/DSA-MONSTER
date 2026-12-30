import type { CodeLessonMap } from './track-code-types';

export const CODE_2: CodeLessonMap = {
  conditionals: {
    python: {
      syntax: 'if condition:\n    ...\nelif other:\n    ...\nelse:\n    ...',
      code: `marks = 72\nif marks >= 35:\n    print("PASS")\nelse:\n    print("FAIL")`,
      output: 'PASS',
      explain: [
        { line: 1, en: 'Stores the mark in a variable.', kn: 'ಅಂಕವನ್ನು ವೇರಿಯೇಬಲ್‌ನಲ್ಲಿ ಇಡುತ್ತದೆ.' },
        { line: 2, en: 'Compares marks with 35; the result is True or False.', kn: 'marks ಅನ್ನು 35 ಜೊತೆ ಹೋಲಿಸುತ್ತದೆ; ಫಲಿತಾಂಶ True ಅಥವಾ False.' },
        { line: 3, en: 'Runs only when the condition is True. Indentation marks the block.', kn: 'ಷರತ್ತು True ಆದಾಗ ಮಾತ್ರ ಓಡುತ್ತದೆ. ಇಂಡೆಂಟೇಶನ್ ಬ್ಲಾಕ್ ಗುರುತಿಸುತ್ತದೆ.' },
        { line: 5, en: 'Runs when the condition is False.', kn: 'ಷರತ್ತು False ಆದಾಗ ಓಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: '72 >= 35 is True, so Python enters the if block and prints PASS.', kn: '72 >= 35 True ಆಗಿರುವುದರಿಂದ Python if ಬ್ಲಾಕ್ ಪ್ರವೇಶಿಸಿ PASS ಮುದ್ರಿಸುತ್ತದೆ.' },
        { en: 'The else block is skipped completely.', kn: 'else ಬ್ಲಾಕ್ ಸಂಪೂರ್ಣವಾಗಿ ಬಿಟ್ಟುಬಿಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Change marks to 30 and run again; now the else block should print.', kn: 'marks ಅನ್ನು 30 ಗೆ ಬದಲಿಸಿ ಮತ್ತೆ ಓಡಿಸಿ; ಈಗ else ಬ್ಲಾಕ್ ಮುದ್ರಿಸಬೇಕು.' },
    },
    c: {
      syntax: 'if (condition) { ... } else if (other) { ... } else { ... }',
      code: `#include <stdio.h>\n\nint main(void) {\n    int marks = 72;\n    if (marks >= 35) {\n        printf("PASS\\n");\n    } else {\n        printf("FAIL\\n");\n    }\n    return 0;\n}`,
      output: 'PASS',
      explain: [
        { line: 4, en: 'Declares an int and gives it the value 72.', kn: 'int ಘೋಷಿಸಿ 72 ಮೌಲ್ಯ ನೀಡುತ್ತದೆ.' },
        { line: 5, en: 'The condition marks >= 35 evaluates to 1 (true) here.', kn: 'marks >= 35 ಷರತ್ತು ಇಲ್ಲಿ 1 (ನಿಜ) ಎಂದು ಫಲಿಸುತ್ತದೆ.' },
        { line: 6, en: 'Only the matching branch runs; braces group its statements.', kn: 'ಹೊಂದುವ ಶಾಖೆ ಮಾತ್ರ ಓಡುತ್ತದೆ; ಬ್ರೇಸ್‌ಗಳು ಸೂಚನೆಗಳನ್ನು ಗುಂಪು ಮಾಡುತ್ತವೆ.' },
        { line: 8, en: 'else handles every other case.', kn: 'else ಉಳಿದ ಎಲ್ಲಾ ಸಂದರ್ಭ ನೋಡಿಕೊಳ್ಳುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The CPU compares 72 with 35; the jump is taken into the if body.', kn: 'CPU 72 ಮತ್ತು 35 ಹೋಲಿಸುತ್ತದೆ; if ದೇಹಕ್ಕೆ ಜಂಪ್ ಆಗುತ್ತದೆ.' },
        { en: 'After printf, control jumps past the else block.', kn: 'printf ನಂತರ ನಿಯಂತ್ರಣ else ಬ್ಲಾಕ್ ದಾಟಿ ಮುಂದೆ ಹೋಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Set marks to 20 and confirm that FAIL is printed.', kn: 'marks 20 ಮಾಡಿ FAIL ಮುದ್ರಣವಾಗುತ್ತದೆಯೇ ಪರಿಶೀಲಿಸಿ.' },
    },
    cpp: {
      syntax: 'if (condition) { ... } else if (other) { ... } else { ... }',
      code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int marks = 72;\n    if (marks >= 35) {\n        cout << "PASS" << endl;\n    } else {\n        cout << "FAIL" << endl;\n    }\n    return 0;\n}`,
      output: 'PASS',
      explain: [
        { line: 5, en: 'The variable that the decision depends on.', kn: 'ನಿರ್ಧಾರ ಅವಲಂಬಿಸಿರುವ ವೇರಿಯೇಬಲ್.' },
        { line: 6, en: 'A boolean expression decides which branch runs.', kn: 'ಬೂಲಿಯನ್ ಎಕ್ಸ್‌ಪ್ರೆಶನ್ ಯಾವ ಶಾಖೆ ಓಡುತ್ತದೆ ಎಂದು ನಿರ್ಧರಿಸುತ್ತದೆ.' },
        { line: 7, en: 'Prints PASS and moves to a new line.', kn: 'PASS ಮುದ್ರಿಸಿ ಹೊಸ ಸಾಲಿಗೆ ಸರಿಯುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The condition is true, so the else branch is skipped.', kn: 'ಷರತ್ತು ನಿಜವಾಗಿರುವುದರಿಂದ else ಶಾಖೆ ಬಿಟ್ಟುಬಿಡುತ್ತದೆ.' },
        { en: 'Program reaches return 0 and ends.', kn: 'ಪ್ರೋಗ್ರಾಂ return 0 ತಲುಪಿ ಮುಗಿಯುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add an else-if for marks >= 90 that prints TOPPER.', kn: 'marks >= 90 ಗಾಗಿ TOPPER ಮುದ್ರಿಸುವ else-if ಸೇರಿಸಿ.' },
    },
    java: {
      syntax: 'if (condition) { ... } else if (other) { ... } else { ... }',
      code: `public class Main {\n    public static void main(String[] args) {\n        int marks = 72;\n        if (marks >= 35) {\n            System.out.println("PASS");\n        } else {\n            System.out.println("FAIL");\n        }\n    }\n}`,
      output: 'PASS',
      explain: [
        { line: 3, en: 'Declares the int variable marks.', kn: 'int ವೇರಿಯೇಬಲ್ marks ಘೋಷಿಸುತ್ತದೆ.' },
        { line: 4, en: 'Java needs the condition in round brackets.', kn: 'Java ಷರತ್ತನ್ನು ಸುತ್ತಿನ ಆವರಣದಲ್ಲಿ ಬೇಡುತ್ತದೆ.' },
        { line: 5, en: 'Runs only when the condition is true.', kn: 'ಷರತ್ತು ನಿಜವಾದಾಗ ಮಾತ್ರ ಓಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: '72 >= 35 is true, so PASS is printed and the else block is skipped.', kn: '72 >= 35 ನಿಜ, ಆದ್ದರಿಂದ PASS ಮುದ್ರಣವಾಗಿ else ಬ್ಲಾಕ್ ಬಿಟ್ಟುಬಿಡುತ್ತದೆ.' },
        { en: 'Execution continues after the if statement and main ends.', kn: 'if ಹೇಳಿಕೆಯ ನಂತರ ಕಾರ್ಯನಿರ್ವಹಣೆ ಮುಂದುವರಿದು main ಮುಗಿಯುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a boolean isRegistered and require both conditions with &&.', kn: 'boolean isRegistered ಸೇರಿಸಿ && ನಿಂದ ಎರಡೂ ಷರತ್ತು ಬೇಡಿ.' },
    },
    javascript: {
      syntax: 'if (condition) { ... } else if (other) { ... } else { ... }',
      code: `const marks = 72;\nif (marks >= 35) {\n  console.log("PASS");\n} else {\n  console.log("FAIL");\n}`,
      output: 'PASS',
      explain: [
        { line: 1, en: 'A constant number used in the comparison.', kn: 'ಹೋಲಿಕೆಯಲ್ಲಿ ಬಳಸುವ ಸ್ಥಿರ ಸಂಖ್ಯೆ.' },
        { line: 2, en: 'Braces group the statements of each branch.', kn: 'ಬ್ರೇಸ್‌ಗಳು ಪ್ರತಿ ಶಾಖೆಯ ಸೂಚನೆಗಳನ್ನು ಗುಂಪು ಮಾಡುತ್ತವೆ.' },
        { line: 4, en: 'else runs when the condition is false.', kn: 'ಷರತ್ತು false ಆದಾಗ else ಓಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The comparison returns true, so only the first console.log runs.', kn: 'ಹೋಲಿಕೆ true ನೀಡುತ್ತದೆ, ಆದ್ದರಿಂದ ಮೊದಲ console.log ಮಾತ್ರ ಓಡುತ್ತದೆ.' },
        { en: 'JavaScript also has a ternary shortcut: condition ? a : b.', kn: 'JavaScript ನಲ್ಲಿ ಸಂಕ್ಷಿಪ್ತ ರೂಪವೂ ಇದೆ: condition ? a : b.' },
      ],
      tryIt: { en: 'Rewrite the if/else as a ternary expression.', kn: 'if/else ಅನ್ನು ಟರ್ನರಿ ಎಕ್ಸ್‌ಪ್ರೆಶನ್ ಆಗಿ ಬರೆಯಿರಿ.' },
    },
  },

  loops: {
    python: {
      syntax: 'for i in range(start, stop): ...   |   while condition: ...',
      code: `total = 0\nfor i in range(1, 6):\n    total = total + i\nprint("Sum:", total)`,
      output: 'Sum: 15',
      explain: [
        { line: 1, en: 'The accumulator starts at 0.', kn: 'ಸಂಗ್ರಾಹಕ 0 ರಿಂದ ಆರಂಭವಾಗುತ್ತದೆ.' },
        { line: 2, en: 'range(1, 6) produces 1, 2, 3, 4, 5 — the stop value is excluded.', kn: 'range(1, 6) 1, 2, 3, 4, 5 ನೀಡುತ್ತದೆ — ಕೊನೆಯ ಮೌಲ್ಯ ಸೇರುವುದಿಲ್ಲ.' },
        { line: 3, en: 'This line repeats once per value of i.', kn: 'ಈ ಸಾಲು i ಯ ಪ್ರತಿ ಮೌಲ್ಯಕ್ಕೂ ಒಮ್ಮೆ ಪುನರಾವರ್ತನೆಯಾಗುತ್ತದೆ.' },
        { line: 4, en: 'Runs once after the loop finishes.', kn: 'ಲೂಪ್ ಮುಗಿದ ನಂತರ ಒಮ್ಮೆ ಓಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'i = 1, total = 1; i = 2, total = 3; i = 3, total = 6; i = 4, total = 10; i = 5, total = 15.', kn: 'i = 1, total = 1; i = 2, total = 3; i = 3, total = 6; i = 4, total = 10; i = 5, total = 15.' },
        { en: 'range runs out, the loop ends and the sum is printed.', kn: 'range ಮುಗಿಯುತ್ತದೆ, ಲೂಪ್ ನಿಲ್ಲುತ್ತದೆ ಮತ್ತು ಮೊತ್ತ ಮುದ್ರಣವಾಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Change range(1, 6) to range(1, 11) and predict the sum first.', kn: 'range(1, 6) ಅನ್ನು range(1, 11) ಗೆ ಬದಲಿಸಿ ಮೊದಲು ಮೊತ್ತ ಊಹಿಸಿ.' },
    },
    c: {
      syntax: 'for (init; condition; update) { ... }   |   while (condition) { ... }',
      code: `#include <stdio.h>\n\nint main(void) {\n    int total = 0;\n    for (int i = 1; i <= 5; i++) {\n        total = total + i;\n    }\n    printf("Sum: %d\\n", total);\n    return 0;\n}`,
      output: 'Sum: 15',
      explain: [
        { line: 4, en: 'Accumulator initialised to zero.', kn: 'ಸಂಗ್ರಾಹಕವನ್ನು ಶೂನ್ಯಕ್ಕೆ ಹೊಂದಿಸಲಾಗಿದೆ.' },
        { line: 5, en: 'Start at 1; repeat while i <= 5; add 1 after each round.', kn: '1 ರಿಂದ ಆರಂಭ; i <= 5 ಇರುವವರೆಗೆ ಪುನರಾವರ್ತನೆ; ಪ್ರತಿ ಸುತ್ತಿನ ನಂತರ 1 ಸೇರಿಸಿ.' },
        { line: 6, en: 'Adds the current i to the running total.', kn: 'ಪ್ರಸ್ತುತ i ಅನ್ನು ಚಾಲ್ತಿ ಮೊತ್ತಕ್ಕೆ ಸೇರಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The loop body runs for i = 1..5 and updates total each time.', kn: 'ಲೂಪ್ ದೇಹ i = 1..5 ಗೆ ಓಡಿ ಪ್ರತಿ ಬಾರಿ total ಅನ್ನು ಬದಲಿಸುತ್ತದೆ.' },
        { en: 'When i becomes 6 the condition fails and printf runs.', kn: 'i 6 ಆದಾಗ ಷರತ್ತು ವಿಫಲವಾಗಿ printf ಓಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Print total inside the loop to watch it change step by step.', kn: 'ಬದಲಾವಣೆ ಹಂತ ಹಂತವಾಗಿ ನೋಡಲು ಲೂಪ್ ಒಳಗೆ total ಮುದ್ರಿಸಿ.' },
    },
    cpp: {
      syntax: 'for (init; condition; update) { ... }   |   for (int x : container) { ... }',
      code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int total = 0;\n    for (int i = 1; i <= 5; i++) {\n        total += i;\n    }\n    cout << "Sum: " << total << endl;\n    return 0;\n}`,
      output: 'Sum: 15',
      explain: [
        { line: 5, en: 'total starts at 0.', kn: 'total 0 ರಿಂದ ಆರಂಭ.' },
        { line: 6, en: 'i goes from 1 to 5, one step at a time.', kn: 'i ಒಂದೊಂದಾಗಿ 1 ರಿಂದ 5 ರವರೆಗೆ ಹೋಗುತ್ತದೆ.' },
        { line: 7, en: '+= adds i to total and stores the result back.', kn: '+= i ಯನ್ನು total ಗೆ ಸೇರಿಸಿ ಫಲಿತಾಂಶ ಮತ್ತೆ ಇಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Each iteration adds the current i to total.', kn: 'ಪ್ರತಿ ಸುತ್ತು ಪ್ರಸ್ತುತ i ಅನ್ನು total ಗೆ ಸೇರಿಸುತ್ತದೆ.' },
        { en: 'After i passes 5 the loop ends and the sum is printed.', kn: 'i 5 ದಾಟಿದ ನಂತರ ಲೂಪ್ ಮುಗಿದು ಮೊತ್ತ ಮುದ್ರಣವಾಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a second loop using ++i instead of i++; note the difference in a for loop is none.', kn: 'i++ ಬದಲು ++i ಬಳಸಿ ಎರಡನೇ ಲೂಪ್ ಬರೆಯಿರಿ; for ಲೂಪ್‌ನಲ್ಲಿ ವ್ಯತ್ಯಾಸ ಇಲ್ಲ.' },
    },
    java: {
      syntax: 'for (int i = start; i <= end; i++) { ... }   |   while (condition) { ... }',
      code: `public class Main {\n    public static void main(String[] args) {\n        int total = 0;\n        for (int i = 1; i <= 5; i++) {\n            total += i;\n        }\n        System.out.println("Sum: " + total);\n    }\n}`,
      output: 'Sum: 15',
      explain: [
        { line: 3, en: 'The variable total keeps the running sum.', kn: 'total ವೇರಿಯೇಬಲ್ ಚಾಲ್ತಿ ಮೊತ್ತ ಇಡುತ್ತದೆ.' },
        { line: 4, en: 'i is declared inside the loop and lives only there.', kn: 'i ಲೂಪ್ ಒಳಗೆ ಘೋಷಣೆಯಾಗಿ ಅಲ್ಲಿಯೇ ಜೀವಿಸುತ್ತದೆ.' },
        { line: 5, en: 'Adds i to total on every iteration.', kn: 'ಪ್ರತಿ ಸುತ್ತಿನಲ್ಲಿ i ಯನ್ನು total ಗೆ ಸೇರಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'i = 1..5, after the last round i becomes 6 and the condition fails.', kn: 'i = 1..5, ಕೊನೆಯ ಸುತ್ತಿನ ನಂತರ i 6 ಆಗಿ ಷರತ್ತು ವಿಫಲವಾಗುತ್ತದೆ.' },
        { en: 'The sum 15 is printed once.', kn: 'ಮೊತ್ತ 15 ಒಮ್ಮೆ ಮುದ್ರಣವಾಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Rewrite it as a while loop and confirm the same output.', kn: 'ಅದನ್ನು while ಲೂಪ್ ಆಗಿ ಮತ್ತೆ ಬರೆದು ಅದೇ ಔಟ್‌ಪುಟ್ ಖಚಿತಪಡಿಸಿ.' },
    },
    javascript: {
      syntax: 'for (let i = start; i <= end; i++) { ... }   |   for (const x of list) { ... }',
      code: `let total = 0;\nfor (let i = 1; i <= 5; i++) {\n  total += i;\n}\nconsole.log("Sum: " + total);`,
      output: 'Sum: 15',
      explain: [
        { line: 1, en: 'let allows total to change on each pass.', kn: 'ಪ್ರತಿ ಸುತ್ತಿನಲ್ಲಿ ಬದಲಾಗಲು let ಅನುಮತಿಸುತ್ತದೆ.' },
        { line: 2, en: 'i is block-scoped to the loop.', kn: 'i ಲೂಪ್ ಬ್ಲಾಕ್‌ಗೆ ಸೀಮಿತ.' },
        { line: 3, en: '+= adds i to the total.', kn: '+= total ಗೆ i ಸೇರಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The condition is checked before every iteration.', kn: 'ಪ್ರತಿ ಸುತ್ತಿನ ಮೊದಲು ಷರತ್ತು ಪರೀಕ್ಷೆಯಾಗುತ್ತದೆ.' },
        { en: 'After five iterations i becomes 6 and the loop stops.', kn: 'ಐದು ಸುತ್ತುಗಳ ನಂತರ i 6 ಆಗಿ ಲೂಪ್ ನಿಲ್ಲುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Write the same loop with total -= i starting from total = 15; what do you get?', kn: 'total = 15 ರಿಂದ ಆರಂಭಿಸಿ total -= i ಯಿಂದ ಅದೇ ಲೂಪ್ ಬರೆಯಿರಿ; ಫಲಿತಾಂಶ ಏನು?' },
    },
  },

  functions: {
    python: {
      syntax: 'def name(parameters):\n    return value',
      code: `def square(n):\n    return n * n\n\nresult = square(7)\nprint("Square:", result)`,
      output: 'Square: 49',
      explain: [
        { line: 1, en: 'def defines a reusable function with one parameter n.', kn: 'def ಒಂದು ಪ್ಯಾರಾಮೀಟರ್ n ಇರುವ ಮರುಬಳಕೆಯ ಫಂಕ್ಷನ್ ವ್ಯಾಖ್ಯಾನಿಸುತ್ತದೆ.' },
        { line: 2, en: 'return sends the computed value back to the caller.', kn: 'return ಲೆಕ್ಕಿಸಿದ ಮೌಲ್ಯವನ್ನು ಕರೆದವರಿಗೆ ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
        { line: 4, en: 'Calling square(7) copies 7 into n and jumps into the body.', kn: 'square(7) ಕರೆ 7 ಅನ್ನು n ಗೆ ನಕಲಿಸಿ ದೇಹಕ್ಕೆ ಹೋಗುತ್ತದೆ.' },
        { line: 5, en: 'The returned value is printed.', kn: 'ಹಿಂತಿರುಗಿದ ಮೌಲ್ಯ ಮುದ್ರಣವಾಗುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Python creates a new scope for n, runs line 2 and returns 49.', kn: 'Python n ಗೆ ಹೊಸ ಸ್ಕೋಪ್ ಸೃಷ್ಟಿಸಿ ಸಾಲು 2 ಓಡಿಸಿ 49 ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
        { en: 'The local n disappears when the function ends.', kn: 'ಫಂಕ್ಷನ್ ಮುಗಿದಾಗ ಸ್ಥಳೀಯ n ಕಣ್ಮರೆಯಾಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a function cube(n) and print cube(3).', kn: 'cube(n) ಫಂಕ್ಷನ್ ಸೇರಿಸಿ cube(3) ಮುದ್ರಿಸಿ.' },
    },
    c: {
      syntax: 'returnType name(parameters) { ... return value; }',
      code: `#include <stdio.h>\n\nint square(int n) {\n    return n * n;\n}\n\nint main(void) {\n    int result = square(7);\n    printf("Square: %d\\n", result);\n    return 0;\n}`,
      output: 'Square: 49',
      explain: [
        { line: 3, en: 'The function signature says it takes an int and returns an int.', kn: 'ಫಂಕ್ಷನ್ ಸಿಗ್ನೇಚರ್ int ತೆಗೆದುಕೊಂಡು int ಹಿಂತಿರುಗಿಸುತ್ತದೆ ಎಂದು ಹೇಳುತ್ತದೆ.' },
        { line: 4, en: 'Returns the product to the caller.', kn: 'ಗುಣಲಬ್ಧವನ್ನು ಕರೆದವರಿಗೆ ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
        { line: 8, en: 'The call passes 7 by value; n is a copy.', kn: 'ಕರೆ 7 ಅನ್ನು ಮೌಲ್ಯವಾಗಿ ಕಳುಹಿಸುತ್ತದೆ; n ಒಂದು ನಕಲು.' },
      ],
      execution: [
        { en: 'main calls square; the CPU jumps to the function code with n = 7.', kn: 'main square ಕರೆಯುತ್ತದೆ; CPU n = 7 ಜೊತೆ ಫಂಕ್ಷನ್ ಕೋಡ್‌ಗೆ ಹೋಗುತ್ತದೆ.' },
        { en: 'return 49 puts the result in a register and control returns to main.', kn: 'return 49 ಫಲಿತಾಂಶವನ್ನು ರಿಜಿಸ್ಟರ್‌ಗೆ ಇಟ್ಟು ನಿಯಂತ್ರಣ main ಗೆ ಮರಳುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Write int cube(int n) and call it from main.', kn: 'int cube(int n) ಬರೆದು main ನಿಂದ ಕರೆಯಿರಿ.' },
    },
    cpp: {
      syntax: 'returnType name(parameters) { ... return value; }',
      code: `#include <iostream>\nusing namespace std;\n\nint square(int n) {\n    return n * n;\n}\n\nint main() {\n    int result = square(7);\n    cout << "Square: " << result << endl;\n    return 0;\n}`,
      output: 'Square: 49',
      explain: [
        { line: 4, en: 'A free function taking one int parameter.', kn: 'ಒಂದು int ಪ್ಯಾರಾಮೀಟರ್ ತೆಗೆದುಕೊಳ್ಳುವ ಸ್ವತಂತ್ರ ಫಂಕ್ಷನ್.' },
        { line: 5, en: 'Computes and returns the square.', kn: 'ವರ್ಗ ಲೆಕ್ಕ ಮಾಡಿ ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
        { line: 9, en: 'Calls the function and stores the returned int.', kn: 'ಫಂಕ್ಷನ್ ಕರೆದು ಹಿಂತಿರುಗಿದ int ಇಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'C++ can inline square, but the behaviour is the same: one call, one return.', kn: 'C++ square ಅನ್ನು ಇನ್‌ಲೈನ್ ಮಾಡಬಹುದು, ಆದರೆ ವರ್ತನೆ ಒಂದೇ: ಒಂದು ಕರೆ, ಒಂದು ಹಿಂತಿರುಗುವಿಕೆ.' },
        { en: 'The returned value is printed with cout.', kn: 'ಹಿಂತಿರುಗಿದ ಮೌಲ್ಯ cout ನಿಂದ ಮುದ್ರಣವಾಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Overload square for double so square(2.5) prints 6.25.', kn: 'double ಗಾಗಿ square ಓವರ್‌ಲೋಡ್ ಮಾಡಿ square(2.5) 6.25 ಮುದ್ರಿಸುವಂತೆ ಮಾಡಿ.' },
    },
    java: {
      syntax: 'static returnType name(parameters) { ... return value; }',
      code: `public class Main {\n    static int square(int n) {\n        return n * n;\n    }\n\n    public static void main(String[] args) {\n        int result = square(7);\n        System.out.println("Square: " + result);\n    }\n}`,
      output: 'Square: 49',
      explain: [
        { line: 2, en: 'static means the method belongs to the class, so main can call it without an object.', kn: 'static ಎಂದರೆ ವಿಧಾನ ಕ್ಲಾಸ್‌ಗೆ ಸೇರಿದೆ, ಆದ್ದರಿಂದ main ವಸ್ತು ಇಲ್ಲದೆ ಕರೆಯಬಹುದು.' },
        { line: 3, en: 'Returns the square to the caller.', kn: 'ವರ್ಗವನ್ನು ಕರೆದವರಿಗೆ ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
        { line: 7, en: 'Passes 7 and stores the returned int in result.', kn: '7 ಕಳುಹಿಸಿ ಹಿಂತಿರುಗಿದ int ಅನ್ನು result ನಲ್ಲಿ ಇಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The JVM calls square(7), executes the body and returns 49.', kn: 'JVM square(7) ಕರೆದು ದೇಹ ಓಡಿಸಿ 49 ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
        { en: 'The value is printed by main.', kn: 'ಮೌಲ್ಯವನ್ನು main ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a static method cube and call it from main.', kn: 'static ವಿಧಾನ cube ಸೇರಿಸಿ main ನಿಂದ ಕರೆಯಿರಿ.' },
    },
    javascript: {
      syntax: 'function name(parameters) { return value; }',
      code: `function square(n) {\n  return n * n;\n}\n\nconst result = square(7);\nconsole.log("Square: " + result);`,
      output: 'Square: 49',
      explain: [
        { line: 1, en: 'Declares a function named square with parameter n.', kn: 'n ಪ್ಯಾರಾಮೀಟರ್ ಇರುವ square ಎಂಬ ಫಂಕ್ಷನ್ ಘೋಷಿಸುತ್ತದೆ.' },
        { line: 2, en: 'Returns the product to whoever called it.', kn: 'ಗುಣಲಬ್ಧವನ್ನು ಕರೆದವರಿಗೆ ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
        { line: 5, en: 'Calls square and stores 49 in a constant.', kn: 'square ಕರೆದು 49 ಅನ್ನು ಸ್ಥಿರಾಂಕದಲ್ಲಿ ಇಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The call creates a new scope with n = 7 and executes the body.', kn: 'ಕರೆ n = 7 ಜೊತೆ ಹೊಸ ಸ್ಕೋಪ್ ಸೃಷ್ಟಿಸಿ ದೇಹ ಓಡಿಸುತ್ತದೆ.' },
        { en: 'The return value is assigned to result and printed.', kn: 'ಹಿಂತಿರುಗಿದ ಮೌಲ್ಯ result ಗೆ ನಿಯೋಜನೆಯಾಗಿ ಮುದ್ರಣವಾಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Rewrite square as an arrow function: const square = (n) => n * n.', kn: 'square ಅನ್ನು ಆರೋ ಫಂಕ್ಷನ್ ಆಗಿ ಬರೆಯಿರಿ: const square = (n) => n * n.' },
    },
  },

  strings: {
    python: {
      syntax: 's = "text"  |  len(s)  s[i]  s[-1]  s.upper()  s[::-1]',
      code: `word = "monster"\nprint(len(word))\nprint(word[0])\nprint(word[-1])`,
      output: '7\nm\nr',
      explain: [
        { line: 1, en: 'A string is a sequence of characters stored in word.', kn: 'ಸ್ಟ್ರಿಂಗ್ ಎಂದರೆ word ನಲ್ಲಿ ಇರುವ ಅಕ್ಷರಗಳ ಅನುಕ್ರಮ.' },
        { line: 2, en: 'len returns how many characters the string has.', kn: 'len ಸ್ಟ್ರಿಂಗ್‌ನಲ್ಲಿ ಎಷ್ಟು ಅಕ್ಷರಗಳಿವೆ ಎಂದು ಹೇಳುತ್ತದೆ.' },
        { line: 3, en: 'Index 0 is the first character.', kn: 'ಸೂಚ್ಯಂಕ 0 ಮೊದಲ ಅಕ್ಷರ.' },
        { line: 4, en: 'Index -1 counts from the end, so it is the last character.', kn: 'ಸೂಚ್ಯಂಕ -1 ಕೊನೆಯಿಂದ ಎಣಿಸುತ್ತದೆ, ಆದ್ದರಿಂದ ಅದು ಕೊನೆಯ ಅಕ್ಷರ.' },
      ],
      execution: [
        { en: 'Python stores the text and indexes each character from 0.', kn: 'Python ಪಠ್ಯ ಇಟ್ಟು ಪ್ರತಿ ಅಕ್ಷರವನ್ನು 0 ರಿಂದ ಸೂಚಿಸುತ್ತದೆ.' },
        { en: 'word[-1] maps to word[6] internally.', kn: 'ಒಳಗೆ word[-1] ಎಂದರೆ word[6].' },
      ],
      tryIt: { en: 'Print word[::-1] to see the reversed string.', kn: 'ಸ್ಟ್ರಿಂಗ್ ಉಲ್ಟಾ ನೋಡಲು word[::-1] ಮುದ್ರಿಸಿ.' },
    },
    c: {
      syntax: 'char s[] = "text";  strlen(s)  s[i]',
      code: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char word[] = "monster";\n    int n = (int)strlen(word);\n    printf("%d\\n", n);\n    printf("%c\\n", word[0]);\n    printf("%c\\n", word[n - 1]);\n    return 0;\n}`,
      output: '7\nm\nr',
      explain: [
        { line: 5, en: 'A char array holding the text plus a hidden \\0 end marker.', kn: 'ಪಠ್ಯ ಮತ್ತು ಗುಪ್ತ \\0 ಅಂತ್ಯ ಗುರುತು ಇರುವ char ಅರೇ.' },
        { line: 6, en: 'strlen counts characters up to the \\0.', kn: 'strlen \\0 ರವರೆಗಿನ ಅಕ್ಷರಗಳನ್ನು ಎಣಿಸುತ್ತದೆ.' },
        { line: 8, en: 'word[0] is the first character, printed with %c.', kn: 'word[0] ಮೊದಲ ಅಕ್ಷರ, %c ನಿಂದ ಮುದ್ರಣ.' },
        { line: 9, en: 'The last character sits at index n - 1.', kn: 'ಕೊನೆಯ ಅಕ್ಷರ ಸೂಚ್ಯಂಕ n - 1 ನಲ್ಲಿದೆ.' },
      ],
      execution: [
        { en: 'The string lives in memory as 8 bytes: m o n s t e r \\0.', kn: 'ಸ್ಟ್ರಿಂಗ್ ಮೆಮೊರಿಯಲ್ಲಿ 8 ಬೈಟ್ ಆಗಿ ಇದೆ: m o n s t e r \\0.' },
        { en: 'Each printf reads one value and prints it.', kn: 'ಪ್ರತಿ printf ಒಂದು ಮೌಲ್ಯ ಓದಿ ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Print word[1] and word[2]; remember C strings are zero-indexed.', kn: 'word[1] ಮತ್ತು word[2] ಮುದ್ರಿಸಿ; C ಸ್ಟ್ರಿಂಗ್ ಸೂಚ್ಯಂಕ 0 ರಿಂದ ಆರಂಭ ಎಂದು ನೆನಪಿಡಿ.' },
    },
    cpp: {
      syntax: 'string s = "text";  s.size()  s[i]  s.back()',
      code: `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string word = "monster";\n    cout << word.size() << endl;\n    cout << word[0] << endl;\n    cout << word.back() << endl;\n    return 0;\n}`,
      output: '7\nm\nr',
      explain: [
        { line: 6, en: 'std::string manages its own memory for the characters.', kn: 'std::string ಅಕ್ಷರಗಳಿಗಾಗಿ ತನ್ನದೇ ಮೆಮೊರಿ ನಿರ್ವಹಿಸುತ್ತದೆ.' },
        { line: 7, en: 'size returns the number of characters.', kn: 'size ಅಕ್ಷರಗಳ ಸಂಖ್ಯೆ ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
        { line: 8, en: '[0] gives the first character.', kn: '[0] ಮೊದಲ ಅಕ್ಷರ ನೀಡುತ್ತದೆ.' },
        { line: 9, en: 'back() gives the last character.', kn: 'back() ಕೊನೆಯ ಅಕ್ಷರ ನೀಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'word owns a buffer and knows its length.', kn: 'word ಬಫರ್ ಹೊಂದಿದ್ದು ತನ್ನ ಉದ್ದ ತಿಳಿದಿದೆ.' },
        { en: 'Each cout prints one value followed by a newline.', kn: 'ಪ್ರತಿ cout ಒಂದು ಮೌಲ್ಯ ಮತ್ತು ಹೊಸ ಸಾಲು ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Use getline(cin, word) to read a full line with spaces and print its size.', kn: 'ಸ್ಪೇಸ್ ಸಹಿತ ಪೂರ್ಣ ಸಾಲು ಓದಲು getline(cin, word) ಬಳಸಿ ಅದರ ಗಾತ್ರ ಮುದ್ರಿಸಿ.' },
    },
    java: {
      syntax: 'String s = "text";  s.length()  s.charAt(i)',
      code: `public class Main {\n    public static void main(String[] args) {\n        String word = "monster";\n        System.out.println(word.length());\n        System.out.println(word.charAt(0));\n        System.out.println(word.charAt(word.length() - 1));\n    }\n}`,
      output: '7\nm\nr',
      explain: [
        { line: 3, en: 'String is a class; its value is immutable.', kn: 'String ಒಂದು ಕ್ಲಾಸ್; ಅದರ ಮೌಲ್ಯ ಬದಲಾಗದು.' },
        { line: 4, en: 'length() returns the character count; note the brackets.', kn: 'length() ಅಕ್ಷರ ಸಂಖ್ಯೆ ಹಿಂತಿರುಗಿಸುತ್ತದೆ; ಆವರಣ ಗಮನಿಸಿ.' },
        { line: 5, en: 'charAt(0) reads the first character.', kn: 'charAt(0) ಮೊದಲ ಅಕ್ಷರ ಓದುತ್ತದೆ.' },
        { line: 6, en: 'charAt(length() - 1) reads the last character.', kn: 'charAt(length() - 1) ಕೊನೆಯ ಅಕ್ಷರ ಓದುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The characters are stored in a compact array inside the String object.', kn: 'ಅಕ್ಷರಗಳು String ವಸ್ತುವಿನ ಒಳಗಿನ ಸಂಕ್ಷಿಪ್ತ ಅರೇಯಲ್ಲಿ ಸಂಗ್ರಹವಾಗಿವೆ.' },
        { en: 'Each println prints one result.', kn: 'ಪ್ರತಿ println ಒಂದು ಫಲಿತಾಂಶ ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Print word.toUpperCase() and word.contains("ons").', kn: 'word.toUpperCase() ಮತ್ತು word.contains("ons") ಮುದ್ರಿಸಿ.' },
    },
    javascript: {
      syntax: 'const s = "text";  s.length  s[i]  s.toUpperCase()',
      code: `const word = "monster";\nconsole.log(word.length);\nconsole.log(word[0]);\nconsole.log(word[word.length - 1]);`,
      output: '7\nm\nr',
      explain: [
        { line: 1, en: 'Strings are immutable sequences of characters.', kn: 'ಸ್ಟ್ರಿಂಗ್‌ಗಳು ಬದಲಾಗದ ಅಕ್ಷರ ಅನುಕ್ರಮಗಳು.' },
        { line: 2, en: 'length is a property, not a method, so there are no brackets.', kn: 'length ಒಂದು ಪ್ರಾಪರ್ಟಿ, ವಿಧಾನವಲ್ಲ; ಆದ್ದರಿಂದ ಆವರಣ ಬೇಡ.' },
        { line: 3, en: 'Bracket indexing starts at 0.', kn: 'ಬ್ರ್ಯಾಕೆಟ್ ಸೂಚ್ಯಂಕ 0 ರಿಂದ ಆರಂಭ.' },
        { line: 4, en: 'The last index is length - 1.', kn: 'ಕೊನೆಯ ಸೂಚ್ಯಂಕ length - 1.' },
      ],
      execution: [
        { en: 'JavaScript strings are UTF-16 sequences; each index gives one code unit.', kn: 'JavaScript ಸ್ಟ್ರಿಂಗ್‌ಗಳು UTF-16 ಅನುಕ್ರಮ; ಪ್ರತಿ ಸೂಚ್ಯಂಕ ಒಂದು ಕೋಡ್ ಯೂನಿಟ್ ನೀಡುತ್ತದೆ.' },
        { en: 'console.log prints each value on its own line.', kn: 'console.log ಪ್ರತಿ ಮೌಲ್ಯವನ್ನು ಪ್ರತ್ಯೇಕ ಸಾಲಿನಲ್ಲಿ ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Print word.slice(0, 3) and word.toUpperCase().', kn: 'word.slice(0, 3) ಮತ್ತು word.toUpperCase() ಮುದ್ರಿಸಿ.' },
    },
  },

  arrays: {
    python: {
      syntax: 'arr = [a, b, c]  |  arr[i]  len(arr)  for x in arr: ...',
      code: `arr = [4, 8, 15, 16, 23]\ntotal = 0\nfor x in arr:\n    total += x\nprint("Sum:", total)\nprint("First:", arr[0], "Last:", arr[-1])`,
      output: 'Sum: 66\nFirst: 4 Last: 23',
      explain: [
        { line: 1, en: 'A list holds several values under one name, in order.', kn: 'ಒಂದು ಪಟ್ಟಿ ಒಂದೇ ಹೆಸರಿನಲ್ಲಿ ಹಲವು ಮೌಲ್ಯಗಳನ್ನು ಕ್ರಮವಾಗಿ ಇಡುತ್ತದೆ.' },
        { line: 3, en: 'The loop visits each element from first to last.', kn: 'ಲೂಪ್ ಮೊದಲಿನಿಂದ ಕೊನೆಯವರೆಗೆ ಪ್ರತಿ ಅಂಶವನ್ನು ಭೇಟಿ ಮಾಡುತ್ತದೆ.' },
        { line: 4, en: 'Adds the current element to the total.', kn: 'ಪ್ರಸ್ತುತ ಅಂಶವನ್ನು ಮೊತ್ತಕ್ಕೆ ಸೇರಿಸುತ್ತದೆ.' },
        { line: 6, en: 'arr[0] is the first element and arr[-1] the last.', kn: 'arr[0] ಮೊದಲ ಅಂಶ, arr[-1] ಕೊನೆಯ ಅಂಶ.' },
      ],
      execution: [
        { en: 'The list is stored as a contiguous block of references to numbers.', kn: 'ಪಟ್ಟಿ ಸಂಖ್ಯೆಗಳ ಉಲ್ಲೇಖಗಳ ಸತತ ಬ್ಲಾಕ್ ಆಗಿ ಸಂಗ್ರಹವಾಗಿದೆ.' },
        { en: 'total grows 4 → 12 → 27 → 43 → 66.', kn: 'total ಬೆಳೆಯುತ್ತದೆ 4 → 12 → 27 → 43 → 66.' },
      ],
      tryIt: { en: 'Add the number 10 to the end with arr.append(10) and print the new sum.', kn: 'arr.append(10) ನಿಂದ ಕೊನೆಗೆ 10 ಸೇರಿಸಿ ಹೊಸ ಮೊತ್ತ ಮುದ್ರಿಸಿ.' },
    },
    c: {
      syntax: 'int arr[n] = { ... };  arr[i]  for (int i = 0; i < n; i++) { ... }',
      code: `#include <stdio.h>\n\nint main(void) {\n    int arr[5] = {4, 8, 15, 16, 23};\n    int total = 0;\n    for (int i = 0; i < 5; i++) {\n        total += arr[i];\n    }\n    printf("Sum: %d\\n", total);\n    printf("First: %d Last: %d\\n", arr[0], arr[4]);\n    return 0;\n}`,
      output: 'Sum: 66\nFirst: 4 Last: 23',
      explain: [
        { line: 4, en: 'A fixed-size array of 5 ints, stored next to each other in memory.', kn: '5 int ಗಳ ಸ್ಥಿರ ಗಾತ್ರದ ಅರೇ, ಮೆಮೊರಿಯಲ್ಲಿ ಪಕ್ಕಪಕ್ಕದಲ್ಲಿ ಸಂಗ್ರಹ.' },
        { line: 6, en: 'Valid indices are 0 to 4; the loop stops before 5.', kn: 'ಮಾನ್ಯ ಸೂಚ್ಯಂಕಗಳು 0 ರಿಂದ 4; ಲೂಪ್ 5 ಕ್ಕೆ ಮುನ್ನ ನಿಲ್ಲುತ್ತದೆ.' },
        { line: 7, en: 'arr[i] reads the element at index i.', kn: 'arr[i] ಸೂಚ್ಯಂಕ i ಯ ಅಂಶ ಓದುತ್ತದೆ.' },
        { line: 10, en: 'The last valid index is always size - 1.', kn: 'ಕೊನೆಯ ಮಾನ್ಯ ಸೂಚ್ಯಂಕ ಯಾವಾಗಲೂ ಗಾತ್ರ - 1.' },
      ],
      execution: [
        { en: 'C does not check bounds; reading arr[5] here would be a bug.', kn: 'C ಗಡಿ ಪರಿಶೀಲಿಸುವುದಿಲ್ಲ; ಇಲ್ಲಿ arr[5] ಓದಿದರೆ ದೋಷ.' },
        { en: 'The loop accumulates 66 and prints the two summary lines.', kn: 'ಲೂಪ್ 66 ಸಂಗ್ರಹಿಸಿ ಎರಡು ಸಾರಾಂಶ ಸಾಲು ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Change the loop to print each element on its own line.', kn: 'ಪ್ರತಿ ಅಂಶವನ್ನು ಪ್ರತ್ಯೇಕ ಸಾಲಿನಲ್ಲಿ ಮುದ್ರಿಸಲು ಲೂಪ್ ಬದಲಿಸಿ.' },
    },
    cpp: {
      syntax: 'vector<int> arr = { ... };  arr.size()  arr[i]  for (int x : arr) { ... }',
      code: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> arr = {4, 8, 15, 16, 23};\n    int total = 0;\n    for (int x : arr) {\n        total += x;\n    }\n    cout << "Sum: " << total << endl;\n    cout << "First: " << arr.front() << " Last: " << arr.back() << endl;\n    return 0;\n}`,
      output: 'Sum: 66\nFirst: 4 Last: 23',
      explain: [
        { line: 6, en: 'vector is a growing array that knows its own size.', kn: 'vector ತನ್ನ ಗಾತ್ರ ತಿಳಿದಿರುವ ಬೆಳೆಯುವ ಅರೇ.' },
        { line: 8, en: 'The range-for reads each element into x without an index.', kn: 'ರೇಂಜ್-ಫಾರ್ ಸೂಚ್ಯಂಕ ಇಲ್ಲದೆ ಪ್ರತಿ ಅಂಶವನ್ನು x ಗೆ ಓದುತ್ತದೆ.' },
        { line: 11, en: 'front() and back() give the first and last elements safely.', kn: 'front() ಮತ್ತು back() ಮೊದಲ ಮತ್ತು ಕೊನೆಯ ಅಂಶಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ನೀಡುತ್ತವೆ.' },
      ],
      execution: [
        { en: 'The vector owns a heap buffer of five ints and iterates with pointers internally.', kn: 'vector ಐದು int ಗಳ ಹೀಪ್ ಬಫರ್ ಹೊಂದಿದ್ದು ಒಳಗೆ ಪಾಯಿಂಟರ್‌ಗಳಿಂದ ಸುತ್ತುತ್ತದೆ.' },
        { en: 'The accumulated sum and the ends are printed.', kn: 'ಸಂಗ್ರಹವಾದ ಮೊತ್ತ ಮತ್ತು ಎರಡು ತುದಿಗಳು ಮುದ್ರಣವಾಗುತ್ತವೆ.' },
      ],
      tryIt: { en: 'Add arr.push_back(10) before the loop and check the new sum.', kn: 'ಲೂಪ್ ಮೊದಲು arr.push_back(10) ಸೇರಿಸಿ ಹೊಸ ಮೊತ್ತ ಪರಿಶೀಲಿಸಿ.' },
    },
    java: {
      syntax: 'int[] arr = { ... };  arr.length  arr[i]  for (int x : arr) { ... }',
      code: `public class Main {\n    public static void main(String[] args) {\n        int[] arr = {4, 8, 15, 16, 23};\n        int total = 0;\n        for (int x : arr) {\n            total += x;\n        }\n        System.out.println("Sum: " + total);\n        System.out.println("First: " + arr[0] + " Last: " + arr[arr.length - 1]);\n    }\n}`,
      output: 'Sum: 66\nFirst: 4 Last: 23',
      explain: [
        { line: 3, en: 'The size of a Java array is fixed when it is created.', kn: 'Java ಅರೇಯ ಗಾತ್ರ ಸೃಷ್ಟಿಯಾದಾಗಲೇ ನಿಗದಿಯಾಗುತ್ತದೆ.' },
        { line: 5, en: 'The enhanced for loop visits every element in order.', kn: 'ಸುಧಾರಿತ for ಲೂಪ್ ಪ್ರತಿ ಅಂಶವನ್ನು ಕ್ರಮವಾಗಿ ಭೇಟಿ ಮಾಡುತ್ತದೆ.' },
        { line: 8, en: 'arr.length is a field, not a method.', kn: 'arr.length ಒಂದು ಫೀಲ್ಡ್, ವಿಧಾನವಲ್ಲ.' },
      ],
      execution: [
        { en: 'Java checks the index at run time and throws an exception if it is out of range.', kn: 'Java ಓಡುವಾಗ ಸೂಚ್ಯಂಕ ಪರಿಶೀಲಿಸಿ ಗಡಿ ಮೀರಿದರೆ ಎಕ್ಸೆಪ್ಶನ್ ಎಸೆಯುತ್ತದೆ.' },
        { en: 'The sum and both ends are printed.', kn: 'ಮೊತ್ತ ಮತ್ತು ಎರಡು ತುದಿಗಳು ಮುದ್ರಣವಾಗುತ್ತವೆ.' },
      ],
      tryIt: { en: 'Print the array length and then loop with an index instead.', kn: 'ಅರೇ ಉದ್ದ ಮುದ್ರಿಸಿ ನಂತರ ಸೂಚ್ಯಂಕ ಬಳಸಿ ಲೂಪ್ ಬರೆಯಿರಿ.' },
    },
    javascript: {
      syntax: 'const arr = [ ... ];  arr.length  arr[i]  for (const x of arr) { ... }',
      code: `const arr = [4, 8, 15, 16, 23];\nlet total = 0;\nfor (const x of arr) {\n  total += x;\n}\nconsole.log("Sum:", total);\nconsole.log("First:", arr[0], "Last:", arr[arr.length - 1]);`,
      output: 'Sum: 66\nFirst: 4 Last: 23',
      explain: [
        { line: 1, en: 'Arrays are ordered lists that can hold any values.', kn: 'ಅರೇಗಳು ಯಾವುದೇ ಮೌಲ್ಯ ಇಡಬಹುದಾದ ಕ್ರಮಬದ್ಧ ಪಟ್ಟಿಗಳು.' },
        { line: 3, en: 'for...of walks through the values directly.', kn: 'for...of ಮೌಲ್ಯಗಳ ಮೂಲಕ ನೇರವಾಗಿ ಸುತ್ತುತ್ತದೆ.' },
        { line: 7, en: 'console.log can take several values separated by commas.', kn: 'console.log ಕಾಮಾದಿಂದ ಬೇರ್ಪಡಿಸಿದ ಹಲವು ಮೌಲ್ಯ ತೆಗೆದುಕೊಳ್ಳಬಹುದು.' },
      ],
      execution: [
        { en: 'JavaScript arrays are dynamic; they grow and shrink at run time.', kn: 'JavaScript ಅರೇಗಳು ಚಲನಶೀಲ; ಓಡುವಾಗ ಬೆಳೆಯುತ್ತವೆ ಮತ್ತು ಕುಗ್ಗುತ್ತವೆ.' },
        { en: 'The loop adds each value and the totals are printed.', kn: 'ಲೂಪ್ ಪ್ರತಿ ಮೌಲ್ಯ ಸೇರಿಸಿ ಮೊತ್ತ ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Push 10 with arr.push(10) and recompute the sum.', kn: 'arr.push(10) ನಿಂದ 10 ಸೇರಿಸಿ ಮೊತ್ತ ಮತ್ತೆ ಲೆಕ್ಕ ಮಾಡಿ.' },
    },
  },
};
