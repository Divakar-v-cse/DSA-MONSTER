import type { CodeLessonMap } from './track-code-types';

export const CODE_3: CodeLessonMap = {
  collections: {
    python: {
      syntax: 'd = {}  |  d[key] = value  |  d.get(key, default)  |  len(d)',
      code: `nums = [1, 2, 2, 3, 3, 3]\ncounts = {}\nfor x in nums:\n    counts[x] = counts.get(x, 0) + 1\nprint("Distinct:", len(counts))\nprint("3 appears", counts[3], "times")`,
      output: 'Distinct: 3\n3 appears 3 times',
      explain: [
        { line: 2, en: 'An empty dictionary maps each value to its count.', kn: 'ಖಾಲಿ ಡಿಕ್ಷನರಿ ಪ್ರತಿ ಮೌಲ್ಯವನ್ನು ಅದರ ಎಣಿಕೆಗೆ ಜೋಡಿಸುತ್ತದೆ.' },
        { line: 4, en: 'get returns 0 for a new value, then we store count + 1.', kn: 'ಹೊಸ ಮೌಲ್ಯಕ್ಕೆ get 0 ನೀಡುತ್ತದೆ, ನಂತರ ಎಣಿಕೆ + 1 ಇಡುತ್ತೇವೆ.' },
        { line: 5, en: 'len of the dictionary is the number of distinct keys.', kn: 'ಡಿಕ್ಷನರಿಯ len ವಿಭಿನ್ನ ಕೀಗಳ ಸಂಖ್ಯೆ.' },
        { line: 6, en: 'counts[3] looks up the count stored for key 3.', kn: 'counts[3] ಕೀ 3 ಗೆ ಸಂಗ್ರಹವಾದ ಎಣಿಕೆ ನೋಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Python hashes each key to find a bucket, so lookups are O(1) on average.', kn: 'Python ಪ್ರತಿ ಕೀ ಹ್ಯಾಶ್ ಮಾಡಿ ಬಕೆಟ್ ಹುಡುಕುತ್ತದೆ, ಆದ್ದರಿಂದ ಸರಾಸರಿ O(1).' },
        { en: 'The dictionary ends with three keys {1: 1, 2: 2, 3: 3}.', kn: 'ಕೊನೆಗೆ ಡಿಕ್ಷನರಿಯಲ್ಲಿ ಮೂರು ಕೀ ಇರುತ್ತವೆ {1: 1, 2: 2, 3: 3}.' },
      ],
      tryIt: { en: 'Add the number 2 to nums and run again; which counts change?', kn: 'nums ಗೆ 2 ಸೇರಿಸಿ ಮತ್ತೆ ಓಡಿಸಿ; ಯಾವ ಎಣಿಕೆಗಳು ಬದಲಾಗುತ್ತವೆ?' },
    },
    c: {
      syntax: 'No built-in map: use an array freq[key] when keys are small integers.',
      code: `#include <stdio.h>\n\nint main(void) {\n    int nums[6] = {1, 2, 2, 3, 3, 3};\n    int freq[4] = {0};\n    int distinct = 0;\n    for (int i = 0; i < 6; i++) freq[nums[i]]++;\n    for (int v = 1; v <= 3; v++) if (freq[v] > 0) distinct++;\n    printf("Distinct: %d\\n", distinct);\n    printf("3 appears %d times\\n", freq[3]);\n    return 0;\n}`,
      output: 'Distinct: 3\n3 appears 3 times',
      explain: [
        { line: 5, en: 'freq[v] will store how many times value v appears; indices 0..3.', kn: 'freq[v] ಮೌಲ್ಯ v ಎಷ್ಟು ಬಾರಿ ಬರುತ್ತದೆ ಎಂದು ಇಡುತ್ತದೆ; ಸೂಚ್ಯಂಕ 0..3.' },
        { line: 7, en: 'Heap-style counting: the value itself is the index.', kn: 'ಮೌಲ್ಯವೇ ಸೂಚ್ಯಂಕ: ನೇರ ಎಣಿಕೆ.' },
        { line: 8, en: 'Count how many buckets are non-empty.', kn: 'ಎಷ್ಟು ಬಕೆಟ್‌ಗಳು ಖಾಲಿ ಇಲ್ಲ ಎಂದು ಎಣಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'C has no hash map in its standard library; for small integer keys a frequency array is faster and simpler.', kn: 'C ನ ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಲೈಬ್ರರಿಯಲ್ಲಿ ಹ್ಯಾಶ್ ಮ್ಯಾಪ್ ಇಲ್ಲ; ಸಣ್ಣ ಪೂರ್ಣಾಂಕ ಕೀಗಳಿಗೆ ಫ್ರೀಕ್ವೆನ್ಸಿ ಅರೇ ವೇಗ ಮತ್ತು ಸರಳ.' },
        { en: 'The program increments one bucket per element and prints the summary.', kn: 'ಪ್ರೋಗ್ರಾಂ ಪ್ರತಿ ಅಂಶಕ್ಕೆ ಒಂದು ಬಕೆಟ್ ಹೆಚ್ಚಿಸಿ ಸಾರಾಂಶ ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Why would this break if a value were 1000000? Think about memory.', kn: 'ಮೌಲ್ಯ 1000000 ಆದರೆ ಇದು ಏಕೆ ವಿಫಲವಾಗುತ್ತದೆ? ಮೆಮೊರಿ ಬಗ್ಗೆ ಯೋಚಿಸಿ.' },
    },
    cpp: {
      syntax: 'unordered_map<int, int> m;  m[key]++;  m.size();',
      code: `#include <iostream>\n#include <map>\nusing namespace std;\n\nint main() {\n    int nums[] = {1, 2, 2, 3, 3, 3};\n    map<int, int> counts;\n    for (int x : nums) counts[x]++;\n    cout << "Distinct: " << counts.size() << endl;\n    cout << "3 appears " << counts[3] << " times" << endl;\n    return 0;\n}`,
      output: 'Distinct: 3\n3 appears 3 times',
      explain: [
        { line: 7, en: 'map stores key-value pairs sorted by key.', kn: 'map ಕೀ-ಮೌಲ್ಯ ಜೋಡಿಗಳನ್ನು ಕೀ ಕ್ರಮದಲ್ಲಿ ಇಡುತ್ತದೆ.' },
        { line: 8, en: 'operator[] creates the key with value 0 if missing, then increments.', kn: 'operator[] ಕೀ ಇಲ್ಲದಿದ್ದರೆ 0 ಮೌಲ್ಯದೊಂದಿಗೆ ಸೃಷ್ಟಿಸಿ ನಂತರ ಹೆಚ್ಚಿಸುತ್ತದೆ.' },
        { line: 10, en: 'counts[3] finds the bucket for key 3.', kn: 'counts[3] ಕೀ 3 ರ ಬಕೆಟ್ ಹುಡುಕುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'A std::map is a balanced binary search tree: lookups are O(log n).', kn: 'std::map ಸಮತೋಲಿತ ಬೈನರಿ ಸರ್ಚ್ ಟ್ರೀ: ಹುಡುಕಾಟ O(log n).' },
        { en: 'unordered_map uses hashing and is O(1) on average; use it when order does not matter.', kn: 'unordered_map ಹ್ಯಾಶಿಂಗ್ ಬಳಸುತ್ತದೆ ಮತ್ತು ಸರಾಸರಿ O(1); ಕ್ರಮ ಮುಖ್ಯವಲ್ಲದಾಗ ಅದನ್ನು ಬಳಸಿ.' },
      ],
      tryIt: { en: 'Switch map to unordered_map and confirm the same output.', kn: 'map ಅನ್ನು unordered_map ಗೆ ಬದಲಿಸಿ ಅದೇ ಔಟ್‌ಪುಟ್ ಖಚಿತಪಡಿಸಿ.' },
    },
    java: {
      syntax: 'HashMap<K, V> m = new HashMap<>();  m.put(k, v);  m.getOrDefault(k, 0);',
      code: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        int[] nums = {1, 2, 2, 3, 3, 3};\n        HashMap<Integer, Integer> counts = new HashMap<>();\n        for (int x : nums) {\n            counts.put(x, counts.getOrDefault(x, 0) + 1);\n        }\n        System.out.println("Distinct: " + counts.size());\n        System.out.println("3 appears " + counts.get(3) + " times");\n    }\n}`,
      output: 'Distinct: 3\n3 appears 3 times',
      explain: [
        { line: 6, en: 'Keys must be objects, so Java uses Integer instead of int.', kn: 'ಕೀಗಳು ವಸ್ತುಗಳಾಗಿರಬೇಕು, ಆದ್ದರಿಂದ Java int ಬದಲು Integer ಬಳಸುತ್ತದೆ.' },
        { line: 8, en: 'getOrDefault returns 0 when the key is new.', kn: 'ಕೀ ಹೊಸದಾದಾಗ getOrDefault 0 ನೀಡುತ್ತದೆ.' },
        { line: 10, en: 'size() counts the distinct keys.', kn: 'size() ವಿಭಿನ್ನ ಕೀಗಳನ್ನು ಎಣಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'HashMap hashes keys into buckets, giving average O(1) get and put.', kn: 'HashMap ಕೀಗಳನ್ನು ಬಕೆಟ್‌ಗಳಿಗೆ ಹ್ಯಾಶ್ ಮಾಡುತ್ತದೆ, ಸರಾಸರಿ O(1) get ಮತ್ತು put.' },
        { en: 'Autoboxing converts int values to Integer objects automatically.', kn: 'ಆಟೋಬಾಕ್ಸಿಂಗ್ int ಮೌಲ್ಯಗಳನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ Integer ವಸ್ತುಗಳಾಗಿ ಬದಲಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Use TreeMap instead and observe that keys are now sorted.', kn: 'TreeMap ಬಳಸಿ ಕೀಗಳು ಈಗ ಕ್ರಮಬದ್ಧವಾಗಿವೆ ಎಂದು ಗಮನಿಸಿ.' },
    },
    javascript: {
      syntax: 'const m = new Map();  m.set(k, v);  m.get(k);  m.size;',
      code: `const nums = [1, 2, 2, 3, 3, 3];\nconst counts = new Map();\nfor (const x of nums) {\n  counts.set(x, (counts.get(x) || 0) + 1);\n}\nconsole.log("Distinct: " + counts.size);\nconsole.log("3 appears " + counts.get(3) + " times");`,
      output: 'Distinct: 3\n3 appears 3 times',
      explain: [
        { line: 2, en: 'Map keeps keys in insertion order and allows any key type.', kn: 'Map ಕೀಗಳನ್ನು ಸೇರಿಸಿದ ಕ್ರಮದಲ್ಲಿ ಇಡುತ್ತದೆ ಮತ್ತು ಯಾವುದೇ ಟೈಪ್ ಕೀ ಬಳಸಬಹುದು.' },
        { line: 4, en: 'get returns undefined for a missing key, so || 0 supplies a default.', kn: 'ಇಲ್ಲದ ಕೀಗೆ get undefined ನೀಡುತ್ತದೆ, ಆದ್ದರಿಂದ || 0 ಡಿಫಾಲ್ಟ್ ಕೊಡುತ್ತದೆ.' },
        { line: 6, en: 'size is a property, not a method call.', kn: 'size ಒಂದು ಪ್ರಾಪರ್ಟಿ, ವಿಧಾನ ಕರೆ ಅಲ್ಲ.' },
      ],
      execution: [
        { en: 'Map uses a hash table internally, so set and get are O(1) on average.', kn: 'Map ಒಳಗೆ ಹ್ಯಾಶ್ ಟೇಬಲ್ ಬಳಸುತ್ತದೆ, ಆದ್ದರಿಂದ set ಮತ್ತು get ಸರಾಸರಿ O(1).' },
        { en: 'A plain object {} can also act as a dictionary for string keys.', kn: 'ಸಾಮಾನ್ಯ ವಸ್ತು {} ಕೂಡ ಸ್ಟ್ರಿಂಗ್ ಕೀಗಳಿಗೆ ಡಿಕ್ಷನರಿಯಾಗಿ ಕೆಲಸ ಮಾಡಬಹುದು.' },
      ],
      tryIt: { en: 'Replace Map with a plain object and count again.', kn: 'Map ಬದಲು ಸಾಮಾನ್ಯ ವಸ್ತು ಬಳಸಿ ಮತ್ತೆ ಎಣಿಸಿ.' },
    },
  },

  'errors-files': {
    python: {
      syntax: 'try:\n    risky()\nexcept SomeError:\n    handle()',
      code: `def safe_divide(a, b):\n    try:\n        return a // b\n    except ZeroDivisionError:\n        return -1\n\nprint(safe_divide(10, 2))\nprint(safe_divide(5, 0))`,
      output: '5\n-1',
      explain: [
        { line: 3, en: 'Code that may fail sits inside try.', kn: 'ವಿಫಲವಾಗಬಹುದಾದ ಕೋಡ್ try ಒಳಗೆ ಇರುತ್ತದೆ.' },
        { line: 4, en: 'This block catches only division-by-zero errors.', kn: 'ಈ ಬ್ಲಾಕ್ ಶೂನ್ಯದಿಂದ ಭಾಗಾಕಾರ ದೋಷವನ್ನು ಮಾತ್ರ ಹಿಡಿಯುತ್ತದೆ.' },
        { line: 5, en: 'A safe fallback value is returned instead of crashing.', kn: 'ಕ್ರ್ಯಾಶ್ ಬದಲು ಸುರಕ್ಷಿತ ಪರ್ಯಾಯ ಮೌಲ್ಯ ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: '10 // 2 succeeds and returns 5 without touching the except block.', kn: '10 // 2 ಯಶಸ್ವಿಯಾಗಿ 5 ನೀಡುತ್ತದೆ, except ಬ್ಲಾಕ್ ಮುಟ್ಟುವುದಿಲ್ಲ.' },
        { en: '5 // 0 raises ZeroDivisionError; Python jumps to except and returns -1.', kn: '5 // 0 ZeroDivisionError ಎಸೆಯುತ್ತದೆ; Python except ಗೆ ಹೋಗಿ -1 ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add finally: print("done") and watch when it runs.', kn: 'finally: print("done") ಸೇರಿಸಿ ಅದು ಯಾವಾಗ ಓಡುತ್ತದೆ ನೋಡಿ.' },
    },
    c: {
      syntax: 'if (error_condition) { handle it; }  // C has no exceptions',
      code: `#include <stdio.h>\n\nint safeDivide(int a, int b) {\n    if (b == 0) {\n        return -1;\n    }\n    return a / b;\n}\n\nint main(void) {\n    printf("%d\\n", safeDivide(10, 2));\n    printf("%d\\n", safeDivide(5, 0));\n    return 0;\n}`,
      output: '5\n-1',
      explain: [
        { line: 4, en: 'Check the dangerous condition before dividing.', kn: 'ಭಾಗಿಸುವ ಮೊದಲು ಅಪಾಯಕಾರಿ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ.' },
        { line: 5, en: 'Return a sentinel value the caller can recognise.', kn: 'ಕರೆದವರು ಗುರುತಿಸಬಹುದಾದ ಸೂಚಕ ಮೌಲ್ಯ ಹಿಂತಿರುಗಿಸಿ.' },
        { line: 12, en: 'The second call never divides by zero.', kn: 'ಎರಡನೇ ಕರೆ ಶೂನ್ಯದಿಂದ ಭಾಗಿಸುವುದೇ ಇಲ್ಲ.' },
      ],
      execution: [
        { en: 'C has no exceptions: errors are reported with return codes or errno.', kn: 'C ನಲ್ಲಿ ಎಕ್ಸೆಪ್ಶನ್ ಇಲ್ಲ: ದೋಷಗಳನ್ನು ರಿಟರ್ನ್ ಕೋಡ್ ಅಥವಾ errno ಮೂಲಕ ತಿಳಿಸಲಾಗುತ್ತದೆ.' },
        { en: 'Without the check, dividing by zero would crash the program.', kn: 'ಪರಿಶೀಲನೆ ಇಲ್ಲದಿದ್ದರೆ ಶೂನ್ಯದಿಂದ ಭಾಗಾಕಾರ ಪ್ರೋಗ್ರಾಂ ಕ್ರ್ಯಾಶ್ ಮಾಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Change the return code to -999 and update both prints.', kn: 'ರಿಟರ್ನ್ ಕೋಡ್ -999 ಗೆ ಬದಲಿಸಿ ಎರಡೂ ಮುದ್ರಣಗಳನ್ನು ಅಪ್‌ಡೇಟ್ ಮಾಡಿ.' },
    },
    cpp: {
      syntax: 'try { throw runtime_error("msg"); } catch (const exception& e) { ... }',
      code: `#include <iostream>\n#include <stdexcept>\nusing namespace std;\n\nint safeDivide(int a, int b) {\n    if (b == 0) throw runtime_error("division by zero");\n    return a / b;\n}\n\nint main() {\n    cout << safeDivide(10, 2) << endl;\n    try {\n        cout << safeDivide(5, 0) << endl;\n    } catch (const runtime_error& e) {\n        cout << -1 << endl;\n    }\n    return 0;\n}`,
      output: '5\n-1',
      explain: [
        { line: 6, en: 'throw creates an exception object and stops the function immediately.', kn: 'throw ಎಕ್ಸೆಪ್ಶನ್ ವಸ್ತು ಸೃಷ್ಟಿಸಿ ಫಂಕ್ಷನ್ ತಕ್ಷಣ ನಿಲ್ಲಿಸುತ್ತದೆ.' },
        { line: 13, en: 'The risky call is wrapped in try.', kn: 'ಅಪಾಯಕಾರಿ ಕರೆ try ಒಳಗೆ ಇದೆ.' },
        { line: 15, en: 'catch receives the exception by reference and handles it.', kn: 'catch ಎಕ್ಸೆಪ್ಶನ್ ಅನ್ನು ಉಲ್ಲೇಖವಾಗಿ ಪಡೆದು ನಿರ್ವಹಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The first call returns 5 normally.', kn: 'ಮೊದಲ ಕರೆ ಸಾಮಾನ್ಯವಾಗಿ 5 ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
        { en: 'The second call throws; the stack unwinds to the catch block.', kn: 'ಎರಡನೇ ಕರೆ throw ಮಾಡುತ್ತದೆ; ಸ್ಟ್ಯಾಕ್ ಬಿಚ್ಚಿ catch ಬ್ಲಾಕ್ ತಲುಪುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Print e.what() inside catch to see the error message.', kn: 'catch ಒಳಗೆ e.what() ಮುದ್ರಿಸಿ ದೋಷ ಸಂದೇಶ ನೋಡಿ.' },
    },
    java: {
      syntax: 'try { ... } catch (ExceptionType e) { ... }',
      code: `public class Main {\n    static int safeDivide(int a, int b) {\n        try {\n            return a / b;\n        } catch (ArithmeticException e) {\n            return -1;\n        }\n    }\n\n    public static void main(String[] args) {\n        System.out.println(safeDivide(10, 2));\n        System.out.println(safeDivide(5, 0));\n    }\n}`,
      output: '5\n-1',
      explain: [
        { line: 4, en: 'Integer division by zero throws ArithmeticException in Java.', kn: 'Java ನಲ್ಲಿ ಪೂರ್ಣಾಂಕವನ್ನು ಶೂನ್ಯದಿಂದ ಭಾಗಿಸಿದರೆ ArithmeticException ಬರುತ್ತದೆ.' },
        { line: 5, en: 'catch names the exact exception type it handles.', kn: 'catch ತಾನು ನಿರ್ವಹಿಸುವ ನಿಖರ ಎಕ್ಸೆಪ್ಶನ್ ಟೈಪ್ ಹೆಸರಿಸುತ್ತದೆ.' },
        { line: 12, en: 'The second call is protected by the try/catch inside the method.', kn: 'ಎರಡನೇ ಕರೆಯನ್ನು ವಿಧಾನದ ಒಳಗಿನ try/catch ರಕ್ಷಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The JVM throws, unwinds to the catch block and returns -1.', kn: 'JVM ಎಸೆದು, catch ಬ್ಲಾಕ್ ತಲುಪಿ -1 ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
        { en: 'The program keeps running after the handled error.', kn: 'ನಿರ್ವಹಿಸಿದ ದೋಷದ ನಂತರವೂ ಪ್ರೋಗ್ರಾಂ ಮುಂದುವರಿಯುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a finally block that prints "checked".', kn: '"checked" ಮುದ್ರಿಸುವ finally ಬ್ಲಾಕ್ ಸೇರಿಸಿ.' },
    },
    javascript: {
      syntax: 'try { ... } catch (err) { ... } finally { ... }',
      code: `function safeDivide(a, b) {\n  if (b === 0) {\n    throw new Error("division by zero");\n  }\n  return Math.trunc(a / b);\n}\n\nconsole.log(safeDivide(10, 2));\ntry {\n  console.log(safeDivide(5, 0));\n} catch (err) {\n  console.log(-1);\n}`,
      output: '5\n-1',
      explain: [
        { line: 3, en: 'throw stops the function and sends an Error object to the caller.', kn: 'throw ಫಂಕ್ಷನ್ ನಿಲ್ಲಿಸಿ Error ವಸ್ತುವನ್ನು ಕರೆದವರಿಗೆ ಕಳುಹಿಸುತ್ತದೆ.' },
        { line: 5, en: 'Math.trunc removes the decimal part of the division.', kn: 'Math.trunc ಭಾಗಾಕಾರದ ದಶಮಾಂಶ ಭಾಗ ತೆಗೆದುಹಾಕುತ್ತದೆ.' },
        { line: 11, en: 'catch receives the thrown error and runs the fallback.', kn: 'catch ಎಸೆದ ದೋಷ ಪಡೆದು ಪರ್ಯಾಯ ಕೋಡ್ ಓಡಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'JavaScript errors are exceptions; unhandled ones stop the script.', kn: 'JavaScript ದೋಷಗಳು ಎಕ್ಸೆಪ್ಶನ್; ನಿರ್ವಹಿಸದಿದ್ದರೆ ಸ್ಕ್ರಿಪ್ಟ್ ನಿಲ್ಲುತ್ತದೆ.' },
        { en: 'The handled error prints -1 and the program continues.', kn: 'ನಿರ್ವಹಿಸಿದ ದೋಷ -1 ಮುದ್ರಿಸಿ ಪ್ರೋಗ್ರಾಂ ಮುಂದುವರಿಯುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a finally block that prints "attempt finished".', kn: '"attempt finished" ಮುದ್ರಿಸುವ finally ಬ್ಲಾಕ್ ಸೇರಿಸಿ.' },
    },
  },

  modules: {
    python: {
      syntax: 'import math   |   from math import isqrt',
      code: `from math import isqrt, pow as power\n\nn = 26\nprint("Floor root:", isqrt(n))\nprint("2^10 =", int(power(2, 10)))`,
      output: 'Floor root: 5\n2^10 = 1024',
      explain: [
        { line: 1, en: 'Imports two functions from the standard math module.', kn: 'ಸ್ಟ್ಯಾಂಡರ್ಡ್ math ಮಾಡ್ಯೂಲ್‌ನಿಂದ ಎರಡು ಫಂಕ್ಷನ್ ಆಮದು ಮಾಡುತ್ತದೆ.' },
        { line: 4, en: 'isqrt gives the integer square root without floating point errors.', kn: 'isqrt ಫ್ಲೋಟಿಂಗ್ ಪಾಯಿಂಟ್ ದೋಷ ಇಲ್ಲದೆ ಪೂರ್ಣಾಂಕ ವರ್ಗಮೂಲ ನೀಡುತ್ತದೆ.' },
        { line: 5, en: 'power returns a float, so int() converts it for clean printing.', kn: 'power ಫ್ಲೋಟ್ ನೀಡುತ್ತದೆ, ಆದ್ದರಿಂದ int() ಸ್ವಚ್ಛ ಮುದ್ರಣಕ್ಕೆ ಬದಲಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Python loads the math module once and binds the names you asked for.', kn: 'Python math ಮಾಡ್ಯೂಲ್ ಒಮ್ಮೆ ಲೋಡ್ ಮಾಡಿ ನೀವು ಕೇಳಿದ ಹೆಸರುಗಳನ್ನು ಜೋಡಿಸುತ್ತದೆ.' },
        { en: 'Each call runs compiled C code from the standard library.', kn: 'ಪ್ರತಿ ಕರೆ ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಲೈಬ್ರರಿಯ ಕಂಪೈಲ್ ಆದ C ಕೋಡ್ ಓಡಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Import gcd and print gcd(12, 18).', kn: 'gcd ಆಮದು ಮಾಡಿ gcd(12, 18) ಮುದ್ರಿಸಿ.' },
    },
    c: {
      syntax: '#include <math.h>   |   -lm on some systems',
      code: `#include <stdio.h>\n#include <math.h>\n\nint main(void) {\n    int n = 26;\n    int root = (int)sqrt((double)n);\n    int p = (int)pow(2, 10);\n    printf("Floor root: %d\\n", root);\n    printf("2^10 = %d\\n", p);\n    return 0;\n}`,
      output: 'Floor root: 5\n2^10 = 1024',
      explain: [
        { line: 2, en: 'math.h declares sqrt and pow.', kn: 'math.h sqrt ಮತ್ತು pow ಘೋಷಿಸುತ್ತದೆ.' },
        { line: 6, en: 'sqrt returns a double; casting to int keeps the floor for positive n.', kn: 'sqrt double ನೀಡುತ್ತದೆ; int ಗೆ ಕಾಸ್ಟ್ ಮಾಡಿದರೆ ಧನ n ಗೆ ಫ್ಲೋರ್ ಸಿಗುತ್ತದೆ.' },
        { line: 7, en: 'pow works on doubles too, so cast the result back.', kn: 'pow ಕೂಡ double ಮೇಲೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ, ಆದ್ದರಿಂದ ಫಲಿತಾಂಶವನ್ನು ಮರಳಿ ಕಾಸ್ಟ್ ಮಾಡಿ.' },
      ],
      execution: [
        { en: 'The linker connects your calls to the math library implementation.', kn: 'ಲಿಂಕರ್ ನಿಮ್ಮ ಕರೆಗಳನ್ನು math ಲೈಬ್ರರಿ ಅನುಷ್ಠಾನಕ್ಕೆ ಜೋಡಿಸುತ್ತದೆ.' },
        { en: 'Each function computes its value and returns it in a register.', kn: 'ಪ್ರತಿ ಫಂಕ್ಷನ್ ತನ್ನ ಮೌಲ್ಯ ಲೆಕ್ಕ ಮಾಡಿ ರಿಜಿಸ್ಟರ್‌ನಲ್ಲಿ ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Print sqrt(2.0) with %f and observe the decimals.', kn: '%f ಬಳಸಿ sqrt(2.0) ಮುದ್ರಿಸಿ ದಶಮಾಂಶ ನೋಡಿ.' },
    },
    cpp: {
      syntax: '#include <cmath>   |   std::sqrt, std::pow, std::gcd',
      code: `#include <iostream>\n#include <cmath>\nusing namespace std;\n\nint main() {\n    int n = 26;\n    int root = (int)sqrt(n);\n    int p = (int)pow(2, 10);\n    cout << "Floor root: " << root << endl;\n    cout << "2^10 = " << p << endl;\n    return 0;\n}`,
      output: 'Floor root: 5\n2^10 = 1024',
      explain: [
        { line: 2, en: 'cmath provides the C++ versions of the maths functions.', kn: 'cmath ಗಣಿತ ಫಂಕ್ಷನ್‌ಗಳ C++ ಆವೃತ್ತಿ ನೀಡುತ್ತದೆ.' },
        { line: 7, en: 'sqrt returns double; the cast truncates toward zero.', kn: 'sqrt double ನೀಡುತ್ತದೆ; ಕಾಸ್ಟ್ ಶೂನ್ಯದ ಕಡೆಗೆ ಕಡಿತಗೊಳಿಸುತ್ತದೆ.' },
        { line: 8, en: 'pow(2, 10) returns 1024.0, cast to int for printing.', kn: 'pow(2, 10) 1024.0 ನೀಡುತ್ತದೆ, ಮುದ್ರಣಕ್ಕೆ int ಗೆ ಕಾಸ್ಟ್.' },
      ],
      execution: [
        { en: 'The functions are resolved from the std namespace.', kn: 'ಫಂಕ್ಷನ್‌ಗಳು std ನೇಮ್‌ಸ್ಪೇಸ್‌ನಿಂದ ಪರಿಹರಿಸಲ್ಪಡುತ್ತವೆ.' },
        { en: 'The computed ints are streamed to cout.', kn: 'ಲೆಕ್ಕಿಸಿದ int ಗಳು cout ಗೆ ಹರಿಯುತ್ತವೆ.' },
      ],
      tryIt: { en: 'Include <numeric> and print gcd(12, 18).', kn: '<numeric> ಸೇರಿಸಿ gcd(12, 18) ಮುದ್ರಿಸಿ.' },
    },
    java: {
      syntax: 'Math.sqrt(n)   Math.pow(a, b)   import java.util.*;',
      code: `public class Main {\n    public static void main(String[] args) {\n        int n = 26;\n        int root = (int) Math.sqrt(n);\n        int p = (int) Math.pow(2, 10);\n        System.out.println("Floor root: " + root);\n        System.out.println("2^10 = " + p);\n    }\n}`,
      output: 'Floor root: 5\n2^10 = 1024',
      explain: [
        { line: 4, en: 'Math.sqrt returns a double; the cast keeps the whole part.', kn: 'Math.sqrt double ನೀಡುತ್ತದೆ; ಕಾಸ್ಟ್ ಪೂರ್ಣ ಭಾಗ ಇಡುತ್ತದೆ.' },
        { line: 5, en: 'Math.pow also works with doubles and returns a double.', kn: 'Math.pow ಕೂಡ double ನೊಂದಿಗೆ ಕೆಲಸ ಮಾಡಿ double ನೀಡುತ್ತದೆ.' },
        { line: 6, en: 'Other classes are used by importing their package, like java.util.Scanner.', kn: 'ಇತರ ಕ್ಲಾಸ್‌ಗಳನ್ನು ಅವುಗಳ ಪ್ಯಾಕೇಜ್ ಆಮದು ಮಾಡಿ ಬಳಸಲಾಗುತ್ತದೆ, ಉದಾ. java.util.Scanner.' },
      ],
      execution: [
        { en: 'java.lang is imported automatically; Math needs no import.', kn: 'java.lang ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಆಮದು; Math ಗೆ ಆಮದು ಬೇಡ.' },
        { en: 'Each static call runs the library method and returns its result.', kn: 'ಪ್ರತಿ ಸ್ಟ್ಯಾಟಿಕ್ ಕರೆ ಲೈಬ್ರರಿ ವಿಧಾನ ಓಡಿಸಿ ಫಲಿತಾಂಶ ನೀಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Print Math.max(3, 9) and Math.abs(-7).', kn: 'Math.max(3, 9) ಮತ್ತು Math.abs(-7) ಮುದ್ರಿಸಿ.' },
    },
    javascript: {
      syntax: 'Math.sqrt(n)   Math.pow(a, b)   require("module") / import',
      code: `const n = 26;\nconst root = Math.floor(Math.sqrt(n));\nconst p = Math.pow(2, 10);\nconsole.log("Floor root: " + root);\nconsole.log("2^10 = " + p);`,
      output: 'Floor root: 5\n2^10 = 1024',
      explain: [
        { line: 2, en: 'Math.sqrt gives a decimal, Math.floor rounds down to an integer.', kn: 'Math.sqrt ದಶಮಾಂಶ ನೀಡುತ್ತದೆ, Math.floor ಕೆಳಗೆ ಪೂರ್ಣಾಂಕಕ್ಕೆ ಇಳಿಸುತ್ತದೆ.' },
        { line: 3, en: 'Math.pow(2, 10) returns the number 1024.', kn: 'Math.pow(2, 10) ಸಂಖ್ಯೆ 1024 ನೀಡುತ್ತದೆ.' },
        { line: 4, en: 'The + operator joins the label and the number.', kn: '+ ಆಪರೇಟರ್ ಲೇಬಲ್ ಮತ್ತು ಸಂಖ್ಯೆ ಸೇರಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Math is a built-in object available in every JavaScript environment.', kn: 'Math ಪ್ರತಿ JavaScript ಪರಿಸರದಲ್ಲೂ ಲಭ್ಯವಿರುವ ಒಳನಿರ್ಮಿತ ವಸ್ತು.' },
        { en: 'Node modules are loaded on demand with require or import.', kn: 'Node ಮಾಡ್ಯೂಲ್‌ಗಳನ್ನು require ಅಥವಾ import ನಿಂದ ಬೇಕಾದಾಗ ಲೋಡ್ ಮಾಡಲಾಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Print Math.max(3, 9) and Math.round(3.6).', kn: 'Math.max(3, 9) ಮತ್ತು Math.round(3.6) ಮುದ್ರಿಸಿ.' },
    },
  },

  oop: {
    python: {
      syntax: 'class Name:\n    def __init__(self, ...): ...\n    def method(self): ...',
      code: `class Rectangle:\n    def __init__(self, width, height):\n        self.width = width\n        self.height = height\n\n    def area(self):\n        return self.width * self.height\n\nr = Rectangle(5, 3)\nprint("Area:", r.area())`,
      output: 'Area: 15',
      explain: [
        { line: 2, en: '__init__ runs when a new object is created and stores its data.', kn: 'ಹೊಸ ವಸ್ತು ಸೃಷ್ಟಿಯಾದಾಗ __init__ ಓಡಿ ಅದರ ಡೇಟಾ ಇಡುತ್ತದೆ.' },
        { line: 3, en: 'self refers to this particular object.', kn: 'self ಈ ನಿರ್ದಿಷ್ಟ ವಸ್ತುವನ್ನು ಸೂಚಿಸುತ್ತದೆ.' },
        { line: 6, en: 'Methods are functions that belong to the class.', kn: 'ವಿಧಾನಗಳು ಕ್ಲಾಸ್‌ಗೆ ಸೇರಿದ ಫಂಕ್ಷನ್‌ಗಳು.' },
        { line: 9, en: 'Rectangle(5, 3) creates an object; the arguments go to __init__.', kn: 'Rectangle(5, 3) ವಸ್ತು ಸೃಷ್ಟಿಸುತ್ತದೆ; ಆರ್ಗ್ಯುಮೆಂಟ್‌ಗಳು __init__ ಗೆ ಹೋಗುತ್ತವೆ.' },
      ],
      execution: [
        { en: 'Python allocates a new object, calls __init__, then binds it to r.', kn: 'Python ಹೊಸ ವಸ್ತು ಮೀಸಲಿಟ್ಟು __init__ ಕರೆದು ಅದನ್ನು r ಗೆ ಜೋಡಿಸುತ್ತದೆ.' },
        { en: 'r.area() reads the two attributes and returns 15.', kn: 'r.area() ಎರಡು ಗುಣಲಕ್ಷಣ ಓದಿ 15 ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a perimeter method and print r.perimeter().', kn: 'perimeter ವಿಧಾನ ಸೇರಿಸಿ r.perimeter() ಮುದ್ರಿಸಿ.' },
    },
    c: {
      syntax: 'typedef struct { ... } Name;  int area(Name r) { ... }',
      code: `#include <stdio.h>\n\ntypedef struct {\n    int width;\n    int height;\n} Rectangle;\n\nint area(Rectangle r) {\n    return r.width * r.height;\n}\n\nint main(void) {\n    Rectangle r = {5, 3};\n    printf("Area: %d\\n", area(r));\n    return 0;\n}`,
      output: 'Area: 15',
      explain: [
        { line: 3, en: 'A struct groups related fields into one type; C has no classes or methods.', kn: 'struct ಸಂಬಂಧಿತ ಫೀಲ್ಡ್‌ಗಳನ್ನು ಒಂದು ಟೈಪ್ ಆಗಿ ಸೇರಿಸುತ್ತದೆ; C ನಲ್ಲಿ ಕ್ಲಾಸ್ ಅಥವಾ ವಿಧಾನ ಇಲ್ಲ.' },
        { line: 8, en: 'Behaviour is written as a function that takes the struct.', kn: 'ವರ್ತನೆಯನ್ನು struct ತೆಗೆದುಕೊಳ್ಳುವ ಫಂಕ್ಷನ್ ಆಗಿ ಬರೆಯಲಾಗುತ್ತದೆ.' },
        { line: 13, en: 'Brace initialisation fills width and height in order.', kn: 'ಬ್ರೇಸ್ ಇನಿಶಿಯಲೈಸೇಶನ್ width ಮತ್ತು height ಅನ್ನು ಕ್ರಮವಾಗಿ ತುಂಬುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'r holds two ints side by side in memory.', kn: 'r ಮೆಮೊರಿಯಲ್ಲಿ ಎರಡು int ಗಳನ್ನು ಪಕ್ಕಪಕ್ಕದಲ್ಲಿ ಇಡುತ್ತದೆ.' },
        { en: 'area receives a copy of r and returns 15.', kn: 'area r ನ ನಕಲು ಪಡೆದು 15 ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a Point struct with x and y and print both fields.', kn: 'x ಮತ್ತು y ಇರುವ Point struct ಸೇರಿಸಿ ಎರಡೂ ಫೀಲ್ಡ್ ಮುದ್ರಿಸಿ.' },
    },
    cpp: {
      syntax: 'class Name { public: Name(...) { ... } int method() { ... } };',
      code: `#include <iostream>\nusing namespace std;\n\nclass Rectangle {\npublic:\n    int width, height;\n    Rectangle(int w, int h) : width(w), height(h) {}\n    int area() {\n        return width * height;\n    }\n};\n\nint main() {\n    Rectangle r(5, 3);\n    cout << "Area: " << r.area() << endl;\n    return 0;\n}`,
      output: 'Area: 15',
      explain: [
        { line: 5, en: 'public lets code outside the class use the members below.', kn: 'public ಕ್ಲಾಸ್ ಹೊರಗಿನ ಕೋಡ್ ಸದಸ್ಯರನ್ನು ಬಳಸಲು ಅನುಮತಿಸುತ್ತದೆ.' },
        { line: 7, en: 'The constructor initialises width and height when the object is born.', kn: 'ವಸ್ತು ಹುಟ್ಟುವಾಗ ಕನ್‌ಸ್ಟ್ರಕ್ಟರ್ width ಮತ್ತು height ಪ್ರಾರಂಭಿಸುತ್ತದೆ.' },
        { line: 15, en: 'r is an object; the dot operator calls its method.', kn: 'r ಒಂದು ವಸ್ತು; ಡಾಟ್ ಆಪರೇಟರ್ ಅದರ ವಿಧಾನ ಕರೆಯುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The object r contains its two ints directly inside its memory.', kn: 'ವಸ್ತು r ತನ್ನ ಎರಡು int ಗಳನ್ನು ತನ್ನ ಮೆಮೊರಿಯಲ್ಲೇ ಹೊಂದಿದೆ.' },
        { en: 'Calling r.area() runs the method with r as the hidden this pointer.', kn: 'r.area() ಕರೆದಾಗ ವಿಧಾನ ಗುಪ್ತ this ಪಾಯಿಂಟರ್ ಜೊತೆ ಓಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a method perimeter() and print it too.', kn: 'perimeter() ವಿಧಾನ ಸೇರಿಸಿ ಅದನ್ನೂ ಮುದ್ರಿಸಿ.' },
    },
    java: {
      syntax: 'class Name { fields; Name(...) { ... } returnType method() { ... } }',
      code: `public class Main {\n    static class Rectangle {\n        int width;\n        int height;\n\n        Rectangle(int width, int height) {\n            this.width = width;\n            this.height = height;\n        }\n\n        int area() {\n            return width * height;\n        }\n    }\n\n    public static void main(String[] args) {\n        Rectangle r = new Rectangle(5, 3);\n        System.out.println("Area: " + r.area());\n    }\n}`,
      output: 'Area: 15',
      explain: [
        { line: 7, en: 'this.width means the field; width alone is the parameter.', kn: 'this.width ಎಂದರೆ ಫೀಲ್ಡ್; width ಒಂದೇ ಆದರೆ ಪ್ಯಾರಾಮೀಟರ್.' },
        { line: 12, en: 'area uses the object fields and returns an int.', kn: 'area ವಸ್ತುವಿನ ಫೀಲ್ಡ್ ಬಳಸಿ int ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
        { line: 18, en: 'new creates the object on the heap and runs the constructor.', kn: 'new ಹೀಪ್‌ನಲ್ಲಿ ವಸ್ತು ಸೃಷ್ಟಿಸಿ ಕನ್‌ಸ್ಟ್ರಕ್ಟರ್ ಓಡಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'r is a reference to the object; the object holds width and height.', kn: 'r ವಸ್ತುವಿನ ಉಲ್ಲೇಖ; ವಸ್ತು width ಮತ್ತು height ಇಟ್ಟುಕೊಂಡಿದೆ.' },
        { en: 'r.area() runs and returns 15.', kn: 'r.area() ಓಡಿ 15 ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add an int perimeter() method and print it.', kn: 'int perimeter() ವಿಧಾನ ಸೇರಿಸಿ ಮುದ್ರಿಸಿ.' },
    },
    javascript: {
      syntax: 'class Name { constructor(...) { ... } method() { ... } }',
      code: `class Rectangle {\n  constructor(width, height) {\n    this.width = width;\n    this.height = height;\n  }\n\n  area() {\n    return this.width * this.height;\n  }\n}\n\nconst r = new Rectangle(5, 3);\nconsole.log("Area:", r.area());`,
      output: 'Area: 15',
      explain: [
        { line: 2, en: 'constructor runs automatically when new Rectangle is called.', kn: 'new Rectangle ಕರೆದಾಗ constructor ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಓಡುತ್ತದೆ.' },
        { line: 3, en: 'this is the new object being built.', kn: 'this ನಿರ್ಮಾಣವಾಗುತ್ತಿರುವ ಹೊಸ ವಸ್ತು.' },
        { line: 13, en: 'Methods live on the prototype and are shared by all instances.', kn: 'ವಿಧಾನಗಳು ಪ್ರೋಟೋಟೈಪ್‌ನಲ್ಲಿ ಇದ್ದು ಎಲ್ಲಾ ಉದಾಹರಣೆಗಳಿಗೆ ಹಂಚಿಕೆಯಾಗುತ್ತವೆ.' },
      ],
      execution: [
        { en: 'new allocates an object, links its prototype, then calls the constructor with this bound.', kn: 'new ವಸ್ತು ಮೀಸಲಿಟ್ಟು, ಪ್ರೋಟೋಟೈಪ್ ಜೋಡಿಸಿ, this ಬಂಧಿಸಿ constructor ಕರೆಯುತ್ತದೆ.' },
        { en: 'r.area() returns 15.', kn: 'r.area() 15 ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a perimeter() method and print the result.', kn: 'perimeter() ವಿಧಾನ ಸೇರಿಸಿ ಫಲಿತಾಂಶ ಮುದ್ರಿಸಿ.' },
    },
  },

  inheritance: {
    python: {
      syntax: 'class Child(Parent):\n    def method(self): ...  # override',
      code: `class Animal:\n    def sound(self):\n        return "Some sound"\n\nclass Dog(Animal):\n    def sound(self):\n        return "Bark"\n\na = Animal()\nd = Dog()\nprint(a.sound())\nprint(d.sound())`,
      output: 'Some sound\nBark',
      explain: [
        { line: 2, en: 'The parent class defines a default sound method.', kn: 'ಮೂಲ ಕ್ಲಾಸ್ ಡಿಫಾಲ್ಟ್ sound ವಿಧಾನ ವ್ಯಾಖ್ಯಾನಿಸುತ್ತದೆ.' },
        { line: 5, en: 'Dog inherits every method of Animal.', kn: 'Dog Animal ನ ಎಲ್ಲಾ ವಿಧಾನಗಳನ್ನು ಆನುವಂಶಿಕವಾಗಿ ಪಡೆಯುತ್ತದೆ.' },
        { line: 6, en: 'Overriding replaces the parent version for Dog objects.', kn: 'ಓವರ್‌ರೈಡಿಂಗ್ Dog ವಸ್ತುಗಳಿಗೆ ಮೂಲ ಆವೃತ್ತಿಯನ್ನು ಬದಲಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'a.sound() finds the method on Animal and returns Some sound.', kn: 'a.sound() Animal ನಲ್ಲಿ ವಿಧಾನ ಹುಡುಕಿ Some sound ನೀಡುತ್ತದೆ.' },
        { en: 'd.sound() checks Dog first, finds the override and returns Bark.', kn: 'd.sound() ಮೊದಲು Dog ನೋಡಿ ಓವರ್‌ರೈಡ್ ಕಂಡು Bark ನೀಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a Cat subclass that returns Meow and print its sound.', kn: 'Meow ನೀಡುವ Cat ಉಪವರ್ಗ ಸೇರಿಸಿ ಅದರ ಶಬ್ದ ಮುದ್ರಿಸಿ.' },
    },
    c: {
      syntax: 'No classes in C: use a struct with a tag field and branch on it.',
      code: `#include <stdio.h>\n#include <string.h>\n\ntypedef struct {\n    char name[20];\n} Animal;\n\nconst char* sound(Animal a) {\n    if (strcmp(a.name, "dog") == 0) return "Bark";\n    return "Some sound";\n}\n\nint main(void) {\n    Animal a = {"generic"};\n    Animal d = {"dog"};\n    printf("%s\\n", sound(a));\n    printf("%s\\n", sound(d));\n    return 0;\n}`,
      output: 'Some sound\nBark',
      explain: [
        { line: 4, en: 'One struct type represents every kind of animal.', kn: 'ಒಂದೇ struct ಟೈಪ್ ಎಲ್ಲಾ ರೀತಿಯ ಪ್ರಾಣಿಗಳನ್ನು ಪ್ರತಿನಿಧಿಸುತ್ತದೆ.' },
        { line: 9, en: 'The name field acts as a tag that selects the behaviour.', kn: 'name ಫೀಲ್ಡ್ ವರ್ತನೆ ಆಯ್ಕೆ ಮಾಡುವ ಗುರುತಾಗಿ ಕೆಲಸ ಮಾಡುತ್ತದೆ.' },
        { line: 10, en: 'Inheritance is simulated with a conditional instead of virtual methods.', kn: 'ವರ್ಚುವಲ್ ವಿಧಾನಗಳ ಬದಲು ಷರತ್ತಿನಿಂದ ಆನುವಂಶಿಕತೆ ಅನುಕರಿಸಲಾಗುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'C has no inheritance; this pattern is how C code supports variants of a type.', kn: 'C ನಲ್ಲಿ ಆನುವಂಶಿಕತೆ ಇಲ್ಲ; ಟೈಪ್‌ನ ರೂಪಾಂತರಗಳಿಗೆ ಈ ಮಾದರಿ ಬಳಸಲಾಗುತ್ತದೆ.' },
        { en: 'sound compares the tag and returns the right text.', kn: 'sound ಗುರುತು ಹೋಲಿಸಿ ಸರಿಯಾದ ಪಠ್ಯ ನೀಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a cat tag that returns Meow.', kn: 'Meow ನೀಡುವ cat ಗುರುತು ಸೇರಿಸಿ.' },
    },
    cpp: {
      syntax: 'class Child : public Parent { returnType method() override { ... } };',
      code: `#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Animal {\npublic:\n    virtual string sound() { return "Some sound"; }\n    virtual ~Animal() {}\n};\n\nclass Dog : public Animal {\npublic:\n    string sound() override { return "Bark"; }\n};\n\nint main() {\n    Animal a;\n    Dog d;\n    Animal& ref = d;\n    cout << a.sound() << endl;\n    cout << ref.sound() << endl;\n    return 0;\n}`,
      output: 'Some sound\nBark',
      explain: [
        { line: 7, en: 'virtual lets a derived class replace this method at run time.', kn: 'virtual ಉಪವರ್ಗ ಓಡುವಾಗ ಈ ವಿಧಾನ ಬದಲಿಸಲು ಅನುಮತಿಸುತ್ತದೆ.' },
        { line: 11, en: 'Dog publicly inherits from Animal.', kn: 'Dog ಸಾರ್ವಜನಿಕವಾಗಿ Animal ನಿಂದ ಆನುವಂಶಿಕ ಪಡೆಯುತ್ತದೆ.' },
        { line: 13, en: 'override tells the compiler this intentionally replaces the base method.', kn: 'override ಇದು ಉದ್ದೇಶಪೂರ್ವಕವಾಗಿ ಮೂಲ ವಿಧಾನ ಬದಲಿಸುತ್ತದೆ ಎಂದು ಕಂಪೈಲರ್‌ಗೆ ಹೇಳುತ್ತದೆ.' },
        { line: 19, en: 'A reference to Animal can point to a Dog object.', kn: 'Animal ಉಲ್ಲೇಖ Dog ವಸ್ತುವನ್ನು ಸೂಚಿಸಬಹುದು.' },
      ],
      execution: [
        { en: 'ref.sound() uses the virtual table and calls Dog::sound, printing Bark.', kn: 'ref.sound() ವರ್ಚುವಲ್ ಟೇಬಲ್ ಬಳಸಿ Dog::sound ಕರೆದು Bark ಮುದ್ರಿಸುತ್ತದೆ.' },
        { en: 'The virtual destructor ensures clean destruction through base pointers.', kn: 'ವರ್ಚುವಲ್ ಡಿಸ್ಟ್ರಕ್ಟರ್ ಮೂಲ ಪಾಯಿಂಟರ್ ಮೂಲಕ ಸ್ವಚ್ಛ ವಿನಾಶ ಖಚಿತಪಡಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add class Cat : public Animal with sound Meow and call it through Animal&.', kn: 'Meow ಶಬ್ದದ Cat : public Animal ಸೇರಿಸಿ Animal& ಮೂಲಕ ಕರೆಯಿರಿ.' },
    },
    java: {
      syntax: 'class Child extends Parent { @Override returnType method() { ... } }',
      code: `public class Main {\n    static class Animal {\n        String sound() {\n            return "Some sound";\n        }\n    }\n\n    static class Dog extends Animal {\n        @Override\n        String sound() {\n            return "Bark";\n        }\n    }\n\n    public static void main(String[] args) {\n        Animal a = new Animal();\n        Animal d = new Dog();\n        System.out.println(a.sound());\n        System.out.println(d.sound());\n    }\n}`,
      output: 'Some sound\nBark',
      explain: [
        { line: 8, en: 'extends makes Dog a subclass of Animal.', kn: 'extends Dog ಅನ್ನು Animal ನ ಉಪವರ್ಗ ಮಾಡುತ್ತದೆ.' },
        { line: 10, en: 'The annotation asks the compiler to verify the method really overrides.', kn: '@Override ಇದು ನಿಜವಾಗಿ ಓವರ್‌ರೈಡ್ ಆಗಿದೆಯೇ ಎಂದು ಕಂಪೈಲರ್ ಪರಿಶೀಲಿಸುವಂತೆ ಕೇಳುತ್ತದೆ.' },
        { line: 18, en: 'The variable type is Animal but the object is a Dog.', kn: 'ವೇರಿಯೇಬಲ್ ಟೈಪ್ Animal ಆದರೆ ವಸ್ತು Dog.' },
      ],
      execution: [
        { en: 'Method calls are dispatched on the actual object type at run time.', kn: 'ವಿಧಾನ ಕರೆಗಳು ಓಡುವಾಗ ನಿಜವಾದ ವಸ್ತು ಟೈಪ್ ಆಧರಿಸಿ ನಿರ್ಧಾರವಾಗುತ್ತವೆ.' },
        { en: 'd.sound() therefore prints Bark.', kn: 'ಆದ್ದರಿಂದ d.sound() Bark ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add class Cat extends Animal returning Meow and call it through an Animal variable.', kn: 'Meow ನೀಡುವ Cat extends Animal ಸೇರಿಸಿ Animal ವೇರಿಯೇಬಲ್ ಮೂಲಕ ಕರೆಯಿರಿ.' },
    },
    javascript: {
      syntax: 'class Child extends Parent { method() { ... } }',
      code: `class Animal {\n  sound() {\n    return "Some sound";\n  }\n}\n\nclass Dog extends Animal {\n  sound() {\n    return "Bark";\n  }\n}\n\nconst a = new Animal();\nconst d = new Dog();\nconsole.log(a.sound());\nconsole.log(d.sound());`,
      output: 'Some sound\nBark',
      explain: [
        { line: 7, en: 'extends links Dog prototype to Animal prototype.', kn: 'extends Dog ಪ್ರೋಟೋಟೈಪ್ ಅನ್ನು Animal ಪ್ರೋಟೋಟೈಪ್‌ಗೆ ಜೋಡಿಸುತ್ತದೆ.' },
        { line: 8, en: 'Defining sound again overrides the inherited method.', kn: 'sound ಅನ್ನು ಮತ್ತೆ ವ್ಯಾಖ್ಯಾನಿಸಿದರೆ ಆನುವಂಶಿಕ ವಿಧಾನ ಓವರ್‌ರೈಡ್ ಆಗುತ್ತದೆ.' },
        { line: 16, en: 'Method lookup walks up the prototype chain.', kn: 'ವಿಧಾನ ಹುಡುಕಾಟ ಪ್ರೋಟೋಟೈಪ್ ಸರಪಳಿಯಲ್ಲಿ ಮೇಲಕ್ಕೆ ಹೋಗುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'd.sound() finds Dog.prototype.sound first and returns Bark.', kn: 'd.sound() ಮೊದಲು Dog.prototype.sound ಕಂಡು Bark ನೀಡುತ್ತದೆ.' },
        { en: 'If Dog had no sound, lookup would continue to Animal.prototype.', kn: 'Dog ನಲ್ಲಿ sound ಇಲ್ಲದಿದ್ದರೆ ಹುಡುಕಾಟ Animal.prototype ವರೆಗೆ ಮುಂದುವರಿಯುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a Cat class and use super.sound() inside a method that calls the parent.', kn: 'Cat ಕ್ಲಾಸ್ ಸೇರಿಸಿ ಮೂಲ ವಿಧಾನ ಕರೆಯಲು super.sound() ಬಳಸಿ.' },
    },
  },
};
