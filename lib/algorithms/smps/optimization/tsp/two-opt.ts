import {
  TSP_DEFAULT_SEED,
  TSP_MIN_CITIES,
  applyTwoOptSwap,
  buildDistanceMatrix,
  buildNearestNeighborTour,
  formatCost,
  tourLength,
  twoOptDelta,
} from "@/lib/algorithms/smps/optimization/tsp/geometry";
import type {
  TspConvergencePoint,
  TspInput,
  TspMetadata,
  TspResult,
  TspState,
} from "@/lib/algorithms/smps/optimization/tsp/types";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

const PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "function twoOpt(cities, initialTour):" },
  { lineNumber: 2, text: "tour = initialTour; improved = true", indent: 1 },
  { lineNumber: 3, text: "while improved:", indent: 1 },
  { lineNumber: 4, text: "improved = false", indent: 2 },
  { lineNumber: 5, text: "for i = 1..n-2, j = i+1..n-1:", indent: 2 },
  { lineNumber: 6, text: "delta = d(a,c) + d(b,d) - d(a,b) - d(c,d)", indent: 3 },
  { lineNumber: 7, text: "if delta < 0: reverse tour[i..j]; improved = true", indent: 3 },
  { lineNumber: 8, text: "return 2-optimal tour", indent: 1 },
];

const PYTHON_TEMPLATE = `import math

def two_opt_tsp(points, tour):
    """Best-improvement 2-Opt local search until 2-optimal."""
    def dist(u, v):
        return math.hypot(points[u][0] - points[v][0], points[u][1] - points[v][1])

    tour = list(tour)
    n = len(tour)
    improved = True
    while improved:
        improved = False
        best_delta = -1e-9
        best_pair = None
        for i in range(1, n - 1):
            for j in range(i + 1, n):
                if i == 1 and j == n - 1:
                    continue
                a, b = tour[i - 1], tour[i]
                c, d = tour[j], tour[(j + 1) % n]
                delta = dist(a, c) + dist(b, d) - (dist(a, b) + dist(c, d))
                if delta < best_delta:
                    best_delta = delta
                    best_pair = (i, j)
        if best_pair is not None:
            i, j = best_pair
            tour[i : j + 1] = reversed(tour[i : j + 1])
            improved = True
    return tour
`;

const METADATA: TspMetadata = {
  id: "smps-tsp-two-opt",
  slug: "two-opt",
  name: "2-Opt Local Search",
  track: "smps",
  category: "local-improvement",
  stochastic: false,
  tagline: "Repeatedly swap pairs of edges to uncross loops and shorten the tour.",
  dataStructure: "Tour permutation + O(1) edge-delta evaluator",
  everyday: {
    summary:
      "Start with a quick trip (Nearest Neighbor), then look for two roads that cross or detour, snip both, and reconnect them in the shorter way until no single pair helps.",
    analogy:
      "Untangling two crossed shoelaces by uncrossing them one pair at a time until the loop lies flat.",
  },
  exam: {
    formalDefinition:
      "A deterministic local-search operator defining the 2-edge-exchange neighborhood: replace edges (a, b) and (c, d) with (a, c) and (b, d) by reversing segment tour[i..j] whenever Delta < 0. Terminates at a 2-optimal local minimum.",
    properties: [
      "Strictly monotonic: tour length decreases on every accepted swap.",
      "Eliminates all edge crossings on symmetric Euclidean TSP instances (by the triangle inequality).",
      "Each neighborhood scan takes O(n^2) evaluations; delta is computed in O(1) time.",
      "Still susceptible to non-crossing local optima requiring 3-opt or metaheuristics.",
    ],
    commonMistakes: [
      "Forgetting to reverse the intermediate segment tour[i..j], which splits the tour into two disconnected cycles.",
      "Assuming a 2-optimal tour is always globally optimal.",
      "Counting a full-tour reversal (i = 0, j = n - 1) as a distinct swap.",
    ],
    applications: [
      "Post-processing greedy or randomized tours in vehicle routing and PCB drilling.",
      "Core local-search subroutine inside iterated local search and memetic algorithms.",
    ],
  },
  complexity: {
    best: "O(n^2)",
    average: "O(n^2 * k) for k improving swaps",
    worst: "Super-polynomial in adversarial metrics (fast in practice)",
    space: "O(n)",
    assumptions: "Best-improvement 2-Opt starting from Nearest Neighbor.",
  },
  completeness: {
    value: true,
    assumptions: "Starts from a valid Hamiltonian tour and preserves validity on every reversal.",
  },
  optimality: {
    value: false,
    assumptions: "Guaranteed 2-optimal (no crossings in Euclidean plane), not always globally optimal.",
  },
  pseudocode: PSEUDOCODE,
  pythonTemplate: PYTHON_TEMPLATE,
  workedExample: {
    title: "Uncrossing a bowtie",
    inputLabel: "Crossing Trap (8 cities)",
    summary:
      "Begin with the Nearest Neighbor tour, identify the two edges with the most negative swap delta, and reverse the sub-path between them.",
    finalAnswer:
      "Stops when every pair (i, j) satisfies delta >= 0 (2-optimal cycle).",
  },
  practiceQuestions: [
    {
      id: "two-opt-q1",
      prompt: "When performing a 2-Opt move between edges (a, b) and (c, d), why must you reverse tour[i..j]?",
      options: [
        {
          label: "To keep the route a single connected Hamiltonian cycle.",
          explanation:
            "Correct. Simply swapping endpoints without reversing the interior breaks orientation and yields two disjoint subtours.",
        },
        {
          label: "To ensure the distance matrix remains symmetric.",
          explanation:
            "Incorrect. The distance matrix depends only on city coordinates, not on tour ordering.",
        },
        {
          label: "To explore worse tours probabilistically.",
          explanation:
            "Incorrect. Standard 2-Opt only accepts strictly improving moves (delta < 0).",
        },
      ],
      correctIndex: 0,
    },
    {
      id: "two-opt-q2",
      prompt: "What does it guarantee when Euclidean 2-Opt terminates?",
      options: [
        {
          label: "The tour has no crossing edges, though it may still be slightly suboptimal.",
          explanation:
            "Correct. By the triangle inequality, any crossing pair has negative 2-opt delta; however, uncrossed 2-optimal tours can still differ from the global optimum.",
        },
        {
          label: "The tour is always provably the shortest possible Hamiltonian cycle.",
          explanation:
            "Incorrect. Non-crossing local optima exist that require 3-opt or larger moves to escape.",
        },
        {
          label: "Every city now has equal degree 4.",
          explanation:
            "Incorrect. Every city in a Hamiltonian cycle always has degree 2.",
        },
      ],
      correctIndex: 0,
    },
  ],
};

function runTwoOpt(input: Readonly<TspInput>) {
  const trace = createTraceBuilder<TspInput, TspState, TspResult>(
    METADATA.id,
    input,
  );
  const cities = input.cities;
  const n = cities.length;
  const seed = input.options?.seed ?? TSP_DEFAULT_SEED;

  if (n < TSP_MIN_CITIES) {
    trace.record({
      kind: "error",
      label: "Need at least 3 cities",
      state: {
        currentTour: [],
        bestTour: [],
        currentCost: 0,
        bestCost: 0,
        activeEdges: [],
        rejectedEdges: [],
        iteration: 0,
        evaluations: 0,
        history: [],
        outcome: "invalid",
      },
      explanation: {
        everyday: "A round trip requires at least three different cities.",
        exam: `Invalid input: |V| = ${n} < ${TSP_MIN_CITIES}.`,
      },
      pseudocodeLine: 1,
      highlights: ["failure"],
      isComplete: true,
    });
    return trace.finish({
      bestTour: [],
      bestCost: 0,
      metrics: {
        evaluations: 0,
        iterations: 0,
        initialCost: 0,
        bestCost: 0,
        improvements: 0,
      },
      history: [],
      seed,
      valid: false,
      reason: `At least ${TSP_MIN_CITIES} cities are required.`,
    });
  }

  const dist = buildDistanceMatrix(cities);
  const startIndex = Math.max(
    0,
    Math.min(n - 1, Math.trunc(input.options?.startIndex ?? 0)),
  );
  let tour = buildNearestNeighborTour(dist, startIndex);
  const initialCost = tourLength(tour, dist);
  let currentCost = initialCost;
  let evaluations = 0;
  let improvements = 0;
  let iteration = 0;
  const history: TspConvergencePoint[] = [
    { step: 0, currentCost: initialCost, bestCost: initialCost },
  ];

  trace.record({
    kind: "init",
    label: `Seed from Nearest Neighbor (${formatCost(initialCost)})`,
    state: {
      currentTour: [...tour],
      bestTour: [...tour],
      currentCost,
      bestCost: currentCost,
      activeEdges: [],
      rejectedEdges: [],
      iteration: 0,
      evaluations,
      history: [...history],
      outcome: "running",
    },
    explanation: {
      everyday: `Start with a quick Nearest Neighbor loop of length ${formatCost(initialCost)}, then search for edge swaps that shorten it.`,
      exam: `Initialize tour via Nearest Neighbor (start=${cities[startIndex].label}), L0 = ${formatCost(initialCost)}.`,
    },
    pseudocodeLine: 2,
    highlights: ["start", "path"],
  });

  const maxIterations = 80;
  let improved = true;

  while (improved && iteration < maxIterations) {
    improved = false;
    iteration += 1;
    let bestDelta = -1e-9;
    let bestI = -1;
    let bestJ = -1;

    for (let i = 1; i < n - 1; i += 1) {
      for (let j = i + 1; j < n; j += 1) {
        // Reversing [1..n-1] only flips orientation of the exact same cycle.
        if (i === 1 && j === n - 1) {
          continue;
        }
        evaluations += 1;
        const delta = twoOptDelta(tour, i, j, dist);
        if (delta < bestDelta) {
          bestDelta = delta;
          bestI = i;
          bestJ = j;
        }
      }
    }

    if (bestI !== -1 && bestJ !== -1) {
      const removed = [
        { from: tour[bestI - 1], to: tour[bestI] },
        { from: tour[bestJ], to: tour[(bestJ + 1) % n] },
      ];
      const added = [
        { from: tour[bestI - 1], to: tour[bestJ] },
        { from: tour[bestI], to: tour[(bestJ + 1) % n] },
      ];
      tour = applyTwoOptSwap(tour, bestI, bestJ);
      currentCost = tourLength(tour, dist);
      improvements += 1;
      improved = true;
      history.push({ step: iteration, currentCost, bestCost: currentCost });

      trace.record({
        kind: "swap",
        label: `2-Opt swap [${bestI}..${bestJ}] (Δ = ${formatCost(bestDelta)})`,
        state: {
          currentTour: [...tour],
          bestTour: [...tour],
          currentCost,
          bestCost: currentCost,
          activeEdges: added,
          rejectedEdges: removed,
          iteration,
          evaluations,
          delta: bestDelta,
          acceptedMove: true,
          history: [...history],
          outcome: "running",
        },
        explanation: {
          everyday: `Snip two detour edges and flip the middle segment to save ${formatCost(Math.abs(bestDelta))}. New tour length: ${formatCost(currentCost)}.`,
          exam: `Best-improvement 2-opt move reverses tour[${bestI}..${bestJ}] with Delta = ${formatCost(bestDelta)} < 0 -> L = ${formatCost(currentCost)}.`,
        },
        pseudocodeLine: 7,
        highlights: ["current", "path"],
      });
    }
  }

  trace.record({
    kind: "complete",
    label: `2-optimal tour: ${formatCost(currentCost)}`,
    state: {
      currentTour: [...tour],
      bestTour: [...tour],
      currentCost,
      bestCost: currentCost,
      activeEdges: [],
      rejectedEdges: [],
      iteration,
      evaluations,
      history: [...history],
      outcome: "complete",
    },
    explanation: {
      everyday: `No pair of edges can be swapped to make the trip shorter. Final length: ${formatCost(currentCost)} (saved ${formatCost(initialCost - currentCost)} from Nearest Neighbor).`,
      exam: `Local minimum verified: all 2-opt neighbors have Delta >= 0. Improvements = ${improvements}, L* = ${formatCost(currentCost)}.`,
    },
    pseudocodeLine: 8,
    highlights: ["path", "success"],
    isComplete: true,
  });

  return trace.finish({
    bestTour: tour,
    bestCost: currentCost,
    metrics: {
      evaluations,
      iterations: iteration,
      initialCost,
      bestCost: currentCost,
      improvements,
    },
    history,
    seed,
    valid: true,
  });
}

export const twoOptTspDefinition: AlgorithmDefinition<
  TspInput,
  TspState,
  TspResult,
  TspMetadata
> = {
  id: METADATA.id,
  metadata: METADATA,
  pseudocode: PSEUDOCODE,
  run: runTwoOpt,
};
