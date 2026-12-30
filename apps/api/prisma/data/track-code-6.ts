import type { CodeLessonMap } from './track-code-types';

export const CODE_6: CodeLessonMap = {
  'trees-bst': {
    python: {
      syntax: 'class Node:\n    left / right = None\n\ndef height(node):\n    if node is None: return 0\n    return 1 + max(height(node.left), height(node.right))',
      code: `class Node:\n    def __init__(self, value):\n        self.value = value\n        self.left = None\n        self.right = None\n\ndef height(node):\n    if node is None:\n        return 0\n    return 1 + max(height(node.left), height(node.right))\n\nroot = Node(1)\nroot.left = Node(2)\nroot.right = Node(3)\nroot.left.left = Node(4)\nprint("Height:", height(root))`,
      output: 'Height: 3',
      explain: [
        { line: 8, en: 'An empty tree has height 0: this is the base case.', kn: 'ಖಾಲಿ ಮರದ ಎತ್ತರ 0: ಇದು ಬೇಸ್ ಕೇಸ್.' },
        { line: 10, en: 'The height is 1 plus the taller of the two subtrees.', kn: 'ಎತ್ತರ ಎಂದರೆ 1 ಜೊತೆಗೆ ಎರಡು ಉಪಮರಗಳಲ್ಲಿ ಎತ್ತರವಾದದ್ದು.' },
        { line: 12, en: 'Each node points to a left child and a right child.', kn: 'ಪ್ರತಿ ನೋಡ್ ಎಡ ಮಗು ಮತ್ತು ಬಲ ಮಗುವನ್ನು ಸೂಚಿಸುತ್ತದೆ.' },
        { line: 16, en: 'The longest path 1 → 2 → 4 has three nodes.', kn: 'ದೀರ್ಘ ದಾರಿ 1 → 2 → 4 ಮೂರು ನೋಡ್ ಹೊಂದಿದೆ.' },
      ],
      execution: [
        { en: 'height(1) asks for both children, 2 and 3.', kn: 'height(1) ಎರಡೂ ಮಕ್ಕಳು 2 ಮತ್ತು 3 ಕೇಳುತ್ತದೆ.' },
        { en: 'Node 2 returns 2 (through 4), node 3 returns 1, so root returns 1 + 2 = 3.', kn: 'ನೋಡ್ 2 (4 ಮೂಲಕ) 2 ನೀಡುತ್ತದೆ, ನೋಡ್ 3 1 ನೀಡುತ್ತದೆ, ಆದ್ದರಿಂದ ಮೂಲ 1 + 2 = 3 ನೀಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add root.right.right = Node(5) and check whether the height changes.', kn: 'root.right.right = Node(5) ಸೇರಿಸಿ ಎತ್ತರ ಬದಲಾಗುತ್ತದೆಯೇ ನೋಡಿ.' },
    },
    c: {
      syntax: 'typedef struct Node { int value; struct Node *left, *right; } Node;',
      code: `#include <stdio.h>\n#include <stdlib.h>\n\ntypedef struct Node {\n    int value;\n    struct Node *left;\n    struct Node *right;\n} Node;\n\nNode* make(int value) {\n    Node* n = malloc(sizeof(Node));\n    n->value = value;\n    n->left = NULL;\n    n->right = NULL;\n    return n;\n}\n\nint height(Node* node) {\n    if (node == NULL) return 0;\n    int l = height(node->left);\n    int r = height(node->right);\n    return 1 + (l > r ? l : r);\n}\n\nint main(void) {\n    Node* root = make(1);\n    root->left = make(2);\n    root->right = make(3);\n    root->left->left = make(4);\n    printf("Height: %d\\n", height(root));\n    return 0;\n}`,
      output: 'Height: 3',
      explain: [
        { line: 10, en: 'make allocates one node and sets both children to NULL.', kn: 'make ಒಂದು ನೋಡ್ ಮೀಸಲಿಟ್ಟು ಎರಡೂ ಮಕ್ಕಳನ್ನು NULL ಮಾಡುತ್ತದೆ.' },
        { line: 19, en: 'A NULL node has height 0 and stops the recursion.', kn: 'NULL ನೋಡ್ ಎತ್ತರ 0 ಮತ್ತು ರಿಕರ್ಷನ್ ನಿಲ್ಲಿಸುತ್ತದೆ.' },
        { line: 22, en: 'The larger child height decides the result.', kn: 'ದೊಡ್ಡ ಮಗುವಿನ ಎತ್ತರ ಫಲಿತಾಂಶ ನಿರ್ಧರಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Every node is visited once, so height is O(n).', kn: 'ಪ್ರತಿ ನೋಡ್ ಒಮ್ಮೆ ಭೇಟಿಯಾಗುತ್ತದೆ, ಆದ್ದರಿಂದ ಎತ್ತರ O(n).' },
        { en: 'The recursion depth equals the tree height; a skewed tree can overflow the stack.', kn: 'ರಿಕರ್ಷನ್ ಆಳ ಮರದ ಎತ್ತರಕ್ಕೆ ಸಮ; ವಾಲಿದ ಮರ ಸ್ಟ್ಯಾಕ್ ಉಕ್ಕಿಸಬಹುದು.' },
      ],
      tryIt: { en: 'Write a countNodes function and print the node count (expected 4).', kn: 'countNodes ಫಂಕ್ಷನ್ ಬರೆದು ನೋಡ್ ಸಂಖ್ಯೆ ಮುದ್ರಿಸಿ (ನಿರೀಕ್ಷೆ 4).' },
    },
    cpp: {
      syntax: 'struct Node { int value; Node *left, *right; };',
      code: `#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nint height(Node* node) {\n    if (node == nullptr) return 0;\n    return 1 + max(height(node->left), height(node->right));\n}\n\nint main() {\n    Node root(1), left(2), right(3), farLeft(4);\n    root.left = &left;\n    root.right = &right;\n    left.left = &farLeft;\n    cout << "Height: " << height(&root) << endl;\n    return 0;\n}`,
      output: 'Height: 3',
      explain: [
        { line: 8, en: 'The constructor stores the value and makes the node a leaf.', kn: 'ಕನ್‌ಸ್ಟ್ರಕ್ಟರ್ ಮೌಲ್ಯ ಇಟ್ಟು ನೋಡ್ ಅನ್ನು ಎಲೆಯಾಗಿ ಮಾಡುತ್ತದೆ.' },
        { line: 12, en: 'A null pointer means no child, so height 0.', kn: 'ನಲ್ ಪಾಯಿಂಟರ್ ಎಂದರೆ ಮಗು ಇಲ್ಲ, ಆದ್ದರಿಂದ ಎತ್ತರ 0.' },
        { line: 13, en: 'std::max picks the taller subtree.', kn: 'std::max ಎತ್ತರವಾದ ಉಪಮರ ಆರಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The four nodes live on the stack and are linked by pointers.', kn: 'ನಾಲ್ಕು ನೋಡ್‌ಗಳು ಸ್ಟ್ಯಾಕ್‌ನಲ್ಲಿ ಇದ್ದು ಪಾಯಿಂಟರ್‌ಗಳಿಂದ ಜೋಡಣೆಯಾಗಿವೆ.' },
        { en: 'The result 3 is printed after the recursive calls return.', kn: 'ರಿಕರ್ಸಿವ್ ಕರೆಗಳು ಮರಳಿದ ನಂತರ ಫಲಿತಾಂಶ 3 ಮುದ್ರಣವಾಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Write a recursive countLeaves function and print its result for this tree (expected 2).', kn: 'countLeaves ಫಂಕ್ಷನ್ ಬರೆದು ಈ ಮರಕ್ಕೆ ಫಲಿತಾಂಶ ಮುದ್ರಿಸಿ (ನಿರೀಕ್ಷೆ 2).' },
    },
    java: {
      syntax: 'class Node { int value; Node left, right; Node(int value) { this.value = value; } }',
      code: `public class Main {\n    static class Node {\n        int value;\n        Node left, right;\n\n        Node(int value) {\n            this.value = value;\n        }\n    }\n\n    static int height(Node node) {\n        if (node == null) return 0;\n        return 1 + Math.max(height(node.left), height(node.right));\n    }\n\n    public static void main(String[] args) {\n        Node root = new Node(1);\n        root.left = new Node(2);\n        root.right = new Node(3);\n        root.left.left = new Node(4);\n        System.out.println("Height: " + height(root));\n    }\n}`,
      output: 'Height: 3',
      explain: [
        { line: 4, en: 'left and right default to null, so a new node is a leaf.', kn: 'left ಮತ್ತು right ಸ್ವಯಂಚಾಲಿತವಾಗಿ null, ಆದ್ದರಿಂದ ಹೊಸ ನೋಡ್ ಎಲೆ.' },
        { line: 12, en: 'Base case: null has height 0.', kn: 'ಬೇಸ್ ಕೇಸ್: null ನ ಎತ್ತರ 0.' },
        { line: 13, en: 'Recursive formula: 1 + the taller child subtree.', kn: 'ರಿಕರ್ಸಿವ್ ಸೂತ್ರ: 1 + ಎತ್ತರವಾದ ಮಗು ಉಪಮರ.' },
      ],
      execution: [
        { en: 'The call tree mirrors the tree itself, one call per node.', kn: 'ಕರೆ ಮರ ಮರವನ್ನೇ ಪ್ರತಿಬಿಂಬಿಸುತ್ತದೆ, ಪ್ರತಿ ನೋಡ್‌ಗೆ ಒಂದು ಕರೆ.' },
        { en: 'The answer 3 is printed by main.', kn: 'ಉತ್ತರ 3 ಅನ್ನು main ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add root.right.right = new Node(6) and predict the new height (expected 3).', kn: 'root.right.right = new Node(6) ಸೇರಿಸಿ ಹೊಸ ಎತ್ತರ ಊಹಿಸಿ (ನಿರೀಕ್ಷೆ 3).' },
    },
    javascript: {
      syntax: 'class Node { constructor(value) { this.value = value; this.left = null; this.right = null; } }',
      code: `class Node {\n  constructor(value) {\n    this.value = value;\n    this.left = null;\n    this.right = null;\n  }\n}\n\nfunction height(node) {\n  if (node === null) return 0;\n  return 1 + Math.max(height(node.left), height(node.right));\n}\n\nconst root = new Node(1);\nroot.left = new Node(2);\nroot.right = new Node(3);\nroot.left.left = new Node(4);\nconsole.log("Height: " + height(root));`,
      output: 'Height: 3',
      explain: [
        { line: 10, en: 'A missing child is null and contributes 0 to the height.', kn: 'ಇಲ್ಲದ ಮಗು null ಮತ್ತು ಎತ್ತರಕ್ಕೆ 0 ಕೊಡುಗೆ.' },
        { line: 11, en: 'Math.max chooses the deeper side.', kn: 'Math.max ಆಳವಾದ ಬದಿ ಆರಿಸುತ್ತದೆ.' },
        { line: 17, en: 'Node 4 is the left child of node 2.', kn: 'ನೋಡ್ 4 ನೋಡ್ 2 ರ ಎಡ ಮಗು.' },
      ],
      execution: [
        { en: 'Each node is an object with two references, so the structure is like a family tree.', kn: 'ಪ್ರತಿ ನೋಡ್ ಎರಡು ಉಲ್ಲೇಖ ಇರುವ ವಸ್ತು, ಆದ್ದರಿಂದ ರಚನೆ ವಂಶವೃಕ್ಷದಂತೆ.' },
        { en: 'The recursion returns 3 for the root.', kn: 'ರಿಕರ್ಷನ್ ಮೂಲಕ್ಕೆ 3 ನೀಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Write a function that prints all values in order left, node, right (inorder).', kn: 'ಎಡ, ನೋಡ್, ಬಲ ಕ್ರಮದಲ್ಲಿ ಎಲ್ಲಾ ಮೌಲ್ಯ ಮುದ್ರಿಸುವ ಫಂಕ್ಷನ್ ಬರೆಯಿರಿ (ಇನ್‌ಆರ್ಡರ್).' },
    },
  },

  heaps: {
    python: {
      syntax: 'import heapq\nheapq.heappush(heap, x)\nheapq.heappop(heap)',
      code: `import heapq\n\nheap = []\nfor x in [3, 1, 5]:\n    heapq.heappush(heap, -x)\nprint(-heapq.heappop(heap))\nprint(-heapq.heappop(heap))`,
      output: '5\n3',
      explain: [
        { line: 3, en: 'heapq is a min-heap, so we store negatives to get a max-heap.', kn: 'heapq ಮಿನ್-ಹೀಪ್, ಆದ್ದರಿಂದ ಮ್ಯಾಕ್ಸ್-ಹೀಪ್‌ಗೆ ಋಣ ಮೌಲ್ಯ ಇಡುತ್ತೇವೆ.' },
        { line: 5, en: 'heappush keeps the heap property after inserting.', kn: 'heappush ಸೇರಿಸಿದ ನಂತರ ಹೀಪ್ ಗುಣ ಉಳಿಸುತ್ತದೆ.' },
        { line: 6, en: 'heappop removes the smallest stored value, which is the largest original.', kn: 'heappop ಚಿಕ್ಕ ಸಂಗ್ರಹಿತ ಮೌಲ್ಯ ತೆಗೆಯುತ್ತದೆ, ಅದು ಮೂಲ ದೊಡ್ಡ ಮೌಲ್ಯ.' },
      ],
      execution: [
        { en: 'Push -3, -1, -5; the minimum is -5, so 5 is popped first, then 3.', kn: 'Push -3, -1, -5; ಕನಿಷ್ಠ -5, ಆದ್ದರಿಂದ ಮೊದಲು 5, ನಂತರ 3 pop ಆಗುತ್ತದೆ.' },
        { en: 'Each push and pop costs O(log n).', kn: 'ಪ್ರತಿ push ಮತ್ತು pop ಗೆ O(log n) ವೆಚ್ಚ.' },
      ],
      tryIt: { en: 'Push 4 and pop once more; what value do you expect?', kn: '4 push ಮಾಡಿ ಇನ್ನೊಮ್ಮೆ pop ಮಾಡಿ; ಯಾವ ಮೌಲ್ಯ ನಿರೀಕ್ಷಿಸುತ್ತೀರಿ?' },
    },
    c: {
      syntax: 'Array-based max-heap: parent (i-1)/2, children 2i+1 and 2i+2; sift up on push, sift down on pop.',
      code: `#include <stdio.h>\n\nint heap[100];\nint size = 0;\n\nvoid push(int x) {\n    int i = size++;\n    heap[i] = x;\n    while (i > 0) {\n        int parent = (i - 1) / 2;\n        if (heap[parent] >= heap[i]) break;\n        int t = heap[parent]; heap[parent] = heap[i]; heap[i] = t;\n        i = parent;\n    }\n}\n\nint pop(void) {\n    int top = heap[0];\n    heap[0] = heap[--size];\n    int i = 0;\n    while (1) {\n        int left = 2 * i + 1, right = 2 * i + 2, big = i;\n        if (left < size && heap[left] > heap[big]) big = left;\n        if (right < size && heap[right] > heap[big]) big = right;\n        if (big == i) break;\n        int t = heap[i]; heap[i] = heap[big]; heap[big] = t;\n        i = big;\n    }\n    return top;\n}\n\nint main(void) {\n    push(3);\n    push(1);\n    push(5);\n    printf("%d\\n", pop());\n    printf("%d\\n", pop());\n    return 0;\n}`,
      output: '5\n3',
      explain: [
        { line: 12, en: 'Sift up: swap with the parent while the new value is bigger.', kn: 'ಸಿಫ್ಟ್ ಅಪ್: ಹೊಸ ಮೌಲ್ಯ ದೊಡ್ಡದಾಗಿರುವವರೆಗೆ ತಂದೆಯೊಂದಿಗೆ ವಿನಿಮಯ.' },
        { line: 22, en: 'After removing the root, the last element moves to the top.', kn: 'ಮೂಲ ತೆಗೆದ ನಂತರ ಕೊನೆಯ ಅಂಶ ಮೇಲಕ್ಕೆ ಬರುತ್ತದೆ.' },
        { line: 25, en: 'Sift down: compare with both children and swap with the larger one.', kn: 'ಸಿಫ್ಟ್ ಡೌನ್: ಎರಡೂ ಮಕ್ಕಳೊಂದಿಗೆ ಹೋಲಿಸಿ ದೊಡ್ಡದರೊಂದಿಗೆ ವಿನಿಮಯ.' },
        { line: 38, en: 'pop returns the largest value, which is always at index 0.', kn: 'pop ದೊಡ್ಡ ಮೌಲ್ಯ ನೀಡುತ್ತದೆ, ಅದು ಯಾವಾಗಲೂ ಸೂಚ್ಯಂಕ 0 ನಲ್ಲಿ.' },
      ],
      execution: [
        { en: 'Push 3, 1, 5 leaves [5, 1, 3]: 5 sifted above 3.', kn: '3, 1, 5 push ಮಾಡಿದಾಗ [5, 1, 3] ಉಳಿಯುತ್ತದೆ: 5, 3 ಮೇಲೆ ಸಿಫ್ಟ್ ಆಗಿದೆ.' },
        { en: 'Two pops return 5 and then 3.', kn: 'ಎರಡು pop 5 ನಂತರ 3 ನೀಡುತ್ತವೆ.' },
      ],
      tryIt: { en: 'Push 7, then pop everything and print the order.', kn: '7 push ಮಾಡಿ, ಎಲ್ಲಾ pop ಮಾಡಿ ಕ್ರಮ ಮುದ್ರಿಸಿ.' },
    },
    cpp: {
      syntax: 'priority_queue<int> pq;  pq.push(x);  pq.top();  pq.pop();',
      code: `#include <iostream>\n#include <queue>\nusing namespace std;\n\nint main() {\n    priority_queue<int> pq;\n    for (int x : {3, 1, 5}) pq.push(x);\n    cout << pq.top() << endl;\n    pq.pop();\n    cout << pq.top() << endl;\n    return 0;\n}`,
      output: '5\n3',
      explain: [
        { line: 6, en: 'std::priority_queue is a max-heap by default.', kn: 'std::priority_queue ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಮ್ಯಾಕ್ಸ್-ಹೀಪ್.' },
        { line: 7, en: 'Each push restores the heap property in O(log n).', kn: 'ಪ್ರತಿ push O(log n) ನಲ್ಲಿ ಹೀಪ್ ಗುಣ ಮರುಸ್ಥಾಪಿಸುತ್ತದೆ.' },
        { line: 8, en: 'top() reads the largest value without removing it.', kn: 'top() ದೊಡ್ಡ ಮೌಲ್ಯ ತೆಗೆಯದೆ ಓದುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The three values are arranged so 5 is at the root.', kn: 'ಮೂರು ಮೌಲ್ಯಗಳು 5 ಮೂಲದಲ್ಲಿ ಇರುವಂತೆ ಜೋಡಣೆಯಾಗಿವೆ.' },
        { en: 'pop removes 5, then top returns 3.', kn: 'pop 5 ತೆಗೆಯುತ್ತದೆ, ನಂತರ top 3 ನೀಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Use priority_queue<int, vector<int>, greater<int>> and pop the smallest first.', kn: 'priority_queue<int, vector<int>, greater<int>> ಬಳಸಿ ಚಿಕ್ಕದನ್ನು ಮೊದಲು pop ಮಾಡಿ.' },
    },
    java: {
      syntax: 'PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());  pq.add(x);  pq.poll();',
      code: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());\n        pq.add(3);\n        pq.add(1);\n        pq.add(5);\n        System.out.println(pq.poll());\n        System.out.println(pq.poll());\n    }\n}`,
      output: '5\n3',
      explain: [
        { line: 5, en: 'PriorityQueue is a min-heap by default; reverseOrder makes it a max-heap.', kn: 'PriorityQueue ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಮಿನ್-ಹೀಪ್; reverseOrder ಅದನ್ನು ಮ್ಯಾಕ್ಸ್-ಹೀಪ್ ಮಾಡುತ್ತದೆ.' },
        { line: 6, en: 'add inserts and sifts up automatically.', kn: 'add ಸೇರಿಸಿ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಮೇಲಕ್ಕೆ ಸಿಫ್ಟ್ ಮಾಡುತ್ತದೆ.' },
        { line: 9, en: 'poll removes and returns the highest-priority element.', kn: 'poll ಅತ್ಯಧಿಕ ಆದ್ಯತೆಯ ಅಂಶ ತೆಗೆದು ಹಿಂತಿರುಗಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The internal array keeps the heap property after each operation.', kn: 'ಒಳಗಿನ ಅರೇ ಪ್ರತಿ ಕಾರ್ಯಾಚರಣೆಯ ನಂತರ ಹೀಪ್ ಗುಣ ಉಳಿಸುತ್ತದೆ.' },
        { en: 'poll returns 5 and then 3.', kn: 'poll 5 ನಂತರ 3 ನೀಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Remove Collections.reverseOrder() and see which value comes out first.', kn: 'Collections.reverseOrder() ತೆಗೆದು ಯಾವ ಮೌಲ್ಯ ಮೊದಲು ಬರುತ್ತದೆ ನೋಡಿ.' },
    },
    javascript: {
      syntax: 'No built-in heap: implement push (sift up) and pop (sift down) on an array.',
      code: `class MaxHeap {\n  constructor() {\n    this.heap = [];\n  }\n  push(x) {\n    this.heap.push(x);\n    let i = this.heap.length - 1;\n    while (i > 0) {\n      const parent = Math.floor((i - 1) / 2);\n      if (this.heap[parent] >= this.heap[i]) break;\n      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];\n      i = parent;\n    }\n  }\n  pop() {\n    const top = this.heap[0];\n    const last = this.heap.pop();\n    if (this.heap.length > 0) {\n      this.heap[0] = last;\n      let i = 0;\n      while (true) {\n        const l = 2 * i + 1, r = 2 * i + 2;\n        let big = i;\n        if (l < this.heap.length && this.heap[l] > this.heap[big]) big = l;\n        if (r < this.heap.length && this.heap[r] > this.heap[big]) big = r;\n        if (big === i) break;\n        [this.heap[i], this.heap[big]] = [this.heap[big], this.heap[i]];\n        i = big;\n      }\n    }\n    return top;\n  }\n}\n\nconst pq = new MaxHeap();\npq.push(3);\npq.push(1);\npq.push(5);\nconsole.log(pq.pop());\nconsole.log(pq.pop());`,
      output: '5\n3',
      explain: [
        { line: 10, en: 'Sift up while the new value is larger than its parent.', kn: 'ಹೊಸ ಮೌಲ್ಯ ತಂದೆಗಿಂತ ದೊಡ್ಡದಾಗಿರುವವರೆಗೆ ಮೇಲಕ್ಕೆ ಸಿಫ್ಟ್.' },
        { line: 17, en: 'pop saves the root and moves the last element to its place.', kn: 'pop ಮೂಲ ಉಳಿಸಿ ಕೊನೆಯ ಅಂಶವನ್ನು ಅದರ ಜಾಗಕ್ಕೆ ಸರಿಸುತ್ತದೆ.' },
        { line: 25, en: 'Sift down by swapping with the larger child until the order is valid again.', kn: 'ಕ್ರಮ ಸರಿಯಾಗುವವರೆಗೆ ದೊಡ್ಡ ಮಗುವಿನೊಂದಿಗೆ ವಿನಿಮಯ ಮಾಡಿ ಕೆಳಕ್ಕೆ ಸಿಫ್ಟ್.' },
      ],
      execution: [
        { en: 'Array positions encode the tree: children of i are 2i+1 and 2i+2.', kn: 'ಅರೇ ಸ್ಥಾನಗಳೇ ಮರವನ್ನು ಸೂಚಿಸುತ್ತವೆ: i ಯ ಮಕ್ಕಳು 2i+1 ಮತ್ತು 2i+2.' },
        { en: 'push and pop each take O(log n) time.', kn: 'push ಮತ್ತು pop ಪ್ರತಿಯೊಂದೂ O(log n) ಸಮಯ ತೆಗೆದುಕೊಳ್ಳುತ್ತವೆ.' },
      ],
      tryIt: { en: 'Add a peek() method that returns the maximum without removing it.', kn: 'ತೆಗೆಯದೆ ಗರಿಷ್ಠ ನೀಡುವ peek() ವಿಧಾನ ಸೇರಿಸಿ.' },
    },
  },

  graphs: {
    python: {
      syntax: 'BFS: queue + visited set; visit neighbours level by level.',
      code: `from collections import deque\n\ngraph = [[1, 2], [0, 3], [0], [1]]\nvisited = [False] * 4\norder = []\nqueue = deque([0])\nvisited[0] = True\nwhile queue:\n    node = queue.popleft()\n    order.append(node)\n    for nxt in graph[node]:\n        if not visited[nxt]:\n            visited[nxt] = True\n            queue.append(nxt)\nprint("BFS order:", *order)`,
      output: 'BFS order: 0 1 2 3',
      explain: [
        { line: 3, en: 'Adjacency list: graph[u] lists every neighbour of u.', kn: 'ಪಕ್ಕದ ಪಟ್ಟಿ: graph[u] u ವಿನ ಪ್ರತಿ ನೆರೆಯನ್ನು ಪಟ್ಟಿ ಮಾಡುತ್ತದೆ.' },
        { line: 9, en: 'popleft removes the oldest waiting node: first in, first out.', kn: 'popleft ಹಳೆಯ ಕಾಯುತ್ತಿರುವ ನೋಡ್ ತೆಗೆಯುತ್ತದೆ: ಮೊದಲು ಬಂದದ್ದು ಮೊದಲು ಹೊರಗೆ.' },
        { line: 12, en: 'A node is marked visited when enqueued so it is never added twice.', kn: 'ನೋಡ್ ಸರತಿಗೆ ಸೇರಿದಾಗಲೇ visited ಗುರುತಾಗುತ್ತದೆ, ಆದ್ದರಿಂದ ಎರಡು ಬಾರಿ ಸೇರುವುದಿಲ್ಲ.' },
      ],
      execution: [
        { en: 'Start 0 → visit 0, enqueue 1, 2 → visit 1, enqueue 3 → visit 2 → visit 3.', kn: 'ಆರಂಭ 0 → 0 ಭೇಟಿ, 1, 2 ಸರತಿಗೆ → 1 ಭೇಟಿ, 3 ಸರತಿಗೆ → 2 ಭೇಟಿ → 3 ಭೇಟಿ.' },
        { en: 'Every vertex and edge is processed once: O(V + E).', kn: 'ಪ್ರತಿ ಶೃಂಗ ಮತ್ತು ಅಂಚು ಒಮ್ಮೆ ಪ್ರಕ್ರಿಯೆಯಾಗುತ್ತದೆ: O(V + E).' },
      ],
      tryIt: { en: 'Change the start node to 3 and predict the new order.', kn: 'ಆರಂಭ ನೋಡ್ 3 ಗೆ ಬದಲಿಸಿ ಹೊಸ ಕ್ರಮ ಊಹಿಸಿ.' },
    },
    c: {
      syntax: 'Adjacency matrix adj[u][v] + array queue with front and back indices.',
      code: `#include <stdio.h>\n\nint main(void) {\n    int n = 4;\n    int adj[4][4] = {\n        {0, 1, 1, 0},\n        {1, 0, 0, 1},\n        {1, 0, 0, 0},\n        {0, 1, 0, 0}\n    };\n    int visited[4] = {0};\n    int queue[4];\n    int front = 0, back = 0;\n    queue[back++] = 0;\n    visited[0] = 1;\n    printf("BFS order:");\n    while (front < back) {\n        int node = queue[front++];\n        printf(" %d", node);\n        for (int nxt = 0; nxt < n; nxt++) {\n            if (adj[node][nxt] && !visited[nxt]) {\n                visited[nxt] = 1;\n                queue[back++] = nxt;\n            }\n        }\n    }\n    printf("\\n");\n    return 0;\n}`,
      output: 'BFS order: 0 1 2 3',
      explain: [
        { line: 6, en: 'adj[u][v] is 1 when there is an edge between u and v.', kn: 'u ಮತ್ತು v ನಡುವೆ ಅಂಚು ಇದ್ದಾಗ adj[u][v] 1.' },
        { line: 15, en: 'front reads the oldest entry, back is where new entries go.', kn: 'front ಹಳೆಯ ನಮೂದು ಓದುತ್ತದೆ, back ಹೊಸ ನಮೂದು ಸೇರುವ ಜಾಗ.' },
        { line: 23, en: 'Only unvisited neighbours are enqueued.', kn: 'ಭೇಟಿಯಾಗದ ನೆರೆಗಳನ್ನು ಮಾತ್ರ ಸರತಿಗೆ ಸೇರಿಸಲಾಗುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'An adjacency matrix uses O(V^2) memory; for sparse graphs adjacency lists are better.', kn: 'ಪಕ್ಕದ ಮ್ಯಾಟ್ರಿಕ್ಸ್ O(V^2) ಮೆಮೊರಿ ಬಳಸುತ್ತದೆ; ವಿರಳ ಗ್ರಾಫ್‌ಗಳಿಗೆ ಪಕ್ಕದ ಪಟ್ಟಿಗಳು ಉತ್ತಮ.' },
        { en: 'The queue processes nodes in increasing distance from the start.', kn: 'ಸರತಿ ಆರಂಭದಿಂದ ಹೆಚ್ಚುತ್ತಿರುವ ದೂರದ ಕ್ರಮದಲ್ಲಿ ನೋಡ್‌ಗಳನ್ನು ಪ್ರಕ್ರಿಯೆ ಮಾಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add an edge between 2 and 3 and check that the order does not change.', kn: '2 ಮತ್ತು 3 ನಡುವೆ ಅಂಚು ಸೇರಿಸಿ ಕ್ರಮ ಬದಲಾಗುವುದಿಲ್ಲ ಎಂದು ಪರಿಶೀಲಿಸಿ.' },
    },
    cpp: {
      syntax: 'vector<vector<int>> graph; queue<int> q; vector<bool> visited;',
      code: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nint main() {\n    vector<vector<int>> graph = {{1, 2}, {0, 3}, {0}, {1}};\n    vector<bool> visited(4, false);\n    queue<int> q;\n    q.push(0);\n    visited[0] = true;\n    cout << "BFS order:";\n    while (!q.empty()) {\n        int node = q.front();\n        q.pop();\n        cout << " " << node;\n        for (int nxt : graph[node]) {\n            if (!visited[nxt]) {\n                visited[nxt] = true;\n                q.push(nxt);\n            }\n        }\n    }\n    cout << endl;\n    return 0;\n}`,
      output: 'BFS order: 0 1 2 3',
      explain: [
        { line: 7, en: 'Each index holds the list of its neighbours.', kn: 'ಪ್ರತಿ ಸೂಚ್ಯಂಕ ತನ್ನ ನೆರೆಗಳ ಪಟ್ಟಿ ಇಟ್ಟುಕೊಂಡಿದೆ.' },
        { line: 10, en: 'The start node is marked and pushed before the loop.', kn: 'ಲೂಪ್ ಮೊದಲು ಆರಂಭ ನೋಡ್ ಗುರುತಾಗಿ push ಆಗುತ್ತದೆ.' },
        { line: 15, en: 'pop removes the front element of the queue.', kn: 'pop ಸರತಿಯ ಮುಂಭಾಗದ ಅಂಶ ತೆಗೆಯುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'std::queue is a FIFO adapter over a deque.', kn: 'std::queue ಡೆಕ್ ಮೇಲಿನ FIFO ಅಡಾಪ್ಟರ್.' },
        { en: 'The output lists nodes in breadth-first order.', kn: 'ಔಟ್‌ಪುಟ್ ನೋಡ್‌ಗಳನ್ನು ಅಗಲ-ಮೊದಲು ಕ್ರಮದಲ್ಲಿ ಪಟ್ಟಿ ಮಾಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Replace queue with stack (DFS) and print the new order.', kn: 'queue ಬದಲು stack (DFS) ಬಳಸಿ ಹೊಸ ಕ್ರಮ ಮುದ್ರಿಸಿ.' },
    },
    java: {
      syntax: 'Queue<Integer> q = new LinkedList<>();  q.add(x);  q.poll();  boolean[] visited;',
      code: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        int[][] graph = {{1, 2}, {0, 3}, {0}, {1}};\n        boolean[] visited = new boolean[4];\n        Queue<Integer> q = new LinkedList<>();\n        q.add(0);\n        visited[0] = true;\n        System.out.print("BFS order:");\n        while (!q.isEmpty()) {\n            int node = q.poll();\n            System.out.print(" " + node);\n            for (int nxt : graph[node]) {\n                if (!visited[nxt]) {\n                    visited[nxt] = true;\n                    q.add(nxt);\n                }\n            }\n        }\n        System.out.println();\n    }\n}`,
      output: 'BFS order: 0 1 2 3',
      explain: [
        { line: 7, en: 'Queue is an interface; LinkedList is one implementation.', kn: 'Queue ಒಂದು ಇಂಟರ್‌ಫೇಸ್; LinkedList ಒಂದು ಜಾರಿ.' },
        { line: 12, en: 'poll takes the head of the queue or null if empty.', kn: 'poll ಸರತಿಯ ತಲೆ ತೆಗೆಯುತ್ತದೆ, ಖಾಲಿ ಆದರೆ null.' },
        { line: 15, en: 'The enhanced for visits every neighbour of node.', kn: 'ಸುಧಾರಿತ for node ನ ಪ್ರತಿ ನೆರೆಯನ್ನು ಭೇಟಿ ಮಾಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'BFS finds shortest paths in unweighted graphs.', kn: 'BFS ತೂಕವಿಲ್ಲದ ಗ್ರಾಫ್‌ಗಳಲ್ಲಿ ಚಿಕ್ಕ ದಾರಿ ಕಂಡುಹಿಡಿಯುತ್ತದೆ.' },
        { en: 'All four nodes are printed level by level.', kn: 'ನಾಲ್ಕೂ ನೋಡ್‌ಗಳು ಹಂತ ಹಂತವಾಗಿ ಮುದ್ರಣವಾಗುತ್ತವೆ.' },
      ],
      tryIt: { en: 'Add node 4 connected to 2 and print the new order.', kn: '2 ಗೆ ಸಂಪರ್ಕಿತ ನೋಡ್ 4 ಸೇರಿಸಿ ಹೊಸ ಕ್ರಮ ಮುದ್ರಿಸಿ.' },
    },
    javascript: {
      syntax: 'BFS with an array queue and a head index; visited array of booleans.',
      code: `const graph = [[1, 2], [0, 3], [0], [1]];\nconst visited = [false, false, false, false];\nconst queue = [0];\nvisited[0] = true;\nconst order = [];\nlet head = 0;\nwhile (head < queue.length) {\n  const node = queue[head++];\n  order.push(node);\n  for (const nxt of graph[node]) {\n    if (!visited[nxt]) {\n      visited[nxt] = true;\n      queue.push(nxt);\n    }\n  }\n}\nconsole.log("BFS order: " + order.join(" "));`,
      output: 'BFS order: 0 1 2 3',
      explain: [
        { line: 6, en: 'head points at the next unprocessed element; no shifting needed.', kn: 'head ಮುಂದಿನ ಪ್ರಕ್ರಿಯೆಯಾಗದ ಅಂಶ ಸೂಚಿಸುತ್ತದೆ; shift ಬೇಕಿಲ್ಲ.' },
        { line: 8, en: 'Reading queue[head] and increasing head is an O(1) dequeue.', kn: 'queue[head] ಓದಿ head ಹೆಚ್ಚಿಸುವುದು O(1) ಡಿಕ್ಯೂ.' },
        { line: 16, en: 'join builds a readable line from the visited order.', kn: 'join ಭೇಟಿಯಾದ ಕ್ರಮದಿಂದ ಓದಬಹುದಾದ ಸಾಲು ರಚಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The queue grows only when a new node is discovered.', kn: 'ಹೊಸ ನೋಡ್ ಪತ್ತೆಯಾದಾಗ ಮಾತ್ರ ಸರತಿ ಬೆಳೆಯುತ್ತದೆ.' },
        { en: 'Using an object or Set for visited also works for non-numeric node ids.', kn: 'ಸಂಖ್ಯೆಯಲ್ಲದ ನೋಡ್ ಐಡಿಗಳಿಗೆ ವಸ್ತು ಅಥವಾ Set ಕೂಡ ಕೆಲಸ ಮಾಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Reverse every edge in graph and run BFS from 3; what order do you get?', kn: 'ಗ್ರಾಫ್‌ನ ಪ್ರತಿ ಅಂಚು ಉಲ್ಟಾ ಮಾಡಿ 3 ರಿಂದ BFS ಓಡಿಸಿ; ಯಾವ ಕ್ರಮ ಸಿಗುತ್ತದೆ?' },
    },
  },

  'dynamic-programming': {
    python: {
      syntax: 'dp[i] = combine(dp[i-1], dp[i-2]); keep only the last two values.',
      code: `n = 5\nprev, cur = 0, 1\nfor _ in range(n):\n    prev, cur = cur, prev + cur\nprint("Ways:", cur)`,
      output: 'Ways: 8',
      explain: [
        { line: 1, en: 'With 1 or 2 steps at a time, the number of ways to climb n stairs is Fibonacci(n + 1).', kn: 'ಒಮ್ಮೆಗೆ 1 ಅಥವಾ 2 ಹೆಜ್ಜೆ ಇಟ್ಟರೆ n ಮೆಟ್ಟಿಲು ಹತ್ತುವ ದಾರಿಗಳ ಸಂಖ್ಯೆ Fibonacci(n + 1).' },
        { line: 2, en: 'prev and cur are dp[i-2] and dp[i-1].', kn: 'prev ಮತ್ತು cur ಎಂದರೆ dp[i-2] ಮತ್ತು dp[i-1].' },
        { line: 4, en: 'Each round computes the next value from the previous two.', kn: 'ಪ್ರತಿ ಸುತ್ತು ಹಿಂದಿನ ಎರಡರಿಂದ ಮುಂದಿನ ಮೌಲ್ಯ ಲೆಕ್ಕಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The pair moves (0,1) → (1,1) → (1,2) → (2,3) → (3,5) → (5,8).', kn: 'ಜೋಡಿ ಚಲಿಸುತ್ತದೆ (0,1) → (1,1) → (1,2) → (2,3) → (3,5) → (5,8).' },
        { en: 'Only two numbers are stored: O(n) time and O(1) space.', kn: 'ಎರಡು ಸಂಖ್ಯೆಗಳಷ್ಟೇ ಸಂಗ್ರಹ: O(n) ಸಮಯ ಮತ್ತು O(1) ಜಾಗ.' },
      ],
      tryIt: { en: 'Change n to 6 and predict the answer before running (expected 13).', kn: 'n ಅನ್ನು 6 ಗೆ ಬದಲಿಸಿ ಓಡಿಸುವ ಮೊದಲು ಉತ್ತರ ಊಹಿಸಿ (ನಿರೀಕ್ಷೆ 13).' },
    },
    c: {
      syntax: 'int prev = 0, cur = 1; loop { int next = prev + cur; prev = cur; cur = next; }',
      code: `#include <stdio.h>\n\nint main(void) {\n    int n = 5;\n    int prev = 0, cur = 1;\n    for (int i = 0; i < n; i++) {\n        int next = prev + cur;\n        prev = cur;\n        cur = next;\n    }\n    printf("Ways: %d\\n", cur);\n    return 0;\n}`,
      output: 'Ways: 8',
      explain: [
        { line: 5, en: 'The two previous DP states are kept in variables.', kn: 'ಹಿಂದಿನ ಎರಡು DP ಸ್ಥಿತಿಗಳು ವೇರಿಯೇಬಲ್‌ಗಳಲ್ಲಿ ಇವೆ.' },
        { line: 7, en: 'The new state is the sum of the two previous ones.', kn: 'ಹೊಸ ಸ್ಥಿತಿ ಹಿಂದಿನ ಎರಡರ ಮೊತ್ತ.' },
        { line: 8, en: 'Shift the window forward one step.', kn: 'ವಿಂಡೋ ಒಂದು ಹೆಜ್ಜೆ ಮುಂದಕ್ಕೆ ಸರಿಸಿ.' },
      ],
      execution: [
        { en: 'After n rounds cur holds the n-th answer.', kn: 'n ಸುತ್ತುಗಳ ನಂತರ cur n ನೇ ಉತ್ತರ ಇಡುತ್ತದೆ.' },
        { en: 'No array is needed, so memory is constant.', kn: 'ಅರೇ ಬೇಕಿಲ್ಲ, ಆದ್ದರಿಂದ ಮೆಮೊರಿ ಸ್ಥಿರ.' },
      ],
      tryIt: { en: 'Try n = 10 and check that the answer is 89.', kn: 'n = 10 ಪ್ರಯತ್ನಿಸಿ ಉತ್ತರ 89 ಎಂದು ಪರಿಶೀಲಿಸಿ.' },
    },
    cpp: {
      syntax: 'int prev = 0, cur = 1; loop { int next = prev + cur; prev = cur; cur = next; }',
      code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 5;\n    int prev = 0, cur = 1;\n    for (int i = 0; i < n; i++) {\n        int next = prev + cur;\n        prev = cur;\n        cur = next;\n    }\n    cout << "Ways: " << cur << endl;\n    return 0;\n}`,
      output: 'Ways: 8',
      explain: [
        { line: 6, en: 'Base states: 0 ways for negative stairs, 1 way for zero stairs.', kn: 'ಆಧಾರ ಸ್ಥಿತಿ: ಋಣ ಮೆಟ್ಟಿಲಿಗೆ 0 ದಾರಿ, ಶೂನ್ಯ ಮೆಟ್ಟಿಲಿಗೆ 1 ದಾರಿ.' },
        { line: 8, en: 'Transition: ways(i) = ways(i-1) + ways(i-2).', kn: 'ಸಂಕ್ರಮಣ: ways(i) = ways(i-1) + ways(i-2).' },
        { line: 9, en: 'Only the last two states matter for the next step.', kn: 'ಮುಂದಿನ ಹೆಜ್ಜೆಗೆ ಕೊನೆಯ ಎರಡು ಸ್ಥಿತಿಗಳಷ್ಟೇ ಮುಖ್ಯ.' },
      ],
      execution: [
        { en: 'The rolling pair avoids storing an array of size n.', kn: 'ಚಲಿಸುವ ಜೋಡಿ n ಗಾತ್ರದ ಅರೇ ಸಂಗ್ರಹಿಸುವುದನ್ನು ತಪ್ಪಿಸುತ್ತದೆ.' },
        { en: 'The final value 8 is streamed to cout.', kn: 'ಅಂತಿಮ ಮೌಲ್ಯ 8 cout ಗೆ ಹರಿಯುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Write a version with a vector<int> dp(n + 1) and compare.', kn: 'vector<int> dp(n + 1) ಇರುವ ಆವೃತ್ತಿ ಬರೆದು ಹೋಲಿಸಿ.' },
    },
    java: {
      syntax: 'int prev = 0, cur = 1; loop { int next = prev + cur; prev = cur; cur = next; }',
      code: `public class Main {\n    public static void main(String[] args) {\n        int n = 5;\n        int prev = 0, cur = 1;\n        for (int i = 0; i < n; i++) {\n            int next = prev + cur;\n            prev = cur;\n            cur = next;\n        }\n        System.out.println("Ways: " + cur);\n    }\n}`,
      output: 'Ways: 8',
      explain: [
        { line: 5, en: 'prev and cur store the two previous DP values.', kn: 'prev ಮತ್ತು cur ಹಿಂದಿನ ಎರಡು DP ಮೌಲ್ಯ ಇಡುತ್ತವೆ.' },
        { line: 6, en: 'next is today state computed from yesterday and the day before.', kn: 'next ಈ ದಿನದ ಸ್ಥಿತಿ, ನಿನ್ನೆ ಮತ್ತು ಮೊನ್ನೆಯಿಂದ ಲೆಕ್ಕ.' },
        { line: 10, en: 'The final state is printed after the loop.', kn: 'ಲೂಪ್ ನಂತರ ಅಂತಿಮ ಸ್ಥಿತಿ ಮುದ್ರಣವಾಗುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'This is bottom-up DP: small answers first, bigger answers built from them.', kn: 'ಇದು ಬಾಟಮ್-ಅಪ್ DP: ಮೊದಲು ಸಣ್ಣ ಉತ್ತರ, ಅವುಗಳಿಂದ ದೊಡ್ಡ ಉತ್ತರ.' },
        { en: 'For large n use long to avoid overflow.', kn: 'ದೊಡ್ಡ n ಗೆ ಓವರ್‌ಫ್ಲೋ ತಪ್ಪಿಸಲು long ಬಳಸಿ.' },
      ],
      tryIt: { en: 'Use long instead of int and print the answer for n = 40.', kn: 'int ಬದಲು long ಬಳಸಿ n = 40 ಗೆ ಉತ್ತರ ಮುದ್ರಿಸಿ.' },
    },
    javascript: {
      syntax: 'let prev = 0, cur = 1; loop { const next = prev + cur; prev = cur; cur = next; }',
      code: `const n = 5;\nlet prev = 0, cur = 1;\nfor (let i = 0; i < n; i++) {\n  const next = prev + cur;\n  prev = cur;\n  cur = next;\n}\nconsole.log("Ways: " + cur);`,
      output: 'Ways: 8',
      explain: [
        { line: 2, en: 'The two initial states are 0 and 1.', kn: 'ಎರಡು ಆರಂಭಿಕ ಸ್ಥಿತಿಗಳು 0 ಮತ್ತು 1.' },
        { line: 4, en: 'The transition adds the last two values.', kn: 'ಸಂಕ್ರಮಣ ಕೊನೆಯ ಎರಡು ಮೌಲ್ಯ ಸೇರಿಸುತ್ತದೆ.' },
        { line: 5, en: 'The window slides one step forward each round.', kn: 'ಪ್ರತಿ ಸುತ್ತಿನಲ್ಲಿ ವಿಂಡೋ ಒಂದು ಹೆಜ್ಜೆ ಮುಂದೆ ಸರಿಯುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The loop runs n times and keeps only two numbers.', kn: 'ಲೂಪ್ n ಬಾರಿ ಓಡಿ ಎರಡು ಸಂಖ್ಯೆಗಳಷ್ಟೇ ಇಟ್ಟುಕೊಳ್ಳುತ್ತದೆ.' },
        { en: 'Memoisation would store every value; this version needs no array.', kn: 'ಮೆಮೊೈಸೇಶನ್ ಪ್ರತಿ ಮೌಲ್ಯ ಇಡುತ್ತದೆ; ಈ ಆವೃತ್ತಿಗೆ ಅರೇ ಬೇಕಿಲ್ಲ.' },
      ],
      tryIt: { en: 'Change the transition to prev + 2 * cur to model three choices per step and predict the output for n = 3.', kn: 'ಪ್ರತಿ ಹೆಜ್ಜೆಗೆ ಮೂರು ಆಯ್ಕೆಗಳಿಗಾಗಿ ಸಂಕ್ರಮಣ prev + 2 * cur ಗೆ ಬದಲಿಸಿ n = 3 ಗೆ ಔಟ್‌ಪುಟ್ ಊಹಿಸಿ.' },
    },
  },
};
