import {
  LOCAL_SEARCH_DEFAULT_SEED,
  coordKey,
  formatCoord,
  getLandscapeNeighbors,
  isValidCoord,
  valueAt,
} from "@/lib/algorithms/smps/optimization/local-search/landscapes";
import type {
  LocalSearchInput,
  LocalSearchMetadata,
  LocalSearchResult,
  LocalSearchState,
} from "@/lib/algorithms/smps/optimization/local-search/types";
import { createSeededRng } from "@/lib/engine/rng";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

const PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "function simulatedAnnealing(landscape, T0, alpha, seed):" },
  { lineNumber: 2, text: "curr = best = start; T = T0", indent: 1 },
  { lineNumber: 3, text: "for step = 1..maxIterations:", indent: 1 },
  { lineNumber: 4, text: "cand = randomNeighbor(curr)", indent: 2 },
  { lineNumber: 5, text: "delta = value(cand) - value(curr)", indent: 2 },
  { lineNumber: 6, text: "if delta >= 0 or rand() < exp(delta / T):", indent: 2 },
  { lineNumber: 7, text: "curr = cand; update best if higher", indent: 3 },
  { lineNumber: 8, text: "T = max(0.05, T * alpha)", indent: 2 },
  { lineNumber: 9, text: "return best", indent: 1 },
];

const PYTHON_TEMPLATE = `import math, random

def simulated_annealing_max(value_fn, neighbors_fn, start, t0=35.0, cooling=0.95, steps=60, seed=42):
    rng = random.Random(seed)
    curr = best = start
    best_val = value_fn(best)
    temp = t0

    for _ in range(steps):
        cand = rng.choice(neighbors_fn(curr))
        delta = value_fn(cand) - value_fn(curr)
        if delta >= 0 or rng.random() < math.exp(delta / temp):
            curr = cand
            if value_fn(curr) > best_val:
                best, best_val = curr, value_fn(curr)
        temp = max(0.05, temp * cooling)
    return best, best_val
`;

const METADATA: LocalSearchMetadata = {
  id: "smps-local-simulated-annealing",
  slug: "simulated-annealing",
  name: "Simulated Annealing",
  track: "smps",
  stochastic: true,
  tagline: "Allow controlled downhill steps while hot so you can cross valleys and ridges.",
  dataStructure: "Current/best states + geometric cooling schedule",
  everyday: {
    summary:
      "Unlike Hill Climbing, this climber can occasionally step downhill while 'warm' — making it possible to cross a valley or hop off a ridge toward a taller mountain.",
    analogy:
      "Exploring a hilly park energetically when you first arrive, then settling onto the highest lookout as you get tired.",
  },
  exam: {
    formalDefinition:
      "For maximization, delta = f(cand) - f(curr). Uphill or flat moves (delta >= 0) are always accepted; downhill moves (delta < 0) are accepted with probability P = exp(delta / T) as temperature T cools geometrically.",
    properties: [
      "Note sign convention: exp(delta / T) for maximization (delta < 0) matches exp(-DeltaE / T) for minimization.",
      "Accepts zero-delta moves automatically, letting it drift across flat plateaus.",
      "Seeded PRNG ensures 100% reproducible classroom demonstrations and unit tests.",
    ],
    commonMistakes: [
      "Using exp(-delta / T) when maximizing (which gives P > 1 for downhill moves!).",
      "Forgetting to record best-so-far separately from current state.",
    ],
    applications: [
      "Escaping rugged local maxima, scheduling, and circuit layout.",
    ],
  },
  complexity: {
    best: "O(steps)",
    average: "O(steps)",
    worst: "O(steps)",
    space: "O(1)",
    assumptions: "Fixed step budget with seeded uniform neighbor selection.",
  },
  completeness: {
    value: "conditional",
    assumptions: "Requires sufficiently slow cooling to guarantee converging near the global peak.",
  },
  optimality: {
    value: false,
    assumptions: "Finite geometric cooling does not guarantee reaching the global maximum.",
  },
  pseudocode: PSEUDOCODE,
  pythonTemplate: PYTHON_TEMPLATE,
  workedExample: {
    title: "Maximization acceptance probability",
    inputLabel: "delta = -15, T = 30",
    summary:
      "Because f dropped by 15, P = exp(-15 / 30) = exp(-0.5) approx 0.61. High T lets the climber descend into a valley to find a taller peak.",
    finalAnswer: "Best state encountered across the cooling schedule is returned.",
  },
  practiceQuestions: [
    {
      id: "sa-ls-q1",
      prompt: "In maximization Simulated Annealing, what is the probability of accepting a flat move (delta = 0)?",
      options: [
        {
          label: "1 (always accepted), helping drift across flat plateaus.",
          explanation:
            "Correct. Because delta >= 0 is always accepted (and exp(0 / T) = 1), SA freely crosses plateaus.",
        },
        {
          label: "0 (always rejected).",
          explanation:
            "Incorrect. Rejecting flat moves traps Hill Climbing on plateaus; SA accepts them.",
        },
        {
          label: "0.5 regardless of temperature.",
          explanation:
            "Incorrect. exp(0 / T) = 1 for every positive temperature T.",
        },
      ],
      correctIndex: 0,
    },
  ],
};

function runSimulatedAnnealingLocal(input: Readonly<LocalSearchInput>) {
  const { landscape } = input;
  const seed = Math.trunc(input.options?.seed ?? LOCAL_SEARCH_DEFAULT_SEED);
  const steps = Math.max(10, Math.min(120, Math.trunc(input.options?.maxIterations ?? 80)));
  const initialTemp = Math.max(1, Math.min(200, input.options?.initialTemp ?? 50));
  const cooling = Math.max(0.7, Math.min(0.999, input.options?.coolingRate ?? 0.96));
  const start =
    input.options?.start && isValidCoord(landscape, input.options.start)
      ? input.options.start
      : landscape.start;
  const rng = createSeededRng(seed);

  const trace = createTraceBuilder<LocalSearchInput, LocalSearchState, LocalSearchResult>(
    METADATA.id,
    input,
  );

  let curr = start;
  let currVal = valueAt(landscape, curr);
  let best = curr;
  let bestVal = currVal;
  let temp = initialTemp;
  let acceptedWorse = 0;
  let evaluations = 1;
  const visited: string[] = [coordKey(curr)];

  trace.record({
    kind: "init",
    label: `Start T=${temp.toFixed(1)} at ${formatCoord(curr, landscape)} (${currVal})`,
    state: {
      current: curr,
      currentValue: currVal,
      best,
      bestValue: bestVal,
      candidate: null,
      visitedKeys: [...visited],
      tabuKeys: [],
      iteration: 0,
      restartIndex: 0,
      temperature: temp,
      reason: "running",
    },
    explanation: {
      everyday: `Begin at ${formatCoord(curr, landscape)} (height ${currVal}) with warm temperature ${temp.toFixed(1)} (seed ${seed}).`,
      exam: `Init curr=best=${formatCoord(curr, landscape)} (f=${currVal}), T0=${temp.toFixed(1)}, alpha=${cooling}, seed=${seed}.`,
    },
    pseudocodeLine: 2,
    highlights: ["start", "current"],
  });

  for (let step = 1; step <= steps; step += 1) {
    const neighbors = getLandscapeNeighbors(landscape, curr);
    const cand = neighbors[rng.nextInt(0, neighbors.length - 1)];
    const candVal = valueAt(landscape, cand);
    evaluations += 1;
    const delta = candVal - currVal;
    const prob = delta >= 0 ? 1 : Math.exp(delta / temp);
    const roll = rng.next();
    const accepted = delta >= 0 || roll < prob;

    if (accepted) {
      curr = cand;
      currVal = candVal;
      visited.push(coordKey(curr));
      if (delta < 0) acceptedWorse += 1;
      if (currVal > bestVal) {
        best = curr;
        bestVal = currVal;
      }
    }

    trace.record({
      kind: accepted ? "visit" : "compare",
      label: accepted
        ? `Step ${step}: move ${formatCoord(cand, landscape)} (${delta >= 0 ? "+" : ""}${delta})`
        : `Step ${step}: reject ${formatCoord(cand, landscape)} (P=${prob.toFixed(2)})`,
      state: {
        current: curr,
        currentValue: currVal,
        best,
        bestValue: bestVal,
        candidate: cand,
        visitedKeys: [...visited],
        tabuKeys: [],
        iteration: step,
        restartIndex: 0,
        temperature: temp,
        acceptanceProb: prob,
        delta,
        reason: "running",
      },
      explanation: {
        everyday: accepted
          ? delta < 0
            ? `Stepped downhill (${delta}) to ${formatCoord(cand, landscape)} because temperature ${temp.toFixed(1)} allowed exploration (${(prob * 100).toFixed(0)}% chance).`
            : `Moved to ${formatCoord(cand, landscape)} (height ${currVal}).`
          : `Stayed at ${formatCoord(curr, landscape)}; rejected downhill move (${delta}) at T=${temp.toFixed(1)}.`,
        exam: `Step ${step}: cand=${formatCoord(cand, landscape)}, delta=${delta}, T=${temp.toFixed(2)}, P=${prob.toFixed(3)}, roll=${roll.toFixed(3)} -> ${accepted ? "ACCEPT" : "REJECT"}.`,
      },
      pseudocodeLine: accepted ? 7 : 6,
      highlights:
        accepted && currVal === bestVal
          ? ["path", "success"]
          : accepted
            ? ["current", "frontier"]
            : ["conflict"],
    });

    temp = Math.max(0.05, temp * cooling);
  }

  const hitGlobal = bestVal >= landscape.globalMaxValue;
  trace.record({
    kind: "complete",
    label: hitGlobal ? `Reached global max ${bestVal}` : `Cooling done: best ${bestVal}`,
    state: {
      current: best,
      currentValue: bestVal,
      best,
      bestValue: bestVal,
      candidate: null,
      visitedKeys: [...visited],
      tabuKeys: [],
      iteration: steps,
      restartIndex: 0,
      temperature: temp,
      reason: hitGlobal ? "global_max" : "max_iterations",
    },
    explanation: {
      everyday: hitGlobal
        ? `Cooling reached the global peak (${bestVal}) after taking ${acceptedWorse} exploratory downhill steps!`
        : `Finished cooling with best height ${bestVal} at ${formatCoord(best, landscape)}.`,
      exam: `Terminated at step ${steps} (T=${temp.toFixed(2)}). Best f=${bestVal}, acceptedWorse=${acceptedWorse}.`,
    },
    pseudocodeLine: 9,
    highlights: hitGlobal ? ["success", "goal"] : ["path"],
    isComplete: true,
  });

  return trace.finish({
    best,
    bestValue: bestVal,
    stopReason: hitGlobal ? "global_max" : "max_iterations",
    metrics: {
      evaluations,
      iterations: steps,
      bestValue: bestVal,
      reachedGlobalMax: hitGlobal,
      restartsUsed: 1,
      acceptedWorse,
      tabuSkips: 0,
      aspirations: 0,
    },
    seed,
  });
}

export const simulatedAnnealingLocalDefinition: AlgorithmDefinition<
  LocalSearchInput,
  LocalSearchState,
  LocalSearchResult,
  LocalSearchMetadata
> = {
  id: METADATA.id,
  metadata: METADATA,
  pseudocode: PSEUDOCODE,
  run: runSimulatedAnnealingLocal,
};
