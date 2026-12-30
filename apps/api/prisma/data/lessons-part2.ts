import type { LessonSeed } from './types';

export const lessonsPart2: LessonSeed[] = [
  // ───────────────────────── 6. LINKED DUNGEON ─────────────────────────
  {
    world: 'linked-dungeon',
    slug: 'linked-list-nodes',
    order: 1,
    title: 'Linked Lists: Nodes in the Dark',
    titleKn: 'ಲಿಂಕ್‌ಡ್ ಲಿಸ್ಟ್: ಕತ್ತಲೆಯಲ್ಲಿ ನೋಡ್‌ಗಳು',
    summary: 'Chain nodes with pointers and learn why order matters.',
    summaryKn: 'ಪಾಯಿಂಟರ್‌ಗಳಿಂದ ನೋಡ್‌ಗಳನ್ನು ಸರಪಳಿಯಾಗಿ ಸೇರಿಸಿ ಮತ್ತು ಕ್ರಮ ಏಕೆ ಮುಖ್ಯ ಎಂದು ತಿಳಿಯಿರಿ.',
    minutes: 12,
    xpReward: 80,
    visual: 'linked',
    complexity: { time: 'access O(n) · insert at head O(1)', space: 'O(1)' },
    code: {
      language: 'python',
      caption: 'Each node stores a value and a pointer to the next node.',
      source: `class Node:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

def to_list(head):
    out = []
    cur = head
    while cur is not None:
        out.append(cur.val)
        cur = cur.next
    return out

head = Node(1, Node(2, Node(3)))
print(to_list(head))  # [1, 2, 3]`,
    },
    en: {
      hook: 'An array is a street of houses; a linked list is a treasure hunt where each clue tells you exactly where the next one hides.',
      sections: [
        ['A node knows only its neighbour', 'Each node holds a value and a next pointer. The list is accessed through its head. To reach index k you must follow k next pointers: O(n) access, not O(1) like an array.'],
        ['Insertion is pointer surgery', 'Inserting at the head is O(1): point the new node to the old head and update head. Inserting after a known node is also O(1). The catch is that finding that node first costs O(n).'],
        ['Dummy nodes remove edge cases', 'A dummy head node sits before the real first node. With it, inserting or deleting at the front uses the same code as anywhere else. Many linked-list bugs disappear the moment you add one.'],
      ],
      keyPoints: [
        'A node stores a value and a next pointer.',
        'Access by index is O(n); insertion at the head is O(1).',
        'A dummy head simplifies front insertion and deletion.',
      ],
      quiz: {
        q: 'What is the time complexity to access the k-th element of a singly linked list?',
        options: ['O(1)', 'O(log k)', 'O(k) = O(n)', 'O(n²)'],
        answer: 2,
        explain: 'There is no index arithmetic; you must walk from the head through k next pointers, which is O(k), i.e. O(n) in the worst case.',
      },
    },
    kn: {
      hook: 'ಅರೇ ಎಂದರೆ ಮನೆಗಳ ಸಾಲು; ಲಿಂಕ್‌ಡ್ ಲಿಸ್ಟ್ ಎಂದರೆ ನಿಧಿ ಹುಡುಕಾಟ — ಪ್ರತಿ ಸುಳಿವು ಮುಂದಿನ ಸುಳಿವು ಎಲ್ಲಿದೆ ಎಂದು ಹೇಳುತ್ತದೆ.',
      sections: [
        ['ನೋಡ್‌ಗೆ ತನ್ನ ನೆರೆಯವನ ಗೊತ್ತು ಮಾತ್ರ', 'ಪ್ರತಿ ನೋಡ್‌ನಲ್ಲಿ ಒಂದು ಮೌಲ್ಯ ಮತ್ತು next ಪಾಯಿಂಟರ್ ಇರುತ್ತದೆ. ಲಿಸ್ಟ್ ಅನ್ನು head ನಿಂದ ಪ್ರವೇಶಿಸುತ್ತೇವೆ. ಇಂಡೆಕ್ಸ್ k ತಲುಪಲು k ಪಾಯಿಂಟರ್ ಹೆಜ್ಜೆ ಬೇಕು: O(n) ಪ್ರವೇಶ, ಅರೇಯಂತೆ O(1) ಅಲ್ಲ.'],
        ['ಸೇರಿಸುವುದು ಪಾಯಿಂಟರ್ ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ', 'head ನಲ್ಲಿ ಸೇರಿಸುವುದು O(1): ಹೊಸ ನೋಡ್‌ನ next ಅನ್ನು ಹಳೆಯ head ಗೆ ಇರಿಸಿ, head ಅನ್ನು ಹೊಸ ನೋಡ್‌ಗೆ ಬದಲಿಸಿ. ಗೊತ್ತಿರುವ ನೋಡ್ ನಂತರ ಸೇರಿಸುವುದೂ O(1). ಆದರೆ ಆ ನೋಡ್ ಹುಡುಕಲು O(n).'],
        ['ಡಮ್ಮಿ ನೋಡ್ ಎಡ್ಜ್ ಕೇಸ್ ತೆಗೆಯುತ್ತದೆ', 'ನಿಜವಾದ ಮೊದಲ ನೋಡ್ ಮುಂದೆ ಒಂದು ಡಮ್ಮಿ head ಇಡಿ. ಆಗ ಮುಂಭಾಗದಲ್ಲಿ ಸೇರಿಸುವುದು/ತೆಗೆಯುವುದು ಉಳಿದ ಕಡೆಯಂತೆಯೇ ಕೋಡ್ ಆಗುತ್ತದೆ. ಡಮ್ಮಿ ಸೇರಿಸಿದ ತಕ್ಷಣ ಅನೇಕ ಬಗ್‌ಗಳು ಮಾಯವಾಗುತ್ತವೆ.'],
      ],
      keyPoints: [
        'ನೋಡ್‌ನಲ್ಲಿ ಮೌಲ್ಯ ಮತ್ತು next ಪಾಯಿಂಟರ್ ಇರುತ್ತವೆ.',
        'ಇಂಡೆಕ್ಸ್ ಪ್ರವೇಶ O(n); head ನಲ್ಲಿ ಸೇರಿಸುವುದು O(1).',
        'ಡಮ್ಮಿ head ಮುಂಭಾಗದ ಸೇರಿಸುವಿಕೆ/ತೆಗೆಯುವಿಕೆಯನ್ನು ಸರಳಗೊಳಿಸುತ್ತದೆ.',
      ],
      quiz: {
        q: 'ಸಿಂಗ್ಲಿ ಲಿಂಕ್‌ಡ್ ಲಿಸ್ಟ್‌ನ k-ನೇ ಅಂಶವನ್ನು ಪ್ರವೇಶಿಸಲು ಸಮಯ ಸಂಕೀರ್ಣತೆ?',
        options: ['O(1)', 'O(log k)', 'O(k) = O(n)', 'O(n²)'],
        answer: 2,
        explain: 'ಇಂಡೆಕ್ಸ್ ಲೆಕ್ಕಾಚಾರ ಇಲ್ಲ; head ನಿಂದ k next ಪಾಯಿಂಟರ್ ನಡೆಯಬೇಕು. ಆದ್ದರಿಂದ O(k), ಕೆಟ್ಟದ್ದು O(n).',
      },
    },
  },
  {
    world: 'linked-dungeon',
    slug: 'reverse-fast-slow',
    order: 2,
    title: 'Reverse & Fast/Slow Pointers',
    titleKn: 'ರಿವರ್ಸ್ ಮತ್ತು ವೇಗ/ನಿಧಾನ ಪಾಯಿಂಟರ್',
    summary: 'Reverse a list in place and detect cycles with two runners.',
    summaryKn: 'ಜಾಗದಲ್ಲೇ ಲಿಸ್ಟ್ ರಿವರ್ಸ್ ಮಾಡಿ ಮತ್ತು ಇಬ್ಬರು ಓಟಗಾರರಿಂದ ಸೈಕಲ್ ಪತ್ತೆಹಚ್ಚಿ.',
    minutes: 13,
    xpReward: 85,
    visual: 'linked',
    complexity: { time: 'O(n)', space: 'O(1)' },
    code: {
      language: 'python',
      caption: 'Save next before rewiring, or you lose the rest of the list.',
      source: `def reverse(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next      # save the rest
        cur.next = prev     # rewire backwards
        prev = cur
        cur = nxt
    return prev

def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,
    },
    en: {
      hook: 'Two pointers moving at different speeds can answer questions that seem to need extra memory.',
      sections: [
        ['Reversal is three pointers', 'Walk with prev and cur. Before changing cur.next, save it in nxt. Then point cur.next back to prev, advance prev to cur, and cur to nxt. When cur becomes None, prev is the new head. One pass, O(1) extra space.'],
        ['Floyd’s tortoise and hare', 'Move slow one step and fast two steps. If the list ends, there is no cycle. If slow and fast ever meet, the list loops. They must meet inside a cycle because fast closes the gap by one node each step.'],
        ['Middle of the list', 'With the same two runners, when fast reaches the end, slow is at the middle. For even lengths decide whether you want the first or second middle and adjust the loop condition — interviewers test this detail.'],
      ],
      keyPoints: [
        'Save next before reversing a pointer.',
        'Floyd’s algorithm detects a cycle in O(n) time and O(1) space.',
        'Fast/slow pointers locate the middle in one pass.',
      ],
      quiz: {
        q: 'What is the extra space complexity of Floyd’s cycle detection algorithm?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        answer: 0,
        explain: 'It only keeps two node references (slow and fast), so extra space is constant.',
      },
    },
    kn: {
      hook: 'ಬೇರೆ ಬೇರೆ ವೇಗದಲ್ಲಿ ಚಲಿಸುವ ಎರಡು ಪಾಯಿಂಟರ್‌ಗಳು, ಹೆಚ್ಚುವರಿ ಮೆಮೊರಿ ಬೇಕೆನ್ನುವಂತಹ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರ ಕೊಡಬಲ್ಲವು.',
      sections: [
        ['ರಿವರ್ಸಲ್ ಮೂರು ಪಾಯಿಂಟರ್‌ಗಳು', 'prev ಮತ್ತು cur ಜೊತೆಗೆ ನಡೆಯಿರಿ. cur.next ಬದಲಿಸುವ ಮೊದಲು ಅದನ್ನು nxt ನಲ್ಲಿ ಉಳಿಸಿ. ನಂತರ cur.next ಅನ್ನು prev ಗೆ ತಿರುಗಿಸಿ, prev ಅನ್ನು cur ಗೆ, cur ಅನ್ನು nxt ಗೆ ಸರಿಸಿ. cur None ಆದಾಗ prev ಹೊಸ head. ಒಂದೇ ಸುತ್ತು, O(1) ಹೆಚ್ಚುವರಿ ಸ್ಪೇಸ್.'],
        ['ಫ್ಲಾಯ್ಡ್ ಆಮೆ ಮತ್ತು ಮೊಲ', 'slow ಒಂದು ಹೆಜ್ಜೆ, fast ಎರಡು ಹೆಜ್ಜೆ ಸರಿಸಿ. ಲಿಸ್ಟ್ ಮುಗಿದರೆ ಸೈಕಲ್ ಇಲ್ಲ. slow ಮತ್ತು fast ಯಾವಾಗಲಾದರೂ ಭೇಟಿಯಾದರೆ ಸೈಕಲ್ ಇದೆ. ಸೈಕಲ್ ಒಳಗೆ ಅವರು ಖಂಡಿತ ಭೇಟಿಯಾಗುತ್ತಾರೆ, ಏಕೆಂದರೆ fast ಪ್ರತಿ ಹೆಜ್ಜೆಗೆ ಅಂತರವನ್ನು ಒಂದು ನೋಡ್‌ನಷ್ಟು ಕಡಿಮೆ ಮಾಡುತ್ತದೆ.'],
        ['ಲಿಸ್ಟ್‌ನ ಮಧ್ಯ', 'ಅದೇ ಇಬ್ಬರು ಓಟಗಾರರಿಂದ, fast ಕೊನೆಗೆ ಬಂದಾಗ slow ಮಧ್ಯದಲ್ಲಿರುತ್ತದೆ. ಸಮ ಉದ್ದಕ್ಕೆ ಮೊದಲ ಅಥವಾ ಎರಡನೇ ಮಧ್ಯ ಬೇಕೇ ಎಂದು ನಿರ್ಧರಿಸಿ ಲೂಪ್ ಷರತ್ತು ಸರಿಪಡಿಸಿ — ಇಂಟರ್ವ್ಯೂನಲ್ಲಿ ಈ ವಿವರ ಪರೀಕ್ಷೆಯಾಗುತ್ತದೆ.'],
      ],
      keyPoints: [
        'ಪಾಯಿಂಟರ್ ತಿರುಗಿಸುವ ಮೊದಲು next ಉಳಿಸಿ.',
        'ಫ್ಲಾಯ್ಡ್ ಅಲ್ಗಾರಿದಮ್ ಸೈಕಲ್ ಪತ್ತೆ O(n) ಸಮಯ, O(1) ಸ್ಪೇಸ್.',
        'ವೇಗ/ನಿಧಾನ ಪಾಯಿಂಟರ್ ಒಂದೇ ಸುತ್ತಿನಲ್ಲಿ ಮಧ್ಯ ಕಂಡುಹಿಡಿಯುತ್ತವೆ.',
      ],
      quiz: {
        q: 'ಫ್ಲಾಯ್ಡ್ ಸೈಕಲ್ ಪತ್ತೆ ಅಲ್ಗಾರಿದಮ್‌ನ ಹೆಚ್ಚುವರಿ ಸ್ಪೇಸ್ ಸಂಕೀರ್ಣತೆ?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        answer: 0,
        explain: 'ಅದು slow ಮತ್ತು fast ಎಂಬ ಎರಡು ನೋಡ್ ರೆಫರೆನ್ಸ್ ಮಾತ್ರ ಇಟ್ಟುಕೊಳ್ಳುತ್ತದೆ; ಹೆಚ್ಚುವರಿ ಸ್ಪೇಸ್ ಸ್ಥಿರ.',
      },
    },
  },
  {
    world: 'linked-dungeon',
    slug: 'merge-two-sorted-lists',
    order: 3,
    title: 'Merge Two Sorted Lists',
    titleKn: 'ಎರಡು ಸಾರ್ಟ್ ಆದ ಲಿಸ್ಟ್‌ಗಳನ್ನು ಮರ್ಜ್ ಮಾಡಿ',
    summary: 'Splice two ordered chains into one using a dummy node.',
    summaryKn: 'ಡಮ್ಮಿ ನೋಡ್ ಬಳಸಿ ಎರಡು ಕ್ರಮಬದ್ಧ ಸರಪಳಿಗಳನ್ನು ಒಂದಾಗಿ ಸೇರಿಸಿ.',
    minutes: 11,
    xpReward: 85,
    visual: 'linked',
    complexity: { time: 'O(n + m)', space: 'O(1)' },
    code: {
      language: 'python',
      caption: 'The dummy node anchors the result; tail builds it.',
      source: `def merge_two_lists(a, b):
    dummy = Node(0)
    tail = dummy
    while a and b:
        if a.val <= b.val:
            tail.next = a
            a = a.next
        else:
            tail.next = b
            b = b.next
        tail = tail.next
    tail.next = a or b       # attach what remains
    return dummy.next`,
    },
    en: {
      hook: 'Merging is like zipping two sorted queues: always take the smaller front, and you can never go wrong.',
      sections: [
        ['Compare the fronts', 'Both lists are already sorted. The smallest remaining element must be at the front of one of them. Attach that node to the result and advance that list. Repeat until one list runs out.'],
        ['Attach the remainder in O(1)', 'When one list is exhausted, every remaining node of the other list is already in order and larger than everything placed so far. Link it directly — no need to copy nodes.'],
        ['Dummy node keeps it clean', 'Without a dummy, you would need separate logic for the first node. With `dummy`, `tail` always points to the last node of the partial result, so every append is one uniform step. The answer is `dummy.next`.'],
      ],
      keyPoints: [
        'Compare current heads and append the smaller one.',
        'Attach the leftover list in O(1) by pointer.',
        'A dummy node removes special cases for the first element.',
      ],
      quiz: {
        q: 'When merging two sorted linked lists of lengths n and m, what is the time complexity?',
        options: ['O(n · m)', 'O(n + m)', 'O(log n + log m)', 'O(max(n, m)²)'],
        answer: 1,
        explain: 'Each step consumes one node from one of the lists, and every node is visited at most once: O(n + m).',
      },
    },
    kn: {
      hook: 'ಮರ್ಜಿಂಗ್ ಎಂದರೆ ಎರಡು ಸಾರ್ಟ್ ಆದ ಸರತಿ ಸಾಲುಗಳನ್ನು ಜಿಪ್ ಮಾಡಿದಂತೆ: ಯಾವಾಗಲೂ ಚಿಕ್ಕ ಮುಂಭಾಗವನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ, ತಪ್ಪಾಗುವುದಿಲ್ಲ.',
      sections: [
        ['ಮುಂಭಾಗಗಳನ್ನು ಹೋಲಿಸಿ', 'ಎರಡೂ ಲಿಸ್ಟ್‌ಗಳು ಈಗಾಗಲೇ ಸಾರ್ಟ್ ಆಗಿವೆ. ಉಳಿದ ಅಂಶಗಳಲ್ಲಿ ಚಿಕ್ಕದು ಯಾವುದೋ ಒಂದರ ಮುಂಭಾಗದಲ್ಲಿರುತ್ತದೆ. ಆ ನೋಡ್ ಅನ್ನು ಫಲಿತಾಂಶಕ್ಕೆ ಸೇರಿಸಿ ಆ ಲಿಸ್ಟ್ ಮುಂದೆ ಸರಿಸಿ. ಒಂದು ಮುಗಿಯುವವರೆಗೆ ಪುನರಾವರ್ತಿಸಿ.'],
        ['ಉಳಿದ ಭಾಗವನ್ನು O(1) ನಲ್ಲಿ ಜೋಡಿಸಿ', 'ಒಂದು ಲಿಸ್ಟ್ ಮುಗಿದಾಗ, ಇನ್ನೊಂದರ ಉಳಿದ ಎಲ್ಲಾ ನೋಡ್‌ಗಳು ಈಗಾಗಲೇ ಕ್ರಮದಲ್ಲಿವೆ ಮತ್ತು ಇಡಲಾದ ಎಲ್ಲದಕ್ಕಿಂತ ದೊಡ್ಡವು. ನೇರವಾಗಿ ಲಿಂಕ್ ಮಾಡಿ — ನೋಡ್ ಕಾಪಿ ಬೇಡ.'],
        ['ಡಮ್ಮಿ ನೋಡ್ ಕೋಡ್ ಸ್ವಚ್ಛವಾಗಿಡುತ್ತದೆ', 'ಡಮ್ಮಿ ಇಲ್ಲದಿದ್ದರೆ ಮೊದಲ ನೋಡ್‌ಗೆ ಪ್ರತ್ಯೇಕ ತರ್ಕ ಬೇಕಾಗುತ್ತದೆ. `dummy` ಇದ್ದರೆ `tail` ಯಾವಾಗಲೂ ಭಾಗಶಃ ಫಲಿತಾಂಶದ ಕೊನೆಯ ನೋಡ್‌ಗೆ ತೋರಿಸುತ್ತದೆ; ಪ್ರತಿ ಸೇರಿಸುವಿಕೆಯೂ ಒಂದೇ ಹೆಜ್ಜೆ. ಉತ್ತರ `dummy.next`.'],
      ],
      keyPoints: [
        'ಪ್ರಸ್ತುತ headಗಳನ್ನು ಹೋಲಿಸಿ ಚಿಕ್ಕದನ್ನು ಸೇರಿಸಿ.',
        'ಉಳಿದ ಲಿಸ್ಟ್ ಅನ್ನು ಪಾಯಿಂಟರ್‌ನಿಂದ O(1) ನಲ್ಲಿ ಜೋಡಿಸಿ.',
        'ಡಮ್ಮಿ ನೋಡ್ ಮೊದಲ ಅಂಶದ ವಿಶೇಷ ಪ್ರಕರಣ ತೆಗೆಯುತ್ತದೆ.',
      ],
      quiz: {
        q: 'n ಮತ್ತು m ಉದ್ದದ ಎರಡು ಸಾರ್ಟ್ ಲಿಂಕ್‌ಡ್ ಲಿಸ್ಟ್ ಮರ್ಜ್ ಮಾಡುವ ಸಮಯ ಸಂಕೀರ್ಣತೆ?',
        options: ['O(n · m)', 'O(n + m)', 'O(log n + log m)', 'O(max(n, m)²)'],
        answer: 1,
        explain: 'ಪ್ರತಿ ಹೆಜ್ಜೆಗೆ ಒಂದು ಲಿಸ್ಟ್‌ನಿಂದ ಒಂದು ನೋಡ್ ಮುಗಿಯುತ್ತದೆ; ಪ್ರತಿ ನೋಡ್ ಹೆಚ್ಚೆಂದರೆ ಒಮ್ಮೆ ಭೇಟಿಯಾಗುತ್ತದೆ: O(n + m).',
      },
    },
  },

  // ───────────────────────── 7. STACK FORTRESS ─────────────────────────
  {
    world: 'stack-fortress',
    slug: 'stacks-lifo',
    order: 1,
    title: 'Stacks: Last In, First Out',
    titleKn: 'ಸ್ಟಾಕ್: ಕೊನೆಯದು ಒಳಗೆ, ಮೊದಲನೇಯದು ಹೊರಗೆ',
    summary: 'Use LIFO order to match pairs and remember where you came from.',
    summaryKn: 'ಜೋಡಿಗಳನ್ನು ಹೊಂದಿಸಲು ಮತ್ತು ಎಲ್ಲಿಂದ ಬಂದಿರಿ ಎಂದು ನೆನಪಿಡಲು LIFO ಕ್ರಮ ಬಳಸಿ.',
    minutes: 11,
    xpReward: 80,
    visual: 'stack',
    complexity: { time: 'O(n)', space: 'O(n)' },
    code: {
      language: 'python',
      caption: 'A closing bracket must match the most recent unmatched opener.',
      source: `def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack[-1] != pairs[ch]:
                return False
            stack.pop()
    return not stack

print(is_valid("{[()]}"))  # True
print(is_valid("([)]"))    # False`,
    },
    en: {
      hook: 'A stack is a stack of plates: you add and remove from the top only. That simple restriction solves a surprising number of problems.',
      sections: [
        ['Three operations, all O(1)', 'push adds to the top, pop removes the top, peek reads the top without removing. Python lists implement a stack with append() and pop(). Track emptiness before peeking to avoid errors.'],
        ['Matching pairs', 'In a well-formed bracket string, every closer must match the most recent unmatched opener. Scan left to right: push openers, pop on closers and verify. If the stack is non-empty at the end, some opener was never closed.'],
        ['Where stacks hide', 'Function calls use a call stack. Undo/redo uses two stacks. DFS can be written with an explicit stack. The next time a problem says "most recent", "previous smaller" or "nested", think stack first.'],
      ],
      keyPoints: [
        'push, pop and peek are all O(1).',
        'Balanced brackets: push openers, pop and match on closers.',
        'The call stack, undo history and DFS all rely on LIFO order.',
      ],
      quiz: {
        q: 'Which order does a stack remove elements in?',
        options: ['First In, First Out', 'Last In, First Out', 'Smallest first', 'Random order'],
        answer: 1,
        explain: 'A stack only exposes its top, so the most recently pushed element is the first one popped: Last In, First Out.',
      },
    },
    kn: {
      hook: 'ಸ್ಟಾಕ್ ಎಂದರೆ ತಟ್ಟೆಗಳ ರಾಶಿ: ಸೇರಿಸುವುದೂ ತೆಗೆಯುವುದೂ ಮೇಲಿನಿಂದ ಮಾತ್ರ. ಈ ಸರಳ ನಿರ್ಬಂಧವೇ ಅನೇಕ ಸಮಸ್ಯೆಗಳನ್ನು ಪರಿಹರಿಸುತ್ತದೆ.',
      sections: [
        ['ಮೂರು ಕಾರ್ಯಗಳು, ಎಲ್ಲವೂ O(1)', 'push ಮೇಲೆ ಸೇರಿಸುತ್ತದೆ, pop ಮೇಲಿನದನ್ನು ತೆಗೆಯುತ್ತದೆ, peek ಮೇಲಿನದನ್ನು ತೆಗೆಯದೆ ಓದುತ್ತದೆ. Python ಪಟ್ಟಿಯಲ್ಲಿ append() ಮತ್ತು pop() ಸ್ಟಾಕ್ ಆಗಿ ಕೆಲಸ ಮಾಡುತ್ತವೆ. peek ಮಾಡುವ ಮೊದಲು ಖಾಲಿಯೇ ಎಂದು ನೋಡಿ.'],
        ['ಜೋಡಿಗಳ ಹೊಂದಾಣಿಕೆ', 'ಸರಿಯಾದ ಬ್ರ್ಯಾಕೆಟ್ ಸ್ಟ್ರಿಂಗ್‌ನಲ್ಲಿ ಪ್ರತಿ ಮುಚ್ಚುವ ಬ್ರ್ಯಾಕೆಟ್ ಕೊನೆಯ ಅಪೂರ್ಣ ಆರಂಭಿಕ ಬ್ರ್ಯಾಕೆಟ್‌ಗೆ ಹೊಂದಿಕೆಯಾಗಬೇಕು. ಎಡದಿಂದ ಬಲಕ್ಕೆ ಸ್ಕ್ಯಾನ್: ಆರಂಭಿಕ ಬ್ರ್ಯಾಕೆಟ್ push, ಮುಚ್ಚುವಾಗ pop ಮಾಡಿ ಪರಿಶೀಲಿಸಿ. ಕೊನೆಗೆ ಸ್ಟಾಕ್ ಖಾಲಿ ಇಲ್ಲದಿದ್ದರೆ ಏನೋ ಮುಚ್ಚಿಲ್ಲ.'],
        ['ಸ್ಟಾಕ್ ಎಲ್ಲಿ ಅಡಗಿದೆ', 'ಫಂಕ್ಷನ್ ಕಾಲ್‌ಗಳು ಕಾಲ್ ಸ್ಟಾಕ್ ಬಳಸುತ್ತವೆ. Undo/redo ಎರಡು ಸ್ಟಾಕ್. DFS ಅನ್ನು ಸ್ಪಷ್ಟ ಸ್ಟಾಕ್‌ನಿಂದ ಬರೆಯಬಹುದು. "ಇತ್ತೀಚಿನ", "ಹಿಂದಿನ ಚಿಕ್ಕದು" ಅಥವಾ "ಒಳಗೊಳಗಿನ" ಎಂದರೆ ಮೊದಲು ಸ್ಟಾಕ್ ಯೋಚಿಸಿ.'],
      ],
      keyPoints: [
        'push, pop, peek ಎಲ್ಲವೂ O(1).',
        'ಸಮತೋಲಿತ ಬ್ರ್ಯಾಕೆಟ್: ಆರಂಭಿಕ push, ಮುಚ್ಚುವಾಗ pop ಮಾಡಿ ಹೊಂದಿಸಿ.',
        'ಕಾಲ್ ಸ್ಟಾಕ್, undo ಇತಿಹಾಸ, DFS — ಎಲ್ಲವೂ LIFO.',
      ],
      quiz: {
        q: 'ಸ್ಟಾಕ್ ಅಂಶಗಳನ್ನು ಯಾವ ಕ್ರಮದಲ್ಲಿ ತೆಗೆಯುತ್ತದೆ?',
        options: ['ಮೊದಲನೇಯದು ಒಳಗೆ, ಮೊದಲನೇಯದು ಹೊರಗೆ', 'ಕೊನೆಯದು ಒಳಗೆ, ಮೊದಲನೇಯದು ಹೊರಗೆ', 'ಚಿಕ್ಕದು ಮೊದಲು', 'ಯಾದೃಚ್ಛಿಕ ಕ್ರಮ'],
        answer: 1,
        explain: 'ಸ್ಟಾಕ್ ಮೇಲಿನ ಅಂಶವನ್ನು ಮಾತ್ರ ತೋರಿಸುತ್ತದೆ; ಆದ್ದರಿಂದ ಕೊನೆಯದಾಗಿ push ಆದದ್ದೇ ಮೊದಲು pop ಆಗುತ್ತದೆ: LIFO.',
      },
    },
  },
  {
    world: 'stack-fortress',
    slug: 'queues-deques',
    order: 2,
    title: 'Queues & Deques',
    titleKn: 'ಕ್ಯೂ ಮತ್ತು ಡೆಕ್',
    summary: 'First in, first out — the engine behind BFS and scheduling.',
    summaryKn: 'ಮೊದಲನೇಯದು ಒಳಗೆ, ಮೊದಲನೇಯದು ಹೊರಗೆ — BFS ಮತ್ತು ಶೆಡ್ಯೂಲಿಂಗ್‌ನ ಎಂಜಿನ್.',
    minutes: 11,
    xpReward: 80,
    visual: 'queue',
    complexity: { time: 'enqueue/dequeue O(1)', space: 'O(n)' },
    code: {
      language: 'python',
      caption: 'collections.deque gives O(1) operations at both ends.',
      source: `from collections import deque

q = deque()
q.append("Byte")      # enqueue at the back
q.append("Nova")
front = q.popleft()   # dequeue from the front → "Byte"

dq = deque([1, 2, 3])
dq.appendleft(0)      # [0, 1, 2, 3]
dq.pop()              # remove from the back → 3

print(front, list(dq))  # Byte [0, 1, 2]`,
    },
    en: {
      hook: 'A queue is a ticket line: the first to arrive is the first to be served. That fairness is exactly what breadth-first search needs.',
      sections: [
        ['FIFO with two ends', 'enqueue adds at the back, dequeue removes from the front, peek reads the front. Using a Python list with pop(0) is O(n) because every element shifts; use collections.deque for O(1) at both ends.'],
        ['Deque = double-ended queue', 'A deque supports push/pop at both the front and the back. It can act as a stack, a queue, or the sliding-window structure behind monotonic deques.'],
        ['Queues power BFS', 'Breadth-first search explores nodes in layers: it enqueues all neighbours of the current node, then processes them in arrival order. That order guarantees the first time you reach a node is via the fewest edges.'],
      ],
      keyPoints: [
        'Queue: enqueue at back, dequeue at front, FIFO.',
        'Use deque, not list.pop(0), for O(1) operations.',
        'BFS uses a queue to visit nodes in increasing distance.',
      ],
      quiz: {
        q: 'Which data structure does Breadth-First Search (BFS) use to explore nodes level by level?',
        options: ['Stack', 'Queue', 'Min-heap', 'Hash map'],
        answer: 1,
        explain: 'BFS uses a FIFO queue so nodes are processed in the order they are discovered, which explores the graph level by level.',
      },
    },
    kn: {
      hook: 'ಕ್ಯೂ ಎಂದರೆ ಟಿಕೆಟ್ ಸಾಲು: ಮೊದಲು ಬಂದವರೇ ಮೊದಲು ಸೇವೆ ಪಡೆಯುತ್ತಾರೆ. ಈ ನ್ಯಾಯವೇ ಬ್ರೆಡ್ತ್-ಫಸ್ಟ್ ಸರ್ಚ್‌ಗೆ ಬೇಕಾಗಿರುವುದು.',
      sections: [
        ['ಎರಡು ತುದಿಗಳಿಂದ FIFO', 'enqueue ಹಿಂದೆ ಸೇರಿಸುತ್ತದೆ, dequeue ಮುಂಭಾಗದಿಂದ ತೆಗೆಯುತ್ತದೆ, peek ಮುಂಭಾಗ ಓದುತ್ತದೆ. Python ಪಟ್ಟಿಯಲ್ಲಿ pop(0) O(n) — ಎಲ್ಲಾ ಅಂಶಗಳು ಸರಿಯುತ್ತವೆ; ಎರಡೂ ತುದಿಗಳಲ್ಲಿ O(1) ಗೆ collections.deque ಬಳಸಿ.'],
        ['ಡೆಕ್ = ಎರಡು ತುದಿಯ ಕ್ಯೂ', 'ಡೆಕ್ ಮುಂಭಾಗ ಮತ್ತು ಹಿಂದೆ ಎರಡೂ ಕಡೆ push/pop ಮಾಡಬಲ್ಲದು. ಅದು ಸ್ಟಾಕ್, ಕ್ಯೂ, ಅಥವಾ ಸ್ಲೈಡಿಂಗ್ ವಿಂಡೋದ ಮೊನೊಟೋನಿಕ್ ಡೆಕ್ ಆಗಿ ಕೆಲಸ ಮಾಡುತ್ತದೆ.'],
        ['ಕ್ಯೂ BFS ನ ಶಕ್ತಿ', 'ಬ್ರೆಡ್ತ್-ಫಸ್ಟ್ ಸರ್ಚ್ ಗ್ರಾಫ್ ಅನ್ನು ಪದರಗಳಲ್ಲಿ ಅನ್ವೇಷಿಸುತ್ತದೆ: ಪ್ರಸ್ತುತ ನೋಡ್‌ನ ಎಲ್ಲಾ ನೆರೆಹೊರೆಯವರನ್ನು enqueue ಮಾಡಿ, ಬಂದ ಕ್ರಮದಲ್ಲಿ ಪ್ರಕ್ರಿಯೆ ಮಾಡುತ್ತದೆ. ಆ ಕ್ರಮವೇ ಕಡಿಮೆ ಅಂಚುಗಳ ದಾರಿಯನ್ನು ಖಾತರಿಪಡಿಸುತ್ತದೆ.'],
      ],
      keyPoints: [
        'ಕ್ಯೂ: ಹಿಂದೆ enqueue, ಮುಂಭಾಗದಿಂದ dequeue, FIFO.',
        'list.pop(0) ಬದಲು deque ಬಳಸಿ — O(1).',
        'BFS ಕ್ಯೂ ಬಳಸಿ ಹೆಚ್ಚುತ್ತಿರುವ ದೂರದ ಕ್ರಮದಲ್ಲಿ ನೋಡ್ ಭೇಟಿ ಮಾಡುತ್ತದೆ.',
      ],
      quiz: {
        q: 'ಬ್ರೆಡ್ತ್-ಫಸ್ಟ್ ಸರ್ಚ್ (BFS) ಪದರದಿಂದ ಪದರಕ್ಕೆ ಅನ್ವೇಷಿಸಲು ಯಾವ ಡೇಟಾ ಸ್ಟ್ರಕ್ಚರ್ ಬಳಸುತ್ತದೆ?',
        options: ['ಸ್ಟಾಕ್', 'ಕ್ಯೂ', 'ಮಿನ್-ಹೀಪ್', 'ಹ್ಯಾಶ್ ಮ್ಯಾಪ್'],
        answer: 1,
        explain: 'BFS FIFO ಕ್ಯೂ ಬಳಸುತ್ತದೆ; ಆದ್ದರಿಂದ ಕಂಡುಹಿಡಿದ ಕ್ರಮದಲ್ಲಿ ನೋಡ್‌ಗಳು ಪ್ರಕ್ರಿಯೆಯಾಗಿ ಗ್ರಾಫ್ ಪದರ ಪದರವಾಗಿ ಅನ್ವೇಷಣೆಯಾಗುತ್ತದೆ.',
      },
    },
  },
  {
    world: 'stack-fortress',
    slug: 'monotonic-stack',
    order: 3,
    title: 'Monotonic Stack Patterns',
    titleKn: 'ಮೊನೊಟೋನಿಕ್ ಸ್ಟಾಕ್ ಮಾದರಿಗಳು',
    summary: 'Find next greater, previous smaller and spans in linear time.',
    summaryKn: 'ಮುಂದಿನ ದೊಡ್ಡದು, ಹಿಂದಿನ ಚಿಕ್ಕದು ಮತ್ತು ವ್ಯಾಪ್ತಿಗಳನ್ನು ರೇಖೀಯ ಸಮಯದಲ್ಲಿ ಹುಡುಕಿ.',
    minutes: 14,
    xpReward: 90,
    visual: 'stack',
    complexity: { time: 'O(n) amortized', space: 'O(n)' },
    code: {
      language: 'python',
      caption: 'Pop every smaller element when a bigger one arrives; it has found its answer.',
      source: `def next_greater(nums):
    n = len(nums)
    ans = [-1] * n
    stack = []                 # indices with unresolved answers
    for i, x in enumerate(nums):
        while stack and nums[stack[-1]] < x:
            ans[stack.pop()] = x
        stack.append(i)
    return ans

print(next_greater([2, 1, 2, 4, 3]))  # [4, 2, 4, -1, -1]`,
    },
    en: {
      hook: 'When a new element arrives, it settles every waiting element that is smaller than it. A stack remembers who is still waiting.',
      sections: [
        ['The waiting room', 'Scan left to right. Keep indices whose next greater element is unknown. When x arrives, every waiting value smaller than x has just found its answer — pop them and record x. Push x to wait for its own answer.'],
        ['Why it is O(n), not O(n²)', 'The inner while loop looks expensive, but each index is pushed once and popped at most once. Total pushes and pops are at most n each, so the whole algorithm is O(n) amortized.'],
        ['Variations to recognise', 'Next greater → decreasing stack. Previous smaller → increasing stack. Daily temperatures, stock span and largest rectangle in histogram are all the same waiting-room idea with different bookkeeping.'],
      ],
      keyPoints: [
        'A decreasing stack resolves next-greater answers when a larger value arrives.',
        'Each index is pushed and popped once: O(n) total.',
        'Daily temperatures and stock span are monotonic-stack problems.',
      ],
      quiz: {
        q: 'Why is the next-greater-element monotonic stack algorithm O(n) even though it contains a while loop?',
        options: ['Because the while loop never runs', 'Because each index is pushed once and popped at most once', 'Because the array is sorted', 'Because it uses binary search'],
        answer: 1,
        explain: 'Across the whole run, there are at most n pushes and n pops, so the total work of the inner loop is bounded by O(n).',
      },
    },
    kn: {
      hook: 'ಹೊಸ ಅಂಶ ಬಂದಾಗ, ತನ್ನಿಂದ ಚಿಕ್ಕದಾಗಿರುವ ಎಲ್ಲಾ ಕಾಯುತ್ತಿರುವ ಅಂಶಗಳಿಗೆ ಅದು ಉತ್ತರ ಕೊಡುತ್ತದೆ. ಯಾರು ಇನ್ನೂ ಕಾಯುತ್ತಿದ್ದಾರೆ ಎಂದು ಸ್ಟಾಕ್ ನೆನಪಿಡುತ್ತದೆ.',
      sections: [
        ['ಕಾಯುವ ಕೊಠಡಿ', 'ಎಡದಿಂದ ಬಲಕ್ಕೆ ಸ್ಕ್ಯಾನ್. ಮುಂದಿನ ದೊಡ್ಡ ಅಂಶ ಇನ್ನೂ ಗೊತ್ತಿಲ್ಲದ ಇಂಡೆಕ್ಸ್‌ಗಳನ್ನು ಇಟ್ಟುಕೊಳ್ಳಿ. x ಬಂದಾಗ, x ಗಿಂತ ಚಿಕ್ಕದಾದ ಎಲ್ಲಾ ಕಾಯುತ್ತಿರುವ ಮೌಲ್ಯಗಳಿಗೆ ಉತ್ತರ ಸಿಕ್ಕಿದೆ — ಅವನ್ನು pop ಮಾಡಿ x ದಾಖಲಿಸಿ. x ತನ್ನ ಉತ್ತರಕ್ಕಾಗಿ ಕಾಯಲು push ಮಾಡಿ.'],
        ['ಇದು O(n), O(n²) ಏಕೆ ಅಲ್ಲ', 'ಒಳಗಿನ while ಲೂಪ್ ದುಬಾರಿ ಕಾಣಬಹುದು, ಆದರೆ ಪ್ರತಿ ಇಂಡೆಕ್ಸ್ ಒಮ್ಮೆ push ಮತ್ತು ಹೆಚ್ಚೆಂದರೆ ಒಮ್ಮೆ pop ಆಗುತ್ತದೆ. ಒಟ್ಟು push ಮತ್ತು pop ಹೆಚ್ಚೆಂದರೆ n, ಆದ್ದರಿಂದ ಒಟ್ಟು O(n).'],
        ['ಗುರುತಿಸಬೇಕಾದ ರೂಪಾಂತರಗಳು', 'ಮುಂದಿನ ದೊಡ್ಡದು → ಕಡಿಮೆಯಾಗುವ ಸ್ಟಾಕ್. ಹಿಂದಿನ ಚಿಕ್ಕದು → ಹೆಚ್ಚುವ ಸ್ಟಾಕ್. Daily temperatures, stock span, largest rectangle in histogram — ಎಲ್ಲವೂ ಅದೇ ಕಾಯುವ ಕೊಠಡಿ ಕಲ್ಪನೆ, ಬೇರೆ ಲೆಕ್ಕಪತ್ರ ಅಷ್ಟೇ.'],
      ],
      keyPoints: [
        'ದೊಡ್ಡ ಮೌಲ್ಯ ಬಂದಾಗ ಕಡಿಮೆಯಾಗುವ ಸ್ಟಾಕ್ next-greater ಉತ್ತರ ನೀಡುತ್ತದೆ.',
        'ಪ್ರತಿ ಇಂಡೆಕ್ಸ್ ಒಮ್ಮೆ push, ಒಮ್ಮೆ pop: ಒಟ್ಟು O(n).',
        'Daily temperatures ಮತ್ತು stock span ಮೊನೊಟೋನಿಕ್ ಸ್ಟಾಕ್ ಸಮಸ್ಯೆಗಳು.',
      ],
      quiz: {
        q: 'while ಲೂಪ್ ಇದ್ದರೂ next-greater-element ಮೊನೊಟೋನಿಕ್ ಸ್ಟಾಕ್ O(n) ಏಕೆ?',
        options: ['while ಲೂಪ್ ಎಂದೂ ಓಡುವುದಿಲ್ಲ', 'ಪ್ರತಿ ಇಂಡೆಕ್ಸ್ ಒಮ್ಮೆ push ಮತ್ತು ಹೆಚ್ಚೆಂದರೆ ಒಮ್ಮೆ pop ಆಗುತ್ತದೆ', 'ಅರೇ ಸಾರ್ಟ್ ಆಗಿರುತ್ತದೆ', 'ಅದು ಬೈನರಿ ಸರ್ಚ್ ಬಳಸುತ್ತದೆ'],
        answer: 1,
        explain: 'ಇಡೀ ಕಾರ್ಯಾಚರಣೆಯಲ್ಲಿ ಹೆಚ್ಚೆಂದರೆ n push ಮತ್ತು n pop; ಆದ್ದರಿಂದ ಒಳಲೂಪ್‌ನ ಒಟ್ಟು ಕೆಲಸ O(n) ಗೆ ಸೀಮಿತ.',
      },
    },
  },

  // ───────────────────────── 8. HASHING CITY ─────────────────────────
  {
    world: 'hashing-city',
    slug: 'hash-maps',
    order: 1,
    title: 'Hash Maps: O(1) Superpowers',
    titleKn: 'ಹ್ಯಾಶ್ ಮ್ಯಾಪ್: O(1) ಮಹಾಶಕ್ತಿ',
    summary: 'Turn a value into an index and trade memory for speed.',
    summaryKn: 'ಮೌಲ್ಯವನ್ನು ಇಂಡೆಕ್ಸ್ ಆಗಿ ಪರಿವರ್ತಿಸಿ ಮತ್ತು ವೇಗಕ್ಕಾಗಿ ಮೆಮೊರಿ ವಿನಿಮಯ ಮಾಡಿ.',
    minutes: 12,
    xpReward: 85,
    visual: 'hash',
    complexity: { time: 'average O(1) lookup/insert', space: 'O(n)' },
    code: {
      language: 'python',
      caption: 'Store what you have seen; the complement is one lookup away.',
      source: `def two_sum(nums, target):
    seen = {}                  # value -> index
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []

print(two_sum([2, 7, 11, 15], 9))  # [0, 1]`,
    },
    en: {
      hook: 'A hash map is a magical index: give it a key, and it jumps straight to the value without scanning.',
      sections: [
        ['Hashing turns keys into buckets', 'A hash function converts a key into an integer, then takes it modulo the number of buckets. A good hash spreads keys evenly so each bucket holds very few entries. Python’s dict handles resizing and collisions for you.'],
        ['Average O(1), worst O(n)', 'With few collisions, lookup and insertion are O(1) on average. If every key hashes to the same bucket, operations degrade to O(n). That is why interview answers say "average O(1)" and why hash flooding attacks exist.'],
        ['The complement trick', 'In Two Sum, for each x you need target − x to have appeared earlier. Store every seen value with its index; one lookup checks the complement. One pass, O(n) time, O(n) space — instead of checking every pair in O(n²).'],
      ],
      keyPoints: [
        'Hash maps provide average O(1) insert, lookup and delete.',
        'Worst case is O(n) when all keys collide.',
        'Two Sum: store seen values, look up target − x in one pass.',
      ],
      quiz: {
        q: 'What is the average-case time complexity of looking up a key in a hash map?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        answer: 0,
        explain: 'With a good hash function and few collisions, the key maps directly to a bucket, so lookup takes constant time on average.',
      },
    },
    kn: {
      hook: 'ಹ್ಯಾಶ್ ಮ್ಯಾಪ್ ಒಂದು ಮಾಯಾ ಇಂಡೆಕ್ಸ್: ಅದಕ್ಕೆ ಕೀಲಿ ಕೊಟ್ಟರೆ ಸ್ಕ್ಯಾನ್ ಮಾಡದೆ ನೇರವಾಗಿ ಮೌಲ್ಯಕ್ಕೆ ಹಾರುತ್ತದೆ.',
      sections: [
        ['ಹ್ಯಾಶಿಂಗ್ ಕೀಲಿಗಳನ್ನು ಬಕೆಟ್ ಆಗಿ ಬದಲಿಸುತ್ತದೆ', 'ಹ್ಯಾಶ್ ಫಂಕ್ಷನ್ ಕೀಲಿಯನ್ನು ಪೂರ್ಣಾಂಕವಾಗಿ ಪರಿವರ್ತಿಸಿ ಬಕೆಟ್ ಸಂಖ್ಯೆಯಿಂದ ಮಾಡ್ಯುಲೋ ಮಾಡುತ್ತದೆ. ಒಳ್ಳೆಯ ಹ್ಯಾಶ್ ಕೀಲಿಗಳನ್ನು ಸಮವಾಗಿ ಹರಡುತ್ತದೆ. Python dict ಸೈಜಿಂಗ್ ಮತ್ತು ಘರ್ಷಣೆಗಳನ್ನು ನಿರ್ವಹಿಸುತ್ತದೆ.'],
        ['ಸರಾಸರಿ O(1), ಕೆಟ್ಟದ್ದು O(n)', 'ಕಡಿಮೆ ಘರ್ಷಣೆಗಳಿದ್ದರೆ ಹುಡುಕಾಟ ಮತ್ತು ಸೇರಿಸುವಿಕೆ ಸರಾಸರಿ O(1). ಎಲ್ಲಾ ಕೀಲಿಗಳು ಒಂದೇ ಬಕೆಟ್‌ಗೆ ಬಿದ್ದರೆ O(n). ಆದ್ದರಿಂದಲೇ "ಸರಾಸರಿ O(1)" ಎನ್ನುತ್ತೇವೆ.'],
        ['ಕಾಂಪ್ಲಿಮೆಂಟ್ ತಂತ್ರ', 'Two Sum ನಲ್ಲಿ ಪ್ರತಿ x ಗೆ target − x ಮೊದಲೇ ಬಂದಿದೆಯೇ ನೋಡಬೇಕು. ಕಂಡ ಪ್ರತಿ ಮೌಲ್ಯವನ್ನೂ ಅದರ ಇಂಡೆಕ್ಸ್ ಜೊತೆ ಇಡಿ; ಒಂದು ಹುಡುಕಾಟ ಸಾಕು. ಒಂದೇ ಸುತ್ತು, O(n) ಸಮಯ, O(n) ಸ್ಪೇಸ್ — O(n²) ಜೋಡಿ ಪರೀಕ್ಷೆಗಿಂತ ಉತ್ತಮ.'],
      ],
      keyPoints: [
        'ಹ್ಯಾಶ್ ಮ್ಯಾಪ್ ಸರಾಸರಿ O(1) ಸೇರಿಸು/ಹುಡುಕು/ತೆಗೆ.',
        'ಎಲ್ಲಾ ಕೀಲಿಗಳು ಘರ್ಷಿಸಿದರೆ ಕೆಟ್ಟದ್ದು O(n).',
        'Two Sum: ಕಂಡ ಮೌಲ್ಯ ಇಟ್ಟು target − x ಒಂದೇ ಸುತ್ತಿನಲ್ಲಿ ಹುಡುಕಿ.',
      ],
      quiz: {
        q: 'ಹ್ಯಾಶ್ ಮ್ಯಾಪ್‌ನಲ್ಲಿ ಕೀಲಿ ಹುಡುಕುವ ಸರಾಸರಿ ಸಮಯ ಸಂಕೀರ್ಣತೆ?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        answer: 0,
        explain: 'ಒಳ್ಳೆಯ ಹ್ಯಾಶ್ ಮತ್ತು ಕಡಿಮೆ ಘರ್ಷಣೆಗಳಿದ್ದರೆ ಕೀಲಿ ನೇರವಾಗಿ ಬಕೆಟ್‌ಗೆ ಹೋಗುತ್ತದೆ; ಸರಾಸರಿ ಸ್ಥಿರ ಸಮಯ.',
      },
    },
  },
  {
    world: 'hashing-city',
    slug: 'sets-frequency-maps',
    order: 2,
    title: 'Sets & Frequency Maps',
    titleKn: 'ಸೆಟ್ ಮತ್ತು ಫ್ರೀಕ್ವೆನ್ಸಿ ಮ್ಯಾಪ್',
    summary: 'Answer “have I seen this?” and “how many times?” instantly.',
    summaryKn: '"ಇದನ್ನು ನೋಡಿದ್ದೇನೆಯೇ?" ಮತ್ತು "ಎಷ್ಟು ಬಾರಿ?" ಎಂಬ ಪ್ರಶ್ನೆಗಳಿಗೆ ತಕ್ಷಣ ಉತ್ತರಿಸಿ.',
    minutes: 11,
    xpReward: 85,
    visual: 'hash',
    complexity: { time: 'O(n)', space: 'O(k)' },
    code: {
      language: 'python',
      caption: 'Count first, then scan for the first count of one.',
      source: `from collections import Counter

def first_unique_char(s):
    count = Counter(s)
    for i, ch in enumerate(s):
        if count[ch] == 1:
            return i
    return -1

print(first_unique_char("monster"))  # 0
print(first_unique_char("aabb"))     # -1`,
    },
    en: {
      hook: 'Many array problems are really questions about membership and counts. A set or frequency map answers both without nested loops.',
      sections: [
        ['Sets answer existence', 'A set stores unique keys. Checking `x in seen` is average O(1). Use a set for duplicate detection, intersection, or "have I visited this node/value before?" in graph and array problems.'],
        ['Frequency maps answer counts', 'A dictionary mapping value → count lets you compare anagrams, find the majority element, or locate the first unique character. Python’s Counter builds it in one line.'],
        ['Two passes are still O(n)', 'Counting all characters is one pass; scanning for the first count of one is a second. Two linear passes are still O(n). The map uses O(k) space where k is the number of distinct keys.'],
      ],
      keyPoints: [
        'Sets give average O(1) membership tests.',
        'Frequency maps count occurrences in one pass.',
        'Two linear passes are still O(n), with O(k) extra space.',
      ],
      quiz: {
        q: 'What is the average time complexity of checking whether a value exists in a set of n elements?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        answer: 0,
        explain: 'The set hashes the value and checks the corresponding bucket directly, which is O(1) on average.',
      },
    },
    kn: {
      hook: 'ಅನೇಕ ಅರೇ ಸಮಸ್ಯೆಗಳು ವಾಸ್ತವವಾಗಿ ಸದಸ್ಯತ್ವ ಮತ್ತು ಎಣಿಕೆಯ ಪ್ರಶ್ನೆಗಳು. ಸೆಟ್ ಅಥವಾ ಫ್ರೀಕ್ವೆನ್ಸಿ ಮ್ಯಾಪ್ ಒಳಲೂಪ್ ಇಲ್ಲದೆ ಎರಡಕ್ಕೂ ಉತ್ತರಿಸುತ್ತದೆ.',
      sections: [
        ['ಸೆಟ್ ಅಸ್ತಿತ್ವಕ್ಕೆ ಉತ್ತರ', 'ಸೆಟ್ ಅನನ್ಯ ಕೀಲಿಗಳನ್ನು ಇಡುತ್ತದೆ. `x in seen` ಸರಾಸರಿ O(1). ನಕಲು ಪತ್ತೆ, ಇಂಟರ್ಸೆಕ್ಷನ್, ಅಥವಾ ಗ್ರಾಫ್‌ನಲ್ಲಿ "ಈ ನೋಡ್ ನೋಡಿದ್ದೇನೆಯೇ?" ಗೆ ಸೆಟ್ ಬಳಸಿ.'],
        ['ಫ್ರೀಕ್ವೆನ್ಸಿ ಮ್ಯಾಪ್ ಎಣಿಕೆಗೆ ಉತ್ತರ', 'ಮೌಲ್ಯ → ಎಣಿಕೆ ಎಂಬ ಡಿಕ್ಷನರಿಯಿಂದ ಅನಾಗ್ರಾಮ್ ಹೋಲಿಕೆ, ಬಹುಸಂಖ್ಯಾತ ಅಂಶ, ಮೊದಲ ಅನನ್ಯ ಅಕ್ಷರ ಕಂಡುಹಿಡಿಯಬಹುದು. Python ನ Counter ಒಂದೇ ಸಾಲಿನಲ್ಲಿ ಕಟ್ಟುತ್ತದೆ.'],
        ['ಎರಡು ಸುತ್ತುಗಳೂ O(n)', 'ಎಲ್ಲಾ ಅಕ್ಷರ ಎಣಿಕೆ ಒಂದು ಸುತ್ತು; ಮೊದಲ ಎಣಿಕೆ 1 ಇರುವುದನ್ನು ಹುಡುಕುವುದು ಇನ್ನೊಂದು. ಎರಡು ರೇಖೀಯ ಸುತ್ತುಗಳೂ O(n). ಮ್ಯಾಪ್ O(k) ಸ್ಪೇಸ್ ಬಳಸುತ್ತದೆ (k ವಿಭಿನ್ನ ಕೀಲಿಗಳು).'],
      ],
      keyPoints: [
        'ಸೆಟ್ ಸರಾಸರಿ O(1) ಸದಸ್ಯತ್ವ ಪರೀಕ್ಷೆ ನೀಡುತ್ತದೆ.',
        'ಫ್ರೀಕ್ವೆನ್ಸಿ ಮ್ಯಾಪ್ ಒಂದೇ ಸುತ್ತಿನಲ್ಲಿ ಎಣಿಕೆ ಮಾಡುತ್ತದೆ.',
        'ಎರಡು ರೇಖೀಯ ಸುತ್ತುಗಳೂ O(n), O(k) ಹೆಚ್ಚುವರಿ ಸ್ಪೇಸ್.',
      ],
      quiz: {
        q: 'n ಅಂಶಗಳ ಸೆಟ್‌ನಲ್ಲಿ ಮೌಲ್ಯ ಇದೆಯೇ ಎಂದು ಪರೀಕ್ಷಿಸುವ ಸರಾಸರಿ ಸಮಯ ಸಂಕೀರ್ಣತೆ?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        answer: 0,
        explain: 'ಸೆಟ್ ಮೌಲ್ಯವನ್ನು ಹ್ಯಾಶ್ ಮಾಡಿ ಸಂಬಂಧಿತ ಬಕೆಟ್ ನೇರವಾಗಿ ಪರೀಕ್ಷಿಸುತ್ತದೆ; ಸರಾಸರಿ O(1).',
      },
    },
  },
  {
    world: 'hashing-city',
    slug: 'prefix-sum-hashing',
    order: 3,
    title: 'Prefix Sums + Hashing',
    titleKn: 'ಪ್ರಿಫಿಕ್ಸ್ ಸಮ್ + ಹ್ಯಾಶಿಂಗ್',
    summary: 'Count subarrays with a target sum in one pass.',
    summaryKn: 'ಒಂದೇ ಸುತ್ತಿನಲ್ಲಿ ಗುರಿ ಮೊತ್ತದ ಉಪಅರೇಗಳನ್ನು ಎಣಿಸಿ.',
    minutes: 14,
    xpReward: 95,
    visual: 'hash',
    complexity: { time: 'O(n)', space: 'O(n)' },
    code: {
      language: 'python',
      caption: 'If prefix[j] − prefix[i] = k, then prefix[i] = prefix[j] − k.',
      source: `def subarray_sum(nums, k):
    count = 0
    prefix = 0
    seen = {0: 1}              # prefix sum → how often it occurred
    for x in nums:
        prefix += x
        count += seen.get(prefix - k, 0)
        seen[prefix] = seen.get(prefix, 0) + 1
    return count

print(subarray_sum([1, 2, 3], 3))   # 2 → [1,2], [3]
print(subarray_sum([1, -1, 0], 0))  # 3`,
    },
    en: {
      hook: 'A prefix sum is a running total. Two prefix sums and a subtraction describe any contiguous subarray.',
      sections: [
        ['From sums to differences', 'Let prefix[j] be the sum of the first j numbers. The sum of the subarray (i, j] is prefix[j] − prefix[i]. We want this to equal k, which means prefix[i] = prefix[j] − k.'],
        ['A hash map counts earlier prefixes', 'As you scan, look up how many times (prefix − k) has appeared. Each occurrence forms a valid subarray ending here. Then increment the count of the current prefix. Initialise {0: 1} so subarrays starting at index 0 are counted.'],
        ['Negative numbers are welcome', 'Sliding windows fail with negatives because the sum is not monotonic. Prefix sums plus a hash map handle any integers in O(n) time and O(n) space.'],
      ],
      keyPoints: [
        'Subarray sum (i, j] = prefix[j] − prefix[i].',
        'Count earlier prefix sums equal to current prefix − k.',
        'Works with negative numbers, unlike a plain sliding window.',
      ],
      quiz: {
        q: 'Why is {0: 1} used to initialise the prefix-sum hash map?',
        options: ['To avoid division by zero', 'To count subarrays that start at index 0', 'To sort the array', 'To make the map empty'],
        answer: 1,
        explain: 'A subarray starting at index 0 has prefix[i] = 0 before any elements. Initialising 0 with count 1 lets prefix[j] − k = 0 match it.',
      },
    },
    kn: {
      hook: 'ಪ್ರಿಫಿಕ್ಸ್ ಸಮ್ ಎಂದರೆ ಓಟದ ಮೊತ್ತ. ಎರಡು ಪ್ರಿಫಿಕ್ಸ್ ಸಮ್‌ಗಳ ವ್ಯವಕಲನ ಯಾವುದೇ ನಿರಂತರ ಉಪಅರೇಯನ್ನು ವಿವರಿಸುತ್ತದೆ.',
      sections: [
        ['ಮೊತ್ತದಿಂದ ವ್ಯತ್ಯಾಸಕ್ಕೆ', 'ಮೊದಲ j ಸಂಖ್ಯೆಗಳ ಮೊತ್ತ prefix[j] ಎಂದು ಇಟ್ಟುಕೊಳ್ಳಿ. ಉಪಅರೇ (i, j] ಮೊತ್ತ = prefix[j] − prefix[i]. ಇದು k ಆಗಬೇಕು, ಅಂದರೆ prefix[i] = prefix[j] − k.'],
        ['ಹ್ಯಾಶ್ ಮ್ಯಾಪ್ ಹಿಂದಿನ ಪ್ರಿಫಿಕ್ಸ್ ಎಣಿಸುತ್ತದೆ', 'ಸ್ಕ್ಯಾನ್ ಮಾಡುವಾಗ (prefix − k) ಎಷ್ಟು ಬಾರಿ ಬಂದಿದೆ ಎಂದು ನೋಡಿ. ಪ್ರತಿ ಬಾರಿಯೂ ಇಲ್ಲಿ ಕೊನೆಗೊಳ್ಳುವ ಸರಿಯಾದ ಉಪಅರೇ. ನಂತರ ಪ್ರಸ್ತುತ ಪ್ರಿಫಿಕ್ಸ್ ಎಣಿಕೆ ಹೆಚ್ಚಿಸಿ. ಇಂಡೆಕ್ಸ್ 0 ರಿಂದ ಆರಂಭವಾಗುವ ಉಪಅರೇಗಳಿಗಾಗಿ {0: 1} ನಿಂದ ಆರಂಭಿಸಿ.'],
        ['ಋಣ ಸಂಖ್ಯೆಗಳಿಗೂ ಸರಿಹೊಂದುತ್ತದೆ', 'ಋಣ ಸಂಖ್ಯೆಗಳಿದ್ದರೆ ಸ್ಲೈಡಿಂಗ್ ವಿಂಡೋ ವಿಫಲವಾಗುತ್ತದೆ — ಮೊತ್ತ ಮೊನೊಟೋನಿಕ್ ಆಗಿಲ್ಲ. ಪ್ರಿಫಿಕ್ಸ್ ಸಮ್ + ಹ್ಯಾಶ್ ಮ್ಯಾಪ್ ಯಾವುದೇ ಪೂರ್ಣಾಂಕಗಳಿಗೆ O(n) ಸಮಯ, O(n) ಸ್ಪೇಸ್.'],
      ],
      keyPoints: [
        'ಉಪಅರೇ ಮೊತ್ತ (i, j] = prefix[j] − prefix[i].',
        'ಪ್ರಸ್ತುತ ಪ್ರಿಫಿಕ್ಸ್ − k ಗೆ ಸಮಾನವಾದ ಹಿಂದಿನ ಪ್ರಿಫಿಕ್ಸ್ ಎಣಿಸಿ.',
        'ಋಣ ಸಂಖ್ಯೆಗಳಿಗೂ ಕೆಲಸ ಮಾಡುತ್ತದೆ; ಸಾಮಾನ್ಯ ಸ್ಲೈಡಿಂಗ್ ವಿಂಡೋ ಆಗುವುದಿಲ್ಲ.',
      ],
      quiz: {
        q: 'ಪ್ರಿಫಿಕ್ಸ್-ಸಮ್ ಹ್ಯಾಶ್ ಮ್ಯಾಪ್ ಅನ್ನು {0: 1} ನಿಂದ ಆರಂಭಿಸುವುದು ಏಕೆ?',
        options: ['ಶೂನ್ಯದಿಂದ ಭಾಗಿಸುವುದನ್ನು ತಪ್ಪಿಸಲು', 'ಇಂಡೆಕ್ಸ್ 0 ರಿಂದ ಆರಂಭವಾಗುವ ಉಪಅರೇಗಳನ್ನು ಎಣಿಸಲು', 'ಅರೇ ಸಾರ್ಟ್ ಮಾಡಲು', 'ಮ್ಯಾಪ್ ಖಾಲಿ ಮಾಡಲು'],
        answer: 1,
        explain: 'ಇಂಡೆಕ್ಸ್ 0 ರಿಂದ ಆರಂಭವಾಗುವ ಉಪಅರೇಗೆ ಯಾವ ಅಂಶಕ್ಕೂ ಮೊದಲು prefix[i] = 0. 0 ಗೆ ಎಣಿಕೆ 1 ಕೊಟ್ಟರೆ prefix[j] − k = 0 ಆಗಿ ಅದು ಹೊಂದುತ್ತದೆ.',
      },
    },
  },

  // ───────────────────────── 9. TREE KINGDOM ─────────────────────────
  {
    world: 'tree-kingdom',
    slug: 'tree-traversals',
    order: 1,
    title: 'Tree Traversals: Four Ways to See',
    titleKn: 'ಟ್ರೀ ಟ್ರಾವರ್ಸಲ್: ನೋಡುವ ನಾಲ್ಕು ದಾರಿಗಳು',
    summary: 'Preorder, inorder, postorder and level order — and when each matters.',
    summaryKn: 'ಪ್ರೀಆರ್ಡರ್, ಇನ್‌ಆರ್ಡರ್, ಪೋಸ್ಟ್‌ಆರ್ಡರ್ ಮತ್ತು ಲೆವೆಲ್ ಆರ್ಡರ್ — ಮತ್ತು ಯಾವುದು ಯಾವಾಗ ಮುಖ್ಯ.',
    minutes: 13,
    xpReward: 85,
    visual: 'tree',
    complexity: { time: 'O(n)', space: 'O(h) recursion / O(width) BFS' },
    code: {
      language: 'python',
      caption: 'The only difference is where you visit the node relative to its children.',
      source: `class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def preorder(node, out):
    if not node: return
    out.append(node.val)        # visit
    preorder(node.left, out)    # left
    preorder(node.right, out)   # right

def inorder(node, out):
    if not node: return
    inorder(node.left, out)
    out.append(node.val)        # visit between children
    inorder(node.right, out)

def postorder(node, out):
    if not node: return
    postorder(node.left, out)
    postorder(node.right, out)
    out.append(node.val)        # visit last`,
    },
    en: {
      hook: 'A tree has no single "correct" order. Each traversal answers a different question about structure.',
      sections: [
        ['Preorder: copy the tree', 'Visit the node, then left, then right. The root comes first, which makes preorder natural for serialising a tree or cloning it.'],
        ['Inorder: sorted output for BSTs', 'Visit left, node, right. On a binary search tree this produces values in ascending order — a fact used in dozens of interview problems, from validating a BST to finding the k-th smallest element.'],
        ['Postorder and level order', 'Postorder visits children before the node, so it is perfect for computing heights, sizes or deletions. Level order uses a queue and visits the tree floor by floor, which gives minimum depth and right-side views.'],
      ],
      keyPoints: [
        'Preorder: node → left → right; used for copying/serialising.',
        'Inorder on a BST yields sorted values.',
        'Postorder computes child-dependent values; level order uses a queue.',
      ],
      quiz: {
        q: 'Which traversal of a Binary Search Tree visits nodes in ascending sorted order?',
        options: ['Preorder', 'Inorder', 'Postorder', 'Level order'],
        answer: 1,
        explain: 'Inorder visits the entire left subtree (smaller keys), then the node, then the right subtree (larger keys), producing sorted order in a BST.',
      },
    },
    kn: {
      hook: 'ಮರಕ್ಕೆ ಒಂದೇ "ಸರಿಯಾದ" ಕ್ರಮ ಇಲ್ಲ. ಪ್ರತಿ ಟ್ರಾವರ್ಸಲ್ ರಚನೆಯ ಬಗ್ಗೆ ಬೇರೆ ಪ್ರಶ್ನೆಗೆ ಉತ್ತರ ನೀಡುತ್ತದೆ.',
      sections: [
        ['ಪ್ರೀಆರ್ಡರ್: ಮರವನ್ನು ನಕಲಿಸು', 'ಮೊದಲು ನೋಡ್, ನಂತರ ಎಡ, ನಂತರ ಬಲ. ಮೂಲ ಮೊದಲು ಬರುವುದರಿಂದ ಮರವನ್ನು ಸೀರಿಯಲೈಸ್ ಮಾಡಲು ಅಥವಾ ಕ್ಲೋನ್ ಮಾಡಲು ಸೂಕ್ತ.'],
        ['ಇನ್‌ಆರ್ಡರ್: BST ಗೆ ಸಾರ್ಟ್ ಔಟ್‌ಪುಟ್', 'ಎಡ, ನೋಡ್, ಬಲ. ಬೈನರಿ ಸರ್ಚ್ ಟ್ರೀ ಮೇಲೆ ಇದು ಮೌಲ್ಯಗಳನ್ನು ಏರಿಕೆ ಕ್ರಮದಲ್ಲಿ ನೀಡುತ್ತದೆ — BST ಪರಿಶೀಲನೆ, k-ನೇ ಚಿಕ್ಕ ಅಂಶ ಸೇರಿ ಅನೇಕ ಸಮಸ್ಯೆಗಳಲ್ಲಿ ಬಳಕೆ.'],
        ['ಪೋಸ್ಟ್‌ಆರ್ಡರ್ ಮತ್ತು ಲೆವೆಲ್ ಆರ್ಡರ್', 'ಪೋಸ್ಟ್‌ಆರ್ಡರ್ ಮಕ್ಕಳನ್ನು ಮೊದಲು ನೋಡುತ್ತದೆ; ಎತ್ತರ, ಗಾತ್ರ, ಅಳಿಸುವಿಕೆಗೆ ಸೂಕ್ತ. ಲೆವೆಲ್ ಆರ್ಡರ್ ಕ್ಯೂ ಬಳಸಿ ಮಹಡಿ ಮಹಡಿಯಾಗಿ ಸುತ್ತುತ್ತದೆ; ಕನಿಷ್ಠ ಆಳ ಮತ್ತು ಬಲ-ನೋಟಕ್ಕೆ ಉಪಯುಕ್ತ.'],
      ],
      keyPoints: [
        'ಪ್ರೀಆರ್ಡರ್: ನೋಡ್ → ಎಡ → ಬಲ; ನಕಲು/ಸೀರಿಯಲೈಸ್‌ಗೆ.',
        'BST ಮೇಲೆ ಇನ್‌ಆರ್ಡರ್ ಸಾರ್ಟ್ ಆದ ಮೌಲ್ಯ ನೀಡುತ್ತದೆ.',
        'ಪೋಸ್ಟ್‌ಆರ್ಡರ್ ಮಕ್ಕಳ ಅವಲಂಬಿತ ಮೌಲ್ಯ ಲೆಕ್ಕಿಸುತ್ತದೆ; ಲೆವೆಲ್ ಆರ್ಡರ್ ಕ್ಯೂ ಬಳಸುತ್ತದೆ.',
      ],
      quiz: {
        q: 'ಬೈನರಿ ಸರ್ಚ್ ಟ್ರೀಯ ಯಾವ ಟ್ರಾವರ್ಸಲ್ ನೋಡ್‌ಗಳನ್ನು ಏರಿಕೆ ಸಾರ್ಟ್ ಕ್ರಮದಲ್ಲಿ ನೋಡುತ್ತದೆ?',
        options: ['ಪ್ರೀಆರ್ಡರ್', 'ಇನ್‌ಆರ್ಡರ್', 'ಪೋಸ್ಟ್‌ಆರ್ಡರ್', 'ಲೆವೆಲ್ ಆರ್ಡರ್'],
        answer: 1,
        explain: 'ಇನ್‌ಆರ್ಡರ್ ಎಡ ಉಪಮರ (ಚಿಕ್ಕ ಕೀಲಿಗಳು), ನಂತರ ನೋಡ್, ನಂತರ ಬಲ ಉಪಮರ (ದೊಡ್ಡ ಕೀಲಿಗಳು) — BST ಯಲ್ಲಿ ಇದು ಸಾರ್ಟ್ ಕ್ರಮ.',
      },
    },
  },
  {
    world: 'tree-kingdom',
    slug: 'bst-operations',
    order: 2,
    title: 'Binary Search Trees',
    titleKn: 'ಬೈನರಿ ಸರ್ಚ್ ಟ್ರೀ',
    summary: 'Keep the left-smaller, right-larger invariant and validate it with bounds.',
    summaryKn: 'ಎಡ-ಚಿಕ್ಕ, ಬಲ-ದೊಡ್ಡ ನಿಯಮ ಇಟ್ಟುಕೊಳ್ಳಿ ಮತ್ತು ಮಿತಿಗಳಿಂದ ಪರಿಶೀಲಿಸಿ.',
    minutes: 12,
    xpReward: 90,
    visual: 'tree',
    complexity: { time: 'search/insert O(h), balanced O(log n)', space: 'O(h)' },
    code: {
      language: 'python',
      caption: 'Pass allowed bounds down the tree — comparing only with the parent is not enough.',
      source: `def is_valid_bst(node, low=float("-inf"), high=float("inf")):
    if not node:
        return True
    if not (low < node.val < high):
        return False
    return (is_valid_bst(node.left, low, node.val) and
            is_valid_bst(node.right, node.val, high))

def search(node, target):
    while node:
        if target == node.val:
            return node
        node = node.left if target < node.val else node.right
    return None`,
    },
    en: {
      hook: 'A BST is a sorted array folded into a tree. Every comparison throws away half the remaining possibilities — if the tree is balanced.',
      sections: [
        ['The BST invariant', 'For every node, all values in its left subtree are smaller and all values in its right subtree are larger. This global rule lets search, insert and delete follow a single root-to-leaf path of length h.'],
        ['Height decides everything', 'A balanced BST has height O(log n), so search is O(log n). Insert sorted data and you get a chain of height n, degrading every operation to O(n). Self-balancing trees (AVL, red-black) rotate to keep height logarithmic.'],
        ['Validate with bounds, not parents', 'Checking only node.left < node < node.right misses violations deeper down. Pass an allowed (low, high) interval: the left child inherits high = node.val, the right child inherits low = node.val.'],
      ],
      keyPoints: [
        'Left subtree < node < right subtree for every node, not just children.',
        'Operations are O(h); balanced h = log n, skewed h = n.',
        'Validate a BST by carrying low/high bounds down the recursion.',
      ],
      quiz: {
        q: 'What is the worst-case time complexity of searching in an unbalanced BST with n nodes?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        answer: 2,
        explain: 'If the tree is a single chain of height n, search may have to follow all n links, so the worst case is O(n).',
      },
    },
    kn: {
      hook: 'BST ಎಂದರೆ ಮರವಾಗಿ ಮಡಚಿದ ಸಾರ್ಟ್ ಅರೇ. ಪ್ರತಿ ಹೋಲಿಕೆ ಉಳಿದ ಅರ್ಧ ಸಾಧ್ಯತೆಗಳನ್ನು ಬಿಸಾಡುತ್ತದೆ — ಮರ ಸಮತೋಲಿತವಾಗಿದ್ದರೆ.',
      sections: [
        ['BST ನಿಯಮ', 'ಪ್ರತಿ ನೋಡ್‌ಗೂ ಅದರ ಎಡ ಉಪಮರದ ಎಲ್ಲಾ ಮೌಲ್ಯಗಳು ಚಿಕ್ಕವು, ಬಲ ಉಪಮರದವು ದೊಡ್ಡವು. ಈ ಜಾಗತಿಕ ನಿಯಮದಿಂದ ಹುಡುಕಾಟ, ಸೇರಿಸುವಿಕೆ, ತೆಗೆಯುವಿಕೆ ಒಂದೇ ಮೂಲ-ಎಲೆ ದಾರಿಯಲ್ಲಿ h ಉದ್ದ ನಡೆಯುತ್ತವೆ.'],
        ['ಎತ್ತರವೇ ಎಲ್ಲವನ್ನೂ ನಿರ್ಧರಿಸುತ್ತದೆ', 'ಸಮತೋಲಿತ BST ಎತ್ತರ O(log n) → ಹುಡುಕಾಟ O(log n). ಸಾರ್ಟ್ ಆದ ಡೇಟಾ ಸೇರಿಸಿದರೆ n ಎತ್ತರದ ಸರಪಳಿ, ಎಲ್ಲವೂ O(n). ಸ್ವಯಂ-ಸಮತೋಲಿತ ಮರಗಳು (AVL, ರೆಡ್-ಬ್ಲ್ಯಾಕ್) ತಿರುಗಿಸಿ ಎತ್ತರ ಲಾಗರಿದಮಿಕ್ ಆಗಿಡುತ್ತವೆ.'],
        ['ಪೋಷಕರೊಂದಿಗಲ್ಲ, ಮಿತಿಗಳೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ', 'node.left < node < node.right ಮಾತ್ರ ನೋಡಿದರೆ ಆಳದಲ್ಲಿನ ಉಲ್ಲಂಘನೆ ತಪ್ಪಿಹೋಗುತ್ತದೆ. ಅನುಮತಿಸಿದ (low, high) ವ್ಯಾಪ್ತಿ ಕೆಳಕ್ಕೆ ಕಳುಹಿಸಿ: ಎಡ ಮಗು high = node.val, ಬಲ ಮಗು low = node.val ಪಡೆಯುತ್ತದೆ.'],
      ],
      keyPoints: [
        'ಪ್ರತಿ ನೋಡ್‌ಗೂ ಎಡ ಉಪಮರ < ನೋಡ್ < ಬಲ ಉಪಮರ; ಮಕ್ಕಳೊಂದಿಗೆ ಮಾತ್ರ ಅಲ್ಲ.',
        'ಕಾರ್ಯಗಳು O(h); ಸಮತೋಲಿತ h = log n, ವಕ್ರ h = n.',
        'low/high ಮಿತಿಗಳನ್ನು ಕೆಳಕ್ಕೆ ಕಳುಹಿಸಿ BST ಪರಿಶೀಲಿಸಿ.',
      ],
      quiz: {
        q: 'n ನೋಡ್‌ಗಳ ಅಸಮತೋಲಿತ BST ಯಲ್ಲಿ ಹುಡುಕಾಟದ ಕೆಟ್ಟ ಪ್ರಕರಣದ ಸಮಯ ಸಂಕೀರ್ಣತೆ?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        answer: 2,
        explain: 'ಮರ n ಎತ್ತರದ ಒಂದೇ ಸರಪಳಿಯಾಗಿದ್ದರೆ ಹುಡುಕಾಟ ಎಲ್ಲಾ n ಲಿಂಕ್ ನಡೆಯಬೇಕು; ಆದ್ದರಿಂದ O(n).',
      },
    },
  },
  {
    world: 'tree-kingdom',
    slug: 'lca-and-diameter',
    order: 3,
    title: 'LCA, Diameter & Tree DP',
    titleKn: 'LCA, ವ್ಯಾಸ ಮತ್ತು ಟ್ರೀ DP',
    summary: 'Combine children’s answers on the way back up the recursion.',
    summaryKn: 'ರಿಕರ್ಶನ್ ಹಿಂತಿರುಗುವಾಗ ಮಕ್ಕಳ ಉತ್ತರಗಳನ್ನು ಸೇರಿಸಿ.',
    minutes: 15,
    xpReward: 95,
    visual: 'tree',
    complexity: { time: 'O(n)', space: 'O(h)' },
    code: {
      language: 'python',
      caption: 'Diameter = tallest left path + tallest right path at some node.',
      source: `def diameter(root):
    best = 0
    def height(node):
        nonlocal best
        if not node:
            return 0
        left = height(node.left)
        right = height(node.right)
        best = max(best, left + right)   # path through this node
        return 1 + max(left, right)      # height to parent
    height(root)
    return best

def lca(node, p, q):
    if not node or node is p or node is q:
        return node
    left = lca(node.left, p, q)
    right = lca(node.right, p, q)
    if left and right:
        return node          # p and q split here
    return left or right`,
    },
    en: {
      hook: 'Tree problems rarely need a fancy data structure. They need a postorder function that returns the right summary to its parent.',
      sections: [
        ['Lowest common ancestor', 'The LCA of p and q is the deepest node whose subtree contains both. Recursively search left and right. If both sides return a non-null node, p and q split here, so the current node is the LCA. If only one side returns, that side holds the answer.'],
        ['Diameter is not just height', 'The longest path between any two nodes may or may not pass through the root. At each node, the best path through it has length leftHeight + rightHeight. Take the maximum over all nodes while returning height upward.'],
        ['The postorder template', 'Return one value to the parent (height, sum, count) and update a global or nonlocal answer using both children. Once you recognise this template, path-sum, balanced-tree and house-robber-on-trees all fall quickly.'],
      ],
      keyPoints: [
        'LCA: if recursion finds targets on both sides, the current node is the LCA.',
        'Diameter through a node = left height + right height (in edges).',
        'Postorder returns a summary upward while updating a global best.',
      ],
      quiz: {
        q: 'In a tree, the diameter path through a node has length equal to what?',
        options: ['Left height × right height', 'Left height + right height (in edges)', 'Max(left height, right height)', 'Number of leaves'],
        answer: 1,
        explain: 'The path goes down the deepest leaf on the left and up through the node and down the deepest leaf on the right, so its edge count is leftHeight + rightHeight.',
      },
    },
    kn: {
      hook: 'ಟ್ರೀ ಸಮಸ್ಯೆಗಳಿಗೆ ಸಾಮಾನ್ಯವಾಗಿ ವಿಶೇಷ ಡೇಟಾ ಸ್ಟ್ರಕ್ಚರ್ ಬೇಕಿಲ್ಲ. ಪೋಷಕರಿಗೆ ಸರಿಯಾದ ಸಾರಾಂಶ return ಮಾಡುವ ಪೋಸ್ಟ್‌ಆರ್ಡರ್ ಫಂಕ್ಷನ್ ಸಾಕು.',
      sections: [
        ['ಕನಿಷ್ಠ ಸಾಮಾನ್ಯ ಪೂರ್ವಜ (LCA)', 'p ಮತ್ತು q ಎರಡನ್ನೂ ತನ್ನ ಉಪಮರದಲ್ಲಿ ಹೊಂದಿರುವ ಆಳವಾದ ನೋಡ್ LCA. ಎಡ ಮತ್ತು ಬಲ ಎರಡನ್ನೂ ರಿಕರ್ಸಿವ್ ಆಗಿ ಹುಡುಕಿ. ಎರಡೂ ಕಡೆ null ಅಲ್ಲದ ನೋಡ್ ನೀಡಿದರೆ p ಮತ್ತು q ಇಲ್ಲಿ ಬೇರ್ಪಡುತ್ತವೆ; ಪ್ರಸ್ತುತ ನೋಡ್ LCA. ಒಂದೇ ಕಡೆ ಸಿಕ್ಕರೆ ಅದೇ ಉತ್ತರ.'],
        ['ವ್ಯಾಸ ಎಂದರೆ ಕೇವಲ ಎತ್ತರವಲ್ಲ', 'ಯಾವುದೇ ಎರಡು ನೋಡ್‌ಗಳ ನಡುವಿನ ದೀರ್ಘ ದಾರಿ ಮೂಲದ ಮೂಲಕ ಹೋಗಬಹುದು ಅಥವಾ ಇಲ್ಲ. ಪ್ರತಿ ನೋಡ್‌ನಲ್ಲಿ ಅದರ ಮೂಲಕ ಹೋಗುವ ಉತ್ತಮ ದಾರಿಯ ಉದ್ದ leftHeight + rightHeight. ಎತ್ತರವನ್ನು ಮೇಲಕ್ಕೆ return ಮಾಡುವಾಗ ಎಲ್ಲಾ ನೋಡ್‌ಗಳ ಗರಿಷ್ಠ ತೆಗೆದುಕೊಳ್ಳಿ.'],
        ['ಪೋಸ್ಟ್‌ಆರ್ಡರ್ ಟೆಂಪ್ಲೇಟ್', 'ಪೋಷಕರಿಗೆ ಒಂದು ಮೌಲ್ಯ return ಮಾಡಿ (ಎತ್ತರ, ಮೊತ್ತ, ಎಣಿಕೆ) ಮತ್ತು ಎರಡೂ ಮಕ್ಕಳನ್ನು ಬಳಸಿ ಜಾಗತಿಕ ಉತ್ತರ ಅಪ್‌ಡೇಟ್ ಮಾಡಿ. ಈ ಟೆಂಪ್ಲೇಟ್ ಗುರುತಿಸಿದರೆ path-sum, balanced-tree, house-robber-on-trees ಸುಲಭ.'],
      ],
      keyPoints: [
        'LCA: ಎರಡೂ ಕಡೆ ಗುರಿ ಸಿಕ್ಕರೆ ಪ್ರಸ್ತುತ ನೋಡ್ LCA.',
        'ನೋಡ್ ಮೂಲಕ ವ್ಯಾಸ = ಎಡ ಎತ್ತರ + ಬಲ ಎತ್ತರ (ಅಂಚುಗಳಲ್ಲಿ).',
        'ಪೋಸ್ಟ್‌ಆರ್ಡರ್ ಮೇಲಕ್ಕೆ ಸಾರಾಂಶ ನೀಡುತ್ತಾ ಜಾಗತಿಕ ಗರಿಷ್ಠ ಅಪ್‌ಡೇಟ್ ಮಾಡುತ್ತದೆ.',
      ],
      quiz: {
        q: 'ಮರದಲ್ಲಿ ಒಂದು ನೋಡ್ ಮೂಲಕ ಹೋಗುವ ವ್ಯಾಸದ ಉದ್ದ ಯಾವುದಕ್ಕೆ ಸಮ?',
        options: ['ಎಡ ಎತ್ತರ × ಬಲ ಎತ್ತರ', 'ಎಡ ಎತ್ತರ + ಬಲ ಎತ್ತರ (ಅಂಚುಗಳಲ್ಲಿ)', 'max(ಎಡ ಎತ್ತರ, ಬಲ ಎತ್ತರ)', 'ಎಲೆಗಳ ಸಂಖ್ಯೆ'],
        answer: 1,
        explain: 'ದಾರಿ ಎಡದ ಆಳವಾದ ಎಲೆಯಿಂದ ನೋಡ್ ಮೂಲಕ ಬಲದ ಆಳವಾದ ಎಲೆಗೆ ಹೋಗುತ್ತದೆ; ಅಂಚುಗಳ ಸಂಖ್ಯೆ leftHeight + rightHeight.',
      },
    },
  },

  // ───────────────────────── 10. HEAP MOUNTAIN ─────────────────────────
  {
    world: 'heap-mountain',
    slug: 'heaps-priority-queue',
    order: 1,
    title: 'Heaps & Priority Queues',
    titleKn: 'ಹೀಪ್ ಮತ್ತು ಪ್ರಯಾರಿಟಿ ಕ್ಯೂ',
    summary: 'Always know the smallest (or largest) element in O(1).',
    summaryKn: 'ಚಿಕ್ಕ (ಅಥವಾ ದೊಡ್ಡ) ಅಂಶ ಯಾವಾಗಲೂ ಯಾವುದು ಎಂದು O(1) ನಲ್ಲಿ ತಿಳಿಯಿರಿ.',
    minutes: 12,
    xpReward: 85,
    visual: 'heap',
    complexity: { time: 'peek O(1) · push/pop O(log n)', space: 'O(n)' },
    code: {
      language: 'python',
      caption: 'heapq is a min-heap; negate values for a max-heap.',
      source: `import heapq

tasks = [(5, "Read DP chapter"), (1, "Boss battle"), (3, "Fix TLE")]
heapq.heapify(tasks)

while tasks:
    priority, name = heapq.heappop(tasks)
    print(priority, name)

# 1 Boss battle
# 3 Fix TLE
# 5 Read DP chapter`,
    },
    en: {
      hook: 'A heap is a priority queue: you do not care about full order, only who is next. That partial order is much cheaper to maintain.',
      sections: [
        ['A complete tree in an array', 'A binary heap is a complete binary tree stored in an array. For index i, children are 2i + 1 and 2i + 2, and the parent is (i − 1) // 2. The heap property says every parent is ≤ its children (min-heap) or ≥ (max-heap).'],
        ['Only the top is sorted', 'The minimum sits at index 0, so peek is O(1). push appends and bubbles up; pop moves the last element to the root and bubbles down. Both are O(log n). The rest of the array is not sorted.'],
        ['Priority queues in practice', 'Dijkstra picks the closest unsettled node, task schedulers pick the highest priority job, top-K problems evict the weakest candidate. Python’s heapq is a min-heap; store negatives to simulate a max-heap.'],
      ],
      keyPoints: [
        'Heap: complete binary tree with parent ≤ children (min-heap).',
        'peek O(1); push and pop O(log n).',
        'heapq is a min-heap; negate values for max-heap behaviour.',
      ],
      quiz: {
        q: 'What is the time complexity of reading the minimum element from a min-heap?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        answer: 0,
        explain: 'The heap property guarantees the minimum is at the root, index 0, so peeking takes constant time.',
      },
    },
    kn: {
      hook: 'ಹೀಪ್ ಎಂದರೆ ಪ್ರಯಾರಿಟಿ ಕ್ಯೂ: ಪೂರ್ಣ ಕ್ರಮ ಬೇಡ, ಮುಂದೆ ಯಾರು ಎಂದಷ್ಟೇ ಬೇಕು. ಆ ಭಾಗಶಃ ಕ್ರಮವನ್ನು ಕಾಯ್ದುಕೊಳ್ಳುವುದು ತುಂಬಾ ಅಗ್ಗ.',
      sections: [
        ['ಅರೇನಲ್ಲಿ ಪೂರ್ಣ ಮರ', 'ಬೈನರಿ ಹೀಪ್ ಅರೇನಲ್ಲಿ ಇಟ್ಟ ಪೂರ್ಣ ಬೈನರಿ ಮರ. ಇಂಡೆಕ್ಸ್ i ಗೆ ಮಕ್ಕಳು 2i + 1, 2i + 2; ಪೋಷಕ (i − 1) // 2. ಹೀಪ್ ನಿಯಮ: ಪ್ರತಿ ಪೋಷಕ ತನ್ನ ಮಕ್ಕಳಿಗಿಂತ ≤ (ಮಿನ್-ಹೀಪ್) ಅಥವಾ ≥ (ಮ್ಯಾಕ್ಸ್-ಹೀಪ್).'],
        ['ಮೇಲಿನದು ಮಾತ್ರ ಸಾರ್ಟ್', 'ಕನಿಷ್ಠ ಇಂಡೆಕ್ಸ್ 0 ನಲ್ಲಿ → peek O(1). push ಕೊನೆಗೆ ಸೇರಿಸಿ ಮೇಲಕ್ಕೆ bubble; pop ಕೊನೆಯ ಅಂಶವನ್ನು ಮೂಲಕ್ಕೆ ತಂದು ಕೆಳಕ್ಕೆ bubble. ಎರಡೂ O(log n). ಉಳಿದ ಅರೇ ಸಾರ್ಟ್ ಆಗಿರುವುದಿಲ್ಲ.'],
        ['ಆಚರಣೆಯಲ್ಲಿ ಪ್ರಯಾರಿಟಿ ಕ್ಯೂ', 'ಡೈಕ್ಸ್‌ಟ್ರಾ ಹತ್ತಿರದ ನೋಡ್ ಆರಿಸುತ್ತದೆ, ಟಾಸ್ಕ್ ಶೆಡ್ಯೂಲರ್ ಹೆಚ್ಚಿನ ಪ್ರಯಾರಿಟಿ ಕೆಲಸ ಆರಿಸುತ್ತದೆ, top-K ಸಮಸ್ಯೆಗಳು ದುರ್ಬಲ ಅಭ್ಯರ್ಥಿಯನ್ನು ಹೊರಹಾಕುತ್ತವೆ. Python heapq ಮಿನ್-ಹೀಪ್; ಮ್ಯಾಕ್ಸ್-ಹೀಪ್‌ಗೆ ಋಣ ಮೌಲ್ಯ ಇಡಿ.'],
      ],
      keyPoints: [
        'ಹೀಪ್: ಪೋಷಕ ≤ ಮಕ್ಕಳು ಇರುವ ಪೂರ್ಣ ಬೈನರಿ ಮರ (ಮಿನ್-ಹೀಪ್).',
        'peek O(1); push ಮತ್ತು pop O(log n).',
        'heapq ಮಿನ್-ಹೀಪ್; ಮ್ಯಾಕ್ಸ್‌ಗೆ ಮೌಲ್ಯಗಳನ್ನು ಋಣ ಮಾಡಿ.',
      ],
      quiz: {
        q: 'ಮಿನ್-ಹೀಪ್‌ನಿಂದ ಕನಿಷ್ಠ ಅಂಶ ಓದುವ ಸಮಯ ಸಂಕೀರ್ಣತೆ?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        answer: 0,
        explain: 'ಹೀಪ್ ನಿಯಮದಿಂದ ಕನಿಷ್ಠ ಮೂಲ ಇಂಡೆಕ್ಸ್ 0 ನಲ್ಲಿ ಖಚಿತ; peek ಸ್ಥಿರ ಸಮಯ.',
      },
    },
  },
  {
    world: 'heap-mountain',
    slug: 'top-k-two-heaps',
    order: 2,
    title: 'Top-K & Two Heaps',
    titleKn: 'ಟಾಪ್-K ಮತ್ತು ಎರಡು ಹೀಪ್',
    summary: 'Keep only k candidates and find medians in a stream.',
    summaryKn: 'ಕೇವಲ k ಅಭ್ಯರ್ಥಿಗಳನ್ನು ಇಟ್ಟುಕೊಳ್ಳಿ ಮತ್ತು ಸ್ಟ್ರೀಮ್‌ನ ಮಧ್ಯಾಂಕ ಕಂಡುಹಿಡಿಯಿರಿ.',
    minutes: 13,
    xpReward: 90,
    visual: 'heap',
    complexity: { time: 'O(n log k)', space: 'O(k)' },
    code: {
      language: 'python',
      caption: 'A min-heap of size k keeps the k largest values; its root is the k-th largest.',
      source: `import heapq

def kth_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)     # evict smallest of the kept k
    return heap[0]

print(kth_largest([3, 2, 1, 5, 6, 4], 2))  # 5
print(kth_largest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4))  # 4`,
    },
    en: {
      hook: 'You do not need to sort a million numbers to know the top ten. A heap of size k remembers only the candidates that still matter.',
      sections: [
        ['A bounded min-heap for k largest', 'Push each number into a min-heap. Whenever the heap exceeds k, pop the smallest. The heap always holds the k largest values seen so far, and its root is the smallest of them — the k-th largest overall. Time O(n log k), space O(k).'],
        ['Two heaps for the median', 'Maintain a max-heap for the lower half and a min-heap for the upper half. Keep their sizes within one of each other. The median is the top of the larger heap, or the average of both tops when sizes are equal.'],
        ['Which heap do you need?', 'For k largest → min-heap of size k (evict small). For k smallest → max-heap of size k (evict large). Getting this backwards is the classic top-K bug, so reason about which element you want easy access to.'],
      ],
      keyPoints: [
        'Top-k largest: min-heap of size k; root is the k-th largest.',
        'Top-k smallest: max-heap of size k.',
        'Two heaps maintain a streaming median with O(log n) insertion.',
      ],
      quiz: {
        q: 'To find the k largest elements in a stream, which heap should you maintain and why?',
        options: ['A max-heap of size k to evict the largest', 'A min-heap of size k so the smallest kept candidate is at the root and can be evicted', 'A sorted array of all elements', 'A stack of size k'],
        answer: 1,
        explain: 'The min-heap of size k holds the current k largest values; its root is the smallest among them, which is exactly the one to evict when a larger value arrives.',
      },
    },
    kn: {
      hook: 'ಟಾಪ್ ಹತ್ತು ಸಂಖ್ಯೆ ತಿಳಿಯಲು ಒಂದು ಮಿಲಿಯನ್ ಸಂಖ್ಯೆಗಳನ್ನು ಸಾರ್ಟ್ ಮಾಡಬೇಕಿಲ್ಲ. ಗಾತ್ರ k ಹೀಪ್ ಇನ್ನೂ ಮುಖ್ಯವಾದ ಅಭ್ಯರ್ಥಿಗಳನ್ನು ಮಾತ್ರ ನೆನಪಿಡುತ್ತದೆ.',
      sections: [
        ['k ದೊಡ್ಡವುಗಳಿಗೆ ಸೀಮಿತ ಮಿನ್-ಹೀಪ್', 'ಪ್ರತಿ ಸಂಖ್ಯೆಯನ್ನು ಮಿನ್-ಹೀಪ್‌ಗೆ push ಮಾಡಿ. ಗಾತ್ರ k ಮೀರಿದಾಗ ಚಿಕ್ಕದನ್ನು pop ಮಾಡಿ. ಹೀಪ್ ಯಾವಾಗಲೂ ಇಲ್ಲಿಯವರೆಗಿನ k ದೊಡ್ಡ ಮೌಲ್ಯಗಳನ್ನು ಇಟ್ಟುಕೊಳ್ಳುತ್ತದೆ; ಅದರ ಮೂಲ ಅವುಗಳಲ್ಲಿ ಚಿಕ್ಕದು — ಒಟ್ಟಾರೆ k-ನೇ ದೊಡ್ಡದು. ಸಮಯ O(n log k), ಸ್ಪೇಸ್ O(k).'],
        ['ಮಧ್ಯಾಂಕಕ್ಕೆ ಎರಡು ಹೀಪ್', 'ಕೆಳಗಿನ ಅರ್ಧಕ್ಕೆ ಮ್ಯಾಕ್ಸ್-ಹೀಪ್, ಮೇಲಿನ ಅರ್ಧಕ್ಕೆ ಮಿನ್-ಹೀಪ್ ಇಡಿ. ಅವುಗಳ ಗಾತ್ರ ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು ವ್ಯತ್ಯಾಸವಾಗದಂತೆ ನೋಡಿ. ಮಧ್ಯಾಂಕ ದೊಡ್ಡ ಹೀಪ್‌ನ ಮೇಲಿನದು, ಅಥವಾ ಸಮ ಗಾತ್ರವಾದಾಗ ಎರಡೂ ಮೇಲಿನ ಸರಾಸರಿ.'],
        ['ಯಾವ ಹೀಪ್ ಬೇಕು?', 'k ದೊಡ್ಡವು → ಗಾತ್ರ k ಮಿನ್-ಹೀಪ್ (ಚಿಕ್ಕದನ್ನು ಹೊರಹಾಕಿ). k ಚಿಕ್ಕವು → ಗಾತ್ರ k ಮ್ಯಾಕ್ಸ್-ಹೀಪ್ (ದೊಡ್ಡದನ್ನು ಹೊರಹಾಕಿ). ಇದನ್ನು ತಿರುಗಿಸುವುದೇ ಸಾಮಾನ್ಯ top-K ತಪ್ಪು; ಯಾವ ಅಂಶ ಸುಲಭವಾಗಿ ಬೇಕು ಎಂದು ಯೋಚಿಸಿ.'],
      ],
      keyPoints: [
        'Top-k ದೊಡ್ಡವು: ಗಾತ್ರ k ಮಿನ್-ಹೀಪ್; ಮೂಲ k-ನೇ ದೊಡ್ಡದು.',
        'Top-k ಚಿಕ್ಕವು: ಗಾತ್ರ k ಮ್ಯಾಕ್ಸ್-ಹೀಪ್.',
        'ಎರಡು ಹೀಪ್ ಸ್ಟ್ರೀಮಿಂಗ್ ಮಧ್ಯಾಂಕವನ್ನು O(log n) ಸೇರಿಸುವಿಕೆಯಲ್ಲಿ ನಿರ್ವಹಿಸುತ್ತವೆ.',
      ],
      quiz: {
        q: 'ಸ್ಟ್ರೀಮ್‌ನ k ದೊಡ್ಡ ಅಂಶಗಳನ್ನು ಕಂಡುಹಿಡಿಯಲು ಯಾವ ಹೀಪ್ ಇಟ್ಟುಕೊಳ್ಳಬೇಕು ಮತ್ತು ಏಕೆ?',
        options: ['ಗಾತ್ರ k ಮ್ಯಾಕ್ಸ್-ಹೀಪ್, ದೊಡ್ಡದನ್ನು ಹೊರಹಾಕಲು', 'ಗಾತ್ರ k ಮಿನ್-ಹೀಪ್, ಇಟ್ಟುಕೊಂಡವುಗಳಲ್ಲಿ ಚಿಕ್ಕದು ಮೂಲದಲ್ಲಿದ್ದು ಸುಲಭವಾಗಿ ಹೊರಹಾಕಲು', 'ಎಲ್ಲಾ ಅಂಶಗಳ ಸಾರ್ಟ್ ಅರೇ', 'ಗಾತ್ರ k ಸ್ಟಾಕ್'],
        answer: 1,
        explain: 'ಗಾತ್ರ k ಮಿನ್-ಹೀಪ್ ಈಗಿನ k ದೊಡ್ಡ ಮೌಲ್ಯಗಳನ್ನು ಇಡುತ್ತದೆ; ಅದರ ಮೂಲ ಅವುಗಳಲ್ಲಿ ಚಿಕ್ಕದು — ದೊಡ್ಡ ಮೌಲ್ಯ ಬಂದಾಗ ಹೊರಹಾಕಬೇಕಾದದ್ದು ಅದೇ.',
      },
    },
  },
  {
    world: 'heap-mountain',
    slug: 'tries-prefix-power',
    order: 3,
    title: 'Tries: Prefix Power',
    titleKn: 'ಟ್ರೈ: ಪ್ರಿಫಿಕ್ಸ್ ಶಕ್ತಿ',
    summary: 'Store words in a prefix tree for O(L) search and autocomplete.',
    summaryKn: 'ಪದಗಳನ್ನು ಪ್ರಿಫಿಕ್ಸ್ ಮರದಲ್ಲಿ ಇಡಿ; O(L) ಹುಡುಕಾಟ ಮತ್ತು ಆಟೋಕಂಪ್ಲೀಟ್ ಪಡೆಯಿರಿ.',
    minutes: 13,
    xpReward: 90,
    visual: 'trie',
    complexity: { time: 'insert/search O(L)', space: 'O(total characters)' },
    code: {
      language: 'python',
      caption: 'Each node is a dictionary of next letters plus an end-of-word flag.',
      source: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.children.setdefault(ch, TrieNode())
        node.is_end = True

    def search(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return node.is_end`,
    },
    en: {
      hook: 'A trie shares prefixes. Insert "code", "coder" and "coding" and the letters c-o-d are stored once, then branch.',
      sections: [
        ['One node per character', 'The root is empty. Each edge adds one character. A word exists if you can follow its letters to a node marked `is_end`. Search and insert both take O(L) where L is the word length — independent of how many words are stored.'],
        ['Prefix queries are natural', 'To check whether any word starts with "mon", walk m → o → n. If the path exists, the prefix exists. To list all completions, DFS from that node and collect every `is_end` descendant.'],
        ['Where tries beat hash maps', 'A hash map answers exact membership faster on average, but cannot answer "all words with this prefix" without scanning keys. Tries also power spell checkers, IP routing and autocomplete. The cost is memory: many small nodes.'],
      ],
      keyPoints: [
        'Trie nodes hold child links and an is_end flag.',
        'Insert, search and startsWith are O(L) in word length.',
        'Tries make prefix queries and autocomplete efficient.',
      ],
      quiz: {
        q: 'What is the time complexity of searching for a word of length L in a trie?',
        options: ['O(1)', 'O(L)', 'O(n)', 'O(L log n)'],
        answer: 1,
        explain: 'You follow one edge per character of the word, so the search takes O(L), independent of the total number of stored words.',
      },
    },
    kn: {
      hook: 'ಟ್ರೈ ಪ್ರಿಫಿಕ್ಸ್‌ಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳುತ್ತದೆ. "code", "coder", "coding" ಸೇರಿಸಿದರೆ c-o-d ಅಕ್ಷರಗಳು ಒಮ್ಮೆ ಮಾತ್ರ ಸೇರಿ ನಂತರ ಕವಲೊಡೆಯುತ್ತವೆ.',
      sections: [
        ['ಪ್ರತಿ ಅಕ್ಷರಕ್ಕೆ ಒಂದು ನೋಡ್', 'ಮೂಲ ಖಾಲಿ. ಪ್ರತಿ ಅಂಚು ಒಂದು ಅಕ್ಷರ ಸೇರಿಸುತ್ತದೆ. ಅಕ್ಷರಗಳನ್ನು ಅನುಸರಿಸಿ `is_end` ಗುರುತಿನ ನೋಡ್ ತಲುಪಿದರೆ ಪದ ಇದೆ. ಹುಡುಕಾಟ ಮತ್ತು ಸೇರಿಸುವಿಕೆ ಎರಡೂ O(L) — ಎಷ್ಟು ಪದಗಳಿವೆ ಎಂಬುದರ ಮೇಲೆ ಅವಲಂಬಿತವಲ್ಲ.'],
        ['ಪ್ರಿಫಿಕ್ಸ್ ಪ್ರಶ್ನೆಗಳು ಸಹಜ', '"mon" ನಿಂದ ಆರಂಭವಾಗುವ ಪದ ಇದೆಯೇ? m → o → n ನಡೆಯಿರಿ. ದಾರಿ ಇದ್ದರೆ ಪ್ರಿಫಿಕ್ಸ್ ಇದೆ. ಎಲ್ಲಾ ಪೂರ್ಣತೆಗಳನ್ನು ಪಟ್ಟಿ ಮಾಡಲು ಆ ನೋಡ್‌ನಿಂದ DFS ಮಾಡಿ `is_end` ವಂಶಜರನ್ನು ಸಂಗ್ರಹಿಸಿ.'],
        ['ಟ್ರೈ ಹ್ಯಾಶ್ ಮ್ಯಾಪ್‌ಗಿಂತ ಎಲ್ಲಿ ಉತ್ತಮ', 'ಹ್ಯಾಶ್ ಮ್ಯಾಪ್ ನಿಖರ ಸದಸ್ಯತ್ವವನ್ನು ವೇಗವಾಗಿ ಉತ್ತರಿಸುತ್ತದೆ, ಆದರೆ ಕೀಲಿಗಳನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡದೆ "ಈ ಪ್ರಿಫಿಕ್ಸ್‌ನ ಎಲ್ಲಾ ಪದಗಳು" ಹೇಳಲಾರದು. ಸ್ಪೆಲ್ ಚೆಕರ್, IP ರೂಟಿಂಗ್, ಆಟೋಕಂಪ್ಲೀಟ್‌ಗೆ ಟ್ರೈ ಬಳಕೆ. ವೆಚ್ಚ ಮೆಮೊರಿ: ಅನೇಕ ಸಣ್ಣ ನೋಡ್‌ಗಳು.'],
      ],
      keyPoints: [
        'ಟ್ರೈ ನೋಡ್‌ನಲ್ಲಿ ಮಕ್ಕಳ ಲಿಂಕ್ ಮತ್ತು is_end ಗುರುತು ಇರುತ್ತವೆ.',
        'ಸೇರಿಸು, ಹುಡುಕು, startsWith ಎಲ್ಲವೂ O(L).',
        'ಟ್ರೈ ಪ್ರಿಫಿಕ್ಸ್ ಪ್ರಶ್ನೆ ಮತ್ತು ಆಟೋಕಂಪ್ಲೀಟ್ ಸಮರ್ಥ.',
      ],
      quiz: {
        q: 'ಉದ್ದ L ಇರುವ ಪದವನ್ನು ಟ್ರೈಯಲ್ಲಿ ಹುಡುಕುವ ಸಮಯ ಸಂಕೀರ್ಣತೆ?',
        options: ['O(1)', 'O(L)', 'O(n)', 'O(L log n)'],
        answer: 1,
        explain: 'ಪದದ ಪ್ರತಿ ಅಕ್ಷರಕ್ಕೆ ಒಂದು ಅಂಚು ನಡೆಯುತ್ತೀರಿ; ಆದ್ದರಿಂದ ಹುಡುಕಾಟ O(L), ಒಟ್ಟು ಪದಗಳ ಸಂಖ್ಯೆಯ ಮೇಲೆ ಅವಲಂಬಿತವಲ್ಲ.',
      },
    },
  },
];
