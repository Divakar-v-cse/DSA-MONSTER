import type { CodeLessonMap } from './track-code-types';

export const CODE_5: CodeLessonMap = {
  searching: {
    python: {
      syntax: 'lo, hi = 0, n - 1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    ...',
      code: `arr = [1, 3, 5, 7, 9, 11]\ntarget = 7\nans = -1\nlo, hi = 0, len(arr) - 1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if arr[mid] == target:\n        ans = mid\n        break\n    elif arr[mid] < target:\n        lo = mid + 1\n    else:\n        hi = mid - 1\nprint("Found at index", ans)`,
      output: 'Found at index 3',
      explain: [
        { line: 4, en: 'The search space is the whole sorted array: lo to hi.', kn: 'ಹುಡುಕಾಟದ ವ್ಯಾಪ್ತಿ ಇಡೀ ಸಾರ್ಟ್ ಆದ ಅರೇ: lo ರಿಂದ hi.' },
        { line: 6, en: 'mid is the middle index of the current range.', kn: 'mid ಪ್ರಸ್ತುತ ವ್ಯಾಪ್ತಿಯ ಮಧ್ಯ ಸೂಚ್ಯಂಕ.' },
        { line: 11, en: 'If arr[mid] is too small, the answer must be to the right.', kn: 'arr[mid] ಚಿಕ್ಕದಾದರೆ ಉತ್ತರ ಬಲಭಾಗದಲ್ಲೇ ಇರಬೇಕು.' },
        { line: 13, en: 'If arr[mid] is too large, the answer must be to the left.', kn: 'arr[mid] ದೊಡ್ಡದಾದರೆ ಉತ್ತರ ಎಡಭಾಗದಲ್ಲೇ ಇರಬೇಕು.' },
      ],
      execution: [
        { en: 'Range [0,5] mid 2 → 5 too small, lo = 3; range [3,5] mid 4 → 9 too big, hi = 3; mid 3 → 7 found.', kn: 'ವ್ಯಾಪ್ತಿ [0,5] mid 2 → 5 ಚಿಕ್ಕದು, lo = 3; [3,5] mid 4 → 9 ದೊಡ್ಡದು, hi = 3; mid 3 → 7 ಸಿಕ್ಕಿತು.' },
        { en: 'Only 3 elements were checked instead of 6; for n elements binary search needs about log2(n) steps.', kn: '6 ರಲ್ಲಿ 3 ಅಂಶಗಳಷ್ಟೇ ಪರಿಶೀಲನೆ; n ಅಂಶಗಳಿಗೆ ಬೈನರಿ ಸರ್ಚ್ ಸುಮಾರು log2(n) ಹೆಜ್ಜೆ ಬೇಕು.' },
      ],
      tryIt: { en: 'Set target to 4 and confirm the program prints -1.', kn: 'ಗುರಿಯನ್ನು 4 ಗೆ ಬದಲಿಸಿ ಪ್ರೋಗ್ರಾಂ -1 ಮುದ್ರಿಸುತ್ತದೆಯೇ ಖಚಿತಪಡಿಸಿ.' },
    },
    c: {
      syntax: 'int lo = 0, hi = n - 1; while (lo <= hi) { int mid = (lo + hi) / 2; ... }',
      code: `#include <stdio.h>\n\nint main(void) {\n    int arr[6] = {1, 3, 5, 7, 9, 11};\n    int target = 7;\n    int lo = 0, hi = 5, ans = -1;\n    while (lo <= hi) {\n        int mid = (lo + hi) / 2;\n        if (arr[mid] == target) {\n            ans = mid;\n            break;\n        } else if (arr[mid] < target) {\n            lo = mid + 1;\n        } else {\n            hi = mid - 1;\n        }\n    }\n    printf("Found at index %d\\n", ans);\n    return 0;\n}`,
      output: 'Found at index 3',
      explain: [
        { line: 7, en: 'The loop continues while the range contains at least one element.', kn: 'ವ್ಯಾಪ್ತಿಯಲ್ಲಿ ಕನಿಷ್ಠ ಒಂದು ಅಂಶ ಇರುವವರೆಗೆ ಲೂಪ್ ಮುಂದುವರಿಯುತ್ತದೆ.' },
        { line: 8, en: 'Integer division finds the middle index.', kn: 'ಪೂರ್ಣಾಂಕ ಭಾಗಾಕಾರ ಮಧ್ಯ ಸೂಚ್ಯಂಕ ಕಂಡುಹಿಡಿಯುತ್ತದೆ.' },
        { line: 14, en: 'Excluding mid and everything left of it avoids an infinite loop.', kn: 'mid ಮತ್ತು ಅದರ ಎಡಭಾಗವನ್ನು ಹೊರಗಿಡುವುದು ಅನಂತ ಲೂಪ್ ತಡೆಯುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Each comparison halves the remaining candidates.', kn: 'ಪ್ರತಿ ಹೋಲಿಕೆ ಉಳಿದ ಅಭ್ಯರ್ಥಿಗಳನ್ನು ಅರ್ಧಕ್ಕಿಳಿಸುತ್ತದೆ.' },
        { en: 'The array must be sorted; binary search cannot work on unsorted data.', kn: 'ಅರೇ ಸಾರ್ಟ್ ಆಗಿರಬೇಕು; ಸಾರ್ಟ್ ಆಗದ ಡೇಟಾದಲ್ಲಿ ಬೈನರಿ ಸರ್ಚ್ ಕೆಲಸ ಮಾಡುವುದಿಲ್ಲ.' },
      ],
      tryIt: { en: 'Change target to 1 and count how many loop iterations run.', kn: 'ಗುರಿಯನ್ನು 1 ಗೆ ಬದಲಿಸಿ ಎಷ್ಟು ಲೂಪ್ ಸುತ್ತುಗಳು ಓಡುತ್ತವೆ ಎಣಿಸಿ.' },
    },
    cpp: {
      syntax: 'int lo = 0, hi = n - 1; while (lo <= hi) { int mid = lo + (hi - lo) / 2; ... }',
      code: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> arr = {1, 3, 5, 7, 9, 11};\n    int target = 7;\n    int lo = 0, hi = (int)arr.size() - 1, ans = -1;\n    while (lo <= hi) {\n        int mid = lo + (hi - lo) / 2;\n        if (arr[mid] == target) {\n            ans = mid;\n            break;\n        } else if (arr[mid] < target) {\n            lo = mid + 1;\n        } else {\n            hi = mid - 1;\n        }\n    }\n    cout << "Found at index " << ans << endl;\n    return 0;\n}`,
      output: 'Found at index 3',
      explain: [
        { line: 10, en: 'lo + (hi - lo) / 2 avoids overflow for very large indices.', kn: 'lo + (hi - lo) / 2 ದೊಡ್ಡ ಸೂಚ್ಯಂಕಗಳಿಗೆ ಓವರ್‌ಫ್ಲೋ ತಡೆಯುತ್ತದೆ.' },
        { line: 14, en: 'Discard the left half including mid.', kn: 'mid ಸೇರಿದಂತೆ ಎಡ ಅರ್ಧ ಬಿಟ್ಟುಬಿಡಿ.' },
        { line: 16, en: 'Discard the right half including mid.', kn: 'mid ಸೇರಿದಂತೆ ಬಲ ಅರ್ಧ ಬಿಟ್ಟುಬಿಡಿ.' },
      ],
      execution: [
        { en: 'Three iterations are enough for six elements.', kn: 'ಆರು ಅಂಶಗಳಿಗೆ ಮೂರು ಸುತ್ತುಗಳು ಸಾಕು.' },
        { en: 'C++ also offers std::lower_bound for the same job.', kn: 'C++ ಅದೇ ಕೆಲಸಕ್ಕೆ std::lower_bound ನೀಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Replace the hand-written loop with lower_bound and compare.', kn: 'ಕೈಯಿಂದ ಬರೆದ ಲೂಪ್ ಬದಲು lower_bound ಬಳಸಿ ಹೋಲಿಸಿ.' },
    },
    java: {
      syntax: 'int lo = 0, hi = arr.length - 1; while (lo <= hi) { int mid = (lo + hi) / 2; ... }',
      code: `public class Main {\n    public static void main(String[] args) {\n        int[] arr = {1, 3, 5, 7, 9, 11};\n        int target = 7;\n        int lo = 0, hi = arr.length - 1, ans = -1;\n        while (lo <= hi) {\n            int mid = (lo + hi) / 2;\n            if (arr[mid] == target) {\n                ans = mid;\n                break;\n            } else if (arr[mid] < target) {\n                lo = mid + 1;\n            } else {\n                hi = mid - 1;\n            }\n        }\n        System.out.println("Found at index " + ans);\n    }\n}`,
      output: 'Found at index 3',
      explain: [
        { line: 5, en: 'ans stores the result or stays -1 when the value is missing.', kn: 'ans ಫಲಿತಾಂಶ ಇಡುತ್ತದೆ, ಮೌಲ್ಯ ಇಲ್ಲದಿದ್ದರೆ -1 ಉಳಿಯುತ್ತದೆ.' },
        { line: 7, en: 'Both bounds are inclusive.', kn: 'ಎರಡೂ ಗಡಿಗಳು ಸೇರಿವೆ.' },
        { line: 12, en: 'The search continues only in the half that can contain the target.', kn: 'ಗುರಿ ಇರಬಹುದಾದ ಅರ್ಧದಲ್ಲಿ ಮಾತ್ರ ಹುಡುಕಾಟ ಮುಂದುವರಿಯುತ್ತದೆ.' },
      ],
      execution: [
        { en: '6 elements → 3 → 1 remaining element → found.', kn: '6 ಅಂಶ → 3 → 1 ಉಳಿದ ಅಂಶ → ಸಿಕ್ಕಿತು.' },
        { en: 'Time is O(log n); no extra memory is used.', kn: 'ಸಮಯ O(log n); ಹೆಚ್ಚುವರಿ ಮೆಮೊರಿ ಬಳಕೆಯಾಗುವುದಿಲ್ಲ.' },
      ],
      tryIt: { en: 'Also use Arrays.binarySearch and print its result.', kn: 'Arrays.binarySearch ಬಳಸಿ ಅದರ ಫಲಿತಾಂಶವೂ ಮುದ್ರಿಸಿ.' },
    },
    javascript: {
      syntax: 'let lo = 0, hi = arr.length - 1; while (lo <= hi) { const mid = Math.floor((lo + hi) / 2); ... }',
      code: `const arr = [1, 3, 5, 7, 9, 11];\nconst target = 7;\nlet lo = 0, hi = arr.length - 1, ans = -1;\nwhile (lo <= hi) {\n  const mid = Math.floor((lo + hi) / 2);\n  if (arr[mid] === target) {\n    ans = mid;\n    break;\n  } else if (arr[mid] < target) {\n    lo = mid + 1;\n  } else {\n    hi = mid - 1;\n  }\n}\nconsole.log("Found at index " + ans);`,
      output: 'Found at index 3',
      explain: [
        { line: 5, en: 'Math.floor is required because division can give a decimal.', kn: 'ಭಾಗಾಕಾರ ದಶಮಾಂಶ ನೀಡಬಹುದಾದ್ದರಿಂದ Math.floor ಬೇಕು.' },
        { line: 6, en: '=== compares both value and type.', kn: '=== ಮೌಲ್ಯ ಮತ್ತು ಟೈಪ್ ಎರಡನ್ನೂ ಹೋಲಿಸುತ್ತದೆ.' },
        { line: 10, en: 'Move lo right or hi left to halve the range.', kn: 'ವ್ಯಾಪ್ತಿ ಅರ್ಧಕ್ಕಿಳಿಸಲು lo ಬಲಕ್ಕೆ ಅಥವಾ hi ಎಡಕ್ಕೆ ಸರಿಸಿ.' },
      ],
      execution: [
        { en: 'The candidate range shrinks by half every iteration.', kn: 'ಅಭ್ಯರ್ಥಿ ವ್ಯಾಪ್ತಿ ಪ್ರತಿ ಸುತ್ತಿಗೆ ಅರ್ಧಕ್ಕಿಳಿಯುತ್ತದೆ.' },
        { en: 'If the value is absent, lo eventually passes hi and -1 is printed.', kn: 'ಮೌಲ್ಯ ಇಲ್ಲದಿದ್ದರೆ lo ಒಂದು ಹಂತದಲ್ಲಿ hi ದಾಟಿ -1 ಮುದ್ರಣವಾಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Try target = 12 and verify ans stays -1.', kn: 'target = 12 ಪ್ರಯತ್ನಿಸಿ ans -1 ಉಳಿಯುತ್ತದೆಯೇ ಪರಿಶೀಲಿಸಿ.' },
    },
  },

  sorting: {
    python: {
      syntax: 'Compare adjacent pairs and swap them; repeat n passes (bubble sort, O(n^2)).',
      code: `arr = [5, 1, 4, 2]\nn = len(arr)\nfor i in range(n):\n    for j in range(n - 1 - i):\n        if arr[j] > arr[j + 1]:\n            arr[j], arr[j + 1] = arr[j + 1], arr[j]\nprint("Sorted:", *arr)`,
      output: 'Sorted: 1 2 4 5',
      explain: [
        { line: 4, en: 'Each outer pass places the next largest value at the end.', kn: 'ಪ್ರತಿ ಹೊರ ಸುತ್ತು ಮುಂದಿನ ದೊಡ್ಡ ಮೌಲ್ಯವನ್ನು ಕೊನೆಗೆ ಇಡುತ್ತದೆ.' },
        { line: 5, en: 'Neighbours out of order are swapped.', kn: 'ಕ್ರಮ ತಪ್ಪಿದ ಪಕ್ಕದ ಜೋಡಿ ಅದಲುಬದಲಾಗುತ್ತದೆ.' },
        { line: 6, en: 'Python can swap two variables in one tuple assignment.', kn: 'Python ಒಂದೇ ಟ್ಯೂಪಲ್ ನಿಯೋಜನೆಯಲ್ಲಿ ಎರಡು ವೇರಿಯೇಬಲ್ ಬದಲಿಸಬಹುದು.' },
      ],
      execution: [
        { en: 'Pass 1: [1,4,2,5]; pass 2: [1,2,4,5]; later passes change nothing.', kn: 'ಸುತ್ತು 1: [1,4,2,5]; ಸುತ್ತು 2: [1,2,4,5]; ಮುಂದಿನ ಸುತ್ತುಗಳಲ್ಲಿ ಬದಲಾವಣೆ ಇಲ್ಲ.' },
        { en: 'Bubble sort does O(n^2) comparisons in the worst case.', kn: 'ಬಬಲ್ ಸಾರ್ಟ್ ಕೆಟ್ಟ ಸನ್ನಿವೇಶದಲ್ಲಿ O(n^2) ಹೋಲಿಕೆ ಮಾಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a swapped flag to stop early when a pass makes no swaps.', kn: 'ವಿನಿಮಯ ಇಲ್ಲದ ಸುತ್ತಿನಲ್ಲಿ ನಿಲ್ಲಲು swapped ಫ್ಲ್ಯಾಗ್ ಸೇರಿಸಿ.' },
    },
    c: {
      syntax: 'for i, for j, if (a[j] > a[j + 1]) swap with a temp variable.',
      code: `#include <stdio.h>\n\nint main(void) {\n    int arr[4] = {5, 1, 4, 2};\n    int n = 4;\n    for (int i = 0; i < n - 1; i++) {\n        for (int j = 0; j < n - 1 - i; j++) {\n            if (arr[j] > arr[j + 1]) {\n                int temp = arr[j];\n                arr[j] = arr[j + 1];\n                arr[j + 1] = temp;\n            }\n        }\n    }\n    printf("Sorted:");\n    for (int i = 0; i < n; i++) printf(" %d", arr[i]);\n    printf("\\n");\n    return 0;\n}`,
      output: 'Sorted: 1 2 4 5',
      explain: [
        { line: 9, en: 'A temporary variable holds one value during the swap.', kn: 'ವಿನಿಮಯದ ಸಮಯದಲ್ಲಿ ಒಂದು ತಾತ್ಕಾಲಿಕ ವೇರಿಯೇಬಲ್ ಒಂದು ಮೌಲ್ಯ ಇಡುತ್ತದೆ.' },
        { line: 10, en: 'The bigger value moves one step right.', kn: 'ದೊಡ್ಡ ಮೌಲ್ಯ ಒಂದು ಹೆಜ್ಜೆ ಬಲಕ್ಕೆ ಸರಿಯುತ್ತದೆ.' },
        { line: 16, en: 'The sorted array is printed with spaces.', kn: 'ಸಾರ್ಟ್ ಆದ ಅರೇ ಸ್ಪೇಸ್ ಜೊತೆ ಮುದ್ರಣವಾಗುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Large values bubble to the end, which is why it is called bubble sort.', kn: 'ದೊಡ್ಡ ಮೌಲ್ಯಗಳು ಕೊನೆಗೆ ತೇಲುತ್ತವೆ, ಆದ್ದರಿಂದ ಇದನ್ನು ಬಬಲ್ ಸಾರ್ಟ್ ಎನ್ನುತ್ತಾರೆ.' },
        { en: 'For large n, library qsort (O(n log n)) is far faster.', kn: 'ದೊಡ್ಡ n ಗೆ ಲೈಬ್ರರಿ qsort (O(n log n)) ತುಂಬಾ ವೇಗ.' },
      ],
      tryIt: { en: 'Print the array after every pass to watch the largest values settle.', kn: 'ಪ್ರತಿ ಸುತ್ತಿನ ನಂತರ ಅರೇ ಮುದ್ರಿಸಿ ದೊಡ್ಡ ಮೌಲ್ಯಗಳು ಸ್ಥಿರವಾಗುವುದನ್ನು ನೋಡಿ.' },
    },
    cpp: {
      syntax: 'for i, for j, if (a[j] > a[j + 1]) swap(a[j], a[j + 1]);',
      code: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> arr = {5, 1, 4, 2};\n    int n = (int)arr.size();\n    for (int i = 0; i < n - 1; i++) {\n        for (int j = 0; j < n - 1 - i; j++) {\n            if (arr[j] > arr[j + 1]) {\n                swap(arr[j], arr[j + 1]);\n            }\n        }\n    }\n    cout << "Sorted:";\n    for (int x : arr) cout << " " << x;\n    cout << endl;\n    return 0;\n}`,
      output: 'Sorted: 1 2 4 5',
      explain: [
        { line: 11, en: 'std::swap exchanges the two values in one call.', kn: 'std::swap ಒಂದೇ ಕರೆಯಲ್ಲಿ ಎರಡು ಮೌಲ್ಯಗಳನ್ನು ಬದಲಿಸುತ್ತದೆ.' },
        { line: 16, en: 'Range-for prints the result compactly.', kn: 'ರೇಂಜ್-ಫಾರ್ ಫಲಿತಾಂಶವನ್ನು ಸಂಕ್ಷಿಪ್ತವಾಗಿ ಮುದ್ರಿಸುತ್ತದೆ.' },
        { line: 9, en: 'The inner loop stops earlier on each pass because the tail is already sorted.', kn: 'ಕೊನೆಯ ಭಾಗ ಈಗಾಗಲೇ ಸಾರ್ಟ್ ಆಗಿರುವುದರಿಂದ ಒಳ ಲೂಪ್ ಪ್ರತಿ ಸುತ್ತಿಗೆ ಬೇಗ ನಿಲ್ಲುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Bubble sort is stable and in-place but O(n^2).', kn: 'ಬಬಲ್ ಸಾರ್ಟ್ ಸ್ಥಿರ ಮತ್ತು ಇನ್-ಪ್ಲೇಸ್ ಆದರೆ O(n^2).' },
        { en: 'For real programs use std::sort, which is O(n log n).', kn: 'ನಿಜ ಪ್ರೋಗ್ರಾಂಗಳಿಗೆ std::sort ಬಳಸಿ, ಅದು O(n log n).' },
      ],
      tryIt: { en: 'Replace the loops with sort(arr.begin(), arr.end()) and confirm the output.', kn: 'ಲೂಪ್‌ಗಳ ಬದಲು sort(arr.begin(), arr.end()) ಬಳಸಿ ಔಟ್‌پುಟ್ ಖಚಿತಪಡಿಸಿ.' },
    },
    java: {
      syntax: 'for i, for j, if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; }',
      code: `public class Main {\n    public static void main(String[] args) {\n        int[] arr = {5, 1, 4, 2};\n        int n = arr.length;\n        for (int i = 0; i < n - 1; i++) {\n            for (int j = 0; j < n - 1 - i; j++) {\n                if (arr[j] > arr[j + 1]) {\n                    int temp = arr[j];\n                    arr[j] = arr[j + 1];\n                    arr[j + 1] = temp;\n                }\n            }\n        }\n        System.out.print("Sorted:");\n        for (int x : arr) System.out.print(" " + x);\n        System.out.println();\n    }\n}`,
      output: 'Sorted: 1 2 4 5',
      explain: [
        { line: 8, en: 'Three assignments perform one swap using a temp.', kn: 'ಮೂರು ನಿಯೋಜನೆಗಳು temp ಬಳಸಿ ಒಂದು ವಿನಿಮಯ ಮಾಡುತ್ತವೆ.' },
        { line: 14, en: 'print does not add a newline, so values stay on one line.', kn: 'print ಹೊಸ ಸಾಲು ಸೇರಿಸುವುದಿಲ್ಲ, ಆದ್ದರಿಂದ ಮೌಲ್ಯಗಳು ಒಂದೇ ಸಾಲಿನಲ್ಲಿ ಇರುತ್ತವೆ.' },
        { line: 4, en: 'The number of passes is n - 1 because the last element is automatically in place.', kn: 'ಸುತ್ತುಗಳ ಸಂಖ್ಯೆ n - 1 ಏಕೆಂದರೆ ಕೊನೆಯ ಅಂಶ ತಾನಾಗಿಯೇ ಸರಿಯಾದ ಜಾಗದಲ್ಲಿ ಇರುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Each pass compares fewer pairs as the sorted tail grows.', kn: 'ಸಾರ್ಟ್ ಆದ ಕೊನೆಯ ಭಾಗ ಬೆಳೆದಂತೆ ಪ್ರತಿ ಸುತ್ತು ಕಡಿಮೆ ಜೋಡಿಗಳನ್ನು ಹೋಲಿಸುತ್ತದೆ.' },
        { en: 'Total comparisons are about n^2 / 2.', kn: 'ಒಟ್ಟು ಹೋಲಿಕೆಗಳು ಸುಮಾರು n^2 / 2.' },
      ],
      tryIt: { en: 'Use Arrays.sort(arr) and print Arrays.toString(arr) to compare.', kn: 'Arrays.sort(arr) ಬಳಸಿ Arrays.toString(arr) ಮುದ್ರಿಸಿ ಹೋಲಿಸಿ.' },
    },
    javascript: {
      syntax: 'Nested loops with a temp swap, or arr.sort((a, b) => a - b) built in.',
      code: `const arr = [5, 1, 4, 2];\nconst n = arr.length;\nfor (let i = 0; i < n - 1; i++) {\n  for (let j = 0; j < n - 1 - i; j++) {\n    if (arr[j] > arr[j + 1]) {\n      [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];\n    }\n  }\n}\nconsole.log("Sorted: " + arr.join(" "));`,
      output: 'Sorted: 1 2 4 5',
      explain: [
        { line: 6, en: 'Destructuring swaps two elements without a temp variable.', kn: 'ಡಿಸ್ಟ್ರಕ್ಚರಿಂಗ್ temp ವೇರಿಯೇಬಲ್ ಇಲ್ಲದೆ ಎರಡು ಅಂಶ ಬದಲಿಸುತ್ತದೆ.' },
        { line: 10, en: 'join builds the line with one space between values.', kn: 'join ಮೌಲ್ಯಗಳ ನಡುವೆ ಒಂದು ಸ್ಪೇಸ್ ಜೊತೆ ಸಾಲು ರಚಿಸುತ್ತದೆ.' },
        { line: 3, en: 'The outer loop controls how many passes run.', kn: 'ಹೊರ ಲೂಪ್ ಎಷ್ಟು ಸುತ್ತು ಓಡುತ್ತವೆ ಎಂದು ನಿಯಂತ್ರಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Bubble sort is O(n^2) and mainly useful for learning.', kn: 'ಬಬಲ್ ಸಾರ್ಟ್ O(n^2) ಮತ್ತು ಮುಖ್ಯವಾಗಿ ಕಲಿಕೆಗೆ ಉಪಯುಕ್ತ.' },
        { en: 'JavaScript sort is O(n log n) but needs a comparator for numbers.', kn: 'JavaScript sort O(n log n) ಆದರೆ ಸಂಖ್ಯೆಗಳಿಗೆ ಕಂಪ್ಯಾರೇಟರ್ ಬೇಕು.' },
      ],
      tryIt: { en: 'Sort a copy with [...arr].sort((a, b) => a - b) and compare.', kn: '[...arr].sort((a, b) => a - b) ನಿಂದ ನಕಲು ಸಾರ್ಟ್ ಮಾಡಿ ಹೋಲಿಸಿ.' },
    },
  },

  'linked-lists': {
    python: {
      syntax: 'class Node:\n    def __init__(self, value):\n        self.value = value\n        self.next = None',
      code: `class Node:\n    def __init__(self, value):\n        self.value = value\n        self.next = None\n\nhead = Node(10)\nhead.next = Node(20)\nhead.next.next = Node(30)\n\ncurrent = head\nwhile current is not None:\n    print(current.value)\n    current = current.next`,
      output: '10\n20\n30',
      explain: [
        { line: 3, en: 'Each node stores a value and a reference to the next node.', kn: 'ಪ್ರತಿ ನೋಡ್ ಒಂದು ಮೌಲ್ಯ ಮತ್ತು ಮುಂದಿನ ನೋಡ್‌ನ ಉಲ್ಲೇಖ ಇಡುತ್ತದೆ.' },
        { line: 6, en: 'head points to the first node and is the only way into the list.', kn: 'head ಮೊದಲ ನೋಡ್ ಸೂಚಿಸುತ್ತದೆ ಮತ್ತು ಪಟ್ಟಿಗೆ ಪ್ರವೇಶದ ಏಕೈಕ ದಾರಿ.' },
        { line: 11, en: 'Visit the current node, then move to next.', kn: 'ಪ್ರಸ್ತುತ ನೋಡ್ ಭೇಟಿ ಮಾಡಿ ನಂತರ next ಗೆ ಹೋಗಿ.' },
        { line: 12, en: 'When current becomes None the list has ended.', kn: 'current None ಆದಾಗ ಪಟ್ಟಿ ಮುಗಿಯಿತು.' },
      ],
      execution: [
        { en: 'Nodes are separate objects scattered in memory and linked by references.', kn: 'ನೋಡ್‌ಗಳು ಮೆಮೊರಿಯಲ್ಲಿ ಚದುರಿದ ಪ್ರತ್ಯೇಕ ವಸ್ತುಗಳು, ಉಲ್ಲೇಖಗಳಿಂದ ಜೋಡಣೆ.' },
        { en: 'Traversal visits each node once: O(n) time, O(1) extra space.', kn: 'ಟ್ರಾವರ್ಸಲ್ ಪ್ರತಿ ನೋಡ್ ಒಮ್ಮೆ ಭೇಟಿ ಮಾಡುತ್ತದೆ: O(n) ಸಮಯ, O(1) ಹೆಚ್ಚುವರಿ ಜಾಗ.' },
      ],
      tryIt: { en: 'Insert Node(15) between 10 and 20 and print the list again.', kn: '10 ಮತ್ತು 20 ನಡುವೆ Node(15) ಸೇರಿಸಿ ಪಟ್ಟಿ ಮತ್ತೆ ಮುದ್ರಿಸಿ.' },
    },
    c: {
      syntax: 'struct Node { int value; struct Node *next; };  malloc / ->next',
      code: `#include <stdio.h>\n#include <stdlib.h>\n\ntypedef struct Node {\n    int value;\n    struct Node *next;\n} Node;\n\nint main(void) {\n    Node *head = malloc(sizeof(Node));\n    head->value = 10;\n    head->next = malloc(sizeof(Node));\n    head->next->value = 20;\n    head->next->next = malloc(sizeof(Node));\n    head->next->next->value = 30;\n    head->next->next->next = NULL;\n\n    for (Node *cur = head; cur != NULL; cur = cur->next) {\n        printf("%d\\n", cur->value);\n    }\n    free(head->next->next);\n    free(head->next);\n    free(head);\n    return 0;\n}`,
      output: '10\n20\n30',
      explain: [
        { line: 4, en: 'A self-referential struct: each node can point to another node of the same type.', kn: 'ಸ್ವಯಂ-ಸೂಚಕ struct: ಪ್ರತಿ ನೋಡ್ ಅದೇ ಟೈಪ್‌ನ ಇನ್ನೊಂದು ನೋಡ್ ಸೂಚಿಸಬಹುದು.' },
        { line: 10, en: 'malloc reserves memory on the heap for one node.', kn: 'malloc ಹೀಪ್‌ನಲ್ಲಿ ಒಂದು ನೋಡ್‌ಗೆ ಮೆಮೊರಿ ಮೀಸಲಿಡುತ್ತದೆ.' },
        { line: 11, en: '-> reads or writes a field through a pointer.', kn: '-> ಪಾಯಿಂಟರ್ ಮೂಲಕ ಫೀಲ್ಡ್ ಓದುತ್ತದೆ ಅಥವಾ ಬರೆಯುತ್ತದೆ.' },
        { line: 18, en: 'cur moves along next until it reaches NULL.', kn: 'cur NULL ತಲುಪುವವರೆಗೆ next ಉದ್ದಕ್ಕೂ ಚಲಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'In C you must free every node yourself; forgetting leaks memory.', kn: 'C ನಲ್ಲಿ ಪ್ರತಿ ನೋಡ್ ಅನ್ನು ನೀವೇ free ಮಾಡಬೇಕು; ಮರೆತರೆ ಮೆಮೊರಿ ಸೋರಿಕೆ.' },
        { en: 'The loop prints 10, 20, 30 in order.', kn: 'ಲೂಪ್ 10, 20, 30 ಕ್ರಮವಾಗಿ ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Write a function printList(Node *head) and call it instead of the loop.', kn: 'printList(Node *head) ಫಂಕ್ಷನ್ ಬರೆದು ಲೂಪ್ ಬದಲು ಅದನ್ನು ಕರೆಯಿರಿ.' },
    },
    cpp: {
      syntax: 'struct Node { int value; Node* next; };  node->next',
      code: `#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* next;\n};\n\nint main() {\n    Node third{30, nullptr};\n    Node second{20, &third};\n    Node head{10, &second};\n    for (Node* cur = &head; cur != nullptr; cur = cur->next) {\n        cout << cur->value << endl;\n    }\n    return 0;\n}`,
      output: '10\n20\n30',
      explain: [
        { line: 6, en: 'next is a pointer to the next node; nullptr marks the end.', kn: 'next ಮುಂದಿನ ನೋಡ್‌ನ ಪಾಯಿಂಟರ್; nullptr ಅಂತ್ಯ ಸೂಚಿಸುತ್ತದೆ.' },
        { line: 10, en: 'Nodes can be stacked as local variables when the list is small and fixed.', kn: 'ಪಟ್ಟಿ ಸಣ್ಣ ಮತ್ತು ಸ್ಥಿರವಾದಾಗ ನೋಡ್‌ಗಳನ್ನು ಸ್ಥಳೀಯ ವೇರಿಯೇಬಲ್ ಆಗಿ ಇಡಬಹುದು.' },
        { line: 12, en: 'The second node stores the address of the third.', kn: 'ಎರಡನೇ ನೋಡ್ ಮೂರನೇಯ ವಿಳಾಸ ಇಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Traversal follows pointers from one node to the next.', kn: 'ಟ್ರಾವರ್ಸಲ್ ಒಂದು ನೋಡ್‌ನಿಂದ ಮುಂದಿನ ನೋಡ್‌ಗೆ ಪಾಯಿಂಟರ್ ಅನುಸರಿಸುತ್ತದೆ.' },
        { en: 'For dynamic lists use new and delete, or std::list / std::vector.', kn: 'ಚಲನಶೀಲ ಪಟ್ಟಿಗಳಿಗೆ new ಮತ್ತು delete, ಅಥವಾ std::list / std::vector ಬಳಸಿ.' },
      ],
      tryIt: { en: 'Add a fourth node with value 40 at the end and print the list.', kn: 'ಕೊನೆಗೆ 40 ಮೌಲ್ಯದ ನಾಲ್ಕನೇ ನೋಡ್ ಸೇರಿಸಿ ಪಟ್ಟಿ ಮುದ್ರಿಸಿ.' },
    },
    java: {
      syntax: 'class Node { int value; Node next; Node(int value) { this.value = value; } }',
      code: `public class Main {\n    static class Node {\n        int value;\n        Node next;\n\n        Node(int value) {\n            this.value = value;\n        }\n    }\n\n    public static void main(String[] args) {\n        Node head = new Node(10);\n        head.next = new Node(20);\n        head.next.next = new Node(30);\n\n        for (Node cur = head; cur != null; cur = cur.next) {\n            System.out.println(cur.value);\n        }\n    }\n}`,
      output: '10\n20\n30',
      explain: [
        { line: 5, en: 'next is a reference to another Node or null at the end.', kn: 'next ಇನ್ನೊಂದು Node ನ ಉಲ್ಲೇಖ ಅಥವಾ ಕೊನೆಯಲ್ಲಿ null.' },
        { line: 13, en: 'head holds the first node; next points to the second.', kn: 'head ಮೊದಲ ನೋಡ್ ಇಡುತ್ತದೆ; next ಎರಡನೇಯದನ್ನು ಸೂಚಿಸುತ್ತದೆ.' },
        { line: 17, en: 'The loop follows each reference until null.', kn: 'ಲೂಪ್ null ತಲುಪುವವರೆಗೆ ಪ್ರತಿ ಉಲ್ಲೇಖ ಅನುಸರಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Java garbage-collects nodes automatically when nobody references them.', kn: 'ಯಾರೂ ಸೂಚಿಸದಿದ್ದಾಗ Java ನೋಡ್‌ಗಳನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸ್ವಚ್ಛಗೊಳಿಸುತ್ತದೆ.' },
        { en: 'LinkedList in java.util is the library version of this structure.', kn: 'java.util ನ LinkedList ಈ ರಚನೆಯ ಲೈಬ್ರರಿ ಆವೃತ್ತಿ.' },
      ],
      tryIt: { en: 'Insert a node with value 15 between 10 and 20 and print again.', kn: '10 ಮತ್ತು 20 ನಡುವೆ 15 ಮೌಲ್ಯದ ನೋಡ್ ಸೇರಿಸಿ ಮತ್ತೆ ಮುದ್ರಿಸಿ.' },
    },
    javascript: {
      syntax: 'const node = { value: 10, next: null };',
      code: `const head = { value: 10, next: null };\nhead.next = { value: 20, next: null };\nhead.next.next = { value: 30, next: null };\n\nlet current = head;\nwhile (current !== null) {\n  console.log(current.value);\n  current = current.next;\n}`,
      output: '10\n20\n30',
      explain: [
        { line: 1, en: 'A node is a plain object with a value and a pointer to next.', kn: 'ನೋಡ್ ಎಂದರೆ ಮೌಲ್ಯ ಮತ್ತು next ಸೂಚಕ ಇರುವ ಸಾಮಾನ್ಯ ವಸ್ತು.' },
        { line: 5, en: 'current starts at the head.', kn: 'current head ನಿಂದ ಆರಂಭವಾಗುತ್ತದೆ.' },
        { line: 8, en: 'current = current.next advances one node; null ends the walk.', kn: 'current = current.next ಒಂದು ನೋಡ್ ಮುಂದೆ ಸರಿಸುತ್ತದೆ; null ಕೊನೆ ಸೂಚಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Each object lives on the heap and is linked by reference.', kn: 'ಪ್ರತಿ ವಸ್ತು ಹೀಪ್‌ನಲ್ಲಿ ಇದ್ದು ಉಲ್ಲೇಖದಿಂದ ಜೋಡಣೆಯಾಗಿದೆ.' },
        { en: 'The traversal is O(n) with constant extra space.', kn: 'ಟ್ರಾವರ್ಸಲ್ O(n) ಮತ್ತು ಸ್ಥಿರ ಹೆಚ್ಚುವರಿ ಜಾಗ.' },
      ],
      tryIt: { en: 'Reverse the links so the list prints 30, 20, 10.', kn: '30, 20, 10 ಮುದ್ರಣವಾಗುವಂತೆ ಲಿಂಕ್‌ಗಳನ್ನು ಉಲ್ಟಾ ಮಾಡಿ.' },
    },
  },

  'stacks-queues': {
    python: {
      syntax: 'stack = []  stack.append(x)  stack.pop()  stack[-1]',
      code: `pairs = {")": "(", "]": "[", "}": "{"}\nstack = []\nok = True\nfor ch in "{[()]}":\n    if ch in "([{":\n        stack.append(ch)\n    else:\n        if not stack or stack[-1] != pairs[ch]:\n            ok = False\n            break\n        stack.pop()\nprint("Balanced" if ok and not stack else "Not balanced")`,
      output: 'Balanced',
      explain: [
        { line: 2, en: 'The stack starts empty.', kn: 'ಸ್ಟ್ಯಾಕ್ ಖಾಲಿಯಿಂದ ಆರಂಭವಾಗುತ್ತದೆ.' },
        { line: 6, en: 'Opening brackets are pushed onto the stack.', kn: 'ಆರಂಭಿಕ ಆವರಣಗಳನ್ನು ಸ್ಟ್ಯಾಕ್‌ಗೆ ತಳ್ಳಲಾಗುತ್ತದೆ.' },
        { line: 8, en: 'A closing bracket must match the most recent unclosed opener: the top.', kn: 'ಮುಚ್ಚುವ ಆವರಣ ಕೊನೆಯದಾಗಿ ತೆರೆದ ಆವರಣದೊಂದಿಗೆ ಹೊಂದಬೇಕು: ಸ್ಟ್ಯಾಕ್ ತುದಿ.' },
        { line: 11, en: 'Matching brackets are popped; an empty stack at the end means balanced.', kn: 'ಹೊಂದುವ ಆವರಣ pop ಆಗುತ್ತದೆ; ಕೊನೆಯಲ್ಲಿ ಸ್ಟ್ಯಾಕ್ ಖಾಲಿ ಇದ್ದರೆ ಸಮತೋಲಿತ.' },
      ],
      execution: [
        { en: 'push {, push [, push (, pop on ), pop on ], pop on } → empty → Balanced.', kn: 'push {, push [, push (, ) ಗೆ pop, ] ಗೆ pop, } ಗೆ pop → ಖಾಲಿ → Balanced.' },
        { en: 'Each bracket is pushed and popped once: O(n) time.', kn: 'ಪ್ರತಿ ಆವರಣ ಒಮ್ಮೆ push ಮತ್ತು pop: O(n) ಸಮಯ.' },
      ],
      tryIt: { en: 'Change the input to "([)]" and confirm it prints Not balanced.', kn: 'ಇನ್‌ಪುಟ್ "([)]" ಗೆ ಬದಲಿಸಿ Not balanced ಮುದ್ರಿಸುತ್ತದೆಯೇ ಖಚಿತಪಡಿಸಿ.' },
    },
    c: {
      syntax: 'char stack[100]; int top = 0;  push: stack[top++] = x;  pop: top--;  top of stack: stack[top - 1]',
      code: `#include <stdio.h>\n\nint main(void) {\n    char s[] = "{[()]}";\n    char stack[100];\n    int top = 0;\n    int ok = 1;\n    for (int i = 0; s[i] != '\\0'; i++) {\n        char ch = s[i];\n        if (ch == '(' || ch == '[' || ch == '{') {\n            stack[top++] = ch;\n        } else {\n            char need = (ch == ')') ? '(' : (ch == ']' ? '[' : '{');\n            if (top == 0 || stack[top - 1] != need) {\n                ok = 0;\n                break;\n            }\n            top--;\n        }\n    }\n    printf("%s\\n", (ok && top == 0) ? "Balanced" : "Not balanced");\n    return 0;\n}`,
      output: 'Balanced',
      explain: [
        { line: 7, en: 'top is the index where the next element will be pushed.', kn: 'top ಮುಂದಿನ ಅಂಶ push ಆಗುವ ಸೂಚ್ಯಂಕ.' },
        { line: 12, en: 'stack[top++] = ch stores ch and then increases top.', kn: 'stack[top++] = ch ch ಅನ್ನು ಇಟ್ಟು ನಂತರ top ಹೆಚ್ಚಿಸುತ್ತದೆ.' },
        { line: 16, en: 'The top element must be the matching opener, otherwise the string is invalid.', kn: 'ಸ್ಟ್ಯಾಕ್ ತುದಿ ಹೊಂದುವ ಆರಂಭಿಕ ಆವರಣವಾಗಬೇಕು, ಇಲ್ಲದಿದ್ದರೆ ಸ್ಟ್ರಿಂಗ್ ಅಮಾನ್ಯ.' },
        { line: 20, en: 'top-- removes the top element in O(1).', kn: 'top-- O(1) ನಲ್ಲಿ ತುದಿಯ ಅಂಶ ತೆಗೆಯುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The stack array and top index implement a classic LIFO structure.', kn: 'ಸ್ಟ್ಯಾಕ್ ಅರೇ ಮತ್ತು top ಸೂಚ್ಯಂಕ ಸಾಂಪ್ರದಾಯಿಕ LIFO ರಚನೆ ಜಾರಿಗೆ ತರುತ್ತವೆ.' },
        { en: 'If any closing bracket fails, ok becomes 0 and the loop stops.', kn: 'ಯಾವುದೇ ಮುಚ್ಚುವ ಆವರಣ ವಿಫಲವಾದರೆ ok 0 ಆಗಿ ಲೂಪ್ ನಿಲ್ಲುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Test the input "((" and check the result.', kn: 'ಇನ್‌ಪುಟ್ "((" ಪರೀಕ್ಷಿಸಿ ಫಲಿತಾಂಶ ನೋಡಿ.' },
    },
    cpp: {
      syntax: 'stack<char> st;  st.push(x);  st.top();  st.pop();  st.empty();',
      code: `#include <iostream>\n#include <stack>\n#include <string>\nusing namespace std;\n\nint main() {\n    string s = "{[()]}";\n    stack<char> st;\n    bool ok = true;\n    for (char ch : s) {\n        if (ch == '(' || ch == '[' || ch == '{') {\n            st.push(ch);\n        } else {\n            char need = (ch == ')') ? '(' : (ch == ']' ? '[' : '{');\n            if (st.empty() || st.top() != need) {\n                ok = false;\n                break;\n            }\n            st.pop();\n        }\n    }\n    cout << ((ok && st.empty()) ? "Balanced" : "Not balanced") << endl;\n    return 0;\n}`,
      output: 'Balanced',
      explain: [
        { line: 8, en: 'std::stack is a LIFO container built on top of a deque.', kn: 'std::stack ಡೆಕ್ ಮೇಲೆ ನಿರ್ಮಿಸಿದ LIFO ಕಂಟೇನರ್.' },
        { line: 12, en: 'push adds to the top.', kn: 'push ತುದಿಗೆ ಸೇರಿಸುತ್ತದೆ.' },
        { line: 16, en: 'Always check empty() before top(), because top() on an empty stack is undefined.', kn: 'top() ಮೊದಲು empty() ಪರಿಶೀಲಿಸಿ, ಖಾಲಿ ಸ್ಟ್ಯಾಕ್‌ನ top() ಅವ್ಯಾಖ್ಯಾನಿತ.' },
      ],
      execution: [
        { en: 'top() returns the last pushed character that is still unclosed.', kn: 'top() ಇನ್ನೂ ಮುಚ್ಚದ ಕೊನೆಯದಾಗಿ ತಳ್ಳಿದ ಅಕ್ಷರ ನೀಡುತ್ತದೆ.' },
        { en: 'A queue would use front() and pop_front semantics instead: first in, first out.', kn: 'ಕ್ವೀನಲ್ಲಿ ಬದಲಿಗೆ front() ಮತ್ತು pop_front: ಮೊದಲು ಬಂದದ್ದು ಮೊದಲು ಹೋಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a queue<int> with 1, 2, 3, pop the front and print what remains.', kn: '1, 2, 3 ಇರುವ queue<int> ಸೇರಿಸಿ, ಮುಂಭಾಗ pop ಮಾಡಿ ಉಳಿದದ್ದು ಮುದ್ರಿಸಿ.' },
    },
    java: {
      syntax: 'Deque<Character> stack = new ArrayDeque<>();  stack.push(x);  stack.pop();  stack.peek();',
      code: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        String s = "{[()]}";\n        Deque<Character> stack = new ArrayDeque<>();\n        boolean ok = true;\n        for (char ch : s.toCharArray()) {\n            if (ch == '(' || ch == '[' || ch == '{') {\n                stack.push(ch);\n            } else {\n                char need = ch == ')' ? '(' : (ch == ']' ? '[' : '{');\n                if (stack.isEmpty() || stack.peek() != need) {\n                    ok = false;\n                    break;\n                }\n                stack.pop();\n            }\n        }\n        System.out.println(ok && stack.isEmpty() ? "Balanced" : "Not balanced");\n    }\n}`,
      output: 'Balanced',
      explain: [
        { line: 6, en: 'ArrayDeque is the recommended stack implementation in Java.', kn: 'ArrayDeque Java ದಲ್ಲಿ ಶಿಫಾರಸು ಮಾಡಿದ ಸ್ಟ್ಯಾಕ್ ಜಾರಿ.' },
        { line: 13, en: 'peek looks at the top without removing it.', kn: 'peek ತುದಿಯನ್ನು ತೆಗೆಯದೆ ನೋಡುತ್ತದೆ.' },
        { line: 18, en: 'pop removes the top element.', kn: 'pop ತುದಿಯ ಅಂಶ ತೆಗೆದುಹಾಕುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The stack holds at most n characters.', kn: 'ಸ್ಟ್ಯಾಕ್ ಗರಿಷ್ಠ n ಅಕ್ಷರ ಇಡುತ್ತದೆ.' },
        { en: 'Queue<Integer> q = new LinkedList<>(); q.offer(x); q.poll(); gives FIFO behaviour.', kn: 'Queue<Integer> q = new LinkedList<>(); q.offer(x); q.poll(); FIFO ವರ್ತನೆ ನೀಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a queue, offer 1, 2, 3, poll once and print the front.', kn: 'ಒಂದು ಕ್ವೀ ಸೇರಿಸಿ 1, 2, 3 offer ಮಾಡಿ, ಒಮ್ಮೆ poll ಮಾಡಿ ಮುಂಭಾಗ ಮುದ್ರಿಸಿ.' },
    },
    javascript: {
      syntax: 'const stack = [];  stack.push(x);  stack.pop();  stack[stack.length - 1]',
      code: `const s = "{[()]}";\nconst stack = [];\nlet ok = true;\nfor (const ch of s) {\n  if (ch === "(" || ch === "[" || ch === "{") {\n    stack.push(ch);\n  } else {\n    const need = ch === ")" ? "(" : ch === "]" ? "[" : "{";\n    if (stack.length === 0 || stack[stack.length - 1] !== need) {\n      ok = false;\n      break;\n    }\n    stack.pop();\n  }\n}\nconsole.log(ok && stack.length === 0 ? "Balanced" : "Not balanced");`,
      output: 'Balanced',
      explain: [
        { line: 2, en: 'A plain array works as a stack: push at the end and pop from the end.', kn: 'ಸಾಮಾನ್ಯ ಅರೇ ಸ್ಟ್ಯಾಕ್ ಆಗಿ ಕೆಲಸ ಮಾಡುತ್ತದೆ: ಕೊನೆಗೆ push ಮತ್ತು ಕೊನೆಯಿಂದ pop.' },
        { line: 9, en: 'The top is the last element of the array.', kn: 'ಸ್ಟ್ಯಾಕ್ ತುದಿ ಅರೇಯ ಕೊನೆಯ ಅಂಶ.' },
        { line: 13, en: 'pop removes and returns the last element.', kn: 'pop ಕೊನೆಯ ಅಂಶ ತೆಗೆದು ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'For a queue use shift() to remove from the front, though a head index is faster.', kn: 'ಕ್ವೀಗೆ ಮುಂಭಾಗ ತೆಗೆಯಲು shift() ಬಳಸಿ, ಆದರೂ head ಸೂಚ್ಯಂಕ ವೇಗವಾಗಿರುತ್ತದೆ.' },
        { en: 'This check runs in O(n) time and O(n) space.', kn: 'ಈ ಪರಿಶೀಲನೆ O(n) ಸಮಯ ಮತ್ತು O(n) ಜಾಗದಲ್ಲಿ ಓಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Try the input "([)]" and explain why the top check fails.', kn: 'ಇನ್‌ಪುಟ್ "([)]" ಪ್ರಯತ್ನಿಸಿ ತುದಿ ಪರಿಶೀಲನೆ ಏಕೆ ವಿಫಲವಾಗುತ್ತದೆ ವಿವರಿಸಿ.' },
    },
  },

  hashing: {
    python: {
      syntax: 'seen = {}  |  if key in seen: ...  |  seen[key] = value',
      code: `arr = [2, 7, 11, 15]\ntarget = 9\nseen = {}\nfor i, x in enumerate(arr):\n    if target - x in seen:\n        print(seen[target - x], i)\n        break\n    seen[x] = i`,
      output: '0 1',
      explain: [
        { line: 3, en: 'seen maps each value to the earliest index where it appeared.', kn: 'seen ಪ್ರತಿ ಮೌಲ್ಯವನ್ನು ಅದು ಕಾಣಿಸಿದ ಮೊದಲ ಸೂಚ್ಯಂಕಕ್ಕೆ ಜೋಡಿಸುತ್ತದೆ.' },
        { line: 5, en: 'If the needed partner is already in the table, a pair is found.', kn: 'ಬೇಕಾದ ಜೋಡಿ ಈಗಾಗಲೇ ಟೇಬಲ್‌ನಲ್ಲಿ ಇದ್ದರೆ ಜೋಡಿ ಸಿಕ್ಕಿತು.' },
        { line: 6, en: 'Print both indices and stop.', kn: 'ಎರಡೂ ಸೂಚ್ಯಂಕ ಮುದ್ರಿಸಿ ನಿಲ್ಲಿಸಿ.' },
      ],
      execution: [
        { en: 'i=0 stores 2→0; i=1 needs 2, finds it at 0, prints 0 1.', kn: 'i=0 2→0 ಇಡುತ್ತದೆ; i=1 ಗೆ 2 ಬೇಕು, ಅದು 0 ನಲ್ಲಿ ಸಿಕ್ಕು 0 1 ಮುದ್ರಿಸುತ್ತದೆ.' },
        { en: 'One pass and O(n) extra space beats the O(n^2) double loop.', kn: 'ಒಂದೇ ಸುತ್ತು ಮತ್ತು O(n) ಹೆಚ್ಚುವರಿ ಜಾಗ O(n^2) ಡಬಲ್ ಲೂಪ್‌ಗಿಂತ ಉತ್ತಮ.' },
      ],
      tryIt: { en: 'Change target to 18 and confirm it prints 1 2.', kn: 'ಗುರಿಯನ್ನು 18 ಗೆ ಬದಲಿಸಿ 1 2 ಮುದ್ರಿಸುತ್ತದೆಯೇ ಖಚಿತಪಡಿಸಿ.' },
    },
    c: {
      syntax: 'Direct-address table: int seen[SIZE]; initialise to -1; seen[key] = index;',
      code: `#include <stdio.h>\n\nint main(void) {\n    int arr[4] = {2, 7, 11, 15};\n    int target = 9;\n    int seen[100];\n    for (int i = 0; i < 100; i++) seen[i] = -1;\n    for (int i = 0; i < 4; i++) {\n        int need = target - arr[i];\n        if (need >= 0 && need < 100 && seen[need] != -1) {\n            printf("%d %d\\n", seen[need], i);\n            break;\n        }\n        seen[arr[i]] = i;\n    }\n    return 0;\n}`,
      output: '0 1',
      explain: [
        { line: 7, en: 'The table starts as -1, meaning "this key has not been seen".', kn: 'ಟೇಬಲ್ -1 ರಿಂದ ಆರಂಭ, ಅಂದರೆ "ಈ ಕೀ ಕಾಣಲಿಲ್ಲ".' },
        { line: 10, en: 'The partner we need for arr[i].', kn: 'arr[i] ಗೆ ಬೇಕಾದ ಜೋಡಿ ಮೌಲ್ಯ.' },
        { line: 11, en: 'Check the key is inside the table bounds before indexing.', kn: 'ಸೂಚ್ಯಂಕ ಮಾಡುವ ಮೊದಲು ಕೀ ಟೇಬಲ್ ಗಡಿಯೊಳಗೆ ಇದೆಯೇ ಪರಿಶೀಲಿಸಿ.' },
        { line: 14, en: 'Remember the index of the current value.', kn: 'ಪ್ರಸ್ತುತ ಮೌಲ್ಯದ ಸೂಚ್ಯಂಕ ನೆನಪಿಡಿ.' },
      ],
      execution: [
        { en: 'This direct-address table is the simplest hash table: the key itself is the index.', kn: 'ಈ ಡೈರೆಕ್ಟ್-ಅಡ್ರೆಸ್ ಟೇಬಲ್ ಸರಳ ಹ್ಯಾಶ್ ಟೇಬಲ್: ಕೀಯೇ ಸೂಚ್ಯಂಕ.' },
        { en: 'It only works for small non-negative keys; a real hash map handles any key with a hash function and buckets.', kn: 'ಇದು ಸಣ್ಣ ಋಣಾತ್ಮಕವಲ್ಲದ ಕೀಗಳಿಗೆ ಮಾತ್ರ; ನಿಜ ಹ್ಯಾಶ್ ಮ್ಯಾಪ್ ಹ್ಯಾಶ್ ಫಂಕ್ಷನ್ ಮತ್ತು ಬಕೆಟ್‌ಗಳಿಂದ ಯಾವುದೇ ಕೀ ನಿರ್ವಹಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Change target to 18 and confirm it prints 1 2.', kn: 'ಗುರಿಯನ್ನು 18 ಗೆ ಬದಲಿಸಿ 1 2 ಮುದ್ರಿಸುತ್ತದೆಯೇ ಖಚಿತಪಡಿಸಿ.' },
    },
    cpp: {
      syntax: 'unordered_map<int, int> seen;  seen.find(key);  seen[key] = i;',
      code: `#include <iostream>\n#include <unordered_map>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> arr = {2, 7, 11, 15};\n    int target = 9;\n    unordered_map<int, int> seen;\n    for (int i = 0; i < (int)arr.size(); i++) {\n        int need = target - arr[i];\n        auto it = seen.find(need);\n        if (it != seen.end()) {\n            cout << it->second << " " << i << endl;\n            break;\n        }\n        seen[arr[i]] = i;\n    }\n    return 0;\n}`,
      output: '0 1',
      explain: [
        { line: 9, en: 'unordered_map uses a hash function instead of a tree.', kn: 'unordered_map ಮರದ ಬದಲು ಹ್ಯಾಶ್ ಫಂಕ್ಷನ್ ಬಳಸುತ್ತದೆ.' },
        { line: 12, en: 'find returns an iterator; end() means the key is missing.', kn: 'find ಇಟರೇಟರ್ ನೀಡುತ್ತದೆ; end() ಎಂದರೆ ಕೀ ಇಲ್ಲ.' },
        { line: 14, en: 'it->second is the stored index, i is the current one.', kn: 'it->second ಸಂಗ್ರಹವಾದ ಸೂಚ್ಯಂಕ, i ಪ್ರಸ್ತುತ ಸೂಚ್ಯಂಕ.' },
      ],
      execution: [
        { en: 'Average O(1) lookup makes the whole two-sum O(n).', kn: 'ಸರಾಸರಿ O(1) ಹುಡುಕಾಟ ಇಡೀ ಟೂ-ಸಮ್ ಅನ್ನು O(n) ಮಾಡುತ್ತದೆ.' },
        { en: 'Worst case, if many keys collide, lookup can degrade to O(n).', kn: 'ಅತಿ ಕೆಟ್ಟ ಸನ್ನಿವೇಶ, ಹಲವು ಕೀ ಘಟಿಸಿದರೆ ಹುಡುಕಾಟ O(n) ಗೆ ಇಳಿಯಬಹುದು.' },
      ],
      tryIt: { en: 'Change target to 18 and confirm it prints 1 2.', kn: 'ಗುರಿಯನ್ನು 18 ಗೆ ಬದಲಿಸಿ 1 2 ಮುದ್ರಿಸುತ್ತದೆಯೇ ಖಚಿತಪಡಿಸಿ.' },
    },
    java: {
      syntax: 'HashMap<Integer, Integer> seen = new HashMap<>();  seen.containsKey(k);  seen.get(k);',
      code: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        int[] arr = {2, 7, 11, 15};\n        int target = 9;\n        HashMap<Integer, Integer> seen = new HashMap<>();\n        for (int i = 0; i < arr.length; i++) {\n            int need = target - arr[i];\n            if (seen.containsKey(need)) {\n                System.out.println(seen.get(need) + " " + i);\n                break;\n            }\n            seen.put(arr[i], i);\n        }\n    }\n}`,
      output: '0 1',
      explain: [
        { line: 7, en: 'The map stores value → index pairs.', kn: 'ಮ್ಯಾಪ್ ಮೌಲ್ಯ → ಸೂಚ್ಯಂಕ ಜೋಡಿಗಳನ್ನು ಇಡುತ್ತದೆ.' },
        { line: 10, en: 'containsKey checks whether the partner was seen before.', kn: 'containsKey ಜೋಡಿ ಮೊದಲೇ ಕಾಣಿಸಿತೇ ಎಂದು ನೋಡುತ್ತದೆ.' },
        { line: 14, en: 'put stores the current value with its index.', kn: 'put ಪ್ರಸ್ತುತ ಮೌಲ್ಯವನ್ನು ಅದರ ಸೂಚ್ಯಂಕದೊಂದಿಗೆ ಇಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'hashCode and equals decide the bucket and equality of keys.', kn: 'hashCode ಮತ್ತು equals ಬಕೆಟ್ ಮತ್ತು ಕೀ ಸಮಾನತೆ ನಿರ್ಧರಿಸುತ್ತವೆ.' },
        { en: 'Integer keys are boxed automatically.', kn: 'Integer ಕೀಗಳು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಬಾಕ್ಸ್ ಆಗುತ್ತವೆ.' },
      ],
      tryIt: { en: 'Change target to 18 and confirm it prints 1 2.', kn: 'ಗುರಿಯನ್ನು 18 ಗೆ ಬದಲಿಸಿ 1 2 ಮುದ್ರಿಸುತ್ತದೆಯೇ ಖಚಿತಪಡಿಸಿ.' },
    },
    javascript: {
      syntax: 'const seen = new Map();  seen.has(k);  seen.get(k);  seen.set(k, v);',
      code: `const arr = [2, 7, 11, 15];\nconst target = 9;\nconst seen = new Map();\nfor (let i = 0; i < arr.length; i++) {\n  const need = target - arr[i];\n  if (seen.has(need)) {\n    console.log(seen.get(need) + " " + i);\n    break;\n  }\n  seen.set(arr[i], i);\n}`,
      output: '0 1',
      explain: [
        { line: 3, en: 'Map keeps insertion order and hashes keys for fast lookup.', kn: 'Map ಸೇರಿಸಿದ ಕ್ರಮ ಇಡುತ್ತದೆ ಮತ್ತು ವೇಗ ಹುಡುಕಾಟಕ್ಕೆ ಕೀ ಹ್ಯಾಶ್ ಮಾಡುತ್ತದೆ.' },
        { line: 6, en: 'has tells whether the partner is already stored.', kn: 'has ಜೋಡಿ ಈಗಾಗಲೇ ಸಂಗ್ರಹವಾಗಿದೆಯೇ ಎಂದು ಹೇಳುತ್ತದೆ.' },
        { line: 10, en: 'set stores the current value with its index.', kn: 'set ಪ್ರಸ್ತುತ ಮೌಲ್ಯವನ್ನು ಅದರ ಸೂಚ್ಯಂಕದೊಂದಿಗೆ ಇಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'At i = 1 the map contains 2 → 0, so need = 2 is found.', kn: 'i = 1 ಆಗ ಮ್ಯಾಪ್‌ನಲ್ಲಿ 2 → 0 ಇದೆ, ಆದ್ದರಿಂದ need = 2 ಸಿಗುತ್ತದೆ.' },
        { en: 'The loop stops immediately after printing the answer.', kn: 'ಉತ್ತರ ಮುದ್ರಿಸಿದ ತಕ್ಷಣ ಲೂಪ್ ನಿಲ್ಲುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Change target to 18 and confirm it prints 1 2.', kn: 'ಗುರಿಯನ್ನು 18 ಗೆ ಬದಲಿಸಿ 1 2 ಮುದ್ರಿಸುತ್ತದೆಯೇ ಖಚಿತಪಡಿಸಿ.' },
    },
  },
};
