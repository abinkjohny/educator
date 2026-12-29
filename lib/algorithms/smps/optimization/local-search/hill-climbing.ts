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
  LocalSearchStopReason,
} from "@/lib/algorithms/smps/optimization/local-search/types";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

const PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "function hillClimbing(landscape, start):" },
  { lineNumber: 2, text: "curr = start", indent: 1 },
  { lineNumber: 3, text: "loop:", indent: 1 },
  { lineNumber: 4, text: "bestNext = argmax_{u in neighbors(curr)} value(u)", indent: 2 },
  { lineNumber: 5, text: "if value(bestNext) <= value(curr): break", indent: 2 },
  { lineNumber: 6, text: "curr = bestNext", indent: 2 },
  { lineNumber: 7, text: "return curr", indent: 1 },
];

const PYTHON_TEMPLATE = `def steepest_ascent_hill_climbing(value_fn, neighbors_fn, start):
    curr = start
    while True:
        nbrs = neighbors_fn(curr)
        if not nbrs:
            return curr
        best = max(nbrs, key=value_fn)
        if value_fn(best) <= value_fn(curr):
            return curr
        curr = best
`;

const METADATA: LocalSearchMetadata = {
  id: "smps-local-hill-climbing",
  slug: "hill-climbing",
  name: "Hill Climbing",
  track: "smps",
  stochastic: false,
  tagline: "Steepest-ascent greedy climber — fast uphill, trapped by local peaks, plateaus, and ridges.",
  dataStructure: "Current state + immediate neighborhood scan",
  everyday: {
    summary:
      "Imagine climbing a foggy mountain where you can only see one step around you. Always step to the highest neighbor; the moment no neighbor is higher, stop.",
    analogy:
      "Walking uphill blindfolded by checking only left/right/forward/back with your feet — easy to get stuck on a small hill or flat ledge.",
  },
  exam: {
    formalDefinition:
      "Steepest-ascent Hill Climbing iteratively transitions from current state s to the neighbor maximizing objective f(u) strictly above f(s), terminating immediately when max_{u in N(s)} f(u) <= f(s).",
    properties: [
      "O(1) memory — keeps only the current state (no search tree or frontier).",
      "Deterministic under fixed neighbor tie-breaking.",
      "Three classic failure modes: local maxima, flat plateaus (shoulders), and ridges aligned diagonally to moves.",
    ],
    commonMistakes: [
      "Assuming steepest-ascent always finds the global maximum.",
      "Confusing plateaus (equal neighbor heights) with local maxima (all neighbors strictly lower).",
    ],
    applications: [
      "Fast local refinement inside Random-Restart Hill Climbing and hybrid solvers.",
    ],
  },
  complexity: {
    best: "O(b)",
    average: "O(steps * b)",
    worst: "O(steps * b) (stuck early at local optimum)",
    space: "O(1)",
    assumptions: "b = neighborhood branching factor (2 in 1D, 4 in 2D).",
  },
  completeness: {
    value: false,
    assumptions: "Stops prematurely at local maxima, plateaus, and ridges.",
  },
  optimality: {
    value: false,
    assumptions: "Only globally optimal on unimodal landscapes with no flat plateaus.",
  },
  pseudocode: PSEUDOCODE,
  pythonTemplate: PYTHON_TEMPLATE,
  workedExample: {
    title: "Stalling on a decoy peak",
    inputLabel: "Local Maximum Trap (start x=1)",
    summary:
      "Climbs x=1 (28) -> x=2 (39) -> x=3 (48) -> x=4 (55), then both neighbors x=3 (48) and x=5 (42) are lower, so it halts below global peak x=10 (95).",
    finalAnswer: "Stops at local maximum x=4 (value 55).",
  },
  practiceQuestions: [
    {
      id: "hc-q1",
      prompt: "Which of the following is NOT a classic failure mode of steepest-ascent Hill Climbing?",
      options: [
        {
          label: "Running out of frontier memory.",
          explanation:
            "Correct. Hill Climbing uses O(1) space because it discards previous states and never stores an OPEN frontier.",
        },
        {
          label: "Local maxima.",
          explanation:
            "Incorrect. Local maxima trap Hill Climbing because every immediate neighbor is strictly lower.",
        },
        {
          label: "Flat plateaus and ridges.",
          explanation:
            "Incorrect. Zero-gradient plateaus and diagonal ridges both halt strictly improving climbers.",
        },
      ],
      correctIndex: 0,
    },
  ],
};

function runHillClimbing(input: Readonly<LocalSearchInput>) {
  const { landscape } = input;
  const seed = Math.trunc(input.options?.seed ?? LOCAL_SEARCH_DEFAULT_SEED);
  const maxIter = Math.max(5, Math.min(100, Math.trunc(input.options?.maxIterations ?? 40)));
  const start =
    input.options?.start && isValidCoord(landscape, input.options.start)
      ? input.options.start
      : landscape.start;

  const trace = createTraceBuilder<LocalSearchInput, LocalSearchState, LocalSearchResult>(
    METADATA.id,
    input,
  );

  let curr = start;
  let currVal = valueAt(landscape, curr);
  const visited: string[] = [coordKey(curr)];
  let evaluations = 1;
  let iteration = 0;

  trace.record({
    kind: "init",
    label: `Start at ${formatCoord(curr, landscape)} (${currVal})`,
    state: {
      current: curr,
      currentValue: currVal,
      best: curr,
      bestValue: currVal,
      candidate: null,
      visitedKeys: [...visited],
      tabuKeys: [],
      iteration: 0,
      restartIndex: 0,
      reason: "running",
    },
    explanation: {
      everyday: `Place the climber at ${formatCoord(curr, landscape)} with height ${currVal}.`,
      exam: `Initialize curr = ${formatCoord(curr, landscape)}, f(curr) = ${currVal}.`,
    },
    pseudocodeLine: 2,
    highlights: ["start", "current"],
  });

  let stopReason: LocalSearchStopReason = "max_iterations";
  while (iteration < maxIter) {
    iteration += 1;
    const neighbors = getLandscapeNeighbors(landscape, curr);
    let bestNbr = neighbors[0];
    let bestVal = -Infinity;
    for (const nbr of neighbors) {
      evaluations += 1;
      const v = valueAt(landscape, nbr);
      if (v > bestVal) {
        bestVal = v;
        bestNbr = nbr;
      }
    }

    if (!bestNbr || bestVal <= currVal) {
      if (currVal >= landscape.globalMaxValue) {
        stopReason = "global_max";
      } else if (bestVal === currVal) {
        stopReason = "plateau";
      } else if (landscape.trapType === "ridge") {
        stopReason = "ridge";
      } else {
        stopReason = "local_max";
      }
      break;
    }

    const prevVal = currVal;
    curr = bestNbr;
    currVal = bestVal;
    visited.push(coordKey(curr));

    trace.record({
      kind: "visit",
      label: `Climb to ${formatCoord(curr, landscape)} (${currVal})`,
      state: {
        current: curr,
        currentValue: currVal,
        best: curr,
        bestValue: currVal,
        candidate: bestNbr,
        visitedKeys: [...visited],
        tabuKeys: [],
        iteration,
        restartIndex: 0,
        delta: bestVal - prevVal,
        reason: "running",
      },
      explanation: {
        everyday: `Stepped uphill to ${formatCoord(curr, landscape)} (height ${currVal}).`,
        exam: `Steepest neighbor ${formatCoord(curr, landscape)} improves objective to f = ${currVal}.`,
      },
      pseudocodeLine: 6,
      highlights: ["current", "path"],
    });
  }

  trace.record({
    kind: "complete",
    label:
      stopReason === "global_max"
        ? `Reached global max ${currVal}`
        : `Stopped (${stopReason.replace("_", " ")}) at ${currVal}`,
    state: {
      current: curr,
      currentValue: currVal,
      best: curr,
      bestValue: currVal,
      candidate: null,
      visitedKeys: [...visited],
      tabuKeys: [],
      iteration,
      restartIndex: 0,
      reason: stopReason,
    },
    explanation: {
      everyday:
        stopReason === "global_max"
          ? `Reached the tallest peak (${currVal}) at ${formatCoord(curr, landscape)}!`
          : `Stuck on a ${stopReason.replace("_", " ")} at ${formatCoord(curr, landscape)} (${currVal}); global peak is ${landscape.globalMaxValue}.`,
      exam: `Terminated with reason=${stopReason} at ${formatCoord(curr, landscape)}, f=${currVal} (global max=${landscape.globalMaxValue}).`,
    },
    pseudocodeLine: 7,
    highlights: stopReason === "global_max" ? ["success", "goal"] : ["conflict", "failure"],
    isComplete: true,
  });

  return trace.finish({
    best: curr,
    bestValue: currVal,
    stopReason,
    metrics: {
      evaluations,
      iterations: iteration,
      bestValue: currVal,
      reachedGlobalMax: currVal >= landscape.globalMaxValue,
      restartsUsed: 1,
      acceptedWorse: 0,
      tabuSkips: 0,
      aspirations: 0,
    },
    seed,
  });
}

export const hillClimbingDefinition: AlgorithmDefinition<
  LocalSearchInput,
  LocalSearchState,
  LocalSearchResult,
  LocalSearchMetadata
> = {
  id: METADATA.id,
  metadata: METADATA,
  pseudocode: PSEUDOCODE,
  run: runHillClimbing,
};
