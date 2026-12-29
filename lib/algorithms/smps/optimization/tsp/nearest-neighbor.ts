import {
  TSP_DEFAULT_SEED,
  TSP_MIN_CITIES,
  buildDistanceMatrix,
  formatCost,
  openPathLength,
  tourLength,
  tourToEdges,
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
  { lineNumber: 1, text: "function nearestNeighbor(cities, start):" },
  { lineNumber: 2, text: "tour = [start]; visited = {start}", indent: 1 },
  { lineNumber: 3, text: "while |tour| < |cities|:", indent: 1 },
  { lineNumber: 4, text: "curr = last(tour)", indent: 2 },
  { lineNumber: 5, text: "next = argmin over u not in visited of dist(curr, u)", indent: 2 },
  { lineNumber: 6, text: "append next to tour; mark next visited", indent: 2 },
  { lineNumber: 7, text: "close cycle by returning to start", indent: 1 },
  { lineNumber: 8, text: "return tour, tourLength(tour)", indent: 1 },
];

const PYTHON_TEMPLATE = `import math

def nearest_neighbor_tsp(points, start=0):
    """Greedy TSP construction heuristic; O(n^2) time, O(n) space."""
    n = len(points)
    visited = {start}
    tour = [start]

    while len(tour) < n:
        curr = tour[-1]
        best_next = min(
            (i for i in range(n) if i not in visited),
            key=lambda i: math.hypot(
                points[curr][0] - points[i][0],
                points[curr][1] - points[i][1],
            ),
        )
        visited.add(best_next)
        tour.append(best_next)

    return tour
`;

const METADATA: TspMetadata = {
  id: "smps-tsp-nearest-neighbor",
  slug: "nearest-neighbor",
  name: "Nearest Neighbor",
  track: "smps",
  category: "construction",
  stochastic: false,
  tagline: "Greedy construction: always visit the closest unvisited city next.",
  dataStructure: "Visited bitset + partial tour array",
  everyday: {
    summary:
      "Imagine running errands by always driving to whichever unvisited stop is closest to where you are right now, then driving straight home at the end.",
    analogy:
      "Picking the closest grocery store on each hop without checking whether the very last drive home will force you across town.",
  },
  exam: {
    formalDefinition:
      "A greedy construction heuristic for metric TSP that initializes a tour at start vertex s and repeatedly appends the unvisited vertex minimizing d(current, v), closing the Hamiltonian cycle from the final vertex back to s.",
    properties: [
      "Deterministic given a fixed start vertex and tie-breaking rule (lowest city index).",
      "Runs in O(n^2) time with O(n) auxiliary space.",
      "Can be arbitrarily poor on general graphs; on metric TSP worst-case ratio is Theta(log n).",
      "Produces a fast feasible starting tour for local improvement methods like 2-Opt.",
    ],
    commonMistakes: [
      "Assuming greedy nearest steps guarantee the shortest overall round trip.",
      "Forgetting to include the closing return edge back to the start city in the total cost.",
      "Ignoring sensitivity to the chosen starting city.",
    ],
    applications: [
      "Fast initial tour seeding for 2-Opt, Simulated Annealing, and Tabu Search.",
      "Real-time baseline routing when millisecond latency matters more than exact optimality.",
    ],
  },
  complexity: {
    best: "O(n^2)",
    average: "O(n^2)",
    worst: "O(n^2)",
    space: "O(n)",
    assumptions: "n cities with precomputed symmetric Euclidean distances.",
  },
  completeness: {
    value: true,
    assumptions: "Complete graph on n >= 3 cities always yields a valid Hamiltonian cycle.",
  },
  optimality: {
    value: false,
    assumptions:
      "Greedy local choice ignores the return edge and later geometry; commonly creates edge crossings.",
  },
  pseudocode: PSEUDOCODE,
  pythonTemplate: PYTHON_TEMPLATE,
  workedExample: {
    title: "Four-city greedy detour",
    inputLabel: "Start at city A (4+ cities)",
    summary:
      "At each step compare distances only from the current city to unvisited cities, locking in the smallest distance without looking ahead.",
    finalAnswer:
      "Feasible cycle produced in n - 1 selections plus 1 closing edge; compare against exact optimal in the Arena.",
  },
  practiceQuestions: [
    {
      id: "nn-q1",
      prompt: "Why can Nearest Neighbor produce a much worse tour than the optimal TSP cycle?",
      options: [
        {
          label: "It ignores the cost of remaining cities and the final return edge.",
          explanation:
            "Correct. Taking cheap local hops early can strand a distant city for the end, creating a long closing jump or crossing edges.",
        },
        {
          label: "It visits the same city twice before returning home.",
          explanation:
            "Incorrect. The visited set guarantees every city appears exactly once in the cycle.",
        },
        {
          label: "It runs in exponential time so it stops early.",
          explanation:
            "Incorrect. Nearest Neighbor runs in O(n^2) polynomial time and always completes a full tour.",
        },
      ],
      correctIndex: 0,
    },
    {
      id: "nn-q2",
      prompt: "What is the time complexity of Nearest Neighbor from a single starting city?",
      options: [
        {
          label: "O(n log n)",
          explanation:
            "Incorrect. Without specialized spatial trees, scanning remaining unvisited cities takes O(n) per step.",
        },
        {
          label: "O(n^2)",
          explanation:
            "Correct. Each of the n - 1 selections scans up to n remaining unvisited cities.",
        },
        {
          label: "O(n!)",
          explanation:
            "Incorrect. O(n!) describes exhaustive brute-force permutation enumeration, not greedy construction.",
        },
      ],
      correctIndex: 1,
    },
  ],
};

function runNearestNeighbor(input: Readonly<TspInput>) {
  const trace = createTraceBuilder<TspInput, TspState, TspResult>(
    METADATA.id,
    input,
  );
  const cities = input.cities;
  const n = cities.length;
  const seed = input.options?.seed ?? TSP_DEFAULT_SEED;

  if (n < TSP_MIN_CITIES) {
    const invalidState: TspState = {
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
    };
    trace.record({
      kind: "error",
      label: "Need at least 3 cities",
      state: invalidState,
      explanation: {
        everyday: "A round trip requires at least three different cities.",
        exam: `Invalid input: |V| = ${n} < ${TSP_MIN_CITIES}; no simple Hamiltonian cycle exists.`,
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
  const visited = new Uint8Array(n);
  visited[startIndex] = 1;
  const tour: number[] = [startIndex];
  const history: TspConvergencePoint[] = [];
  let evaluations = 0;

  trace.record({
    kind: "init",
    label: `Start at ${cities[startIndex].label}`,
    state: {
      currentTour: [...tour],
      bestTour: [],
      currentCost: 0,
      bestCost: Infinity,
      activeEdges: [],
      rejectedEdges: [],
      iteration: 0,
      evaluations,
      history: [],
      outcome: "running",
    },
    explanation: {
      everyday: `Begin the trip at city ${cities[startIndex].label} and keep all other cities on the to-visit list.`,
      exam: `Initialize tour = [${cities[startIndex].label}], visited = {${cities[startIndex].label}}.`,
    },
    pseudocodeLine: 2,
    highlights: ["start", "current"],
  });

  let iteration = 0;
  while (tour.length < n) {
    iteration += 1;
    const curr = tour[tour.length - 1];
    let bestNext = -1;
    let bestDist = Infinity;

    for (let cand = 0; cand < n; cand += 1) {
      if (visited[cand] === 1) {
        continue;
      }
      evaluations += 1;
      const d = dist[curr][cand];
      if (d < bestDist - 1e-12) {
        bestDist = d;
        bestNext = cand;
      }
    }

    visited[bestNext] = 1;
    tour.push(bestNext);
    const partialCost = openPathLength(tour, dist);
    history.push({
      step: iteration,
      currentCost: partialCost,
      bestCost: partialCost,
    });

    trace.record({
      kind: "visit",
      label: `Move ${cities[curr].label} -> ${cities[bestNext].label} (+${formatCost(bestDist)})`,
      state: {
        currentTour: [...tour],
        bestTour: [],
        currentCost: partialCost,
        bestCost: Infinity,
        activeEdges: [{ from: curr, to: bestNext }],
        rejectedEdges: [],
        iteration,
        evaluations,
        history: [...history],
        outcome: "running",
      },
      explanation: {
        everyday: `From ${cities[curr].label}, city ${cities[bestNext].label} is the closest unvisited stop at distance ${formatCost(bestDist)}.`,
        exam: `argmin_{u not in visited} d(${cities[curr].label}, u) = ${cities[bestNext].label} (${formatCost(bestDist)}); open path cost = ${formatCost(partialCost)}.`,
      },
      pseudocodeLine: 6,
      highlights: ["current", "frontier"],
    });
  }

  const finalCost = tourLength(tour, dist);
  const closingEdge = { from: tour[n - 1], to: tour[0] };
  const closingDist = dist[closingEdge.from][closingEdge.to];
  const finalHistory: TspConvergencePoint[] = [
    ...history,
    { step: iteration + 1, currentCost: finalCost, bestCost: finalCost },
  ];

  trace.record({
    kind: "complete",
    label: `Close cycle: ${formatCost(finalCost)}`,
    state: {
      currentTour: [...tour],
      bestTour: [...tour],
      currentCost: finalCost,
      bestCost: finalCost,
      activeEdges: [closingEdge],
      rejectedEdges: [],
      iteration: iteration + 1,
      evaluations,
      history: finalHistory,
      outcome: "complete",
    },
    explanation: {
      everyday: `All cities are visited! Return from ${cities[closingEdge.from].label} to ${cities[closingEdge.to].label} (+${formatCost(closingDist)}) for a total distance of ${formatCost(finalCost)}.`,
      exam: `Closed Hamiltonian cycle ${tour.map((i) => cities[i].label).join(" -> ")} -> ${cities[tour[0]].label}; closing edge ${formatCost(closingDist)}, total L = ${formatCost(finalCost)}.`,
    },
    pseudocodeLine: 8,
    highlights: ["path", "success"],
    isComplete: true,
  });

  // Preserve unused import check clarity via edge count helper consistency
  void tourToEdges;

  return trace.finish({
    bestTour: tour,
    bestCost: finalCost,
    metrics: {
      evaluations,
      iterations: iteration + 1,
      initialCost: finalCost,
      bestCost: finalCost,
      improvements: 0,
    },
    history: finalHistory,
    seed,
    valid: true,
  });
}

export const nearestNeighborTspDefinition: AlgorithmDefinition<
  TspInput,
  TspState,
  TspResult,
  TspMetadata
> = {
  id: METADATA.id,
  metadata: METADATA,
  pseudocode: PSEUDOCODE,
  run: runNearestNeighbor,
};
