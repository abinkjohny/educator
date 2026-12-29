import {
  ASTAR_PSEUDOCODE,
  runAStarFamily,
} from "@/lib/algorithms/smps/path-search/astar";
import type {
  SearchInput,
  SearchResult,
  SearchState,
  SmpsAlgorithmMetadata,
} from "@/lib/algorithms/smps/path-search/types";
import type { AlgorithmDefinition } from "@/lib/engine/types";

export const WEIGHTED_ASTAR_METADATA: SmpsAlgorithmMetadata = {
  id: "weighted-astar",
  slug: "weighted-astar",
  name: "Weighted A*",
  track: "smps",
  category: "informed",
  dataStructure: "Priority Queue ordered by f(n) = g(n) + w·h(n)",
  supportsHeuristic: true,
  supportsDepthLimit: false,
  supportsWeight: true,
  everyday: {
    summary:
      "Turn up a dial w >= 1 to trust the goal estimate more than miles already driven — finds answers faster while promising the cost is at most w times optimal.",
    analogy:
      "At w=1 it plays it completely safe (exact A*). As w increases, it leans closer to Greedy Best-First — faster to answer, possibly taking a slight detour.",
  },
  exam: {
    formalDefinition:
      "Bounded-suboptimal variant of A* using evaluation function f(n) = g(n) + w·h(n) with weight w >= 1. When h is admissible, the returned path cost is guaranteed to satisfy cost <= w · C* (where C* is the optimal cost).",
    properties: [
      "Complete (finite b, positive costs >= ε > 0)",
      "w-admissible: cost <= w · C* when h is admissible and w >= 1",
      "Reduces to exact A* at w = 1",
      "Approaches Greedy Best-First behavior as w → ∞",
    ],
    commonMistakes: [
      "Claiming Weighted A* with w > 1 is always strictly optimal",
      "Forgetting that w-suboptimality guarantee still requires h(n) to be admissible",
    ],
    applications: [
      "Real-time robotics & game AI with tight frame budgets",
      "Anytime Repairing A* (ARA*)",
    ],
  },
  complexity: {
    best: "O(d)",
    average: "Typically faster than A* for w > 1",
    worst: "O(b^d)",
    space: "O(b^d)",
    assumptions: "Weight w >= 1 and admissible heuristic h(n) <= h*(n).",
  },
  completeness: { value: true, assumptions: "Finite branching factor b and positive step costs >= ε > 0." },
  optimality: {
    value: "conditional",
    assumptions: "Optimal strictly at w = 1; for w > 1 guarantees bounded suboptimality cost <= w · C*.",
  },
  pseudocode: ASTAR_PSEUDOCODE,
  pythonTemplate: `def weighted_astar(grid, start, goal, h_fn, w=1.5):
    # Identical to A* except priority uses g + w * h
    pq = [(w * h_fn(start, goal), 0, start)]
    g = {start: 0}
    came_from = {start: None}
    while pq:
        _, curr_g, curr = heapq.heappop(pq)
        if curr == goal:
            return reconstruct(came_from, start, goal), curr_g
        for nbr in grid.neighbors(curr):
            new_g = curr_g + grid.cost(nbr)
            if new_g < g.get(nbr, float("inf")):
                g[nbr] = new_g
                came_from[nbr] = curr
                heapq.heappush(pq, (new_g + w * h_fn(nbr, goal), new_g, nbr))
    return [], float("inf")`,
  workedExample: {
    title: "Trading cost for fewer expansions",
    inputLabel: "Weighted Terrain Trap preset (w = 2.0)",
    summary:
      "Doubling h(n) pulls search harder toward Goal, potentially cutting expansions while guaranteeing final cost <= 2 × 10 = 20.",
    finalAnswer: "Bounded suboptimal: cost <= w · C*",
  },
  practiceQuestions: [
    {
      id: "smps-wastar-bound",
      prompt: "If optimal cost is C* = 10 and Weighted A* runs with w = 1.5 and an admissible heuristic, what is the worst possible returned path cost?",
      options: [
        { label: "10 (always optimal)", explanation: "w > 1 permits suboptimal paths." },
        { label: "15 (at most w · C*)", explanation: "Correct: w-admissibility guarantees cost <= 1.5 × 10 = 15." },
        { label: "25", explanation: "Too loose — bound is w · C*, not (w + 1) · C*." },
        { label: "Unbounded", explanation: "Only true if h is inadmissible or w → ∞." },
      ],
      correctIndex: 1,
    },
  ],
};

export const weightedAstarDefinition: AlgorithmDefinition<
  SearchInput,
  SearchState,
  SearchResult,
  SmpsAlgorithmMetadata
> = {
  id: WEIGHTED_ASTAR_METADATA.id,
  metadata: WEIGHTED_ASTAR_METADATA,
  pseudocode: ASTAR_PSEUDOCODE,
  run(input) {
    const w = Math.max(1, Math.min(5, input.options?.weight ?? 1.5));
    return runAStarFamily(
      input,
      WEIGHTED_ASTAR_METADATA.id,
      `Weighted A* (w=${w})`,
      ASTAR_PSEUDOCODE,
      w,
    );
  },
};
