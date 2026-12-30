import type { CodeLessonMap } from './track-code-types';

export const CODE_4: CodeLessonMap = {
  recursion: {
    python: {
      syntax: 'def f(n):\n    if base_case: return value\n    return combine(n, f(smaller))',
      code: `def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)\n\nprint(fact(5))`,
      output: '120',
      explain: [
        { line: 2, en: 'Base case: the smallest input is answered without another call.', kn: 'ಬೇಸ್ ಕೇಸ್: ಚಿಕ್ಕ ಇನ್‌ಪುಟ್‌ಗೆ ಇನ್ನೊಂದು ಕರೆ ಇಲ್ಲದೆ ಉತ್ತರ.' },
        { line: 4, en: 'Recursive step: solve a smaller problem and multiply by n.', kn: 'ರಿಕರ್ಸಿವ್ ಹಂತ: ಚಿಕ್ಕ ಸಮಸ್ಯೆ ಪರಿಹರಿಸಿ n ನಿಂದ ಗುಣಿಸಿ.' },
        { line: 6, en: 'The call fact(5) starts a chain of calls down to fact(1).', kn: 'fact(5) ಕರೆ fact(1) ರವರೆಗೆ ಕರೆಗಳ ಸರಪಳಿ ಆರಂಭಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Calls go down 5 → 4 → 3 → 2 → 1, then each returns and multiplies: 1, 2, 6, 24, 120.', kn: 'ಕರೆಗಳು 5 → 4 → 3 → 2 → 1 ಕೆಳಗೆ ಹೋಗಿ, ನಂತರ ಪ್ರತಿಯೊಂದೂ ಮರಳಿ ಗುಣಿಸುತ್ತದೆ: 1, 2, 6, 24, 120.' },
        { en: 'Without the base case the calls would never stop.', kn: 'ಬೇಸ್ ಕೇಸ್ ಇಲ್ಲದಿದ್ದರೆ ಕರೆಗಳು ಎಂದಿಗೂ ನಿಲ್ಲುವುದಿಲ್ಲ.' },
      ],
      tryIt: { en: 'Print fact(0) and confirm the base case returns 1.', kn: 'fact(0) ಮುದ್ರಿಸಿ ಬೇಸ್ ಕೇಸ್ 1 ನೀಡುತ್ತದೆಯೇ ಖಚಿತಪಡಿಸಿ.' },
    },
    c: {
      syntax: 'int f(int n) { if (base) return v; return combine(n, f(n - 1)); }',
      code: `#include <stdio.h>\n\nint fact(int n) {\n    if (n <= 1) return 1;\n    return n * fact(n - 1);\n}\n\nint main(void) {\n    printf("%d\\n", fact(5));\n    return 0;\n}`,
      output: '120',
      explain: [
        { line: 4, en: 'The base case stops the recursion.', kn: 'ಬೇಸ್ ಕೇಸ್ ರಿಕರ್ಷನ್ ನಿಲ್ಲಿಸುತ್ತದೆ.' },
        { line: 5, en: 'Each call waits for fact(n - 1) before multiplying.', kn: 'ಪ್ರತಿ ಕರೆ ಗುಣಿಸುವ ಮೊದಲು fact(n - 1) ಗಾಗಿ ಕಾಯುತ್ತದೆ.' },
        { line: 9, en: 'main calls fact(5) and prints the returned value.', kn: 'main fact(5) ಕರೆದು ಹಿಂತಿರುಗಿದ ಮೌಲ್ಯ ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Each call gets its own stack frame holding its own n.', kn: 'ಪ್ರತಿ ಕರೆಗೆ ತನ್ನದೇ n ಇರುವ ಸ್ಟ್ಯಾಕ್ ಫ್ರೇಮ್ ಸಿಗುತ್ತದೆ.' },
        { en: 'Frames return one by one and the results multiply to 120.', kn: 'ಫ್ರೇಮ್‌ಗಳು ಒಂದೊಂದಾಗಿ ಮರಳಿ ಫಲಿತಾಂಶಗಳು ಗುಣಿಸಿ 120 ಆಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Call fact(6) instead and check for 720.', kn: 'ಬದಲಾಗಿ fact(6) ಕರೆದು 720 ಬರುತ್ತದೆಯೇ ನೋಡಿ.' },
    },
    cpp: {
      syntax: 'int f(int n) { if (base) return v; return combine(n, f(n - 1)); }',
      code: `#include <iostream>\nusing namespace std;\n\nint fact(int n) {\n    if (n <= 1) return 1;\n    return n * fact(n - 1);\n}\n\nint main() {\n    cout << fact(5) << endl;\n    return 0;\n}`,
      output: '120',
      explain: [
        { line: 5, en: 'Base case returns 1 for n = 0 or 1.', kn: 'n = 0 ಅಥವಾ 1 ಗೆ ಬೇಸ್ ಕೇಸ್ 1 ನೀಡುತ್ತದೆ.' },
        { line: 6, en: 'The multiplication happens after the inner call returns.', kn: 'ಒಳಗಿನ ಕರೆ ಮರಳಿದ ನಂತರ ಗುಣಾಕಾರ ನಡೆಯುತ್ತದೆ.' },
        { line: 10, en: 'The final result is streamed to cout.', kn: 'ಅಂತಿಮ ಫಲಿತಾಂಶ cout ಗೆ ಹರಿಯುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The call stack grows to depth 5 and then unwinds.', kn: 'ಕರೆ ಸ್ಟ್ಯಾಕ್ ಆಳ 5 ರವರೆಗೆ ಬೆಳೆದು ನಂತರ ಬಿಚ್ಚುತ್ತದೆ.' },
        { en: 'Deep recursion can overflow the stack; prefer iteration for very large n.', kn: 'ಆಳವಾದ ರಿಕರ್ಷನ್ ಸ್ಟ್ಯಾಕ್ ಉಕ್ಕಿಬಹುದು; ದೊಡ್ಡ n ಗೆ ಪುನರಾವರ್ತನೆ ಒಳ್ಳೆಯದು.' },
      ],
      tryIt: { en: 'Write a recursive sum(n) that returns 1 + ... + n and print sum(10).', kn: '1 + ... + n ನೀಡುವ sum(n) ಬರೆದು sum(10) ಮುದ್ರಿಸಿ.' },
    },
    java: {
      syntax: 'static int f(int n) { if (base) return v; return combine(n, f(n - 1)); }',
      code: `public class Main {\n    static int fact(int n) {\n        if (n <= 1) return 1;\n        return n * fact(n - 1);\n    }\n\n    public static void main(String[] args) {\n        System.out.println(fact(5));\n    }\n}`,
      output: '120',
      explain: [
        { line: 3, en: 'Base case prevents infinite recursion.', kn: 'ಬೇಸ್ ಕೇಸ್ ಅನಂತ ರಿಕರ್ಷನ್ ತಡೆಯುತ್ತದೆ.' },
        { line: 4, en: 'Each frame keeps its own local n.', kn: 'ಪ್ರತಿ ಫ್ರೇಮ್ ತನ್ನದೇ ಸ್ಥಳೀಯ n ಇಟ್ಟುಕೊಳ್ಳುತ್ತದೆ.' },
        { line: 8, en: 'main prints the returned int.', kn: 'main ಹಿಂತಿರುಗಿದ int ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The JVM stack stores one frame per active call.', kn: 'JVM ಸ್ಟ್ಯಾಕ್ ಪ್ರತಿ ಸಕ್ರಿಯ ಕರೆಗೆ ಒಂದು ಫ್ರೇಮ್ ಇಡುತ್ತದೆ.' },
        { en: 'Results return from the deepest call upward.', kn: 'ಫಲಿತಾಂಶಗಳು ಆಳವಾದ ಕರೆಯಿಂದ ಮೇಲಕ್ಕೆ ಮರಳುತ್ತವೆ.' },
      ],
      tryIt: { en: 'Add a recursive sum method and print sum(10).', kn: 'ರಿಕರ್ಸಿವ್ sum ವಿಧಾನ ಸೇರಿಸಿ sum(10) ಮುದ್ರಿಸಿ.' },
    },
    javascript: {
      syntax: 'function f(n) { if (base) return v; return combine(n, f(n - 1)); }',
      code: `function fact(n) {\n  if (n <= 1) return 1;\n  return n * fact(n - 1);\n}\n\nconsole.log(fact(5));`,
      output: '120',
      explain: [
        { line: 2, en: 'The base case returns 1 immediately.', kn: 'ಬೇಸ್ ಕೇಸ್ ತಕ್ಷಣ 1 ನೀಡುತ್ತದೆ.' },
        { line: 3, en: 'The function calls itself with a smaller argument.', kn: 'ಫಂಕ್ಷನ್ ಚಿಕ್ಕ ಆರ್ಗ್ಯುಮೆಂಟ್ ಜೊತೆ ತನ್ನನ್ನೇ ಕರೆಯುತ್ತದೆ.' },
        { line: 6, en: 'The outer call prints the final value.', kn: 'ಹೊರ ಕರೆ ಅಂತಿಮ ಮೌಲ್ಯ ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Each call pushes a frame on the JavaScript call stack.', kn: 'ಪ್ರತಿ ಕರೆ JavaScript ಕರೆ ಸ್ಟ್ಯಾಕ್‌ನಲ್ಲಿ ಫ್ರೇಮ್ ಸೇರಿಸುತ್ತದೆ.' },
        { en: 'The stack unwinds once the base case returns.', kn: 'ಬೇಸ್ ಕೇಸ್ ಮರಳಿದಾಗ ಸ್ಟ್ಯಾಕ್ ಬಿಚ್ಚುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Change it to fact(10) and print the result.', kn: 'fact(10) ಆಗಿ ಬದಲಿಸಿ ಫಲಿತಾಂಶ ಮುದ್ರಿಸಿ.' },
    },
  },

  memory: {
    python: {
      syntax: 'Lists and objects are passed as references; integers and strings are immutable.',
      code: `def add_five(box):\n    box[0] = box[0] + 5\n\nx = [10]\nadd_five(x)\nprint("x =", x[0])`,
      output: 'x = 15',
      explain: [
        { line: 2, en: 'box refers to the same list object as x, so the change is visible outside.', kn: 'box ಎಂಬುದು x ಇರುವ ಅದೇ ಪಟ್ಟಿ ವಸ್ತುವನ್ನು ಸೂಚಿಸುತ್ತದೆ, ಆದ್ದರಿಂದ ಬದಲಾವಣೆ ಹೊರಗೂ ಕಾಣುತ್ತದೆ.' },
        { line: 4, en: 'x holds a reference to a list containing 10.', kn: 'x 10 ಇರುವ ಪಟ್ಟಿಯ ಉಲ್ಲೇಖ ಇಟ್ಟುಕೊಂಡಿದೆ.' },
        { line: 5, en: 'The function receives a copy of the reference, not a copy of the list.', kn: 'ಫಂಕ್ಷನ್ ಉಲ್ಲೇಖದ ನಕಲು ಪಡೆಯುತ್ತದೆ, ಪಟ್ಟಿಯ ನಕಲಲ್ಲ.' },
      ],
      execution: [
        { en: 'Rebinding box = [99] inside the function would not change x; mutating box[0] does.', kn: 'ಫಂಕ್ಷನ್ ಒಳಗೆ box = [99] ಮಾಡಿದರೆ x ಬದಲಾಗುವುದಿಲ್ಲ; box[0] ಬದಲಿಸಿದರೆ ಬದಲಾಗುತ್ತದೆ.' },
        { en: 'The updated value 15 is read back through x.', kn: 'ಬದಲಾದ ಮೌಲ್ಯ 15 ಅನ್ನು x ಮೂಲಕ ಮತ್ತೆ ಓದಲಾಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add box = [99] at the end of add_five and check whether x changes.', kn: 'add_five ಕೊನೆಗೆ box = [99] ಸೇರಿಸಿ x ಬದಲಾಗುತ್ತದೆಯೇ ನೋಡಿ.' },
    },
    c: {
      syntax: 'int *p = &x;  *p = *p + 5;',
      code: `#include <stdio.h>\n\nvoid addFive(int *p) {\n    *p = *p + 5;\n}\n\nint main(void) {\n    int x = 10;\n    addFive(&x);\n    printf("x = %d\\n", x);\n    return 0;\n}`,
      output: 'x = 15',
      explain: [
        { line: 3, en: 'p is a pointer: it stores the address of an int, not the value.', kn: 'p ಒಂದು ಪಾಯಿಂಟರ್: ಮೌಲ್ಯವಲ್ಲ, int ನ ವಿಳಾಸ ಇಡುತ್ತದೆ.' },
        { line: 4, en: '*p follows the pointer to the original variable and changes it.', kn: '*p ಪಾಯಿಂಟರ್ ಅನ್ನು ಅನುಸರಿಸಿ ಮೂಲ ವೇರಿಯೇಬಲ್ ಬದಲಿಸುತ್ತದೆ.' },
        { line: 9, en: '&x passes the address of x.', kn: '&x x ನ ವಿಳಾಸವನ್ನು ರವಾನಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'x lives at some memory address; p holds that address.', kn: 'x ಒಂದು ಮೆಮೊರಿ ವಿಳಾಸದಲ್ಲಿ ಇದೆ; p ಆ ವಿಳಾಸ ಇಟ್ಟುಕೊಂಡಿದೆ.' },
        { en: 'Writing through *p updates x itself to 15.', kn: '*p ಮೂಲಕ ಬರೆದರೆ x ಸ್ವತಃ 15 ಆಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Remove the & in the call and observe the output stay 10.', kn: 'ಕರೆಯಲ್ಲಿ & ತೆಗೆದು ಔಟ್‌ಪುಟ್ 10 ಉಳಿಯುತ್ತದೆಯೇ ನೋಡಿ.' },
    },
    cpp: {
      syntax: 'void f(int &ref) { ref = ref + 5; }',
      code: `#include <iostream>\nusing namespace std;\n\nvoid addFive(int &ref) {\n    ref = ref + 5;\n}\n\nint main() {\n    int x = 10;\n    addFive(x);\n    cout << "x = " << x << endl;\n    return 0;\n}`,
      output: 'x = 15',
      explain: [
        { line: 4, en: 'ref is an alias for the caller variable, not a copy.', kn: 'ref ಕರೆದವರ ವೇರಿಯೇಬಲ್‌ನ ಇನ್ನೊಂದು ಹೆಸರು, ನಕಲಲ್ಲ.' },
        { line: 5, en: 'Assigning to ref writes directly into x.', kn: 'ref ಗೆ ನಿಯೋಜಿಸಿದರೆ ನೇರವಾಗಿ x ಗೆ ಬರೆಯುತ್ತದೆ.' },
        { line: 10, en: 'The call passes x itself, no & needed.', kn: 'ಕರೆ x ಅನ್ನೇ ಕಳುಹಿಸುತ್ತದೆ, & ಬೇಕಿಲ್ಲ.' },
      ],
      execution: [
        { en: 'References are typically implemented as hidden pointers by the compiler.', kn: 'ಕಂಪೈಲರ್ ಉಲ್ಲೇಖಗಳನ್ನು ಸಾಮಾನ್ಯವಾಗಿ ಗುಪ್ತ ಪಾಯಿಂಟರ್ ಆಗಿ ಜಾರಿಗೆ ತರುತ್ತದೆ.' },
        { en: 'x is updated to 15 in place.', kn: 'x ಅಲ್ಲಿಯೇ 15 ಆಗಿ ಬದಲಾಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Write swap(int &a, int &b) and call it with two variables.', kn: 'swap(int &a, int &b) ಬರೆದು ಎರಡು ವೇರಿಯೇಬಲ್ ಜೊತೆ ಕರೆಯಿರಿ.' },
    },
    java: {
      syntax: 'Objects and arrays are passed as references; primitives are copied.',
      code: `public class Main {\n    static void addFive(int[] box) {\n        box[0] = box[0] + 5;\n    }\n\n    public static void main(String[] args) {\n        int[] x = {10};\n        addFive(x);\n        System.out.println("x = " + x[0]);\n    }\n}`,
      output: 'x = 15',
      explain: [
        { line: 2, en: 'box receives a copy of the reference to the array object.', kn: 'box ಅರೇ ವಸ್ತುವಿನ ಉಲ್ಲೇಖದ ನಕಲು ಪಡೆಯುತ್ತದೆ.' },
        { line: 3, en: 'Changing box[0] changes the shared array.', kn: 'box[0] ಬದಲಿಸಿದರೆ ಹಂಚಿಕೆಯಾದ ಅರೇ ಬದಲಾಗುತ್ತದೆ.' },
        { line: 7, en: 'Java has no pointer syntax; references are handled automatically.', kn: 'Java ನಲ್ಲಿ ಪಾಯಿಂಟರ್ ಸಿಂಟ್ಯಾಕ್ಸ್ ಇಲ್ಲ; ಉಲ್ಲೇಖಗಳು ಸ್ವಯಂಚಾಲಿತ.' },
      ],
      execution: [
        { en: 'The array lives on the heap; x and box both refer to it.', kn: 'ಅರೇ ಹೀಪ್‌ನಲ್ಲಿ ಇದೆ; x ಮತ್ತು box ಎರಡೂ ಅದನ್ನೇ ಸೂಚಿಸುತ್ತವೆ.' },
        { en: 'x[0] now holds 15.', kn: 'x[0] ಈಗ 15 ಇಟ್ಟುಕೊಂಡಿದೆ.' },
      ],
      tryIt: { en: 'Reassign box = new int[]{99} inside the method and check whether x changes.', kn: 'ವಿಧಾನ ಒಳಗೆ box = new int[]{99} ಮಾಡಿ x ಬದಲಾಗುತ್ತದೆಯೇ ನೋಡಿ.' },
    },
    javascript: {
      syntax: 'Objects and arrays are passed by reference value; primitives are copied.',
      code: `function addFive(box) {\n  box.value = box.value + 5;\n}\n\nconst x = { value: 10 };\naddFive(x);\nconsole.log("x = " + x.value);`,
      output: 'x = 15',
      explain: [
        { line: 2, en: 'box points to the same object as x, so the property change sticks.', kn: 'box ಎಂಬುದು x ಇರುವ ಅದೇ ವಸ್ತುವನ್ನು ಸೂಚಿಸುತ್ತದೆ, ಆದ್ದರಿಂದ ಬದಲಾವಣೆ ಉಳಿಯುತ್ತದೆ.' },
        { line: 5, en: 'Objects are reference values stored on the heap.', kn: 'ವಸ್ತುಗಳು ಹೀಪ್‌ನಲ್ಲಿ ಇರುವ ಉಲ್ಲೇಖ ಮೌಲ್ಯಗಳು.' },
        { line: 7, en: 'x.value now reads 15.', kn: 'x.value ಈಗ 15 ಓದುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Reassigning box inside the function would not affect x.', kn: 'ಫಂಕ್ಷನ್ ಒಳಗೆ box ಮರುನಿಯೋಜಿಸಿದರೆ x ಮೇಲೆ ಪರಿಣಾಮ ಆಗುವುದಿಲ್ಲ.' },
        { en: 'Mutating the object is visible to every reference to it.', kn: 'ವಸ್ತುವನ್ನು ಬದಲಿಸಿದರೆ ಅದರ ಎಲ್ಲಾ ಉಲ್ಲೇಖಗಳಿಗೂ ಕಾಣುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add box = { value: 99 } and confirm x.value stays 15.', kn: 'box = { value: 99 } ಸೇರಿಸಿ x.value 15 ಉಳಿಯುತ್ತದೆಯೇ ಖಚಿತಪಡಿಸಿ.' },
    },
  },

  complexity: {
    python: {
      syntax: 'Count the basic operations as a function of n: O(1), O(log n), O(n), O(n log n), O(n^2).',
      code: `arr = [4, 9, 7, 1]\ntarget = 7\nchecks = 0\nfor i in range(len(arr)):\n    checks += 1\n    if arr[i] == target:\n        print("Found at index", i, "after", checks, "checks")\n        break`,
      output: 'Found at index 2 after 3 checks',
      explain: [
        { line: 3, en: 'A counter measures how much work the algorithm does.', kn: 'ಎಣಿಕೆ ವೇರಿಯೇಬಲ್ ಅಲ್ಗಾರಿದಮ್ ಎಷ್ಟು ಕೆಲಸ ಮಾಡುತ್ತದೆ ಎಂದು ಅಳೆಯುತ್ತದೆ.' },
        { line: 5, en: 'Every element examined is one basic operation.', kn: 'ಪರಿಶೀಲಿಸಿದ ಪ್ರತಿ ಅಂಶ ಒಂದು ಮೂಲ ಕಾರ್ಯಾಚರಣೆ.' },
        { line: 6, en: 'Linear search stops when it finds the target.', kn: 'ರೇಖೀಯ ಹುಡುಕಾಟ ಗುರಿ ಸಿಕ್ಕಾಗ ನಿಲ್ಲುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Found after 3 of 4 elements: this is O(n) time and O(1) extra space.', kn: '4 ರಲ್ಲಿ 3 ಅಂಶಗಳ ನಂತರ ಸಿಕ್ಕಿತು: ಇದು O(n) ಸಮಯ ಮತ್ತು O(1) ಹೆಚ್ಚುವರಿ ಜಾಗ.' },
        { en: 'If the target were absent, all 4 elements would be checked.', kn: 'ಗುರಿ ಇಲ್ಲದಿದ್ದರೆ ಎಲ್ಲಾ 4 ಅಂಶಗಳನ್ನೂ ಪರಿಶೀಲಿಸಬೇಕಾಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Change target to 1 and count the checks needed.', kn: 'ಗುರಿಯನ್ನು 1 ಗೆ ಬದಲಿಸಿ ಎಷ್ಟು ಪರಿಶೀಲನೆ ಬೇಕು ಎಣಿಸಿ.' },
    },
    c: {
      syntax: 'One loop over n items: O(n) time, O(1) extra space.',
      code: `#include <stdio.h>\n\nint main(void) {\n    int arr[4] = {4, 9, 7, 1};\n    int target = 7;\n    int checks = 0;\n    for (int i = 0; i < 4; i++) {\n        checks++;\n        if (arr[i] == target) {\n            printf("Found at index %d after %d checks\\n", i, checks);\n            break;\n        }\n    }\n    return 0;\n}`,
      output: 'Found at index 2 after 3 checks',
      explain: [
        { line: 7, en: 'The loop may run up to n times, where n is the array size.', kn: 'ಲೂಪ್ ಗರಿಷ್ಠ n ಬಾರಿ ಓಡಬಹುದು, ಇಲ್ಲಿ n ಅರೇ ಗಾತ್ರ.' },
        { line: 8, en: 'One increment per element gives an exact operation count.', kn: 'ಪ್ರತಿ ಅಂಶಕ್ಕೆ ಒಂದು ಹೆಚ್ಚಳ ನಿಖರ ಕಾರ್ಯಾಚರಣೆ ಎಣಿಕೆ ನೀಡುತ್ತದೆ.' },
        { line: 11, en: 'break leaves the loop as soon as the match is found.', kn: 'ಹೊಂದಾಣಿಕೆ ಸಿಕ್ಕ ತಕ್ಷಣ break ಲೂಪ್ ಬಿಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Worst case: 4 checks for n = 4, so the time grows linearly.', kn: 'ಅತ್ಯಂತ ಕೆಟ್ಟ ಸನ್ನಿವೇಶ: n = 4 ಗೆ 4 ಪರಿಶೀಲನೆ, ಆದ್ದರಿಂದ ಸಮಯ ರೇಖೀಯವಾಗಿ ಬೆಳೆಯುತ್ತದೆ.' },
        { en: 'Only a few variables are used regardless of n.', kn: 'n ಏನೇ ಇರಲಿ ಕೆಲವೇ ವೇರಿಯೇಬಲ್ ಬಳಕೆಯಾಗುತ್ತವೆ.' },
      ],
      tryIt: { en: 'Double the array to 8 elements and state the new worst case.', kn: 'ಅರೇಯನ್ನು 8 ಅಂಶಗಳಿಗೆ ದುಪ್ಪಟ್ಟು ಮಾಡಿ ಹೊಸ ಕೆಟ್ಟ ಸನ್ನಿವೇಶ ಹೇಳಿ.' },
    },
    cpp: {
      syntax: 'One loop over n items: O(n) time, O(1) extra space.',
      code: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> arr = {4, 9, 7, 1};\n    int target = 7;\n    int checks = 0;\n    for (int i = 0; i < (int)arr.size(); i++) {\n        checks++;\n        if (arr[i] == target) {\n            cout << "Found at index " << i << " after " << checks << " checks" << endl;\n            break;\n        }\n    }\n    return 0;\n}`,
      output: 'Found at index 2 after 3 checks',
      explain: [
        { line: 9, en: 'The loop touches at most n elements.', kn: 'ಲೂಪ್ ಗರಿಷ್ಠ n ಅಂಶಗಳನ್ನು ಮುಟ್ಟುತ್ತದೆ.' },
        { line: 10, en: 'Counting checks makes the cost visible instead of guessing.', kn: 'ಪರಿಶೀಲನೆ ಎಣಿಸಿದರೆ ವೆಚ್ಚ ಊಹೆಯಲ್ಲ, ಕಾಣುತ್ತದೆ.' },
        { line: 12, en: 'Early exit can make the practical time smaller than the worst case.', kn: 'ಬೇಗ ನಿರ್ಗಮಿಸಿದರೆ ಪ್ರಾಯೋಗಿಕ ಸಮಯ ಕೆಟ್ಟ ಸನ್ನಿವೇಶಕ್ಕಿಂತ ಕಡಿಮೆ ಆಗಬಹುದು.' },
      ],
      execution: [
        { en: 'Time complexity describes how work grows as n grows, ignoring constants.', kn: 'ಸಮಯ ಸಂಕೀರ್ಣತೆ ಸ್ಥಿರಾಂಕ ಬಿಟ್ಟು n ಬೆಳೆದಂತೆ ಕೆಲಸ ಹೇಗೆ ಬೆಳೆಯುತ್ತದೆ ಎಂದು ವಿವರಿಸುತ್ತದೆ.' },
        { en: 'Here the cost is linear in n.', kn: 'ಇಲ್ಲಿ ವೆಚ್ಚ n ಗೆ ರೇಖೀಯ.' },
      ],
      tryIt: { en: 'What is the complexity of checking every pair of n elements?', kn: 'n ಅಂಶಗಳ ಪ್ರತಿ ಜೋಡಿ ಪರಿಶೀಲಿಸುವ ಸಂಕೀರ್ಣತೆ ಎಷ್ಟು?' },
    },
    java: {
      syntax: 'One loop over n items: O(n) time, O(1) extra space.',
      code: `public class Main {\n    public static void main(String[] args) {\n        int[] arr = {4, 9, 7, 1};\n        int target = 7;\n        int checks = 0;\n        for (int i = 0; i < arr.length; i++) {\n            checks++;\n            if (arr[i] == target) {\n                System.out.println("Found at index " + i + " after " + checks + " checks");\n                break;\n            }\n        }\n    }\n}`,
      output: 'Found at index 2 after 3 checks',
      explain: [
        { line: 6, en: 'The loop count is bounded by arr.length, that is n.', kn: 'ಲೂಪ್ ಎಣಿಕೆ arr.length ಅಂದರೆ n ಗೆ ಸೀಮಿತ.' },
        { line: 7, en: 'Each iteration performs one check.', kn: 'ಪ್ರತಿ ಸುತ್ತು ಒಂದು ಪರಿಶೀಲನೆ ಮಾಡುತ್ತದೆ.' },
        { line: 10, en: 'break stops scanning after the match.', kn: 'ಹೊಂದಾಣಿಕೆಯ ನಂತರ break ಸ್ಕ್ಯಾನ್ ನಿಲ್ಲಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Work grows in direct proportion to n: double n, double the checks.', kn: 'ಕೆಲಸ n ಗೆ ನೇರ ಅನುಪಾತದಲ್ಲಿ ಬೆಳೆಯುತ್ತದೆ: n ದುಪ್ಪಟ್ಟಾದರೆ ಪರಿಶೀಲನೆ ದುಪ್ಪಟ್ಟು.' },
        { en: 'No extra array is allocated, so space is constant.', kn: 'ಹೆಚ್ಚುವರಿ ಅರೇ ಮೀಸಲಾಗಿಲ್ಲ, ಆದ್ದರಿಂದ ಜಾಗ ಸ್ಥಿರ.' },
      ],
      tryIt: { en: 'Name the complexity of a loop nested inside another loop over n.', kn: 'n ಮೇಲೆ ಓಡುವ ಲೂಪ್ ಒಳಗೆ ಇನ್ನೊಂದು ಲೂಪ್ ಇದ್ದರೆ ಸಂಕೀರ್ಣತೆ ಏನು?' },
    },
    javascript: {
      syntax: 'One loop over n items: O(n) time, O(1) extra space.',
      code: `const arr = [4, 9, 7, 1];\nconst target = 7;\nlet checks = 0;\nfor (let i = 0; i < arr.length; i++) {\n  checks++;\n  if (arr[i] === target) {\n    console.log("Found at index " + i + " after " + checks + " checks");\n    break;\n  }\n}`,
      output: 'Found at index 2 after 3 checks',
      explain: [
        { line: 4, en: 'The loop may visit every element once.', kn: 'ಲೂಪ್ ಪ್ರತಿ ಅಂಶವನ್ನು ಒಮ್ಮೆ ಭೇಟಿ ಮಾಡಬಹುದು.' },
        { line: 5, en: 'The counter records the work done so far.', kn: 'ಎಣಿಕೆ ಇಲ್ಲಿಯವರೆಗಿನ ಕೆಲಸ ದಾಖಲಿಸುತ್ತದೆ.' },
        { line: 7, en: 'The match is reported with its position and cost.', kn: 'ಹೊಂದಾಣಿಕೆ ಅದರ ಸ್ಥಾನ ಮತ್ತು ವೆಚ್ಚದೊಂದಿಗೆ ವರದಿಯಾಗುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Big-O ignores constant factors: 3 checks for n = 4 is still O(n).', kn: 'ಬಿಗ್-O ಸ್ಥಿರಾಂಕ ಬಿಡುತ್ತದೆ: n = 4 ಗೆ 3 ಪರಿಶೀಲನೆ ಕೂಡ O(n).' },
        { en: 'Nested loops over the same array would be O(n^2).', kn: 'ಅದೇ ಅರೇ ಮೇಲೆ ಒಳಗೊಂದು ಲೂಪ್ ಇದ್ದರೆ O(n^2).' },
      ],
      tryIt: { en: 'Add a second target and count checks for a two-target search.', kn: 'ಎರಡನೇ ಗುರಿ ಸೇರಿಸಿ ಎರಡು ಗುರಿ ಹುಡುಕಾಟಕ್ಕೆ ಪರಿಶೀಲನೆ ಎಣಿಸಿ.' },
    },
  },

  'dsa-arrays': {
    python: {
      syntax: 'Track two best values in one pass: O(n) time, O(1) space.',
      code: `arr = [4, 1, 9, 7]\nbest = second = -1\nfor x in arr:\n    if x > best:\n        second = best\n        best = x\n    elif x > second and x != best:\n        second = x\nprint("Second largest:", second)`,
      output: 'Second largest: 7',
      explain: [
        { line: 2, en: 'best keeps the largest value seen so far; second keeps the runner-up.', kn: 'best ಇಲ್ಲಿಯವರೆಗಿನ ದೊಡ್ಡ ಮೌಲ್ಯ; second ಎರಡನೇ ದೊಡ್ಡದು.' },
        { line: 4, en: 'A new largest pushes the old largest down to second.', kn: 'ಹೊಸ ದೊಡ್ಡ ಮೌಲ್ಯ ಬಂದರೆ ಹಳೆಯ ದೊಡ್ಡದು second ಗೆ ಇಳಿಯುತ್ತದೆ.' },
        { line: 7, en: 'Otherwise a value between second and best becomes the new second.', kn: 'ಇಲ್ಲದಿದ್ದರೆ second ಮತ್ತು best ನಡುವಿನ ಮೌಲ್ಯ ಹೊಸ second ಆಗುತ್ತದೆ.' },
      ],
      execution: [
        { en: '4 → best 4; 1 → second 1; 9 → second 4, best 9; 7 → second 7.', kn: '4 → best 4; 1 → second 1; 9 → second 4, best 9; 7 → second 7.' },
        { en: 'One pass is enough, so the algorithm is O(n).', kn: 'ಒಂದೇ ಸುತ್ತು ಸಾಕು, ಆದ್ದರಿಂದ ಅಲ್ಗಾರಿದಮ್ O(n).' },
      ],
      tryIt: { en: 'Make it work for negative values by starting both at negative infinity.', kn: 'ಎರಡನ್ನೂ ಋಣ ಅನಂತದಿಂದ ಆರಂಭಿಸಿ ಋಣ ಮೌಲ್ಯಗಳಿಗೂ ಕೆಲಸ ಮಾಡುವಂತೆ ಮಾಡಿ.' },
    },
    c: {
      syntax: 'One pass tracking best and second: O(n) time.',
      code: `#include <stdio.h>\n\nint main(void) {\n    int arr[4] = {4, 1, 9, 7};\n    int best = -1, second = -1;\n    for (int i = 0; i < 4; i++) {\n        int x = arr[i];\n        if (x > best) {\n            second = best;\n            best = x;\n        } else if (x > second && x != best) {\n            second = x;\n        }\n    }\n    printf("Second largest: %d\\n", second);\n    return 0;\n}`,
      output: 'Second largest: 7',
      explain: [
        { line: 5, en: 'Both trackers start at -1 because the demo values are positive.', kn: 'ಡೆಮೊ ಮೌಲ್ಯಗಳು ಧನ ಆದ್ದರಿಂದ ಎರಡೂ -1 ರಿಂದ ಆರಂಭ.' },
        { line: 8, en: 'A new maximum demotes the old maximum to second.', kn: 'ಹೊಸ ಗರಿಷ್ಠ ಹಳೆಯ ಗರಿಷ್ಠವನ್ನು second ಗೆ ಇಳಿಸುತ್ತದೆ.' },
        { line: 11, en: 'Equal values are ignored so duplicates do not count twice.', kn: 'ಸಮಾನ ಮೌಲ್ಯಗಳನ್ನು ನಿರ್ಲಕ್ಷಿಸಲಾಗುತ್ತದೆ, ನಕಲುಗಳು ಎರಡು ಬಾರಿ ಎಣಿಕೆಯಾಗವು.' },
      ],
      execution: [
        { en: 'The array is scanned once; no sorting is needed.', kn: 'ಅರೇ ಒಮ್ಮೆ ಸ್ಕ್ಯಾನ್ ಆಗುತ್ತದೆ; ಸಾರ್ಟಿಂಗ್ ಬೇಕಿಲ್ಲ.' },
        { en: 'Final trackers: best 9, second 7.', kn: 'ಅಂತಿಮ ಮೌಲ್ಯಗಳು: best 9, second 7.' },
      ],
      tryIt: { en: 'Initialise with INT_MIN from <limits.h> and add -5 to the array.', kn: '<limits.h> ನ INT_MIN ನಿಂದ ಆರಂಭಿಸಿ ಅರೇಗೆ -5 ಸೇರಿಸಿ.' },
    },
    cpp: {
      syntax: 'One pass with two trackers: O(n) time, O(1) space.',
      code: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> arr = {4, 1, 9, 7};\n    int best = -1, second = -1;\n    for (int x : arr) {\n        if (x > best) {\n            second = best;\n            best = x;\n        } else if (x > second && x != best) {\n            second = x;\n        }\n    }\n    cout << "Second largest: " << second << endl;\n    return 0;\n}`,
      output: 'Second largest: 7',
      explain: [
        { line: 7, en: 'Two integers are all the extra memory needed.', kn: 'ಬೇಕಾದ ಹೆಚ್ಚುವರಿ ಮೆಮೊರಿ ಎರಡು ಪೂರ್ಣಾಂಕಗಳಷ್ಟೇ.' },
        { line: 9, en: 'New maximum demotes the old one.', kn: 'ಹೊಸ ಗರಿಷ್ಠ ಹಳೆಯದನ್ನು ಕೆಳಗಿಳಿಸುತ್ತದೆ.' },
        { line: 12, en: 'A better runner-up replaces second.', kn: 'ಉತ್ತಮ ಎರಡನೇ ಸ್ಥಾನದವರು second ಅನ್ನು ಬದಲಿಸುತ್ತಾರೆ.' },
      ],
      execution: [
        { en: 'The range-for visits each element once in order.', kn: 'ರೇಂಜ್-ಫಾರ್ ಪ್ರತಿ ಅಂಶವನ್ನು ಕ್ರಮವಾಗಿ ಒಮ್ಮೆ ಭೇಟಿ ಮಾಡುತ್ತದೆ.' },
        { en: 'Time O(n), extra space O(1).', kn: 'ಸಮಯ O(n), ಹೆಚ್ಚುವರಿ ಜಾಗ O(1).' },
      ],
      tryIt: { en: 'Extend it to return the third largest value as well.', kn: 'ಮೂರನೇ ದೊಡ್ಡ ಮೌಲ್ಯವನ್ನೂ ನೀಡುವಂತೆ ವಿಸ್ತರಿಸಿ.' },
    },
    java: {
      syntax: 'One pass with two trackers: O(n) time, O(1) space.',
      code: `public class Main {\n    public static void main(String[] args) {\n        int[] arr = {4, 1, 9, 7};\n        int best = -1, second = -1;\n        for (int x : arr) {\n            if (x > best) {\n                second = best;\n                best = x;\n            } else if (x > second && x != best) {\n                second = x;\n            }\n        }\n        System.out.println("Second largest: " + second);\n    }\n}`,
      output: 'Second largest: 7',
      explain: [
        { line: 4, en: 'best and second are updated as the array is scanned.', kn: 'ಅರೇ ಸ್ಕ್ಯಾನ್ ಆಗುತ್ತಿದ್ದಂತೆ best ಮತ್ತು second ಬದಲಾಗುತ್ತವೆ.' },
        { line: 6, en: 'A new largest moves the previous largest to second.', kn: 'ಹೊಸ ದೊಡ್ಡದು ಹಿಂದಿನ ದೊಡ್ಡದನ್ನು second ಗೆ ಸರಿಸುತ್ತದೆ.' },
        { line: 9, en: 'Duplicates of best are skipped.', kn: 'best ನ ನಕಲುಗಳನ್ನು ಬಿಟ್ಟುಬಿಡಲಾಗುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'A single traversal means linear time.', kn: 'ಒಂದೇ ಸುತ್ತು ಎಂದರೆ ರೇಖೀಯ ಸಮಯ.' },
        { en: 'Sorting first would work too but costs O(n log n).', kn: 'ಮೊದಲು ಸಾರ್ಟ್ ಮಾಡಿದರೂ ಕೆಲಸ ಮಾಡುತ್ತದೆ ಆದರೆ O(n log n) ವೆಚ್ಚ.' },
      ],
      tryIt: { en: 'Explain why initialising best to 0 would fail for negative arrays.', kn: 'ಋಣ ಅರೇಗೆ best ಅನ್ನು 0 ರಿಂದ ಆರಂಭಿಸಿದರೆ ಏಕೆ ವಿಫಲವಾಗುತ್ತದೆ ವಿವರಿಸಿ.' },
    },
    javascript: {
      syntax: 'One pass with two trackers: O(n) time, O(1) space.',
      code: `const arr = [4, 1, 9, 7];\nlet best = -1, second = -1;\nfor (const x of arr) {\n  if (x > best) {\n    second = best;\n    best = x;\n  } else if (x > second && x !== best) {\n    second = x;\n  }\n}\nconsole.log("Second largest: " + second);`,
      output: 'Second largest: 7',
      explain: [
        { line: 2, en: 'Two numeric variables track the top two distinct values.', kn: 'ಎರಡು ಸಂಖ್ಯಾ ವೇರಿಯೇಬಲ್ ಮೇಲಿನ ಎರಡು ವಿಭಿನ್ನ ಮೌಲ್ಯಗಳನ್ನು ಗಮನಿಸುತ್ತವೆ.' },
        { line: 4, en: 'A value bigger than best becomes the new best.', kn: 'best ಗಿಂತ ದೊಡ್ಡ ಮೌಲ್ಯ ಹೊಸ best ಆಗುತ್ತದೆ.' },
        { line: 7, en: 'Strict inequality keeps duplicates out of second.', kn: 'ಕಟ್ಟುನಿಟ್ಟಿನ ಅಸಮತೆ ನಕಲುಗಳನ್ನು second ನಿಂದ ದೂರ ಇಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The array is visited once, so the work is linear.', kn: 'ಅರೇ ಒಮ್ಮೆ ಭೇಟಿಯಾಗುತ್ತದೆ, ಆದ್ದರಿಂದ ಕೆಲಸ ರೇಖೀಯ.' },
        { en: 'The result is printed after the loop.', kn: 'ಲೂಪ್ ನಂತರ ಫಲಿತಾಂಶ ಮುದ್ರಣವಾಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Test your code on [5] and on [5, 5]; what should it print?', kn: '[5] ಮತ್ತು [5, 5] ಮೇಲೆ ಪರೀಕ್ಷಿಸಿ; ಏನು ಮುದ್ರಿಸಬೇಕು?' },
    },
  },

  'dsa-strings': {
    python: {
      syntax: 'Sliding window: move right forward, jump left past the previous duplicate.',
      code: `s = "abcabcbb"\nlast = {}\nleft = 0\nbest = 0\nfor right, ch in enumerate(s):\n    if ch in last and last[ch] >= left:\n        left = last[ch] + 1\n    last[ch] = right\n    best = max(best, right - left + 1)\nprint("Longest unique substring:", best)`,
      output: 'Longest unique substring: 3',
      explain: [
        { line: 2, en: 'last stores the most recent index of every character.', kn: 'last ಪ್ರತಿ ಅಕ್ಷರದ ಇತ್ತೀಚಿನ ಸೂಚ್ಯಂಕ ಇಡುತ್ತದೆ.' },
        { line: 6, en: 'If the character repeats inside the window, move left past the old copy.', kn: 'ಅಕ್ಷರ ವಿಂಡೋ ಒಳಗೆ ಪುನರಾವರ್ತನೆಯಾದರೆ left ಅನ್ನು ಹಳೆಯ ಪ್ರತಿಯ ಆಚೆಗೆ ಸರಿಸಿ.' },
        { line: 9, en: 'The window [left, right] is always duplicate-free; track the longest.', kn: 'ವಿಂಡೋ [left, right] ಯಾವಾಗಲೂ ನಕಲು ರಹಿತ; ಉದ್ದವನ್ನು ಗಮನಿಸಿ.' },
      ],
      execution: [
        { en: 'right moves n times and left only moves forward, so the total time is O(n).', kn: 'right n ಬಾರಿ ಚಲಿಸುತ್ತದೆ ಮತ್ತು left ಮುಂದಕ್ಕೆ ಮಾತ್ರ, ಆದ್ದರಿಂದ ಒಟ್ಟು ಸಮಯ O(n).' },
        { en: 'The best window is "abc" of length 3.', kn: 'ಅತ್ಯುತ್ತಮ ವಿಂಡೋ "abc", ಉದ್ದ 3.' },
      ],
      tryIt: { en: 'Change s to "pwwkew" and confirm the answer is 3.', kn: 's ಅನ್ನು "pwwkew" ಗೆ ಬದಲಿಸಿ ಉತ್ತರ 3 ಎಂದು ಖಚಿತಪಡಿಸಿ.' },
    },
    c: {
      syntax: 'int last[26] for lowercase letters; sliding window over indices.',
      code: `#include <stdio.h>\n\nint main(void) {\n    char s[] = "abcabcbb";\n    int last[26];\n    for (int i = 0; i < 26; i++) last[i] = -1;\n    int left = 0, best = 0;\n    for (int right = 0; s[right] != '\\0'; right++) {\n        int c = s[right] - 'a';\n        if (last[c] >= left) left = last[c] + 1;\n        last[c] = right;\n        int len = right - left + 1;\n        if (len > best) best = len;\n    }\n    printf("Longest unique substring: %d\\n", best);\n    return 0;\n}`,
      output: 'Longest unique substring: 3',
      explain: [
        { line: 6, en: 'The last-seen array starts as -1, meaning "never seen".', kn: 'ಕೊನೆಯ ಬಾರಿ ಕಂಡ ಅರೇ -1 ರಿಂದ ಆರಂಭ, ಅಂದರೆ "ಎಂದೂ ಕಾಣಲಿಲ್ಲ".' },
        { line: 9, en: 's[right] - a maps each letter to an index 0..25.', kn: 's[right] - a ಪ್ರತಿ ಅಕ್ಷರವನ್ನು 0..25 ಸೂಚ್ಯಂಕಕ್ಕೆ ಬದಲಿಸುತ್ತದೆ.' },
        { line: 10, en: 'Only shrink the window when the previous copy is still inside it.', kn: 'ಹಿಂದಿನ ಪ್ರತಿ ಇನ್ನೂ ವಿಂಡೋ ಒಳಗೆ ಇದ್ದಾಗ ಮಾತ್ರ ವಿಂಡೋ ಚಿಕ್ಕದಾಗಿಸಿ.' },
      ],
      execution: [
        { en: 'Both pointers move forward only, giving O(n) time.', kn: 'ಎರಡೂ ಪಾಯಿಂಟರ್ ಮುಂದಕ್ಕೆ ಮಾತ್ರ ಚಲಿಸುತ್ತವೆ, ಆದ್ದರಿಂದ O(n) ಸಮಯ.' },
        { en: 'The last array uses 26 ints: O(1) extra space.', kn: 'last ಅರೇ 26 int ಬಳಸುತ್ತದೆ: O(1) ಹೆಚ್ಚುವರಿ ಜಾಗ.' },
      ],
      tryIt: { en: 'Change the string to "aaaa" and predict the output.', kn: 'ಸ್ಟ್ರಿಂಗ್ "aaaa" ಗೆ ಬದಲಿಸಿ ಔಟ್‌ಪುಟ್ ಊಹಿಸಿ.' },
    },
    cpp: {
      syntax: 'vector<int> last(26, -1); sliding window over indices.',
      code: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    string s = "abcabcbb";\n    vector<int> last(26, -1);\n    int left = 0, best = 0;\n    for (int right = 0; right < (int)s.size(); right++) {\n        int c = s[right] - 'a';\n        if (last[c] >= left) left = last[c] + 1;\n        last[c] = right;\n        best = max(best, right - left + 1);\n    }\n    cout << "Longest unique substring: " << best << endl;\n    return 0;\n}`,
      output: 'Longest unique substring: 3',
      explain: [
        { line: 8, en: 'A vector of 26 counters, one per letter.', kn: 'ಪ್ರತಿ ಅಕ್ಷರಕ್ಕೆ ಒಂದರಂತೆ 26 ಎಣಿಕೆಗಳ ವೆಕ್ಟರ್.' },
        { line: 12, en: 'Jump left when the duplicate is inside the current window.', kn: 'ನಕಲು ಪ್ರಸ್ತುತ ವಿಂಡೋ ಒಳಗೆ ಇದ್ದಾಗ left ಜಿಗಿಯುತ್ತದೆ.' },
        { line: 14, en: 'max keeps the best window length.', kn: 'max ಅತ್ಯುತ್ತಮ ವಿಂಡೋ ಉದ್ದ ಇಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Each character is processed once, so the scan is linear.', kn: 'ಪ್ರತಿ ಅಕ್ಷರ ಒಮ್ಮೆ ಪ್ರಕ್ರಿಯೆಯಾಗುತ್ತದೆ, ಆದ್ದರಿಂದ ಸ್ಕ್ಯಾನ್ ರೇಖೀಯ.' },
        { en: 'The window never contains a repeated letter.', kn: 'ವಿಂಡೋದಲ್ಲಿ ಎಂದಿಗೂ ಪುನರಾವರ್ತಿತ ಅಕ್ಷರ ಇರುವುದಿಲ್ಲ.' },
      ],
      tryIt: { en: 'Use unordered_map<char, int> instead of the vector and compare.', kn: 'ವೆಕ್ಟರ್ ಬದಲು unordered_map<char, int> ಬಳಸಿ ಹೋಲಿಸಿ.' },
    },
    java: {
      syntax: 'int[] last = new int[26]; Arrays.fill(last, -1); sliding window over indices.',
      code: `import java.util.Arrays;\n\npublic class Main {\n    public static void main(String[] args) {\n        String s = "abcabcbb";\n        int[] last = new int[26];\n        Arrays.fill(last, -1);\n        int left = 0, best = 0;\n        for (int right = 0; right < s.length(); right++) {\n            int c = s.charAt(right) - 'a';\n            if (last[c] >= left) left = last[c] + 1;\n            last[c] = right;\n            best = Math.max(best, right - left + 1);\n        }\n        System.out.println("Longest unique substring: " + best);\n    }\n}`,
      output: 'Longest unique substring: 3',
      explain: [
        { line: 7, en: 'Arrays.fill sets every entry to -1 in one call.', kn: 'Arrays.fill ಒಂದೇ ಕರೆಯಲ್ಲಿ ಎಲ್ಲಾ ಸ್ಥಾನಗಳನ್ನು -1 ಮಾಡುತ್ತದೆ.' },
        { line: 10, en: 'charAt returns a char; subtracting a gives its position in the alphabet.', kn: 'charAt char ನೀಡುತ್ತದೆ; a ಕಳೆದರೆ ಅಕ್ಷರದ ಸ್ಥಾನ ಸಿಗುತ್ತದೆ.' },
        { line: 12, en: 'Only one pass is needed.', kn: 'ಒಂದೇ ಸುತ್ತು ಸಾಕು.' },
      ],
      execution: [
        { en: 'Time O(n), extra space O(1) because the alphabet is fixed at 26.', kn: 'ಸಮಯ O(n), ಹೆಚ್ಚುವರಿ ಜಾಗ O(1) ಏಕೆಂದರೆ ಅಕ್ಷರಮಾಲೆ 26 ಸ್ಥಿರ.' },
        { en: 'The answer 3 is printed.', kn: 'ಉತ್ತರ 3 ಮುದ್ರಣವಾಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Return the substring itself instead of its length.', kn: 'ಉದ್ದದ ಬದಲು ಉಪಸ್ಟ್ರಿಂಗ್ ಅನ್ನೇ ಹಿಂತಿರುಗಿಸಿ.' },
    },
    javascript: {
      syntax: 'const last = new Array(26).fill(-1); sliding window over indices.',
      code: `const s = "abcabcbb";\nconst last = new Array(26).fill(-1);\nlet left = 0, best = 0;\nfor (let right = 0; right < s.length; right++) {\n  const c = s.charCodeAt(right) - 97;\n  if (last[c] >= left) left = last[c] + 1;\n  last[c] = right;\n  best = Math.max(best, right - left + 1);\n}\nconsole.log("Longest unique substring: " + best);`,
      output: 'Longest unique substring: 3',
      explain: [
        { line: 2, en: 'An array of 26 entries initialised to -1.', kn: '26 ಸ್ಥಾನಗಳ ಅರೇ -1 ರಿಂದ ಪ್ರಾರಂಭ.' },
        { line: 5, en: 'charCodeAt(97) is the code of "a", so subtracting 97 gives 0..25.', kn: 'charCodeAt 97 ಎಂದರೆ "a" ಕೋಡ್; 97 ಕಳೆದರೆ 0..25 ಸಿಗುತ್ತದೆ.' },
        { line: 6, en: 'If the old copy is inside the window, jump left past it.', kn: 'ಹಳೆಯ ಪ್ರತಿ ವಿಂಡೋ ಒಳಗೆ ಇದ್ದರೆ left ಅನ್ನು ಅದರ ಆಚೆಗೆ ಸರಿಸಿ.' },
      ],
      execution: [
        { en: 'Every index enters and leaves the window at most once.', kn: 'ಪ್ರತಿ ಸೂಚ್ಯಂಕ ವಿಂಡೋಗೆ ಗರಿಷ್ಠ ಒಮ್ಮೆ ಪ್ರವೇಶಿಸಿ ಒಮ್ಮೆ ನಿರ್ಗಮಿಸುತ್ತದೆ.' },
        { en: 'Total work is linear in the string length.', kn: 'ಒಟ್ಟು ಕೆಲಸ ಸ್ಟ್ರಿಂಗ್ ಉದ್ದಕ್ಕೆ ರೇಖೀಯ.' },
      ],
      tryIt: { en: 'Track the start index of the best window as well and print the substring.', kn: 'ಅತ್ಯುತ್ತಮ ವಿಂಡೋದ ಆರಂಭ ಸೂಚ್ಯಂಕವನ್ನೂ ಗಮನಿಸಿ ಉಪಸ್ಟ್ರಿಂಗ್ ಮುದ್ರಿಸಿ.' },
    },
  },
};
