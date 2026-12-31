import type {
  FlashcardDeckState,
  FlashcardItem,
  FlashcardMark,
} from "@/lib/prep/types";

export const FLASHCARDS: readonly FlashcardItem[] = [
  {
    id: "fc-bubble-early-exit",
    track: "dsa",
    front: "How does Bubble Sort achieve O(n) best-case time?",
    everydayAnswer:
      "If a full walk down the line swaps nothing at all, the list is already sorted so you can stop right away.",
    examAnswer:
      "Track a `swapped` flag per outer pass; exit early if no adjacent pair satisfies a[j] > a[j+1] (one O(n) pass).",
    labHref: "/dsa/bubble-sort",
  },
  {
    id: "fc-insertion-vs-bubble",
    track: "dsa",
    front: "Why is Insertion Sort preferred for nearly sorted arrays?",
    everydayAnswer:
      "Almost every card is already right next to where it belongs, so you barely have to shift anything.",
    examAnswer:
      "Runs in O(n + k) time where k is the number of inversions, with low constant overhead and O(1) extra space.",
    labHref: "/dsa/insertion-sort",
  },
  {
    id: "fc-merge-space",
    track: "dsa",
    front: "What is Merge Sort's main space-complexity trade-off?",
    everydayAnswer:
      "Merging two sorted piles cleanly takes a spare workspace table the same size as the deck.",
    examAnswer:
      "Guaranteed O(n log n) worst-case time and stability, at the cost of O(n) auxiliary merge buffer space.",
    labHref: "/dsa/merge-sort",
  },
  {
    id: "fc-quick-worst",
    track: "dsa",
    front: "When does Lomuto Quick Sort hit O(n^2) worst-case time?",
    everydayAnswer:
      "When the last card picked as the divider is always the smallest or biggest one, splitting n cards into 0 and n-1.",
    examAnswer:
      "Already sorted or reverse-sorted input with deterministic last-element pivot creates maximally unbalanced partitions.",
    labHref: "/dsa/quick-sort",
  },
  {
    id: "fc-binary-pre",
    track: "dsa",
    front: "What strict precondition does Binary Search require?",
    everydayAnswer: "The items must already be sorted in order, like words in a dictionary.",
    examAnswer:
      "Monotonically sorted random-access sequence; otherwise discarding half may eliminate the target.",
    labHref: "/dsa/binary-search",
  },
  {
    id: "fc-big-theta",
    track: "daa",
    front: "How do Big O, Big Omega, and Big Theta differ?",
    everydayAnswer:
      "Big O is a speed ceiling, Omega is a floor, and Theta pins down the exact growth lane from both sides.",
    examAnswer:
      "O = asymptotic upper bound, Ω = lower bound, Θ = tight bound (f ∈ O(g) ∩ Ω(g)).",
    labHref: "/daa/complexity",
  },
  {
    id: "fc-greedy-fails",
    track: "daa",
    front: "Give a classic example where Greedy fails to find the optimum.",
    everydayAnswer:
      "Making 6 cents with coins {1, 3, 4}: greedy grabs 4+1+1 (3 coins) while 3+3 uses only 2.",
    examAnswer:
      "Non-canonical coin systems and 0/1 Knapsack lack the greedy-choice property; DP is required.",
    labHref: "/daa/greedy",
  },
  {
    id: "fc-knapsack-pseudo",
    track: "daa",
    front: "Why is 0/1 Knapsack O(n·W) called pseudo-polynomial?",
    everydayAnswer:
      "Doubling the bag's written number W makes the table double in size even though writing W only needs one extra bit!",
    examAnswer:
      "Complexity is polynomial in the numeric magnitude W, which is exponential in W's bit length log2(W).",
    labHref: "/daa/dynamic-programming",
  },
  {
    id: "fc-master-case2",
    track: "daa",
    front: "State Case 2 of the Master Theorem for T(n) = aT(n/b) + Θ(n^d log^k n).",
    everydayAnswer:
      "When every level of the recursion tree does roughly equal work, multiply that level cost by log n.",
    examAnswer:
      "If log_b(a) = d and k >= 0, then T(n) = Θ(n^d log^(k+1) n).",
    labHref: "/daa/master-theorem",
  },
  {
    id: "fc-nqueens-unsat",
    track: "daa",
    front: "For which small N values does N-Queens have zero solutions?",
    everydayAnswer: "2 and 3. On 2×2, any queen attacks every other square. On 3×3, the squares that a queen leaves free attack each other, so at most two queens fit.",
    examAnswer:
      "N = 2 and N = 3 have 0 valid placements; N = 1 has 1, N = 4 has 2, N = 5 has 10, N = 6 has 4.",
    labHref: "/daa/backtracking",
  },
  {
    id: "fc-bfs-weighted",
    track: "smps",
    front: "Why can BFS return a suboptimal path on weighted grids?",
    everydayAnswer:
      "BFS only counts how many squares you step across, ignoring that mud squares cost more effort.",
    examAnswer:
      "BFS guarantees minimum hop count (uniform costs), not minimum cumulative path cost g(n); use Dijkstra or A*.",
    labHref: "/smps/path-search/bfs",
  },
  {
    id: "fc-astar-admissible",
    track: "smps",
    front: "What makes a heuristic h(n) admissible for A*?",
    everydayAnswer:
      "It stays optimistic — it never guesses a remaining distance bigger than the real shortest trip.",
    examAnswer:
      "0 <= h(n) <= h*(n) for every node n (never overestimates true optimal cost-to-goal).",
    labHref: "/smps/path-search/astar",
  },
  {
    id: "fc-weighted-astar",
    track: "smps",
    front: "What bound does Weighted A* (f = g + w·h, w >= 1) provide?",
    everydayAnswer:
      "It runs faster by trusting the compass more, and the final path costs at most w times the best possible route.",
    examAnswer:
      "With admissible h and w >= 1, Weighted A* is w-admissible: returned cost <= w · C*.",
    labHref: "/smps/path-search/weighted-astar",
  },
  {
    id: "fc-ida-star",
    track: "smps",
    front: "What problem does IDA* solve compared to A*?",
    everydayAnswer:
      "A* remembers every open square and can run out of memory; IDA* uses deep walks with a rising budget instead.",
    examAnswer:
      "Reduces space complexity from exponential O(b^d) in A* to linear O(d) using iterative f-cost thresholds.",
    labHref: "/smps/path-search/ida-star",
  },
  {
    id: "fc-ox-crossover",
    track: "smps",
    front: "Why does Genetic Algorithm TSP use Order Crossover (OX)?",
    everydayAnswer:
      "Mixing two maps by cutting them in half would repeat some cities and drop others; OX keeps every stop once.",
    examAnswer:
      "OX preserves a contiguous slice from parent A verbatim and fills remaining slots cyclically from parent B, guaranteeing valid permutations.",
    labHref: "/smps/optimization/tsp/genetic-algorithm",
  },
  {
    id: "fc-tabu-aspiration",
    track: "smps",
    front: "What is the aspiration criterion in Tabu Search?",
    everydayAnswer:
      "A forbidden move is allowed after all if it takes you higher than ever before.",
    examAnswer:
      "Overrides the tabu status of a move when it leads to a state u with f(u) > f(best), the best value so far.",
    labHref: "/smps/optimization/local-search/tabu-search",
  },
  {
    id: "fc-alpha-beta",
    track: "smps",
    front: "When does Alpha-Beta Pruning cut off remaining siblings?",
    everydayAnswer:
      "The instant the current branch guarantees a worse result than a move you already secured earlier.",
    examAnswer:
      "When alpha >= beta; best-case move ordering halves exponent from O(b^m) to O(b^(m/2)) with identical root value.",
    labHref: "/smps/advanced/adversarial/alpha-beta",
  },
  {
    id: "fc-ao-star-and",
    track: "smps",
    front: "How does AO* compute an AND connector's total cost?",
    everydayAnswer: "Add the connector cost plus ALL required sub-tasks together.",
    examAnswer:
      "cost(c) = k(c) + sum_{t in targets(c)} f(t); upward revision updates ancestors and flips OR marks if needed.",
    labHref: "/smps/advanced/planning/ao-star",
  },
  {
    id: "fc-mrv",
    track: "smps",
    front: "Why is MRV called the 'fail-first' CSP heuristic?",
    everydayAnswer:
      "Tackle the pickiest blank square with the fewest colors left first so dead ends surface immediately.",
    examAnswer:
      "Minimum Remaining Values minimizes branching factor near the root; typically paired with degree tie-breaking and Forward Checking.",
    labHref: "/smps/advanced/csp/mrv",
  },
  {
    id: "fc-shell-pipe-redir",
    track: "shell",
    front: "Explain the difference between `|`, `>`, and `>>` in Linux.",
    everydayAnswer:
      "`|` sends output to the next tool, `>` saves into a file (replacing old text), and `>>` adds onto the end.",
    examAnswer:
      "`|` connects stdout to stdin; `>` truncates & writes fd 1; `>>` opens fd 1 in append mode.",
    labHref: "/shell",
  },
];

export function createInitialDeckState(): FlashcardDeckState {
  return { marks: {} };
}

export function markFlashcard(
  state: FlashcardDeckState,
  cardId: string,
  mark: FlashcardMark,
): FlashcardDeckState {
  return {
    marks: {
      ...state.marks,
      [cardId]: mark,
    },
  };
}

export function resetFlashcardDeck(): FlashcardDeckState {
  return { marks: {} };
}

export function filterFlashcards(
  cards: readonly FlashcardItem[],
  state: FlashcardDeckState,
  options: { track: string; missedOnly: boolean },
): FlashcardItem[] {
  return cards.filter((card) => {
    if (options.track !== "all" && card.track !== options.track) {
      return false;
    }
    if (options.missedOnly) {
      return state.marks[card.id] === "review_again";
    }
    return true;
  });
}

export function getDeckStats(
  cards: readonly FlashcardItem[],
  state: FlashcardDeckState,
): { total: number; known: number; reviewAgain: number; unseen: number } {
  let known = 0;
  let reviewAgain = 0;
  for (const card of cards) {
    const m = state.marks[card.id];
    if (m === "known") known += 1;
    else if (m === "review_again") reviewAgain += 1;
  }
  return {
    total: cards.length,
    known,
    reviewAgain,
    unseen: cards.length - known - reviewAgain,
  };
}
