import type { LessonSeed } from './types';

export const lessonsPart1: LessonSeed[] = [
  // ───────────────────────── 1. CODE FOREST ─────────────────────────
  {
    world: 'code-forest',
    slug: 'variables-first-rune',
    order: 1,
    title: 'Variables: The First Rune',
    titleKn: 'ವೇರಿಯೇಬಲ್ಸ್: ಮೊದಲ ರೂನ್',
    summary: 'Store, name and change values — the atoms of every program.',
    summaryKn: 'ಪ್ರತಿ ಪ್ರೋಗ್ರಾಂನ ಮೂಲಭೂತ ಅಂಶ — ಮೌಲ್ಯಗಳನ್ನು ಸಂಗ್ರಹಿಸುವುದು ಮತ್ತು ಬದಲಾಯಿಸುವುದು.',
    minutes: 10,
    xpReward: 60,
    visual: 'variables',
    code: {
      language: 'python',
      caption: 'Variables hold the current state of your hero.',
      source: `hero = "Byte"          # str  → text
level = 1              # int  → whole number
xp = 0                 # int
power = 9.5            # float → decimal
is_awake = True        # bool → True / False

xp = xp + 75           # reassign: the box now holds 75
level = level + (xp >= 100)

print(hero, "is level", level, "with", xp, "XP")`,
    },
    en: {
      hook: 'A program is a story about changing values. Variables are the named boxes where those values live.',
      sections: [
        ['A variable is a named box', 'A variable has a name, a value and a type. `hero = "Byte"` puts the text "Byte" into a box labelled hero. Later, `hero = "Nova"` replaces what is inside — it does not rename the box. Choose names that explain meaning: `total_xp` is better than `x`.'],
        ['Types decide what operations make sense', 'Numbers support arithmetic, strings support concatenation and slicing, booleans drive decisions. Python is dynamically typed: the value carries the type. Converting explicitly with `int("7")`, `str(42)` or `float("3.5")` keeps your intent clear and avoids surprises.'],
        ['State changes one assignment at a time', 'The right side is evaluated first, then the result is stored in the left side. That is why `xp = xp + 75` works: it reads the old value, adds 75, then writes the new value back.'],
      ],
      keyPoints: [
        'A variable is a name bound to a value; reassignment swaps the value.',
        'int, float, str and bool cover most beginner needs.',
        'Evaluate the right side before storing into the left side.',
      ],
      quiz: {
        q: 'What is the value of x after this code runs?\n\nx = 5\nx = x + 3',
        options: ['5', '8', 'x + 3', 'Error'],
        answer: 1,
        explain: 'The old value 5 is read, 3 is added, and 8 is stored back into x.',
      },
    },
    kn: {
      hook: 'ಪ್ರೋಗ್ರಾಂ ಎಂದರೆ ಬದಲಾಗುವ ಮೌಲ್ಯಗಳ ಕಥೆ. ವೇರಿಯೇಬಲ್ಸ್ ಎಂದರೆ ಆ ಮೌಲ್ಯಗಳನ್ನು ಇಟ್ಟಿಡುವ ಹೆಸರಿನ ಪೆಟ್ಟಿಗೆಗಳು.',
      sections: [
        ['ವೇರಿಯೇಬಲ್ ಎಂದರೆ ಹೆಸರಿನ ಪೆಟ್ಟಿಗೆ', '`hero = "Byte"` ಎಂದರೆ hero ಎಂಬ ಪೆಟ್ಟಿಗೆಯಲ್ಲಿ "Byte" ಎಂಬ ಪಠ್ಯವಿದೆ. ನಂತರ `hero = "Nova"` ಎಂದಾಗ ಪೆಟ್ಟಿಗೆಯ ಒಳಗಿನ ಮೌಲ್ಯ ಬದಲಾಗುತ್ತದೆ, ಹೆಸರಲ್ಲ. ಅರ್ಥಪೂರ್ಣ ಹೆಸರುಗಳನ್ನು ಬಳಸಿ: `total_xp` ಒಳ್ಳೆಯದು, `x` ಅಲ್ಲ.'],
        ['ಟೈಪ್‌ಗಳು ಯಾವ ಕಾರ್ಯಗಳು ಸಾಧ್ಯ ಎಂದು ನಿರ್ಧರಿಸುತ್ತವೆ', 'ಸಂಖ್ಯೆಗಳಿಗೆ ಲೆಕ್ಕಾಚಾರ, ಸ್ಟ್ರಿಂಗ್‌ಗಳಿಗೆ ಸೇರಿಸುವುದು ಮತ್ತು ತುಂಡರಿಸುವುದು, ಬೂಲಿಯನ್‌ಗಳಿಗೆ ನಿರ್ಧಾರಗಳು. `int("7")`, `str(42)`, `float("3.5")` ಮೂಲಕ ಸ್ಪಷ್ಟವಾಗಿ ಪರಿವರ್ತಿಸಿ.'],
        ['ಸ್ಟೇಟ್ ಒಂದೊಂದೇ ಸ್ಟೇಟ್‌ಮೆಂಟ್‌ನಿಂದ ಬದಲಾಗುತ್ತದೆ', 'ಮೊದಲು ಬಲಭಾಗವನ್ನು ಲೆಕ್ಕ ಮಾಡಿ, ನಂತರ ಎಡಭಾಗಕ್ಕೆ ಇಡಲಾಗುತ್ತದೆ. ಅದಕ್ಕೇ `xp = xp + 75` ಕೆಲಸ ಮಾಡುತ್ತದೆ: ಹಳೆಯ ಮೌಲ್ಯ ಓದಿ, 75 ಸೇರಿಸಿ, ಹೊಸ ಮೌಲ್ಯವನ್ನು ಬರೆಯುತ್ತದೆ.'],
      ],
      keyPoints: [
        'ವೇರಿಯೇಬಲ್ ಎಂದರೆ ಮೌಲ್ಯಕ್ಕೆ ಕಟ್ಟಿದ ಹೆಸರು; ಮರುನಿಯೋಜನೆ ಮೌಲ್ಯವನ್ನು ಬದಲಿಸುತ್ತದೆ.',
        'int, float, str, bool — ಆರಂಭಿಕರಿಗೆ ಸಾಕಷ್ಟು ಟೈಪ್‌ಗಳು.',
        'ಮೊದಲು ಬಲಭಾಗ, ನಂತರ ಎಡಭಾಗಕ್ಕೆ ಸ್ಟೋರ್.',
      ],
      quiz: {
        q: 'ಈ ಕೋಡ್ ಓಡಿದ ಮೇಲೆ x ನ ಮೌಲ್ಯ ಏನು?\n\nx = 5\nx = x + 3',
        options: ['5', '8', 'x + 3', 'ದೋಷ'],
        answer: 1,
        explain: 'ಹಳೆಯ ಮೌಲ್ಯ 5 ಓದಿ, 3 ಸೇರಿಸಿ, 8 ಅನ್ನು x ಗೆ ಇಡಲಾಗುತ್ತದೆ.',
      },
    },
  },
  {
    world: 'code-forest',
    slug: 'control-flow-path',
    order: 2,
    title: 'Control Flow: Choose Your Path',
    titleKn: 'ಕಂಟ್ರೋಲ್ ಫ್ಲೋ: ನಿಮ್ಮ ದಾರಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    summary: 'Teach your code to make decisions with booleans and branches.',
    summaryKn: 'ಬೂಲಿಯನ್ ಮತ್ತು ಷರತ್ತುಗಳಿಂದ ನಿಮ್ಮ ಕೋಡ್‌ಗೆ ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳಲು ಕಲಿಸಿ.',
    minutes: 11,
    xpReward: 60,
    visual: 'branch',
    code: {
      language: 'python',
      caption: 'Branches pick exactly one path; the first true condition wins.',
      source: `xp = 120
streak = 4

if xp >= 200:
    rank = "Elite"
elif xp >= 100:
    rank = "Rising"
else:
    rank = "Rookie"

if rank != "Rookie" and streak >= 3:
    print("Streak bonus unlocked!")

print("Rank:", rank)`,
    },
    en: {
      hook: 'Every game loop is a series of choices. Conditionals let your program react differently to different state.',
      sections: [
        ['Booleans are answers to yes/no questions', 'A comparison like `xp >= 100` produces True or False. Combine them with `and`, `or` and `not`. Use `==` to compare values and `=` only to assign — mixing them is one of the most common beginner bugs.'],
        ['if / elif / else runs one branch', 'Python checks conditions top to bottom. The first True branch runs and the rest are skipped, so order matters: test the most specific or highest threshold first. If none match, the else branch runs.'],
        ['Guard clauses keep code flat', 'Instead of nesting five ifs, exit early on invalid cases. Flat code is easier to read, test and debug — a habit that pays off in every algorithm you write.'],
      ],
      keyPoints: [
        'Comparisons return booleans; combine with and / or / not.',
        '== compares, = assigns.',
        'Only the first matching branch in an if/elif chain executes.',
      ],
      quiz: {
        q: 'What does this print?\n\nscore = 80\nif score >= 90:\n    print("A")\nelif score >= 70:\n    print("B")\nelse:\n    print("C")',
        options: ['A', 'B', 'C', 'Nothing'],
        answer: 1,
        explain: '80 >= 90 is False, then 80 >= 70 is True, so B is printed and the chain stops.',
      },
    },
    kn: {
      hook: 'ಪ್ರತಿ ಗೇಮ್ ಲೂಪ್ ಒಂದು ಸರಣಿ ಆಯ್ಕೆಗಳು. ಷರತ್ತುಗಳಿಂದ ನಿಮ್ಮ ಪ್ರೋಗ್ರಾಂ ಬೇರೆ ಬೇರೆ ಸ್ಥಿತಿಗೆ ಬೇರೆ ಬೇರೆ ರೀತಿ ಪ್ರತಿಕ್ರಿಯಿಸುತ್ತದೆ.',
      sections: [
        ['ಬೂಲಿಯನ್ ಎಂದರೆ ಹೌದು/ಇಲ್ಲ ಎಂಬ ಉತ್ತರ', '`xp >= 100` ಎಂಬ ಹೋಲಿಕೆ True ಅಥವಾ False ನೀಡುತ್ತದೆ. ಅವುಗಳನ್ನು `and`, `or`, `not` ನಿಂದ ಸೇರಿಸಿ. ಮೌಲ್ಯ ಹೋಲಿಸಲು `==`, ನಿಯೋಜಿಸಲು `=` — ಇವೆರಡನ್ನು ಗೊಂದಲಿಸುವುದು ಸಾಮಾನ್ಯ ತಪ್ಪು.'],
        ['if / elif / else ಒಂದೇ ಒಂದು ಶಾಖೆಯನ್ನು ಓಡಿಸುತ್ತದೆ', 'Python ಷರತ್ತುಗಳನ್ನು ಮೇಲಿಂದ ಕೆಳಕ್ಕೆ ಪರೀಕ್ಷಿಸುತ್ತದೆ. ಮೊದಲ True ಶಾಖೆ ಓಡಿ ಉಳಿದವು ಬಿಡುತ್ತವೆ. ಆದ್ದರಿಂದ ಕ್ರಮ ಮುಖ್ಯ: ಹೆಚ್ಚು ನಿರ್ದಿಷ್ಟ ಅಥವಾ ದೊಡ್ಡ ಮಿತಿಯನ್ನು ಮೊದಲು ಪರೀಕ್ಷಿಸಿ.'],
        ['ಗಾರ್ಡ್ ಕ್ಲಾಜ್‌ಗಳಿಂದ ಕೋಡ್ ಸರಳವಾಗುತ್ತದೆ', 'ಐದು ifಗಳನ್ನು ಒಳಗೊಳಗೆ ಬರೆಯುವ ಬದಲು ಅಮಾನ್ಯ ಪ್ರಕರಣಗಳಲ್ಲಿ ಬೇಗ ನಿರ್ಗಮಿಸಿ. ಸಮತಟ್ಟಾದ ಕೋಡ್ ಓದಲು, ಪರೀಕ್ಷಿಸಲು ಸುಲಭ.'],
      ],
      keyPoints: [
        'ಹೋಲಿಕೆಗಳು ಬೂಲಿಯನ್ ನೀಡುತ್ತವೆ; and / or / not ನಿಂದ ಸೇರಿಸಿ.',
        '== ಹೋಲಿಸುತ್ತದೆ, = ನಿಯೋಜಿಸುತ್ತದೆ.',
        'if/elif ಸರಪಳಿಯಲ್ಲಿ ಮೊದಲ ಸರಿಹೊಂದುವ ಶಾಖೆ ಮಾತ್ರ ಓಡುತ್ತದೆ.',
      ],
      quiz: {
        q: 'ಇದು ಏನು ಮುದ್ರಿಸುತ್ತದೆ?\n\nscore = 80\nif score >= 90:\n    print("A")\nelif score >= 70:\n    print("B")\nelse:\n    print("C")',
        options: ['A', 'B', 'C', 'ಏನೂ ಇಲ್ಲ'],
        answer: 1,
        explain: '80 >= 90 ತಪ್ಪು, ನಂತರ 80 >= 70 ಸರಿ, ಆದ್ದರಿಂದ B ಮುದ್ರಣವಾಗಿ ಸರಪಳಿ ನಿಲ್ಲುತ್ತದೆ.',
      },
    },
  },
  {
    world: 'code-forest',
    slug: 'functions-and-loops',
    order: 3,
    title: 'Functions & Loops: Build Your Engine',
    titleKn: 'ಫಂಕ್ಷನ್ ಮತ್ತು ಲೂಪ್: ನಿಮ್ಮ ಎಂಜಿನ್ ಕಟ್ಟಿ',
    summary: 'Package logic into reusable functions and repeat work safely with loops.',
    summaryKn: 'ತರ್ಕವನ್ನು ಮರುಬಳಕೆಯ ಫಂಕ್ಷನ್‌ಗಳಾಗಿ ಪ್ಯಾಕ್ ಮಾಡಿ ಮತ್ತು ಲೂಪ್‌ಗಳಿಂದ ಸುರಕ್ಷಿತವಾಗಿ ಪುನರಾವರ್ತಿಸಿ.',
    minutes: 12,
    xpReward: 70,
    visual: 'loop',
    code: {
      language: 'python',
      caption: 'A function hides detail; a loop repeats a rule.',
      source: `def total_xp(levels):
    """Sum XP needed for levels 1..n."""
    total = 0
    for level in range(1, levels + 1):
        total += level * 50
    return total

def is_even(n):
    return n % 2 == 0

print(total_xp(4))        # 500
print([n for n in range(6) if is_even(n)])  # [0, 2, 4]`,
    },
    en: {
      hook: 'Great programs are built from small, named ideas. Functions let you name an idea once and reuse it everywhere.',
      sections: [
        ['Functions are contracts', 'A function takes inputs (parameters), does one job, and returns a result. `def add(a, b): return a + b` promises that same behaviour every time. Keep functions small and give them verb-like names: `count_islands`, `is_valid`.'],
        ['Loops repeat without copy-paste', 'A `for` loop walks through a sequence — `for level in range(1, n + 1)` includes 1 and stops before n + 1. A `while` loop repeats while a condition holds; make sure something changes inside or you get an infinite loop.'],
        ['Return, do not print', 'Printing is for humans watching; returning is for programs composing. A function that returns a value can be tested, reused and chained. Use `print` only at the edge of your program.'],
      ],
      keyPoints: [
        'Functions take parameters, do one job, and return a value.',
        'range(a, b) includes a and excludes b.',
        'Every while loop needs progress toward making its condition false.',
      ],
      quiz: {
        q: 'How many numbers does range(1, 5) produce?',
        options: ['4', '5', '6', '3'],
        answer: 0,
        explain: 'range(1, 5) produces 1, 2, 3, 4 — the stop value 5 is excluded, giving 4 numbers.',
      },
    },
    kn: {
      hook: 'ಒಳ್ಳೆಯ ಪ್ರೋಗ್ರಾಂಗಳು ಸಣ್ಣ, ಹೆಸರಿನ ಕಲ್ಪನೆಗಳಿಂದ ಕಟ್ಟಲಾಗುತ್ತವೆ. ಫಂಕ್ಷನ್ ಒಂದು ಕಲ್ಪನೆಗೆ ಹೆಸರು ಕೊಟ್ಟು ಎಲ್ಲೆಡೆ ಮರುಬಳಕೆ ಮಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
      sections: [
        ['ಫಂಕ್ಷನ್ ಒಂದು ಒಪ್ಪಂದ', 'ಫಂಕ್ಷನ್ ಇನ್‌ಪುಟ್ (ಪ್ಯಾರಾಮೀಟರ್) ತೆಗೆದುಕೊಂಡು ಒಂದು ಕೆಲಸ ಮಾಡಿ ಫಲಿತಾಂಶವನ್ನು return ಮಾಡುತ್ತದೆ. `def add(a, b): return a + b` ಯಾವಾಗಲೂ ಅದೇ ವರ್ತನೆ ನೀಡುತ್ತದೆ. ಸಣ್ಣ, ಕ್ರಿಯಾಪದದ ಹೆಸರುಗಳನ್ನು ಬಳಸಿ.'],
        ['ಲೂಪ್ ಕಾಪಿ-ಪೇಸ್ಟ್ ಇಲ್ಲದೆ ಪುನರಾವರ್ತನೆ', '`for` ಲೂಪ್ ಒಂದು ಅನುಕ್ರಮದ ಮೇಲೆ ಹೋಗುತ್ತದೆ — `range(1, n + 1)` 1 ಅನ್ನು ಸೇರಿಸಿ n+1 ಕ್ಕೆ ಮೊದಲೇ ನಿಲ್ಲುತ್ತದೆ. `while` ಲೂಪ್ ಷರತ್ತು ನಿಜವಾಗಿರುವವರೆಗೆ ಮುಂದುವರಿಯುತ್ತದೆ; ಒಳಗೆ ಏನಾದರೂ ಬದಲಾಗುತ್ತಿದೆ ಎಂದು ಖಚಿತಪಡಿಸಿ.'],
        ['ಮುದ್ರಿಸುವ ಬದಲು return ಮಾಡಿ', 'print ಮನುಷ್ಯರಿಗೆ; return ಪ್ರೋಗ್ರಾಂನ ಇತರ ಭಾಗಗಳಿಗೆ. ಮೌಲ್ಯ return ಮಾಡುವ ಫಂಕ್ಷನ್ ಪರೀಕ್ಷಿಸಲು, ಮರುಬಳಕೆ ಮಾಡಲು ಸುಲಭ.'],
      ],
      keyPoints: [
        'ಫಂಕ್ಷನ್ ಪ್ಯಾರಾಮೀಟರ್ ತೆಗೆದುಕೊಂಡು ಒಂದು ಕೆಲಸ ಮಾಡಿ ಮೌಲ್ಯ return ಮಾಡುತ್ತದೆ.',
        'range(a, b) a ಸೇರಿಸುತ್ತದೆ, b ಬಿಡುತ್ತದೆ.',
        'ಪ್ರತಿ while ಲೂಪ್ ಷರತ್ತು ತಪ್ಪಾಗುವ ಕಡೆಗೆ ಸಾಗಬೇಕು.',
      ],
      quiz: {
        q: 'range(1, 5) ಎಷ್ಟು ಸಂಖ್ಯೆಗಳನ್ನು ನೀಡುತ್ತದೆ?',
        options: ['4', '5', '6', '3'],
        answer: 0,
        explain: 'range(1, 5) → 1, 2, 3, 4. ಕೊನೆಯ ಮೌಲ್ಯ 5 ಸೇರುವುದಿಲ್ಲ, ಆದ್ದರಿಂದ 4 ಸಂಖ್ಯೆಗಳು.',
      },
    },
  },

  // ───────────────────────── 2. COMPLEXITY CAVE ─────────────────────────
  {
    world: 'complexity-cave',
    slug: 'big-o-growth',
    order: 1,
    title: 'Big O: The Language of Growth',
    titleKn: 'ಬಿಗ್ ಓ: ಬೆಳವಣಿಗೆಯ ಭಾಷೆ',
    summary: 'Describe how running time grows as the input gets bigger.',
    summaryKn: 'ಇನ್‌ಪುಟ್ ದೊಡ್ಡದಾದಂತೆ ಸಮಯ ಹೇಗೆ ಬೆಳೆಯುತ್ತದೆ ಎಂಬುದನ್ನು ವಿವರಿಸಿ.',
    minutes: 12,
    xpReward: 70,
    visual: 'bigo',
    complexity: { time: 'O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ)', space: '—' },
    code: {
      language: 'python',
      caption: 'Same task, three growth rates.',
      source: `def first_item(arr):        # O(1)
    return arr[0]

def has_duplicate(arr):     # O(n²) naive
    for i in range(len(arr)):
        for j in range(i + 1, len(arr)):
            if arr[i] == arr[j]:
                return True
    return False

def has_duplicate_fast(arr):  # O(n)
    seen = set()
    for x in arr:
        if x in seen:
            return True
        seen.add(x)
    return False`,
    },
    en: {
      hook: 'Big O is not a stopwatch. It is a magnifying glass that shows what happens when the input grows from 10 to 10 million.',
      sections: [
        ['Count the dominant work', 'Big O ignores constants and small terms because they stop mattering at scale. `3n + 5` is O(n); `n² + 100n` is O(n²). We ask: as n doubles, how much more work does the algorithm do?'],
        ['The growth ladder', 'O(1) constant: one lookup. O(log n) logarithmic: binary search halves the problem. O(n) linear: one pass. O(n log n): efficient sorting. O(n²) quadratic: nested loops over the input. O(2ⁿ) exponential: exploring every subset.'],
        ['Best, average and worst case', 'Big O usually describes the worst case unless stated otherwise. Linear search finds a value in O(1) if it is first, but we promise O(n) because it might be last. Interviewers care about that guarantee.'],
      ],
      keyPoints: [
        'Drop constants and lower-order terms: 3n + 5 → O(n).',
        'Halving the input each step gives O(log n).',
        'Big O normally describes worst-case growth.',
      ],
      quiz: {
        q: 'What is the time complexity of binary search on a sorted array of n elements?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        answer: 1,
        explain: 'Each comparison discards half of the remaining search space, so it takes about log₂ n steps.',
      },
    },
    kn: {
      hook: 'ಬಿಗ್ ಓ ಎಂಬುದು ಸ್ಟಾಪ್‌ವಾಚ್ ಅಲ್ಲ. ಇನ್‌ಪುಟ್ 10 ರಿಂದ 10 ಮಿಲಿಯನ್ ಆದಾಗ ಏನಾಗುತ್ತದೆ ಎಂಬುದನ್ನು ತೋರಿಸುವ ಭೂತಗನ್ನಡಿ.',
      sections: [
        ['ಪ್ರಮುಖ ಕೆಲಸವನ್ನು ಎಣಿಸಿ', 'ಬಿಗ್ ಓ ಸ್ಥಿರಾಂಕಗಳು ಮತ್ತು ಸಣ್ಣ ಪದಗಳನ್ನು ನಿರ್ಲಕ್ಷಿಸುತ್ತದೆ. `3n + 5` → O(n); `n² + 100n` → O(n²). n ಎರಡು ಪಟ್ಟಾದಾಗ ಕೆಲಸ ಎಷ್ಟು ಹೆಚ್ಚಾಗುತ್ತದೆ ಎಂದು ಕೇಳುತ್ತೇವೆ.'],
        ['ಬೆಳವಣಿಗೆಯ ಏಣಿ', 'O(1) ಸ್ಥಿರ: ಒಂದು ನೋಟ. O(log n): ಪ್ರತಿ ಹೆಜ್ಜೆಗೆ ಅರ್ಧಕ್ಕಿಳಿಕೆ. O(n) ರೇಖೀಯ: ಒಂದು ಸುತ್ತು. O(n log n): ಸಮರ್ಥ ಸಾರ್ಟಿಂಗ್. O(n²): ಒಳಗೊಳಗಿನ ಲೂಪ್. O(2ⁿ): ಪ್ರತಿ ಉಪಗುಂಪನ್ನೂ ಪರೀಕ್ಷಿಸುವುದು.'],
        ['ಅತ್ಯುತ್ತಮ, ಸರಾಸರಿ ಮತ್ತು ಕೆಟ್ಟ ಪ್ರಕರಣ', 'ಬಿಗ್ ಓ ಸಾಮಾನ್ಯವಾಗಿ ಕೆಟ್ಟ ಪ್ರಕರಣವನ್ನು ವಿವರಿಸುತ್ತದೆ. ಲೀನಿಯರ್ ಸರ್ಚ್ ಮೊದಲನೇ ಅಂಶದಲ್ಲಿ ಸಿಕ್ಕರೆ O(1), ಆದರೆ ಕೊನೆಯಲ್ಲಿ ಸಿಕ್ಕರೆ O(n) — ಆದ್ದರಿಂದ ಖಾತರಿ O(n).'],
      ],
      keyPoints: [
        'ಸ್ಥಿರಾಂಕ ಮತ್ತು ಸಣ್ಣ ಪದಗಳನ್ನು ತೆಗೆದುಹಾಕಿ: 3n + 5 → O(n).',
        'ಪ್ರತಿ ಹೆಜ್ಜೆಗೆ ಇನ್‌ಪುಟ್ ಅರ್ಧವಾದರೆ O(log n).',
        'ಬಿಗ್ ಓ ಸಾಮಾನ್ಯವಾಗಿ ಕೆಟ್ಟ ಪ್ರಕರಣದ ಬೆಳವಣಿಗೆ.',
      ],
      quiz: {
        q: 'n ಅಂಶಗಳ ಸಾರ್ಟ್ ಆದ ಅರೇನಲ್ಲಿ ಬೈನರಿ ಸರ್ಚ್‌ನ ಸಮಯ ಸಂಕೀರ್ಣತೆ ಏನು?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        answer: 1,
        explain: 'ಪ್ರತಿ ಹೋಲಿಕೆ ಉಳಿದ ಹುಡುಕಾಟದ ಅರ್ಧವನ್ನು ತೆಗೆದುಹಾಕುತ್ತದೆ, ಆದ್ದರಿಂದ ಸುಮಾರು log₂ n ಹೆಜ್ಜೆಗಳು.',
      },
    },
  },
  {
    world: 'complexity-cave',
    slug: 'time-complexity-count',
    order: 2,
    title: 'Time Complexity: Count the Work',
    titleKn: 'ಟೈಮ್ ಕಾಂಪ್ಲೆಕ್ಸಿಟಿ: ಕೆಲಸವನ್ನು ಎಣಿಸಿ',
    summary: 'Read loops and nested loops to predict running time before you run code.',
    summaryKn: 'ಕೋಡ್ ಓಡಿಸುವ ಮೊದಲೇ ಲೂಪ್ ಮತ್ತು ಒಳಲೂಪ್‌ಗಳನ್ನು ಓದಿ ಸಮಯವನ್ನು ಊಹಿಸಿ.',
    minutes: 11,
    xpReward: 70,
    visual: 'bigo',
    complexity: { time: 'O(n) + O(n²) = O(n²)', space: 'O(1)' },
    code: {
      language: 'python',
      caption: 'Sequential loops add; nested loops multiply.',
      source: `def analyze(arr):
    n = len(arr)
    total = 0
    for x in arr:              # n steps
        total += x

    for i in range(n):         # n * n steps
        for j in range(n):
            total += arr[i] * arr[j]

    for k in range(0, n, 2):   # n/2 steps → still O(n)
        total += k

    return total               # total: O(n) + O(n²) + O(n) = O(n²)`,
    },
    en: {
      hook: 'Before you hit Run, you can already know whether your solution will survive. Count how many times the core operation executes.',
      sections: [
        ['Loops in sequence add', 'A loop over n followed by another loop over n does 2n units of work, which is O(n). Drop the constant 2. The same applies to two different loops over n and m: O(n + m).'],
        ['Loops nested multiply', 'A loop of n containing a loop of n performs n × n iterations: O(n²). If the inner loop starts at i, it is n(n+1)/2, still O(n²). Three nested loops over n give O(n³).'],
        ['Halving and doubling change the story', 'A loop that doubles i each step runs log n times. A loop that halves n each step also runs log n times. Recognising these patterns lets you read complexity at a glance.'],
      ],
      keyPoints: [
        'Sequential loops add; nested loops multiply.',
        'A loop stepping i *= 2 is O(log n).',
        'Only the fastest-growing term survives in Big O.',
      ],
      quiz: {
        q: 'What is the time complexity of two nested loops that each run n times?',
        options: ['O(n)', 'O(log n)', 'O(n²)', 'O(2n)'],
        answer: 2,
        explain: 'The inner loop runs n times for each of the n outer iterations: n × n = n², so O(n²).',
      },
    },
    kn: {
      hook: 'Run ಒತ್ತುವ ಮೊದಲೇ ನಿಮ್ಮ ಪರಿಹಾರ ಉಳಿಯುತ್ತದೋ ಇಲ್ಲವೋ ಗೊತ್ತಾಗುತ್ತದೆ. ಮುಖ್ಯ ಕಾರ್ಯ ಎಷ್ಟು ಬಾರಿ ನಡೆಯುತ್ತದೆ ಎಂದು ಎಣಿಸಿ.',
      sections: [
        ['ಅನುಕ್ರಮ ಲೂಪ್‌ಗಳು ಸೇರುತ್ತವೆ', 'n ಮೇಲೆ ಒಂದು ಲೂಪ್, ನಂತರ ಇನ್ನೊಂದು ಲೂಪ್ → 2n ಕೆಲಸ → O(n). ಸ್ಥಿರಾಂಕ 2 ಬಿಡಿ. n ಮತ್ತು m ಮೇಲೆ ಬೇರೆ ಬೇರೆ ಲೂಪ್‌ಗಳಾದರೆ O(n + m).'],
        ['ಒಳಗೊಳಗಿನ ಲೂಪ್‌ಗಳು ಗುಣಿಸುತ್ತವೆ', 'n ಲೂಪ್ ಒಳಗೆ n ಲೂಪ್ → n × n → O(n²). ಒಳಲೂಪ್ i ನಿಂದ ಆರಂಭವಾದರೆ n(n+1)/2, ಆದರೂ O(n²). ಮೂರು ಪದರಗಳಾದರೆ O(n³).'],
        ['ಅರ್ಧ ಮತ್ತು ದ್ವಿಗುಣ ವೇಗ ಬದಲಾಯಿಸುತ್ತವೆ', 'i ಅನ್ನು ಪ್ರತಿ ಹೆಜ್ಜೆಗೆ ದ್ವಿಗುಣ ಮಾಡುವ ಲೂಪ್ log n ಬಾರಿ ಓಡುತ್ತದೆ. n ಅನ್ನು ಅರ್ಧಕ್ಕಿಳಿಸುವ ಲೂಪ್ ಕೂಡ log n. ಈ ಮಾದರಿಗಳನ್ನು ಗುರುತಿಸಿ.'],
      ],
      keyPoints: [
        'ಅನುಕ್ರಮ ಲೂಪ್ ಸೇರುತ್ತದೆ; ಒಳಗೊಳಗಿನ ಲೂಪ್ ಗುಣಿಸುತ್ತದೆ.',
        'i *= 2 ಹೆಜ್ಜೆಯ ಲೂಪ್ O(log n).',
        'ಬಿಗ್ ಓ ನಲ್ಲಿ ವೇಗವಾಗಿ ಬೆಳೆಯುವ ಪದ ಮಾತ್ರ ಉಳಿಯುತ್ತದೆ.',
      ],
      quiz: {
        q: 'n ಬಾರಿ ಓಡುವ ಎರಡು ಒಳಗೊಳಗಿನ ಲೂಪ್‌ಗಳ ಸಮಯ ಸಂಕೀರ್ಣತೆ ಏನು?',
        options: ['O(n)', 'O(log n)', 'O(n²)', 'O(2n)'],
        answer: 2,
        explain: 'ಹೊರಗಿನ n ಸುತ್ತುಗಳ ಪ್ರತಿಯೊಂದಕ್ಕೂ ಒಳಲೂಪ್ n ಬಾರಿ ಓಡುತ್ತದೆ: n × n = n².',
      },
    },
  },
  {
    world: 'complexity-cave',
    slug: 'space-complexity-bill',
    order: 3,
    title: 'Space Complexity: The Memory Bill',
    titleKn: 'ಸ್ಪೇಸ್ ಕಾಂಪ್ಲೆಕ್ಸಿಟಿ: ಮೆಮೊರಿ ಬಿಲ್',
    summary: 'Measure extra memory — including the hidden cost of recursion.',
    summaryKn: 'ಹೆಚ್ಚುವರಿ ಮೆಮೊರಿಯನ್ನು ಅಳೆಯಿರಿ — ರಿಕರ್ಶನ್‌ನ ಗುಪ್ತ ವೆಚ್ಚ ಸೇರಿ.',
    minutes: 10,
    xpReward: 70,
    visual: 'bigo',
    complexity: { time: 'O(n)', space: 'O(n) call stack' },
    code: {
      language: 'python',
      caption: 'Recursion uses stack frames; each pending call costs memory.',
      source: `def sum_recursive(n):
    if n == 0:          # base case
        return 0
    return n + sum_recursive(n - 1)   # n stack frames

def sum_iterative(n):
    total = 0
    for i in range(1, n + 1):
        total += i
    return total                      # O(1) extra space

# Both are O(n) time. Only one is O(1) space.`,
    },
    en: {
      hook: 'Time is not the only bill. Every array, hash map and pending recursive call rents memory — and interviews check whether you know the price.',
      sections: [
        ['Auxiliary space is what you add', 'Space complexity usually means extra memory beyond the input. Reversing an array with a new output array costs O(n); reversing it in place with two pointers costs O(1). Always state which one you mean.'],
        ['Recursion has a hidden stack', 'Each unfinished recursive call keeps a stack frame with its local variables. A recursion of depth n costs O(n) space even if the function creates no arrays. That is why recursive DFS on a skewed tree can run out of stack.'],
        ['Trade space for time deliberately', 'Hash maps turn O(n²) searches into O(n) time at the cost of O(n) memory. Memoization stores answers to avoid repeated work. Say the trade-off out loud — that is what senior engineers do.'],
      ],
      keyPoints: [
        'Space complexity counts auxiliary memory beyond the input.',
        'Recursion depth n uses O(n) stack space.',
        'Hash maps and memoization trade memory for speed.',
      ],
      quiz: {
        q: 'What is the space complexity of a recursive function with recursion depth n and no extra arrays?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        answer: 2,
        explain: 'Each pending call keeps a stack frame, so depth n requires O(n) call-stack memory.',
      },
    },
    kn: {
      hook: 'ಸಮಯ ಮಾತ್ರ ಬಿಲ್ ಅಲ್ಲ. ಪ್ರತಿ ಅರೇ, ಹ್ಯಾಶ್ ಮ್ಯಾಪ್ ಮತ್ತು ಕಾಯುತ್ತಿರುವ ರಿಕರ್ಸಿವ್ ಕಾಲ್ ಮೆಮೊರಿಯನ್ನು ಬಾಡಿಗೆಗೆ ಪಡೆಯುತ್ತದೆ.',
      sections: [
        ['ಆಕ್ಸಿಲಿಯರಿ ಸ್ಪೇಸ್ ಎಂದರೆ ನೀವು ಸೇರಿಸುವುದು', 'ಸ್ಪೇಸ್ ಕಾಂಪ್ಲೆಕ್ಸಿಟಿ ಸಾಮಾನ್ಯವಾಗಿ ಇನ್‌ಪುಟ್ ಆಚೆಗಿನ ಹೆಚ್ಚುವರಿ ಮೆಮೊರಿ. ಹೊಸ ಔಟ್‌ಪುಟ್ ಅರೇನಿಂದ ರಿವರ್ಸ್ ಮಾಡಿದರೆ O(n); ಟೂ ಪಾಯಿಂಟರ್‌ನಿಂದ ಜಾಗದಲ್ಲೇ ಮಾಡಿದರೆ O(1).'],
        ['ರಿಕರ್ಶನ್‌ಗೆ ಗುಪ್ತ ಸ್ಟಾಕ್ ಇರುತ್ತದೆ', 'ಪ್ರತಿ ಅಪೂರ್ಣ ರಿಕರ್ಸಿವ್ ಕಾಲ್ ತನ್ನ ಸ್ಥಳೀಯ ವೇರಿಯೇಬಲ್‌ಗಳೊಂದಿಗೆ ಸ್ಟಾಕ್ ಫ್ರೇಮ್ ಇಟ್ಟುಕೊಳ್ಳುತ್ತದೆ. ಆಳ n ಆದರೆ ಯಾವ ಅರೇ ಇಲ್ಲದಿದ್ದರೂ O(n) ಸ್ಪೇಸ್.'],
        ['ಉದ್ದೇಶಪೂರ್ವಕವಾಗಿ ಸ್ಪೇಸ್ ↔ ಟೈಮ್ ವಿನಿಮಯ', 'ಹ್ಯಾಶ್ ಮ್ಯಾಪ್ O(n²) ಹುಡುಕಾಟವನ್ನು O(n) ಸಮಯಕ್ಕೆ ಇಳಿಸುತ್ತದೆ, ಬೆಲೆ O(n) ಮೆಮೊರಿ. ಮೆಮೊೈಜೇಶನ್ ಪುನರಾವರ್ತಿತ ಕೆಲಸ ತಪ್ಪಿಸುತ್ತದೆ. ವಿನಿಮಯವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ.'],
      ],
      keyPoints: [
        'ಸ್ಪೇಸ್ ಕಾಂಪ್ಲೆಕ್ಸಿಟಿ ಇನ್‌ಪುಟ್ ಆಚೆಗಿನ ಹೆಚ್ಚುವರಿ ಮೆಮೊರಿ.',
        'ಆಳ n ರಿಕರ್ಶನ್ O(n) ಸ್ಟಾಕ್ ಸ್ಪೇಸ್ ಬಳಸುತ್ತದೆ.',
        'ಹ್ಯಾಶ್ ಮ್ಯಾಪ್ ಮತ್ತು ಮೆಮೊೈಜೇಶನ್ ಮೆಮೊರಿ ಕೊಟ್ಟು ವೇಗ ಪಡೆಯುತ್ತವೆ.',
      ],
      quiz: {
        q: 'ಆಳ n ಮತ್ತು ಹೆಚ್ಚುವರಿ ಅರೇ ಇಲ್ಲದ ರಿಕರ್ಸಿವ್ ಫಂಕ್ಷನ್‌ನ ಸ್ಪೇಸ್ ಸಂಕೀರ್ಣತೆ?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        answer: 2,
        explain: 'ಪ್ರತಿ ಕಾಯುತ್ತಿರುವ ಕಾಲ್ ಒಂದು ಸ್ಟಾಕ್ ಫ್ರೇಮ್ ಇಟ್ಟುಕೊಳ್ಳುತ್ತದೆ; ಆಳ n ಗೆ O(n) ಸ್ಟಾಕ್ ಮೆಮೊರಿ ಬೇಕು.',
      },
    },
  },

  // ───────────────────────── 3. ARRAY KINGDOM ─────────────────────────
  {
    world: 'array-kingdom',
    slug: 'arrays-contiguous-power',
    order: 1,
    title: 'Arrays: Contiguous Power',
    titleKn: 'ಅರೇಸ್: ನಿರಂತರ ಶಕ್ತಿ',
    summary: 'Why index access is O(1) and insertion is O(n).',
    summaryKn: 'ಇಂಡೆಕ್ಸ್ ಪ್ರವೇಶ O(1) ಮತ್ತು ಸೇರಿಸುವುದು O(n) ಏಕೆ ಎಂದು ತಿಳಿಯಿರಿ.',
    minutes: 10,
    xpReward: 70,
    visual: 'array',
    complexity: { time: 'access O(1) · search O(n) · insert/delete O(n)', space: 'O(1) extra' },
    code: {
      language: 'python',
      caption: 'One pass can find the maximum and its index.',
      source: `def max_and_index(arr):
    if not arr:
        return None
    best = arr[0]
    best_i = 0
    for i in range(1, len(arr)):
        if arr[i] > best:
            best = arr[i]
            best_i = i
    return best, best_i

print(max_and_index([3, 9, 4, 9, 2]))  # (9, 1)`,
    },
    en: {
      hook: 'An array is a row of numbered lockers placed side by side. The number on the locker is its index, and it lets you jump straight to the contents.',
      sections: [
        ['Indexing is arithmetic', 'Because every element has the same size and sits contiguously, the computer computes address = start + index × size. That is why arr[2] takes O(1) time no matter how large the array is.'],
        ['Insertion and deletion shift neighbours', 'Inserting at the front pushes every later element one slot right: O(n). Deleting from the middle closes the gap: O(n). Appending at the end is usually O(1) amortized. Choose your operations with this in mind.'],
        ['One pass beats repeated scans', 'Finding the maximum, counting matches or computing a sum all need one linear pass. If you notice yourself scanning the array inside another scan, ask whether a running value or a hash map could remove the inner loop.'],
      ],
      keyPoints: [
        'Array elements live contiguously, so indexing is O(1).',
        'Inserting or deleting in the middle costs O(n) due to shifting.',
        'A single pass with running state is often the optimal array pattern.',
      ],
      quiz: {
        q: 'What is the time complexity of reading arr[500] in an array of one million elements?',
        options: ['O(1)', 'O(log n)', 'O(500)', 'O(n)'],
        answer: 0,
        explain: 'Array indexing computes the address directly from the index, so it takes constant time regardless of array size.',
      },
    },
    kn: {
      hook: 'ಅರೇ ಎಂದರೆ ಪಕ್ಕಪಕ್ಕದಲ್ಲಿ ಇಟ್ಟ ಸಂಖ್ಯೆಯ ಲಾಕರ್‌ಗಳ ಸಾಲು. ಲಾಕರ್‌ನ ಸಂಖ್ಯೆಯೇ ಇಂಡೆಕ್ಸ್ — ಅದು ನೇರವಾಗಿ ಒಳಗಿನ ವಸ್ತುವಿಗೆ ಕರೆದೊಯ್ಯುತ್ತದೆ.',
      sections: [
        ['ಇಂಡೆಕ್ಸಿಂಗ್ ಒಂದು ಲೆಕ್ಕಾಚಾರ', 'ಪ್ರತಿ ಅಂಶ ಒಂದೇ ಗಾತ್ರದ್ದಾಗಿದ್ದು ನಿರಂತರವಾಗಿ ಇರುವುದರಿಂದ, ಕಂಪ್ಯೂಟರ್ address = start + index × size ಎಂದು ಲೆಕ್ಕ ಹಾಕುತ್ತದೆ. ಅದಕ್ಕೇ arr[2] O(1).'],
        ['ಸೇರಿಸುವುದು ಮತ್ತು ತೆಗೆಯುವುದು ನೆರೆಹೊರೆಯವರನ್ನು ಸರಿಸುತ್ತದೆ', 'ಮುಂಭಾಗಕ್ಕೆ ಸೇರಿಸಿದರೆ ಎಲ್ಲಾ ಮುಂದಿನ ಅಂಶಗಳು ಒಂದು ಸ್ಥಾನ ಬಲಕ್ಕೆ ಸರಿಯುತ್ತವೆ: O(n). ಮಧ್ಯದಿಂದ ತೆಗೆದರೆ ಅಂತರ ಮುಚ್ಚಲು O(n). ಕೊನೆಗೆ ಸೇರಿಸುವುದು ಸಾಮಾನ್ಯವಾಗಿ O(1).'],
        ['ಒಂದು ಸುತ್ತು ಅನೇಕ ಸುತ್ತುಗಳಿಗಿಂತ ಒಳ್ಳೆಯದು', 'ಗರಿಷ್ಠ ಕಂಡುಹಿಡಿಯುವುದು, ಎಣಿಸುವುದು, ಮೊತ್ತ ಮಾಡುವುದು — ಎಲ್ಲಕ್ಕೂ ಒಂದು ರೇಖೀಯ ಸುತ್ತು ಸಾಕು. ಒಂದು ಸ್ಕ್ಯಾನ್ ಒಳಗೆ ಇನ್ನೊಂದು ಸ್ಕ್ಯಾನ್ ಇದ್ದರೆ, ಓಟದ ಮೌಲ್ಯ ಅಥವಾ ಹ್ಯಾಶ್ ಮ್ಯಾಪ್ ಸಾಕೇ ಎಂದು ಯೋಚಿಸಿ.'],
      ],
      keyPoints: [
        'ಅರೇ ಅಂಶಗಳು ನಿರಂತರವಾಗಿರುವುದರಿಂದ ಇಂಡೆಕ್ಸಿಂಗ್ O(1).',
        'ಮಧ್ಯದಲ್ಲಿ ಸೇರಿಸುವುದು/ತೆಗೆಯುವುದು ಶಿಫ್ಟಿಂಗ್‌ನಿಂದ O(n).',
        'ಓಟದ ಸ್ಥಿತಿಯೊಂದಿಗೆ ಒಂದೇ ಸುತ್ತು ಸಾಮಾನ್ಯವಾಗಿ ಸೂಕ್ತ.',
      ],
      quiz: {
        q: 'ಒಂದು ಮಿಲಿಯನ್ ಅಂಶಗಳ ಅರೇನಲ್ಲಿ arr[500] ಓದುವ ಸಮಯ ಸಂಕೀರ್ಣತೆ?',
        options: ['O(1)', 'O(log n)', 'O(500)', 'O(n)'],
        answer: 0,
        explain: 'ಇಂಡೆಕ್ಸ್‌ನಿಂದ ವಿಳಾಸವನ್ನು ನೇರವಾಗಿ ಲೆಕ್ಕ ಹಾಕುವುದರಿಂದ ಅರೇ ಗಾತ್ರ ಏನೇ ಇರಲಿ ಸ್ಥಿರ ಸಮಯ.',
      },
    },
  },
  {
    world: 'array-kingdom',
    slug: 'strings-palindromes',
    order: 2,
    title: 'Strings & Palindromes',
    titleKn: 'ಸ್ಟ್ರಿಂಗ್ ಮತ್ತು ಪ್ಯಾಲಿಂಡ್ರೋಮ್',
    summary: 'Treat strings as character arrays and meet the two-pointer mirror.',
    summaryKn: 'ಸ್ಟ್ರಿಂಗ್‌ಗಳನ್ನು ಅಕ್ಷರಗಳ ಅರೇ ಎಂದು ನೋಡಿ ಮತ್ತು ಟೂ-ಪಾಯಿಂಟರ್ ಕನ್ನಡಿ ಪರಿಚಯ ಮಾಡಿಕೊಳ್ಳಿ.',
    minutes: 11,
    xpReward: 75,
    visual: 'string',
    complexity: { time: 'O(n)', space: 'O(1)' },
    code: {
      language: 'python',
      caption: 'Two pointers walk toward each other from both ends.',
      source: `def is_palindrome(s):
    i, j = 0, len(s) - 1
    while i < j:
        if s[i] != s[j]:
            return False
        i += 1
        j -= 1
    return True

print(is_palindrome("monster"))  # False
print(is_palindrome("racecar"))  # True`,
    },
    en: {
      hook: 'A string is just an array of characters wearing a costume. Once you see that, every array technique becomes a string technique.',
      sections: [
        ['Strings are indexed sequences', 'You can read s[i] in O(1), take a slice or loop over characters. In many languages strings are immutable, so building a result by repeated concatenation can quietly become O(n²); collect pieces in a list and join once.'],
        ['The palindrome mirror', 'A palindrome reads the same forward and backward. Put one pointer at the start and one at the end; if the characters ever differ, return False. Otherwise move both inward. It uses no extra string, only two indices.'],
        ['Clarify the alphabet first', 'Should spaces, punctuation and letter case matter? In interviews, ask before coding. A clean solution can skip non-alphanumeric characters with two pointers while keeping O(1) extra space.'],
      ],
      keyPoints: [
        'Strings support O(1) indexing and O(n) traversal.',
        'Repeated string concatenation can be O(n²); join a list instead.',
        'Two pointers check palindromes in O(n) time and O(1) space.',
      ],
      quiz: {
        q: 'What are the time and extra-space complexities of the two-pointer palindrome check?',
        options: ['O(n) time, O(n) space', 'O(n) time, O(1) space', 'O(log n) time, O(1) space', 'O(n²) time, O(1) space'],
        answer: 1,
        explain: 'Each character is compared at most once (O(n) time), and only two index variables are used (O(1) extra space).',
      },
    },
    kn: {
      hook: 'ಸ್ಟ್ರಿಂಗ್ ಎಂದರೆ ವೇಷ ಧರಿಸಿದ ಅಕ್ಷರಗಳ ಅರೇ ಅಷ್ಟೇ. ಅದನ್ನು ಗುರುತಿಸಿದರೆ ಎಲ್ಲಾ ಅರೇ ತಂತ್ರಗಳು ಸ್ಟ್ರಿಂಗ್‌ಗೂ ಅನ್ವಯವಾಗುತ್ತವೆ.',
      sections: [
        ['ಸ್ಟ್ರಿಂಗ್ ಇಂಡೆಕ್ಸ್ ಮಾಡಬಹುದಾದ ಅನುಕ್ರಮ', 's[i] ಅನ್ನು O(1) ನಲ್ಲಿ ಓದಬಹುದು, ಸ್ಲೈಸ್ ತೆಗೆದುಕೊಳ್ಳಬಹುದು, ಅಕ್ಷರಗಳ ಮೇಲೆ ಲೂಪ್ ಮಾಡಬಹುದು. ಅನೇಕ ಭಾಷೆಗಳಲ್ಲಿ ಸ್ಟ್ರಿಂಗ್ ಬದಲಾಗದ್ದು, ಪದೇ ಪದೇ ಸೇರಿಸಿದರೆ ಗುಪ್ತವಾಗಿ O(n²) ಆಗಬಹುದು; ತುಣುಕುಗಳನ್ನು ಪಟ್ಟಿಯಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ ಒಮ್ಮೆ join ಮಾಡಿ.'],
        ['ಪ್ಯಾಲಿಂಡ್ರೋಮ್ ಕನ್ನಡಿ', 'ಪ್ಯಾಲಿಂಡ್ರೋಮ್ ಮುಂದಕ್ಕೂ ಹಿಂದಕ್ಕೂ ಒಂದೇ ಓದುತ್ತದೆ. ಆರಂಭದಲ್ಲಿ ಒಂದು ಪಾಯಿಂಟರ್, ಕೊನೆಯಲ್ಲಿ ಇನ್ನೊಂದು ಇಡಿ; ಅಕ್ಷರಗಳು ಭಿನ್ನವಾದರೆ False. ಇಲ್ಲದಿದ್ದರೆ ಎರಡನ್ನೂ ಒಳಗೆ ಸರಿಸಿ. ಹೆಚ್ಚುವರಿ ಸ್ಟ್ರಿಂಗ್ ಬೇಡ, ಎರಡು ಇಂಡೆಕ್ಸ್ ಸಾಕು.'],
        ['ಮೊದಲು ಅಕ್ಷರಮಾಲೆ ಸ್ಪಷ್ಟಪಡಿಸಿ', 'ಸ್ಪೇಸ್, ವಿರಾಮಚಿಹ್ನೆ, ಅಕ್ಷರ ಗಾತ್ರ ಮುಖ್ಯವೇ? ಇಂಟರ್ವ್ಯೂನಲ್ಲಿ ಕೋಡ್ ಬರೆಯುವ ಮೊದಲು ಕೇಳಿ. ಅಕ್ಷರ-ಸಂಖ್ಯೆಯಲ್ಲದವನ್ನು ಬಿಟ್ಟುಕೊಂಡು ಹೋಗುವ ಟೂ-ಪಾಯಿಂಟರ್ ಪರಿಹಾರ O(1) ಸ್ಪೇಸ್ ನೀಡುತ್ತದೆ.'],
      ],
      keyPoints: [
        'ಸ್ಟ್ರಿಂಗ್‌ನಲ್ಲಿ O(1) ಇಂಡೆಕ್ಸಿಂಗ್ ಮತ್ತು O(n) ಟ್ರಾವರ್ಸಲ್.',
        'ಪದೇ ಪದೇ ಸೇರಿಸುವುದು O(n²) ಆಗಬಹುದು; ಪಟ್ಟಿಯನ್ನು join ಮಾಡಿ.',
        'ಟೂ-ಪಾಯಿಂಟರ್ ಪ್ಯಾಲಿಂಡ್ರೋಮ್ ಪರೀಕ್ಷೆ O(n) ಸಮಯ, O(1) ಸ್ಪೇಸ್.',
      ],
      quiz: {
        q: 'ಟೂ-ಪಾಯಿಂಟರ್ ಪ್ಯಾಲಿಂಡ್ರೋಮ್ ಪರೀಕ್ಷೆಯ ಸಮಯ ಮತ್ತು ಹೆಚ್ಚುವರಿ ಸ್ಪೇಸ್ ಸಂಕೀರ್ಣತೆ?',
        options: ['O(n) ಸಮಯ, O(n) ಸ್ಪೇಸ್', 'O(n) ಸಮಯ, O(1) ಸ್ಪೇಸ್', 'O(log n) ಸಮಯ, O(1) ಸ್ಪೇಸ್', 'O(n²) ಸಮಯ, O(1) ಸ್ಪೇಸ್'],
        answer: 1,
        explain: 'ಪ್ರತಿ ಅಕ್ಷರವನ್ನು ಹೆಚ್ಚೆಂದರೆ ಒಮ್ಮೆ ಹೋಲಿಸಲಾಗುತ್ತದೆ (O(n)); ಎರಡು ಇಂಡೆಕ್ಸ್ ಮಾತ್ರ ಬಳಕೆ (O(1)).',
      },
    },
  },
  {
    world: 'array-kingdom',
    slug: 'two-pointers-sliding-window',
    order: 3,
    title: 'Two Pointers & Sliding Window',
    titleKn: 'ಟೂ ಪಾಯಿಂಟರ್ ಮತ್ತು ಸ್ಲೈಡಿಂಗ್ ವಿಂಡೋ',
    summary: 'Replace nested loops with two moving boundaries.',
    summaryKn: 'ಒಳಗೊಳಗಿನ ಲೂಪ್‌ಗಳನ್ನು ಎರಡು ಚಲಿಸುವ ಗಡಿಗಳಿಂದ ಬದಲಾಯಿಸಿ.',
    minutes: 13,
    xpReward: 80,
    visual: 'pointer',
    complexity: { time: 'O(n)', space: 'O(1)' },
    code: {
      language: 'python',
      caption: 'The window slides in O(1) per step: subtract the leaver, add the newcomer.',
      source: `def max_sum_window(arr, k):
    window = sum(arr[:k])
    best = window
    for right in range(k, len(arr)):
        window += arr[right] - arr[right - k]
        best = max(best, window)
    return best

print(max_sum_window([2, 1, 5, 1, 3, 2], 3))  # 9`,
    },
    en: {
      hook: 'If a problem asks about a contiguous segment, stop recomputing from scratch. Move the boundaries and update only what changed.',
      sections: [
        ['Opposite-direction pointers', 'On a sorted array, put i at the start and j at the end. If arr[i] + arr[j] is too small, increase i; if too large, decrease j. Each step moves one pointer inward, so the whole scan is O(n) instead of O(n²).'],
        ['Same-direction sliding window', 'For a fixed-size window of length k, compute the first window sum once. Then slide: subtract the element leaving on the left, add the element entering on the right. Each slide is O(1), so all windows take O(n).'],
        ['Variable-size windows', 'When the window size is not fixed, expand right and shrink left while the window violates a condition. Each element enters and leaves at most once, so the total work stays O(n).'],
      ],
      keyPoints: [
        'Sorted pair-sum can be solved with pointers moving inward in O(n).',
        'Fixed-size window sums update in O(1) per slide.',
        'Each pointer moves only forward, so total work is linear.',
      ],
      quiz: {
        q: 'Why is the sliding-window sum of every window of size k O(n) rather than O(n·k)?',
        options: ['Because it sorts the array first', 'Because each slide updates the sum in O(1)', 'Because k is always 1', 'Because it uses binary search'],
        answer: 1,
        explain: 'After summing the first window, each slide subtracts one element and adds one element, so all n−k+1 windows take O(n) total.',
      },
    },
    kn: {
      hook: 'ಸಮಸ್ಯೆ ನಿರಂತರ ಭಾಗದ ಬಗ್ಗೆ ಕೇಳಿದರೆ, ಪ್ರತಿ ಬಾರಿ ಮೊದಲಿನಿಂದ ಲೆಕ್ಕ ಮಾಡಬೇಡಿ. ಗಡಿಗಳನ್ನು ಸರಿಸಿ, ಬದಲಾದದ್ದನ್ನು ಮಾತ್ರ ಸರಿಪಡಿಸಿ.',
      sections: [
        ['ವಿರುದ್ಧ ದಿಕ್ಕಿನ ಪಾಯಿಂಟರ್‌ಗಳು', 'ಸಾರ್ಟ್ ಆದ ಅರೇನಲ್ಲಿ i ಆರಂಭದಲ್ಲಿ, j ಕೊನೆಯಲ್ಲಿ ಇಡಿ. arr[i] + arr[j] ಸಣ್ಣದಾದರೆ i ಹೆಚ್ಚಿಸಿ; ದೊಡ್ಡದಾದರೆ j ಕಡಿಮೆ ಮಾಡಿ. ಪ್ರತಿ ಹೆಜ್ಜೆಗೆ ಒಂದು ಪಾಯಿಂಟರ್ ಒಳಗೆ ಸರಿಯುತ್ತದೆ — ಒಟ್ಟು O(n), O(n²) ಅಲ್ಲ.'],
        ['ಅದೇ ದಿಕ್ಕಿನ ಸ್ಲೈಡಿಂಗ್ ವಿಂಡೋ', 'ನಿಶ್ಚಿತ ಗಾತ್ರ k ವಿಂಡೋಗೆ ಮೊದಲ ವಿಂಡೋದ ಮೊತ್ತವನ್ನು ಒಮ್ಮೆ ಲೆಕ್ಕ ಮಾಡಿ. ನಂತರ ಸ್ಲೈಡ್: ಎಡದಿಂದ ಹೊರಟ ಅಂಶ ಕಳೆಯಿರಿ, ಬಲದಿಂದ ಬಂದ ಅಂಶ ಸೇರಿಸಿ. ಪ್ರತಿ ಸ್ಲೈಡ್ O(1) — ಒಟ್ಟು O(n).'],
        ['ಬದಲಾಗುವ ಗಾತ್ರದ ವಿಂಡೋ', 'ಗಾತ್ರ ನಿಶ್ಚಿತವಲ್ಲದಿದ್ದರೆ, ಬಲವನ್ನು ವಿಸ್ತರಿಸಿ ಮತ್ತು ಷರತ್ತು ಮುರಿದಾಗ ಎಡವನ್ನು ಕುಗ್ಗಿಸಿ. ಪ್ರತಿ ಅಂಶ ಹೆಚ್ಚೆಂದರೆ ಒಮ್ಮೆ ಪ್ರವೇಶಿಸಿ ಒಮ್ಮೆ ನಿರ್ಗಮಿಸುತ್ತದೆ — ಒಟ್ಟು O(n).'],
      ],
      keyPoints: [
        'ಸಾರ್ಟ್ ಆದ ಜೋಡಿ-ಮೊತ್ತವನ್ನು ಒಳಗೆ ಸರಿಯುವ ಪಾಯಿಂಟರ್‌ಗಳಿಂದ O(n).',
        'ನಿಶ್ಚಿತ ವಿಂಡೋ ಮೊತ್ತ ಪ್ರತಿ ಸ್ಲೈಡ್‌ಗೆ O(1) ನಲ್ಲಿ ಬದಲಾಗುತ್ತದೆ.',
        'ಪ್ರತಿ ಪಾಯಿಂಟರ್ ಮುಂದಕ್ಕೆ ಮಾತ್ರ ಚಲಿಸುವುದರಿಂದ ಒಟ್ಟು ಕೆಲಸ ರೇಖೀಯ.',
      ],
      quiz: {
        q: 'ಗಾತ್ರ k ಇರುವ ಎಲ್ಲಾ ವಿಂಡೋಗಳ ಮೊತ್ತ O(n·k) ಅಲ್ಲದೆ O(n) ಏಕೆ?',
        options: ['ಮೊದಲು ಅರೇ ಸಾರ್ಟ್ ಮಾಡುವುದರಿಂದ', 'ಪ್ರತಿ ಸ್ಲೈಡ್ ಮೊತ್ತವನ್ನು O(1) ನಲ್ಲಿ ಬದಲಿಸುವುದರಿಂದ', 'k ಯಾವಾಗಲೂ 1 ಆಗಿರುವುದರಿಂದ', 'ಬೈನರಿ ಸರ್ಚ್ ಬಳಸುವುದರಿಂದ'],
        answer: 1,
        explain: 'ಮೊದಲ ವಿಂಡೋ ಮೊತ್ತದ ನಂತರ, ಪ್ರತಿ ಸ್ಲೈಡ್ ಒಂದು ಅಂಶ ಕಳೆದು ಒಂದು ಸೇರಿಸುತ್ತದೆ; ಹೀಗಾಗಿ ಒಟ್ಟು O(n).',
      },
    },
  },

  // ───────────────────────── 4. SORTING DESERT ─────────────────────────
  {
    world: 'sorting-desert',
    slug: 'binary-search-basics',
    order: 1,
    title: 'Binary Search: Halve the World',
    titleKn: 'ಬೈನರಿ ಸರ್ಚ್: ಜಗತ್ತನ್ನು ಅರ್ಧಕ್ಕಿಳಿಸಿ',
    summary: 'Find a target in a sorted array in logarithmic time.',
    summaryKn: 'ಸಾರ್ಟ್ ಆದ ಅರೇನಲ್ಲಿ ಗುರಿಯನ್ನು ಲಾಗರಿದಮಿಕ್ ಸಮಯದಲ್ಲಿ ಹುಡುಕಿ.',
    minutes: 11,
    xpReward: 75,
    visual: 'binarysearch',
    complexity: { time: 'O(log n)', space: 'O(1)' },
    code: {
      language: 'python',
      caption: 'Invariant: the answer, if it exists, is always inside [lo, hi].',
      source: `def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            lo = mid + 1      # answer is to the right
        else:
            hi = mid - 1      # answer is to the left
    return -1

print(binary_search([1, 3, 5, 7, 9, 11], 7))  # 3`,
    },
    en: {
      hook: 'Guessing a number from 1 to 100 takes at most seven yes/no questions if you always guess the middle. That is binary search.',
      sections: [
        ['Sorted is the price of admission', 'Binary search only works when the data is ordered by the same key you search on. If the array is not sorted, either sort it first (O(n log n)) or use a linear scan (O(n)) — know which is cheaper for your use case.'],
        ['Maintain a clear invariant', 'At every moment the answer lies within [lo, hi]. Compare the middle element, then discard the half that cannot contain the target. When lo > hi, the interval is empty and the target is absent.'],
        ['Avoid off-by-one and overflow bugs', 'Use `lo + (hi - lo) // 2` rather than `(lo + hi) // 2` in fixed-width languages. Decide whether your interval is inclusive [lo, hi] or half-open [lo, hi) and keep it consistent through every update.'],
      ],
      keyPoints: [
        'Binary search requires sorted (or monotonic) data.',
        'Each step halves the search interval: O(log n).',
        'Keep the inclusive/half-open interval convention consistent.',
      ],
      quiz: {
        q: 'Which condition must hold before you can use binary search on an array?',
        options: ['The array must contain unique values', 'The array must be sorted by the search key', 'The array length must be a power of two', 'The array must contain only positive numbers'],
        answer: 1,
        explain: 'Binary search decides which half to discard based on order, so the array must be sorted by the key being searched.',
      },
    },
    kn: {
      hook: '1 ರಿಂದ 100 ರವರೆಗಿನ ಸಂಖ್ಯೆಯನ್ನು ಯಾವಾಗಲೂ ಮಧ್ಯದ ಸಂಖ್ಯೆಯನ್ನು ಕೇಳುತ್ತಾ ಹುಡುಕಿದರೆ ಹೆಚ್ಚೆಂದರೆ ಏಳು ಪ್ರಶ್ನೆ ಸಾಕು. ಅದೇ ಬೈನರಿ ಸರ್ಚ್.',
      sections: [
        ['ಸಾರ್ಟ್ ಆಗಿರುವುದೇ ಪ್ರವೇಶ ಶುಲ್ಕ', 'ನೀವು ಹುಡುಕುವ ಕೀಲಿಯ ಅದೇ ಕ್ರಮದಲ್ಲಿ ಡೇಟಾ ಜೋಡಣೆಯಾಗಿದ್ದರೆ ಮಾತ್ರ ಬೈನರಿ ಸರ್ಚ್ ಕೆಲಸ ಮಾಡುತ್ತದೆ. ಇಲ್ಲದಿದ್ದರೆ ಮೊದಲು ಸಾರ್ಟ್ ಮಾಡಿ (O(n log n)) ಅಥವಾ ರೇಖೀಯ ಸ್ಕ್ಯಾನ್ (O(n)) ಮಾಡಿ.'],
        ['ಸ್ಪಷ್ಟ ಇನ್‌ವೇರಿಯಂಟ್ ಇಟ್ಟುಕೊಳ್ಳಿ', 'ಯಾವ ಕ್ಷಣವೂ ಉತ್ತರ [lo, hi] ಒಳಗೆ ಇರುತ್ತದೆ. ಮಧ್ಯದ ಅಂಶವನ್ನು ಹೋಲಿಸಿ, ಗುರಿ ಇರಲಾರದ ಅರ್ಧವನ್ನು ತ್ಯಜಿಸಿ. lo > hi ಆದಾಗ ವ್ಯಾಪ್ತಿ ಖಾಲಿ — ಗುರಿ ಇಲ್ಲ.'],
        ['ಆಫ್-ಬೈ-ವನ್ ಮತ್ತು ಓವರ್‌ಫ್ಲೋ ತಪ್ಪಿಸಿ', '`(lo + hi) // 2` ಬದಲು `lo + (hi - lo) // 2` ಬಳಸಿ. ನಿಮ್ಮ ವ್ಯಾಪ್ತಿ [lo, hi] ಒಳಗೊಂಡದ್ದೋ [lo, hi) ಅರ್ಧ-ತೆರೆದದ್ದೋ ಎಂದು ನಿರ್ಧರಿಸಿ ಮತ್ತು ಪ್ರತಿ ಅಪ್‌ಡೇಟ್‌ನಲ್ಲಿ ಅದೇ ಸಂಪ್ರದಾಯ ಇಟ್ಟುಕೊಳ್ಳಿ.'],
      ],
      keyPoints: [
        'ಬೈನರಿ ಸರ್ಚ್‌ಗೆ ಸಾರ್ಟ್ ಆದ (ಅಥವಾ ಮೊನೊಟೋನಿಕ್) ಡೇಟಾ ಬೇಕು.',
        'ಪ್ರತಿ ಹೆಜ್ಜೆ ಹುಡುಕಾಟದ ವ್ಯಾಪ್ತಿಯನ್ನು ಅರ್ಧಕ್ಕಿಳಿಸುತ್ತದೆ: O(log n).',
        'ಇಂಟರ್ವಲ್ ಸಂಪ್ರದಾಯವನ್ನು ಸ್ಥಿರವಾಗಿ ಇಟ್ಟುಕೊಳ್ಳಿ.',
      ],
      quiz: {
        q: 'ಅರೇನಲ್ಲಿ ಬೈನರಿ ಸರ್ಚ್ ಬಳಸಲು ಯಾವ ಷರತ್ತು ಇರಬೇಕು?',
        options: ['ಅರೇನಲ್ಲಿ ಅನನ್ಯ ಮೌಲ್ಯಗಳಿರಬೇಕು', 'ಹುಡುಕುವ ಕೀಲಿಯ ಪ್ರಕಾರ ಅರೇ ಸಾರ್ಟ್ ಆಗಿರಬೇಕು', 'ಅರೇಯ ಉದ್ದ ಎರಡರ ಘಾತವಾಗಿರಬೇಕು', 'ಅರೇನಲ್ಲಿ ಧನಾತ್ಮಕ ಸಂಖ್ಯೆಗಳು ಮಾತ್ರ ಇರಬೇಕು'],
        answer: 1,
        explain: 'ಯಾವ ಅರ್ಧವನ್ನು ತ್ಯಜಿಸಬೇಕು ಎಂದು ನಿರ್ಧರಿಸಲು ಕ್ರಮ ಬೇಕು; ಆದ್ದರಿಂದ ಹುಡುಕುವ ಕೀಲಿಯ ಪ್ರಕಾರ ಅರೇ ಸಾರ್ಟ್ ಆಗಿರಬೇಕು.',
      },
    },
  },
  {
    world: 'sorting-desert',
    slug: 'sorting-algorithms',
    order: 2,
    title: 'Sorting: From Bubble to Merge',
    titleKn: 'ಸಾರ್ಟಿಂಗ್: ಬಬಲ್‌ನಿಂದ ಮರ್ಜ್‌ವರೆಗೆ',
    summary: 'Compare quadratic sorts with divide-and-conquer merge sort.',
    summaryKn: 'ಕ್ವಾಡ್ರಾಟಿಕ್ ಸಾರ್ಟ್‌ಗಳನ್ನು ಡಿವೈಡ್-ಅಂಡ್-ಕಾಂಕರ್ ಮರ್ಜ್ ಸಾರ್ಟ್‌ನೊಂದಿಗೆ ಹೋಲಿಸಿ.',
    minutes: 14,
    xpReward: 85,
    visual: 'sort',
    complexity: { time: 'Merge sort O(n log n) worst case', space: 'O(n)' },
    code: {
      language: 'python',
      caption: 'Merge two sorted halves in linear time.',
      source: `def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]

print(merge_sort([5, 2, 9, 1, 5, 6]))  # [1, 2, 5, 5, 6, 9]`,
    },
    en: {
      hook: 'Sorting is the first place where a smarter idea beats raw effort by an order of magnitude.',
      sections: [
        ['Quadratic sorts are simple but slow', 'Bubble sort swaps adjacent out-of-order pairs; selection sort repeatedly picks the minimum; insertion sort shifts elements into a growing sorted prefix. All are O(n²) on average, though insertion sort is excellent on nearly sorted data.'],
        ['Divide, sort, merge', 'Merge sort splits the array in half, recursively sorts each half, then merges two sorted lists in linear time. The recursion has log n levels and each level does O(n) work, giving O(n log n) in every case. It is stable and predictable.'],
        ['Quick sort and the real world', 'Quick sort partitions around a pivot and recurses on the parts. Average O(n log n), worst case O(n²) when pivots are bad — random or median pivots fix this in practice. It sorts in place, which is why standard libraries often use a hybrid of quick sort, heap sort and insertion sort.'],
      ],
      keyPoints: [
        'Bubble, selection and insertion sort are O(n²).',
        'Merge sort is O(n log n) always, stable, and uses O(n) extra space.',
        'Quick sort is O(n log n) average, O(n²) worst, and in-place.',
      ],
      quiz: {
        q: 'What is the worst-case time complexity of Quick Sort?',
        options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
        answer: 2,
        explain: 'If every pivot is the smallest or largest element, partitions are maximally unbalanced and the recursion takes O(n²).',
      },
    },
    kn: {
      hook: 'ಸಾರ್ಟಿಂಗ್ ಎಂದರೆ ಸಾಮಾನ್ಯ ಶ್ರಮಕ್ಕಿಂತ ಚತುರ ಆಲೋಚನೆ ಎಷ್ಟು ದೊಡ್ಡ ವ್ಯತ್ಯಾಸ ತರುತ್ತದೆ ಎಂಬುದನ್ನು ಮೊದಲು ತೋರಿಸುವ ಜಾಗ.',
      sections: [
        ['ಕ್ವಾಡ್ರಾಟಿಕ್ ಸಾರ್ಟ್ ಸರಳ ಆದರೆ ನಿಧಾನ', 'ಬಬಲ್ ಸಾರ್ಟ್ ಪಕ್ಕದ ತಪ್ಪು ಜೋಡಿಗಳನ್ನು ಬದಲಿಸುತ್ತದೆ; ಸೆಲೆಕ್ಷನ್ ಸಾರ್ಟ್ ಕನಿಷ್ಠವನ್ನು ಆರಿಸುತ್ತದೆ; ಇನ್ಸರ್ಟಿಯನ್ ಸಾರ್ಟ್ ಸಾರ್ಟ್ ಆದ ಭಾಗಕ್ಕೆ ಸೇರಿಸುತ್ತದೆ. ಎಲ್ಲವೂ ಸರಾಸರಿ O(n²), ಆದರೆ ಬಹುತೇಕ ಸಾರ್ಟ್ ಆದ ಡೇಟಾದಲ್ಲಿ ಇನ್ಸರ್ಟಿಯನ್ ಉತ್ತಮ.'],
        ['ಭಾಗಿಸಿ, ಸಾರ್ಟ್ ಮಾಡಿ, ಮರ್ಜ್ ಮಾಡಿ', 'ಮರ್ಜ್ ಸಾರ್ಟ್ ಅರೇವನ್ನು ಅರ್ಧಕ್ಕೆ ಒಡೆದು, ಪ್ರತಿ ಅರ್ಧವನ್ನು ರಿಕರ್ಸಿವ್ ಆಗಿ ಸಾರ್ಟ್ ಮಾಡಿ, ನಂತರ ಎರಡು ಸಾರ್ಟ್ ಪಟ್ಟಿಗಳನ್ನು ರೇಖೀಯ ಸಮಯದಲ್ಲಿ ಮರ್ಜ್ ಮಾಡುತ್ತದೆ. log n ಹಂತಗಳು, ಪ್ರತಿ ಹಂತ O(n) → O(n log n). ಸ್ಥಿರ ಮತ್ತು ಊಹಿಸಬಹುದಾದದ್ದು.'],
        ['ಕ್ವಿಕ್ ಸಾರ್ಟ್ ಮತ್ತು ವಾಸ್ತವ ಜಗತ್ತು', 'ಕ್ವಿಕ್ ಸಾರ್ಟ್ ಪಿವಟ್ ಸುತ್ತ ಭಾಗಿಸಿ ರಿಕರ್ಸ್ ಮಾಡುತ್ತದೆ. ಸರಾಸರಿ O(n log n), ಕೆಟ್ಟ ಪಿವಟ್‌ಗಳಿಂದ O(n²) — ಯಾದೃಚ್ಛಿಕ ಅಥವಾ ಮಧ್ಯಮ ಪಿವಟ್ ಇದನ್ನು ತಪ್ಪಿಸುತ್ತದೆ. ಜಾಗದಲ್ಲೇ ಸಾರ್ಟ್ ಮಾಡುವುದರಿಂದ ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಲೈಬ್ರರಿಗಳು ಇದನ್ನು ಬಳಸುತ್ತವೆ.'],
      ],
      keyPoints: [
        'ಬಬಲ್, ಸೆಲೆಕ್ಷನ್, ಇನ್ಸರ್ಟಿಯನ್ ಸಾರ್ಟ್ O(n²).',
        'ಮರ್ಜ್ ಸಾರ್ಟ್ ಯಾವಾಗಲೂ O(n log n), ಸ್ಥಿರ, O(n) ಹೆಚ್ಚುವರಿ ಸ್ಪೇಸ್.',
        'ಕ್ವಿಕ್ ಸಾರ್ಟ್ ಸರಾಸರಿ O(n log n), ಕೆಟ್ಟದ್ದು O(n²), ಜಾಗದಲ್ಲೇ.',
      ],
      quiz: {
        q: 'ಕ್ವಿಕ್ ಸಾರ್ಟ್‌ನ ಕೆಟ್ಟ ಪ್ರಕರಣದ ಸಮಯ ಸಂಕೀರ್ಣತೆ?',
        options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
        answer: 2,
        explain: 'ಪ್ರತಿ ಪಿವಟ್ ಕನಿಷ್ಠ ಅಥವಾ ಗರಿಷ್ಠವಾದರೆ ಭಾಗಗಳು ಅಸಮತೋಲಿತವಾಗಿ ರಿಕರ್ಶನ್ O(n²) ಆಗುತ್ತದೆ.',
      },
    },
  },
  {
    world: 'sorting-desert',
    slug: 'binary-search-on-answers',
    order: 3,
    title: 'Binary Search on Answers',
    titleKn: 'ಉತ್ತರದ ಮೇಲೆ ಬೈನರಿ ಸರ್ಚ್',
    summary: 'Search a monotonic predicate instead of an array.',
    summaryKn: 'ಅರೇ ಬದಲು ಮೊನೊಟೋನಿಕ್ ಷರತ್ತನ್ನು ಹುಡುಕಿ.',
    minutes: 14,
    xpReward: 90,
    visual: 'binarysearch',
    complexity: { time: 'O(n log m)', space: 'O(1)' },
    code: {
      language: 'python',
      caption: 'Koko eats bananas: find the smallest speed that finishes in time.',
      source: `def min_eating_speed(piles, h):
    def hours_needed(k):
        return sum((p + k - 1) // k for p in piles)

    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if hours_needed(mid) <= h:
            hi = mid          # mid works; try slower
        else:
            lo = mid + 1      # mid too slow
    return lo

print(min_eating_speed([3, 6, 7, 11], 8))  # 4`,
    },
    en: {
      hook: 'Sometimes the answer is a number, not an index. If "can we do it with X?" flips from no to yes exactly once, you can binary search X.',
      sections: [
        ['Build a monotonic predicate', 'Define `feasible(x)` = can we finish using x? For Koko, if speed k works, every speed above k also works. That creates a sorted sequence of False…False, True…True, and we want the first True.'],
        ['Search the value range', 'Set lo to the smallest possible answer and hi to the largest. Test the midpoint. If feasible(mid), record it and search left; otherwise search right. The answer space shrinks by half each step: O(log range) checks.'],
        ['Cost of each check matters', 'Each feasibility check usually scans the input in O(n), giving O(n log m) overall where m is the answer range. State both parts in your complexity analysis — interviewers listen for it.'],
      ],
      keyPoints: [
        'Binary search on answers needs a monotonic feasibility predicate.',
        'Find the first value where feasible(x) becomes true.',
        'Total time is O(n log m): n per check, log m checks.',
      ],
      quiz: {
        q: 'What property must the predicate feasible(x) have for binary search on answers to work?',
        options: ['It must be O(1)', 'It must be monotonic: once true, it stays true for larger x', 'It must return an integer', 'It must be true for all x'],
        answer: 1,
        explain: 'Binary search needs the search space to be ordered so it can discard half. A predicate that flips once from false to true gives that order.',
      },
    },
    kn: {
      hook: 'ಕೆಲವೊಮ್ಮೆ ಉತ್ತರ ಒಂದು ಇಂಡೆಕ್ಸ್ ಅಲ್ಲ, ಒಂದು ಸಂಖ್ಯೆ. "X ನಿಂದ ಸಾಧ್ಯವೇ?" ಎಂಬ ಉತ್ತರ ಒಂದೇ ಬಾರಿ ಇಲ್ಲದಿಂದ ಹೌದಾಗಿ ಬದಲಾದರೆ, X ಮೇಲೆ ಬೈನರಿ ಸರ್ಚ್ ಮಾಡಬಹುದು.',
      sections: [
        ['ಮೊನೊಟೋನಿಕ್ ಷರತ್ತು ಕಟ್ಟಿ', '`feasible(x)` = x ಬಳಸಿ ಮುಗಿಸಬಹುದೇ? ಕೋಕೋಗೆ ವೇಗ k ಸಾಧ್ಯವಾದರೆ, k ಗಿಂತ ಹೆಚ್ಚಿನ ಎಲ್ಲಾ ವೇಗಗಳೂ ಸಾಧ್ಯ. ಹೀಗೆ False…False, True…True ಕ್ರಮ ಉಂಟಾಗುತ್ತದೆ; ನಮಗೆ ಮೊದಲ True ಬೇಕು.'],
        ['ಮೌಲ್ಯ ವ್ಯಾಪ್ತಿಯಲ್ಲಿ ಹುಡುಕಿ', 'lo ಚಿಕ್ಕ ಸಂಭಾವ್ಯ ಉತ್ತರ, hi ದೊಡ್ಡದು. ಮಧ್ಯ ಪರೀಕ್ಷಿಸಿ. feasible(mid) ಸರಿಯಾದರೆ ಉತ್ತರ ದಾಖಲಿಸಿ ಎಡಕ್ಕೆ ಹುಡುಕಿ; ಇಲ್ಲದಿದ್ದರೆ ಬಲಕ್ಕೆ. ಪ್ರತಿ ಹೆಜ್ಜೆ ಅರ್ಧಕ್ಕಿಳಿಕೆ: O(log range) ಪರೀಕ್ಷೆಗಳು.'],
        ['ಪ್ರತಿ ಪರೀಕ್ಷೆಯ ವೆಚ್ಚ ಮುಖ್ಯ', 'ಪ್ರತಿ feasibility ಪರೀಕ್ಷೆ ಸಾಮಾನ್ಯವಾಗಿ O(n) ಸ್ಕ್ಯಾನ್ → ಒಟ್ಟು O(n log m). ಸಂದರ್ಶನದಲ್ಲಿ ಎರಡೂ ಭಾಗಗಳನ್ನು ಹೇಳಿ.'],
      ],
      keyPoints: [
        'ಉತ್ತರದ ಮೇಲೆ ಬೈನರಿ ಸರ್ಚ್‌ಗೆ ಮೊನೊಟೋನಿಕ್ feasibility ಷರತ್ತು ಬೇಕು.',
        'feasible(x) ಮೊದಲ ಬಾರಿ ನಿಜವಾಗುವ ಮೌಲ್ಯವನ್ನು ಹುಡುಕಿ.',
        'ಒಟ್ಟು ಸಮಯ O(n log m): ಪ್ರತಿ ಪರೀಕ್ಷೆ n, ಒಟ್ಟು log m ಪರೀಕ್ಷೆ.',
      ],
      quiz: {
        q: 'ಉತ್ತರದ ಮೇಲೆ ಬೈನರಿ ಸರ್ಚ್ ಕೆಲಸ ಮಾಡಲು feasible(x) ಯಾವ ಗುಣ ಹೊಂದಿರಬೇಕು?',
        options: ['ಅದು O(1) ಆಗಿರಬೇಕು', 'ಅದು ಮೊನೊಟೋನಿಕ್ ಆಗಿರಬೇಕು: ಒಮ್ಮೆ ನಿಜವಾದರೆ ದೊಡ್ಡ x ಗೂ ನಿಜ', 'ಅದು ಪೂರ್ಣಾಂಕ return ಮಾಡಬೇಕು', 'ಎಲ್ಲಾ x ಗೂ ನಿಜವಾಗಿರಬೇಕು'],
        answer: 1,
        explain: 'ಅರ್ಧವನ್ನು ತ್ಯಜಿಸಲು ಹುಡುಕಾಟದ ಜಾಗ ಕ್ರಮಬದ್ಧವಾಗಿರಬೇಕು. ಒಮ್ಮೆ false ನಿಂದ true ಆಗಿ ಬದಲಾಗುವ ಷರತ್ತು ಆ ಕ್ರಮ ಕೊಡುತ್ತದೆ.',
      },
    },
  },

  // ───────────────────────── 5. RECURSION REALM ─────────────────────────
  {
    world: 'recursion-realm',
    slug: 'recursion-call-stack',
    order: 1,
    title: 'Recursion: Trust the Call Stack',
    titleKn: 'ರಿಕರ್ಶನ್: ಕಾಲ್ ಸ್ಟಾಕ್ ಮೇಲೆ ನಂಬಿಕೆ',
    summary: 'Solve a problem by trusting a smaller version of itself.',
    summaryKn: 'ಸಮಸ್ಯೆಯ ಚಿಕ್ಕ ಆವೃತ್ತಿಯನ್ನು ನಂಬುವ ಮೂಲಕ ಪರಿಹರಿಸಿ.',
    minutes: 12,
    xpReward: 80,
    visual: 'recursion',
    complexity: { time: 'O(n)', space: 'O(n) stack' },
    code: {
      language: 'python',
      caption: 'Base case stops; recursive case shrinks the input.',
      source: `def factorial(n):
    if n <= 1:            # base case
        return 1
    return n * factorial(n - 1)   # trust the smaller call

def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)  # exponential without memo!

print(factorial(5))  # 120`,
    },
    en: {
      hook: 'Recursion feels like magic until you see the stack. Each call is a promise: "solve a smaller piece, and I will combine the results."',
      sections: [
        ['Two parts, every time', 'A recursive function needs a base case that returns immediately, and a recursive case that moves strictly closer to the base case. If the input does not shrink, the call stack overflows.'],
        ['Trace the call stack', 'For factorial(3), Python pauses at 3 * factorial(2), which pauses at 2 * factorial(1), which returns 1. The results unwind: 2 × 1 = 2, then 3 × 2 = 6. Draw this tree when you get stuck.'],
        ['Recursion is not free', 'Every pending call uses a stack frame. Naive Fibonacci recomputes the same subproblems exponentially many times. Recursion is elegant; memoization or an iterative loop is often what makes it fast.'],
      ],
      keyPoints: [
        'Every recursive function needs a base case and progress toward it.',
        'The call stack stores pending calls; depth n costs O(n) space.',
        'Naive recursive Fibonacci is O(2ⁿ) without memoization.',
      ],
      quiz: {
        q: 'What happens if a recursive function has no base case?',
        options: ['It returns 0', 'The compiler adds one', 'It recurses until the call stack overflows', 'It becomes iterative automatically'],
        answer: 2,
        explain: 'Without a base case there is nothing to stop the recursive calls, so the call stack keeps growing until it overflows.',
      },
    },
    kn: {
      hook: 'ಸ್ಟಾಕ್ ಕಾಣುವವರೆಗೆ ರಿಕರ್ಶನ್ ಮಾಯೆಯಂತೆ ಕಾಣುತ್ತದೆ. ಪ್ರತಿ ಕಾಲ್ ಒಂದು ಭರವಸೆ: "ಚಿಕ್ಕ ತುಣುಕನ್ನು ಪರಿಹರಿಸು, ನಾನು ಫಲಿತಾಂಶ ಸೇರಿಸುತ್ತೇನೆ."',
      sections: [
        ['ಪ್ರತಿ ಬಾರಿ ಎರಡು ಭಾಗ', 'ರಿಕರ್ಸಿವ್ ಫಂಕ್ಷನ್‌ಗೆ ತಕ್ಷಣ return ಮಾಡುವ ಬೇಸ್ ಕೇಸ್ ಮತ್ತು ಬೇಸ್ ಕೇಸ್‌ಗೆ ಕಡ್ಡಾಯವಾಗಿ ಹತ್ತಿರವಾಗುವ ರಿಕರ್ಸಿವ್ ಕೇಸ್ ಬೇಕು. ಇನ್‌ಪುಟ್ ಕುಗ್ಗದಿದ್ದರೆ ಸ್ಟಾಕ್ ಓವರ್‌ಫ್ಲೋ.'],
        ['ಕಾಲ್ ಸ್ಟಾಕ್ ಟ್ರೇಸ್ ಮಾಡಿ', 'factorial(3) ಗೆ Python `3 * factorial(2)` ನಲ್ಲಿ ನಿಲ್ಲುತ್ತದೆ; ಅದು `2 * factorial(1)` ನಲ್ಲಿ ನಿಲ್ಲುತ್ತದೆ; factorial(1) → 1. ನಂತರ ಫಲಿತಾಂಶ ಮೇಲಕ್ಕೆ ಬರುತ್ತದೆ: 2 × 1 = 2, ನಂತರ 3 × 2 = 6. ಸಿಕ್ಕಿಹಾಕಿಕೊಂಡಾಗ ಈ ಮರ ಬಿಡಿಸಿ.'],
        ['ರಿಕರ್ಶನ್ ಉಚಿತವಲ್ಲ', 'ಪ್ರತಿ ಕಾಯುತ್ತಿರುವ ಕಾಲ್ ಸ್ಟಾಕ್ ಫ್ರೇಮ್ ಬಳಸುತ್ತದೆ. ಸಾಮಾನ್ಯ ಫಿಬೊನಾಚಿ ಅದೇ ಉಪಸಮಸ್ಯೆಗಳನ್ನು ಎಕ್ಸ್‌ಪೊನೆನ್ಶಿಯಲ್ ಬಾರಿ ಮರುಲೆಕ್ಕ ಮಾಡುತ್ತದೆ. ರಿಕರ್ಶನ್ ಸುಂದರ; ವೇಗಕ್ಕೆ ಮೆಮೊೈಜೇಶನ್ ಅಥವಾ ಲೂಪ್ ಬೇಕು.'],
      ],
      keyPoints: [
        'ಪ್ರತಿ ರಿಕರ್ಸಿವ್ ಫಂಕ್ಷನ್‌ಗೆ ಬೇಸ್ ಕೇಸ್ ಮತ್ತು ಅದರ ಕಡೆಗೆ ಪ್ರಗತಿ ಬೇಕು.',
        'ಕಾಲ್ ಸ್ಟಾಕ್ ಕಾಯುತ್ತಿರುವ ಕಾಲ್‌ಗಳನ್ನು ಇಡುತ್ತದೆ; ಆಳ n ಗೆ O(n) ಸ್ಪೇಸ್.',
        'ಮೆಮೊ ಇಲ್ಲದ ಸಾಮಾನ್ಯ ರಿಕರ್ಸಿವ್ ಫಿಬೊನಾಚಿ O(2ⁿ).',
      ],
      quiz: {
        q: 'ರಿಕರ್ಸಿವ್ ಫಂಕ್ಷನ್‌ಗೆ ಬೇಸ್ ಕೇಸ್ ಇಲ್ಲದಿದ್ದರೆ ಏನಾಗುತ್ತದೆ?',
        options: ['ಅದು 0 return ಮಾಡುತ್ತದೆ', 'ಕಂಪೈಲರ್ ಒಂದನ್ನು ಸೇರಿಸುತ್ತದೆ', 'ಕಾಲ್ ಸ್ಟಾಕ್ ಓವರ್‌ಫ್ಲೋ ಆಗುವವರೆಗೆ ರಿಕರ್ಶನ್ ಮುಂದುವರಿಯುತ್ತದೆ', 'ಅದು ತಾನಾಗಿ ಲೂಪ್ ಆಗುತ್ತದೆ'],
        answer: 2,
        explain: 'ಬೇಸ್ ಕೇಸ್ ಇಲ್ಲದಿದ್ದರೆ ರಿಕರ್ಸಿವ್ ಕಾಲ್‌ಗಳನ್ನು ನಿಲ್ಲಿಸುವುದು ಯಾವುದೂ ಇಲ್ಲ; ಸ್ಟಾಕ್ ಬೆಳೆಯುತ್ತಾ ಓವರ್‌ಫ್ಲೋ ಆಗುತ್ತದೆ.',
      },
    },
  },
  {
    world: 'recursion-realm',
    slug: 'subsets-permutations',
    order: 2,
    title: 'Subsets & Permutations',
    titleKn: 'ಸಬ್‌ಸೆಟ್ ಮತ್ತು ಪರ್ಮ್ಯುಟೇಶನ್',
    summary: 'Model choices as a decision tree: include, exclude, swap.',
    summaryKn: 'ಆಯ್ಕೆಗಳನ್ನು ನಿರ್ಧಾರದ ಮರವಾಗಿ ನೋಡಿ: ಸೇರಿಸು, ಬಿಡು, ಬದಲಿಸು.',
    minutes: 14,
    xpReward: 90,
    visual: 'recursion',
    complexity: { time: 'O(n · 2ⁿ) for subsets', space: 'O(n) recursion depth' },
    code: {
      language: 'python',
      caption: 'Include/exclude explores every subset exactly once.',
      source: `def subsets(nums):
    result = []
    def backtrack(i, current):
        if i == len(nums):
            result.append(current.copy())
            return
        # choice 1: exclude nums[i]
        backtrack(i + 1, current)
        # choice 2: include nums[i]
        current.append(nums[i])
        backtrack(i + 1, current)
        current.pop()            # undo
    backtrack(0, [])
    return result

print(subsets([1, 2]))  # [[], [2], [1], [1, 2]]`,
    },
    en: {
      hook: 'A decision tree turns "all possibilities" from a scary phrase into a repeatable recipe.',
      sections: [
        ['Include or exclude', 'For each element you have two choices. At index i, branch into "skip nums[i]" and "take nums[i]". When i reaches n, the current path is one complete subset. There are 2ⁿ leaves and n work per leaf: O(n · 2ⁿ).'],
        ['Permutations: order matters', 'For permutations, at each position try every unused number, mark it used, recurse, then unmark. With n distinct values there are n! leaves. If duplicates exist, sort first and skip equal choices at the same level.'],
        ['Backtracking is undo', 'Notice `current.pop()` after the recursive call. The path must be restored before exploring the sibling branch. Forgetting to undo is the number-one backtracking bug.'],
      ],
      keyPoints: [
        'Subsets: at each index choose include or exclude → 2ⁿ subsets.',
        'Permutations: choose an unused element for each position → n! results.',
        'Always undo the choice after the recursive call returns.',
      ],
      quiz: {
        q: 'How many subsets does an array of n distinct elements have?',
        options: ['n²', 'n!', '2ⁿ', 'n log n'],
        answer: 2,
        explain: 'Each of the n elements is independently either in or out of a subset, giving 2 × 2 × … × 2 = 2ⁿ subsets.',
      },
    },
    kn: {
      hook: 'ನಿರ್ಧಾರದ ಮರವು "ಎಲ್ಲಾ ಸಾಧ್ಯತೆಗಳು" ಎಂಬ ಭಯಾನಕ ಪದವನ್ನು ಪುನರಾವರ್ತಿಸಬಹುದಾದ ಪಾಕವಿಧಾನವಾಗಿ ಬದಲಿಸುತ್ತದೆ.',
      sections: [
        ['ಸೇರಿಸು ಅಥವಾ ಬಿಡು', 'ಪ್ರತಿ ಅಂಶಕ್ಕೆ ಎರಡು ಆಯ್ಕೆ. ಇಂಡೆಕ್ಸ್ i ನಲ್ಲಿ "nums[i] ಬಿಡು" ಮತ್ತು "nums[i] ತೆಗೆದುಕೊ" ಎಂದು ಎರಡು ಶಾಖೆ. i == n ಆದಾಗ ಈಗಿನ ದಾರಿ ಒಂದು ಪೂರ್ಣ ಉಪಗುಂಪು. 2ⁿ ಎಲೆಗಳು, ಪ್ರತಿ ಎಲೆಗೆ n ಕೆಲಸ: O(n · 2ⁿ).'],
        ['ಪರ್ಮ್ಯುಟೇಶನ್: ಕ್ರಮ ಮುಖ್ಯ', 'ಪ್ರತಿ ಸ್ಥಾನಕ್ಕೆ ಬಳಸದ ಎಲ್ಲಾ ಸಂಖ್ಯೆಗಳನ್ನು ಪ್ರಯತ್ನಿಸಿ, used ಎಂದು ಗುರುತಿಸಿ, ರಿಕರ್ಸ್ ಮಾಡಿ, ನಂತರ ಗುರುತು ತೆಗೆಯಿರಿ. n ವಿಭಿನ್ನ ಮೌಲ್ಯಗಳಿಗೆ n! ಫಲಿತಾಂಶ. ನಕಲುಗಳಿದ್ದರೆ ಸಾರ್ಟ್ ಮಾಡಿ, ಅದೇ ಹಂತದಲ್ಲಿ ಸಮಾನ ಆಯ್ಕೆಗಳನ್ನು ಬಿಡಿ.'],
        ['ಬ್ಯಾಕ್‌ಟ್ರ್ಯಾಕಿಂಗ್ ಎಂದರೆ Undo', 'ರಿಕರ್ಸಿವ್ ಕಾಲ್ ನಂತರ `current.pop()` ಗಮನಿಸಿ. ಸಹೋದರ ಶಾಖೆಗೆ ಹೋಗುವ ಮೊದಲು ದಾರಿಯನ್ನು ಮರಳಿ ಸರಿಪಡಿಸಬೇಕು. Undo ಮರೆತದ್ದೇ ಬ್ಯಾಕ್‌ಟ್ರ್ಯಾಕಿಂಗ್‌ನ ಮೊದಲ ತಪ್ಪು.'],
      ],
      keyPoints: [
        'ಸಬ್‌ಸೆಟ್: ಪ್ರತಿ ಇಂಡೆಕ್ಸ್‌ನಲ್ಲಿ ಸೇರಿಸು/ಬಿಡು → 2ⁿ ಉಪಗುಂಪುಗಳು.',
        'ಪರ್ಮ್ಯುಟೇಶನ್: ಪ್ರತಿ ಸ್ಥಾನಕ್ಕೆ ಬಳಸದ ಅಂಶ → n! ಫಲಿತಾಂಶಗಳು.',
        'ರಿಕರ್ಸಿವ್ ಕಾಲ್ ನಂತರ ಆಯ್ಕೆಯನ್ನು ಯಾವಾಗಲೂ undo ಮಾಡಿ.',
      ],
      quiz: {
        q: 'n ವಿಭಿನ್ನ ಅಂಶಗಳ ಅರೇಗೆ ಎಷ್ಟು ಉಪಗುಂಪುಗಳಿರುತ್ತವೆ?',
        options: ['n²', 'n!', '2ⁿ', 'n log n'],
        answer: 2,
        explain: 'ಪ್ರತಿ ಅಂಶವೂ ಸ್ವತಂತ್ರವಾಗಿ ಒಳಗೆ ಅಥವಾ ಹೊರಗೆ ಇರಬಹುದು: 2 × 2 × … × 2 = 2ⁿ.',
      },
    },
  },
  {
    world: 'recursion-realm',
    slug: 'backtracking-nqueens',
    order: 3,
    title: 'Backtracking: The N-Queens Problem',
    titleKn: 'ಬ್ಯಾಕ್‌ಟ್ರ್ಯಾಕಿಂಗ್: ಎನ್-ಕ್ವೀನ್ಸ್ ಸಮಸ್ಯೆ',
    summary: 'Explore choices, prune invalid branches, and undo.',
    summaryKn: 'ಆಯ್ಕೆಗಳನ್ನು ಅನ್ವೇಷಿಸಿ, ಅಮಾನ್ಯ ಶಾಖೆಗಳನ್ನು ಕತ್ತರಿಸಿ, ಹಿಂತಿರುಗಿ.',
    minutes: 15,
    xpReward: 95,
    visual: 'backtrack',
    complexity: { time: 'O(n!) worst case, heavily pruned', space: 'O(n)' },
    code: {
      language: 'python',
      caption: 'Sets make conflict checks O(1).',
      source: `def solve_n_queens(n):
    cols, diag, anti = set(), set(), set()
    count = 0

    def place(row):
        nonlocal count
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
    return count

print(solve_n_queens(4))  # 2`,
    },
    en: {
      hook: 'Backtracking is depth-first search over decisions. You try a move, explore what follows, and rewind if it cannot work.',
      sections: [
        ['Place queens row by row', 'A valid solution has exactly one queen in each row. At row r, try each column c. Before placing, check three attacks: same column c, same main diagonal r − c, same anti-diagonal r + c.'],
        ['Prune early', 'The moment a partial placement conflicts, stop exploring that branch — no descendant can repair it. This pruning is what makes N-Queens solvable for n = 8 and beyond, even though the raw search space is n!.'],
        ['Choose, explore, un-choose', 'Add c to the column set, recurse to row + 1, then remove c and the diagonals. The three sets describe the current path; restoring them keeps sibling branches clean.'],
      ],
      keyPoints: [
        'Check column, r − c and r + c to detect queen attacks in O(1).',
        'Prune as soon as a partial state is invalid.',
        'Backtracking = choose → explore → un-choose.',
      ],
      quiz: {
        q: 'How many distinct solutions does the 4-Queens problem have?',
        options: ['0', '1', '2', '4'],
        answer: 2,
        explain: 'The two solutions for n = 4 are [1, 3, 0, 2] and [2, 0, 3, 1] (column per row), so the answer is 2.',
      },
    },
    kn: {
      hook: 'ಬ್ಯಾಕ್‌ಟ್ರ್ಯಾಕಿಂಗ್ ಎಂದರೆ ನಿರ್ಧಾರಗಳ ಮೇಲಿನ ಡೆಪ್ತ್-ಫಸ್ಟ್ ಸರ್ಚ್. ಒಂದು ನಡೆ ಪ್ರಯತ್ನಿಸಿ, ಮುಂದೇನಾಗುತ್ತದೆ ನೋಡಿ, ಸಾಧ್ಯವಿಲ್ಲದಿದ್ದರೆ ಹಿಂತಿರುಗಿ.',
      sections: [
        ['ಸಾಲಿನಿಂದ ಸಾಲಿಗೆ ರಾಣಿಯರನ್ನು ಇಡಿ', 'ಸರಿಯಾದ ಪರಿಹಾರದಲ್ಲಿ ಪ್ರತಿ ಸಾಲಿನಲ್ಲಿ ನಿಖರವಾಗಿ ಒಂದು ರಾಣಿ. ಸಾಲು r ನಲ್ಲಿ ಪ್ರತಿ ಕಾಲಮ್ c ಪ್ರಯತ್ನಿಸಿ. ಇಡುವ ಮೊದಲು ಮೂರು ದಾಳಿಗಳನ್ನು ಪರೀಕ್ಷಿಸಿ: ಅದೇ ಕಾಲಮ್ c, ಮುಖ್ಯ ಕರ್ಣ r − c, ಪ್ರತಿ-ಕರ್ಣ r + c.'],
        ['ಬೇಗ ಕತ್ತರಿಸಿ', 'ಭಾಗಶಃ ಜೋಡಣೆ ಘರ್ಷಣೆಯಾದ ಕ್ಷಣ ಆ ಶಾಖೆಯ ಅನ್ವೇಷಣೆ ನಿಲ್ಲಿಸಿ — ಮುಂದಿನ ಯಾವ ಇಡುವಿಕೆಯೂ ಅದನ್ನು ಸರಿಪಡಿಸಲಾರದು. ಈ ಪ್ರೂನಿಂಗ್ ಇಲ್ಲದೆ n! ಜಾಗ; ಇದರಿಂದಲೇ n=8 ಸಾಧ್ಯ.'],
        ['ಆಯ್ಕೆ, ಅನ್ವೇಷಣೆ, ಹಿಂಪಡೆಯುವಿಕೆ', 'c ಅನ್ನು cols ಸೆಟ್‌ಗೆ ಸೇರಿಸಿ, row+1 ಗೆ ರಿಕರ್ಸ್ ಮಾಡಿ, ನಂತರ c ಮತ್ತು ಕರ್ಣಗಳನ್ನು ತೆಗೆಯಿರಿ. ಮೂರು ಸೆಟ್‌ಗಳು ಈಗಿನ ದಾರಿಯನ್ನು ವಿವರಿಸುತ್ತವೆ; ಅವನ್ನು ಮರಳಿ ಸರಿಪಡಿಸುವುದು ಸಹೋದರ ಶಾಖೆಗಳನ್ನು ಶುದ್ಧವಾಗಿಡುತ್ತದೆ.'],
      ],
      keyPoints: [
        'ಕಾಲಮ್, r − c, r + c ಮೂಲಕ ರಾಣಿ ದಾಳಿಯನ್ನು O(1) ನಲ್ಲಿ ಪತ್ತೆಹಚ್ಚಿ.',
        'ಭಾಗಶಃ ಸ್ಥಿತಿ ಅಮಾನ್ಯವಾದ ತಕ್ಷಣ ಪ್ರೂನ್ ಮಾಡಿ.',
        'ಬ್ಯಾಕ್‌ಟ್ರ್ಯಾಕಿಂಗ್ = ಆಯ್ಕೆ → ಅನ್ವೇಷಣೆ → ಹಿಂಪಡೆಯುವಿಕೆ.',
      ],
      quiz: {
        q: '4-ಕ್ವೀನ್ಸ್ ಸಮಸ್ಯೆಗೆ ಎಷ್ಟು ವಿಭಿನ್ನ ಪರಿಹಾರಗಳಿವೆ?',
        options: ['0', '1', '2', '4'],
        answer: 2,
        explain: 'n = 4 ಗೆ ಎರಡು ಪರಿಹಾರಗಳು: [1, 3, 0, 2] ಮತ್ತು [2, 0, 3, 1] (ಪ್ರತಿ ಸಾಲಿನ ಕಾಲಮ್), ಆದ್ದರಿಂದ ಉತ್ತರ 2.',
      },
    },
  },
];
