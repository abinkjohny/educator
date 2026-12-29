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
import { createSeededRng } from "@/lib/engine/rng";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

const PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "function simulatedAnnealing(cities, T0, alpha, seed):" },
  { lineNumber: 2, text: "curr = best = initialTour; T = T0", indent: 1 },
  { lineNumber: 3, text: "for step = 1..iterations:", indent: 1 },
  { lineNumber: 4, text: "cand = random2OptNeighbor(curr)", indent: 2 },
  { lineNumber: 5, text: "delta = cost(cand) - cost(curr)", indent: 2 },
  { lineNumber: 6, text: "if delta <= 0 or rand() < exp(-delta / T):", indent: 2 },
  { lineNumber: 7, text: "curr = cand; update best if improved", indent: 3 },
  { lineNumber: 8, text: "T = max(0.01, T * alpha)", indent: 2 },
  { lineNumber: 9, text: "return best", indent: 1 },
];

const PYTHON_TEMPLATE = `import math, random

def simulated_annealing_tsp(points, initial_tour, t0=60.0, cooling=0.985, iters=300, seed=42):
    rng = random.Random(seed)
    def dist(u, v):
        return math.hypot(points[u][0] - points[v][0], points[u][1] - points[v][1])
    def cost(tour):
        return sum(dist(tour[k], tour[(k + 1) % len(tour)]) for k in range(len(tour)))

    curr = list(initial_tour)
    curr_cost = cost(curr)
    best, best_cost = list(curr), curr_cost
    temp = t0
    n = len(curr)

    for _ in range(iters):
        i = rng.randint(1, n - 2)
        j = rng.randint(i + 1, n - 1)
        cand = curr[:]
        cand[i : j + 1] = reversed(cand[i : j + 1])
        cand_cost = cost(cand)
        delta = cand_cost - curr_cost
        if delta <= 0 or rng.random() < math.exp(-delta / temp):
            curr, curr_cost = cand, cand_cost
            if curr_cost < best_cost:
                best, best_cost = list(curr), curr_cost
        temp = max(0.01, temp * cooling)
    return best, best_cost
`;

const METADATA: TspMetadata = {
  id: "smps-tsp-simulated-annealing",
  slug: "simulated-annealing",
  name: "Simulated Annealing",
  track: "smps",
  category: "metaheuristic",
  stochastic: true,
  tagline: "Escape local traps by sometimes accepting longer routes while 'hot'.",
  dataStructure: "Current/best tours + geometric cooling schedule",
  everyday: {
    summary:
      "Inspired by cooling metal: at first, freely take small detours to hop out of dead-end patterns; as the temperature drops, become picky and settle into a low-cost route.",
    analogy:
      "Shaking a puzzle tray hard at the start so pieces bounce free, then shaking gently until everything locks into place.",
  },
  exam: {
    formalDefinition:
      "A probabilistic trajectory metaheuristic that proposes a neighbor tour (here via 2-opt reversal), always accepts improving moves (Delta <= 0), and accepts worsening moves (Delta > 0) with Metropolis probability P = exp(-Delta / T) while decreasing T according to a cooling schedule.",
    properties: [
      "Reproducible when driven by a seeded PRNG (`createSeededRng`).",
      "Tracks best-so-far tour separately because current tour may temporarily worsen.",
      "High T favors exploration; low T behaves like randomized hill climbing (exploitation).",
      "Asymptotically optimal only under impractical logarithmic cooling schedules.",
    ],
    commonMistakes: [
      "Returning the final `curr` tour instead of the `best` tour seen during the search.",
      "Cooling too fast (quenching into a local optimum) or keeping T too high (random walk).",
      "Forgetting the negative sign in exp(-Delta / T) for minimization problems.",
    ],
    applications: [
      "VLSI floorplanning, large routing/scheduling problems, and combinatorial optimization.",
    ],
  },
  complexity: {
    best: "O(iterations)",
    average: "O(iterations) with O(1) 2-opt delta",
    worst: "O(iterations * n) if copying full tours on updates",
    space: "O(n)",
    assumptions: "Fixed iteration budget with geometric cooling T <- alpha * T.",
  },
  completeness: {
    value: true,
    assumptions: "Always returns the best valid Hamiltonian tour discovered within the budget.",
  },
  optimality: {
    value: false,
    assumptions: "Finite-time stochastic heuristic; no optimality guarantee.",
  },
  pseudocode: PSEUDOCODE,
  pythonTemplate: PYTHON_TEMPLATE,
  workedExample: {
    title: "Metropolis acceptance check",
    inputLabel: "T = 20, worsening move Delta = +10",
    summary:
      "Compute P = exp(-10 / 20) = exp(-0.5) approx 0.61. A seeded uniform draw u < 0.61 accepts the detour; later at T = 2, P = exp(-5) approx 0.007.",
    finalAnswer:
      "Early exploration escapes traps; late cooling stabilizes near the best discovered cycle.",
  },
  practiceQuestions: [
    {
      id: "sa-tsp-q1",
      prompt: "For TSP minimization, when is a worse neighbor (Delta = +5) most likely to be accepted?",
      options: [
        {
          label: "When temperature T is high.",
          explanation:
            "Correct. Large T makes -Delta / T closer to 0, so exp(-Delta / T) is closer to 1.",
        },
        {
          label: "When temperature T approaches 0.",
          explanation:
            "Incorrect. As T -> 0+, exp(-5 / T) -> 0, so worse moves are almost always rejected.",
        },
        {
          label: "Temperature only affects improving moves.",
          explanation:
            "Incorrect. Improving moves (Delta <= 0) are always accepted regardless of T.",
        },
      ],
      correctIndex: 0,
    },
    {
      id: "sa-tsp-q2",
      prompt: "Why does Simulated Annealing store `bestTour` separately from `currentTour`?",
      options: [
        {
          label: "Because accepting worse moves may degrade `currentTour` after seeing a better solution.",
          explanation:
            "Correct. Without tracking `bestTour`, an exploratory uphill jump near the end could erase the shortest tour found.",
        },
        {
          label: "Because `bestTour` uses a different distance formula.",
          explanation:
            "Incorrect. Both tours are evaluated using the exact same closed-cycle length function.",
        },
        {
          label: "Because `currentTour` is allowed to omit cities.",
          explanation:
            "Incorrect. Every 2-opt neighbor preserves all cities as a valid permutation.",
        },
      ],
      correctIndex: 0,
    },
  ],
};

function runSimulatedAnnealingTsp(input: Readonly<TspInput>) {
  const trace = createTraceBuilder<TspInput, TspState, TspResult>(
    METADATA.id,
    input,
  );
  const cities = input.cities;
  const n = cities.length;
  const seed = Math.trunc(input.options?.seed ?? TSP_DEFAULT_SEED);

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
        acceptedWorse: 0,
      },
      history: [],
      seed,
      valid: false,
      reason: `At least ${TSP_MIN_CITIES} cities are required.`,
    });
  }

  const dist = buildDistanceMatrix(cities);
  const rng = createSeededRng(seed);
  const startIndex = Math.max(
    0,
    Math.min(n - 1, Math.trunc(input.options?.startIndex ?? 0)),
  );
  const initialTemp = Math.max(1, Math.min(500, input.options?.initialTemp ?? 60));
  const coolingRate = Math.max(
    0.8,
    Math.min(0.999, input.options?.coolingRate ?? 0.985),
  );
  const iterations = Math.max(
    20,
    Math.min(1000, Math.trunc(input.options?.iterations ?? 320)),
  );

  // Start from Nearest Neighbor so students can compare directly against 2-Opt.
  let currentTour = buildNearestNeighborTour(dist, startIndex);
  let currentCost = tourLength(currentTour, dist);
  const initialCost = currentCost;
  let bestTour = [...currentTour];
  let bestCost = currentCost;
  let temp = initialTemp;
  let improvements = 0;
  let acceptedWorse = 0;
  let evaluations = 0;
  const history: TspConvergencePoint[] = [
    { step: 0, currentCost, bestCost, temperature: temp },
  ];

  trace.record({
    kind: "init",
    label: `Start T=${temp.toFixed(1)}, L=${formatCost(initialCost)}`,
    state: {
      currentTour: [...currentTour],
      bestTour: [...bestTour],
      currentCost,
      bestCost,
      activeEdges: [],
      rejectedEdges: [],
      iteration: 0,
      evaluations: 0,
      temperature: temp,
      history: [...history],
      outcome: "running",
    },
    explanation: {
      everyday: `Begin with Nearest Neighbor (length ${formatCost(initialCost)}) at hot temperature ${temp.toFixed(1)} using seed ${seed}.`,
      exam: `Initialize curr = best = NN tour (L0 = ${formatCost(initialCost)}), T0 = ${temp.toFixed(1)}, alpha = ${coolingRate}, seed = ${seed}.`,
    },
    pseudocodeLine: 2,
    highlights: ["start", "path"],
  });

  const maxTraceSteps = 75;
  const sampleStride = Math.max(1, Math.ceil(iterations / maxTraceSteps));

  for (let step = 1; step <= iterations; step += 1) {
    let i = rng.nextInt(1, n - 2);
    let j = rng.nextInt(i + 1, n - 1);
    if (n > 3 && i === 1 && j === n - 1) {
      j = n - 2;
    }
    if (i >= j) {
      i = 1;
      j = n - 1;
    }

    const removed = [
      { from: currentTour[i - 1], to: currentTour[i] },
      { from: currentTour[j], to: currentTour[(j + 1) % n] },
    ];
    const added = [
      { from: currentTour[i - 1], to: currentTour[j] },
      { from: currentTour[i], to: currentTour[(j + 1) % n] },
    ];

    evaluations += 1;
    const delta = twoOptDelta(currentTour, i, j, dist);
    const acceptProb = delta <= 0 ? 1 : Math.exp(-delta / temp);
    const roll = rng.next();
    const accepted = delta <= 0 || roll < acceptProb;
    let isNewBest = false;

    if (accepted) {
      currentTour = applyTwoOptSwap(currentTour, i, j);
      currentCost = tourLength(currentTour, dist);
      if (delta > 1e-9) {
        acceptedWorse += 1;
      }
      if (currentCost < bestCost - 1e-9) {
        bestCost = currentCost;
        bestTour = [...currentTour];
        improvements += 1;
        isNewBest = true;
      }
    }

    const nextTemp = Math.max(0.05, temp * coolingRate);
    history.push({ step, currentCost, bestCost, temperature: temp });

    const shouldRecord =
      isNewBest || step === 1 || step % sampleStride === 0 || (accepted && delta > 1e-9 && trace.count() < maxTraceSteps);

    if (shouldRecord && trace.count() < maxTraceSteps + 12) {
      trace.record({
        kind: accepted ? "swap" : "compare",
        label: isNewBest
          ? `New best ${formatCost(bestCost)} (step ${step})`
          : accepted
            ? delta > 1e-9
              ? `Accepted detour +${formatCost(delta)} (P=${acceptProb.toFixed(2)})`
              : `Accepted swap ${formatCost(delta)}`
            : `Rejected +${formatCost(delta)} (P=${acceptProb.toFixed(2)})`,
        state: {
          currentTour: [...currentTour],
          bestTour: [...bestTour],
          currentCost,
          bestCost,
          activeEdges: accepted ? added : [],
          rejectedEdges: removed,
          iteration: step,
          evaluations,
          temperature: temp,
          acceptanceProb: acceptProb,
          delta,
          acceptedMove: accepted,
          history: [...history],
          outcome: "running",
        },
        explanation: {
          everyday: isNewBest
            ? `Found a brand-new shortest route of length ${formatCost(bestCost)} at temperature ${temp.toFixed(1)}!`
            : accepted && delta > 1e-9
              ? `Took a temporary detour (+${formatCost(delta)}) because the temperature (${temp.toFixed(1)}) was warm enough (${(acceptProb * 100).toFixed(0)}% chance).`
              : accepted
                ? `Shortened the active route by ${formatCost(Math.abs(delta))} to ${formatCost(currentCost)}.`
                : `Skipped a longer detour (+${formatCost(delta)}); acceptance chance was ${(acceptProb * 100).toFixed(0)}%.`,
          exam: `Step ${step}: Delta = ${formatCost(delta)}, T = ${temp.toFixed(2)}, P = ${acceptProb.toFixed(3)}, roll = ${roll.toFixed(3)} -> ${accepted ? "ACCEPT" : "REJECT"}.`,
        },
        pseudocodeLine: accepted ? 7 : 6,
        highlights: isNewBest
          ? ["path", "success"]
          : accepted
            ? ["current", "frontier"]
            : ["conflict"],
      });
    }

    temp = nextTemp;
  }

  trace.record({
    kind: "complete",
    label: `Done: best ${formatCost(bestCost)}`,
    state: {
      currentTour: [...bestTour],
      bestTour: [...bestTour],
      currentCost: bestCost,
      bestCost,
      activeEdges: [],
      rejectedEdges: [],
      iteration: iterations,
      evaluations,
      temperature: temp,
      history: [...history],
      outcome: "complete",
    },
    explanation: {
      everyday: `Cooling finished! Best route found has length ${formatCost(bestCost)} (saved ${formatCost(initialCost - bestCost)}). Took ${acceptedWorse} exploratory detours along the way.`,
      exam: `Terminated after ${iterations} iterations (T_final = ${temp.toFixed(2)}). Best L* = ${formatCost(bestCost)}, improvements = ${improvements}, accepted worsening moves = ${acceptedWorse}.`,
    },
    pseudocodeLine: 9,
    highlights: ["path", "success"],
    isComplete: true,
  });

  return trace.finish({
    bestTour,
    bestCost,
    metrics: {
      evaluations,
      iterations,
      initialCost,
      bestCost,
      improvements,
      acceptedWorse,
    },
    history,
    seed,
    valid: true,
  });
}

export const simulatedAnnealingTspDefinition: AlgorithmDefinition<
  TspInput,
  TspState,
  TspResult,
  TspMetadata
> = {
  id: METADATA.id,
  metadata: METADATA,
  pseudocode: PSEUDOCODE,
  run: runSimulatedAnnealingTsp,
};
