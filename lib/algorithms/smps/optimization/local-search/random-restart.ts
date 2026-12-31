import {
  LOCAL_SEARCH_DEFAULT_SEED,
  coordKey,
  formatCoord,
  getLandscapeNeighbors,
  isValidCoord,
  valueAt,
} from "@/lib/algorithms/smps/optimization/local-search/landscapes";
import type {
  LandscapeCoord,
  LocalSearchInput,
  LocalSearchMetadata,
  LocalSearchResult,
  LocalSearchState,
} from "@/lib/algorithms/smps/optimization/local-search/types";
import { createSeededRng } from "@/lib/engine/rng";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

const PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "function randomRestartHC(landscape, restarts, seed):" },
  { lineNumber: 2, text: "best = null", indent: 1 },
  { lineNumber: 3, text: "for r = 1..restarts:", indent: 1 },
  { lineNumber: 4, text: "curr = (r == 1 ? start : randomCoord(seed))", indent: 2 },
  { lineNumber: 5, text: "curr = hillClimb(curr)", indent: 2 },
  { lineNumber: 6, text: "if value(curr) > value(best): best = curr", indent: 2 },
  { lineNumber: 7, text: "return best", indent: 1 },
];

const PYTHON_TEMPLATE = `import random

def random_restart_hc(value_fn, neighbors_fn, coords, restarts=6, seed=42):
    rng = random.Random(seed)
    best, best_val = None, float("-inf")
    for _ in range(restarts):
        curr = rng.choice(coords)
        while True:
            nbr = max(neighbors_fn(curr), key=value_fn)
            if value_fn(nbr) <= value_fn(curr):
                break
            curr = nbr
        if value_fn(curr) > best_val:
            best, best_val = curr, value_fn(curr)
    return best, best_val
`;

const METADATA: LocalSearchMetadata = {
  id: "smps-local-random-restart",
  slug: "random-restart",
  name: "Random-Restart Hill Climbing",
  track: "smps",
  stochastic: true,
  tagline: "If at first you stall on a decoy hill, parachute somewhere new and climb again.",
  dataStructure: "Current climb state + best-across-restarts record",
  everyday: {
    summary:
      "When a single climber gets stuck on a small hill, drop them at a brand-new random spot and repeat several times, keeping the highest peak found overall.",
    analogy:
      "Searching a mountain range by parachuting into several valleys and walking uphill from each landing zone.",
  },
  exam: {
    formalDefinition:
      "Runs steepest-ascent Hill Climbing k times from independently sampled initial states (starting from the user start on run 1), retaining the highest local maximum discovered across all restarts.",
    properties: [
      "Probability of finding the global peak approaches 1 as restarts k -> infinity (if each basin has positive measure).",
      "Expected restarts to success is 1 / p, where p is the fraction of states inside the global maximum's basin.",
      "Still fails if the global peak occupies a tiny basin or narrow ridge without sufficient restarts.",
    ],
    commonMistakes: [
      "Forgetting to keep track of the global best across restarts (returning only the final run).",
      "Assuming a small fixed restart count guarantees global optimality on rugged landscapes.",
    ],
    applications: [
      "k-means initialization, N-Queens repair, and non-convex continuous optimization.",
    ],
  },
  complexity: {
    best: "O(b)",
    average: "O(restarts * steps * b)",
    worst: "O(restarts * steps * b)",
    space: "O(1)",
    assumptions: "Fixed restart budget with seeded uniform coordinate sampling.",
  },
  completeness: {
    value: "conditional",
    assumptions: "Probabilistically complete as restarts -> infinity on finite state spaces.",
  },
  optimality: {
    value: false,
    assumptions: "Finite restart count cannot guarantee landing in the global maximum's basin.",
  },
  pseudocode: PSEUDOCODE,
  pythonTemplate: PYTHON_TEMPLATE,
  workedExample: {
    title: "Escaping Local Maximum Trap",
    inputLabel: "Local Maximum Trap (6 climbs, seed 42)",
    summary:
      "Climb 1 starts at x=1 and stops at 55. Climb 2 starts at x=6 and stops at 55 too. Climb 3 starts at x=9, on the slope of the highest peak, and reaches 95.",
    finalAnswer: "Best value of all climbs: 95 at x=10.",
  },
  practiceQuestions: [
    {
      id: "rr-q1",
      prompt: "If a single Hill Climbing run finds the global peak with probability p = 0.2, what is the expected number of restarts?",
      options: [
        {
          label: "5 restarts (1 / p).",
          explanation:
            "Correct. By the geometric distribution, expected independent trials until success is 1 / p = 1 / 0.2 = 5.",
        },
        {
          label: "0.2 restarts.",
          explanation:
            "Incorrect. Probabilities cannot exceed 1, whereas expected count is the reciprocal 1 / p.",
        },
        {
          label: "25 restarts.",
          explanation:
            "Incorrect. 1 / p^2 overcounts; the mean of Geom(p) is 1 / p.",
        },
      ],
      correctIndex: 0,
    },
  ],
};

function runRandomRestart(input: Readonly<LocalSearchInput>) {
  const { landscape } = input;
  const seed = Math.trunc(input.options?.seed ?? LOCAL_SEARCH_DEFAULT_SEED);
  const restarts = Math.max(2, Math.min(12, Math.trunc(input.options?.restarts ?? 6)));
  const start =
    input.options?.start && isValidCoord(landscape, input.options.start)
      ? input.options.start
      : landscape.start;
  const rng = createSeededRng(seed);
  const rows = landscape.grid.length;
  const cols = landscape.grid[0].length;

  const trace = createTraceBuilder<LocalSearchInput, LocalSearchState, LocalSearchResult>(
    METADATA.id,
    input,
  );

  let best: LandscapeCoord = start;
  let bestVal = valueAt(landscape, start);
  const allVisited: string[] = [];
  let evaluations = 0;
  let totalIterations = 0;

  trace.record({
    kind: "init",
    label: `Plan ${restarts} climbs (seed ${seed})`,
    state: {
      current: start,
      currentValue: bestVal,
      best,
      bestValue: bestVal,
      candidate: null,
      visitedKeys: [coordKey(start)],
      tabuKeys: [],
      iteration: 0,
      restartIndex: 1,
      reason: "running",
    },
    explanation: {
      everyday: `Run up to ${restarts} climbs: begin at ${formatCoord(start, landscape)}, then parachute to fresh random spots (seed ${seed}).`,
      exam: `Initialize Random-Restart HC with k=${restarts}, seed=${seed}.`,
    },
    pseudocodeLine: 2,
    highlights: ["start", "frontier"],
  });

  for (let r = 1; r <= restarts; r += 1) {
    let curr: LandscapeCoord =
      r === 1
        ? start
        : { row: rng.nextInt(0, rows - 1), col: rng.nextInt(0, cols - 1) };
    let currVal = valueAt(landscape, curr);
    evaluations += 1;
    allVisited.push(coordKey(curr));

    if (currVal > bestVal) {
      best = curr;
      bestVal = currVal;
    }

    trace.record({
      kind: "assign",
      label: `Restart ${r}: land at ${formatCoord(curr, landscape)} (${currVal})`,
      state: {
        current: curr,
        currentValue: currVal,
        best,
        bestValue: bestVal,
        candidate: null,
        visitedKeys: [...allVisited],
        tabuKeys: [],
        iteration: totalIterations,
        restartIndex: r,
        reason: "running",
      },
      explanation: {
        everyday: `Climb #${r} drops onto ${formatCoord(curr, landscape)} (height ${currVal}).`,
        exam: `Restart ${r}/${restarts}: initial state ${formatCoord(curr, landscape)}, f=${currVal}.`,
      },
      pseudocodeLine: 4,
      highlights: ["frontier", "current"],
    });

    for (let step = 0; step < 25; step += 1) {
      totalIterations += 1;
      const neighbors = getLandscapeNeighbors(landscape, curr);
      let next = neighbors[0];
      let nextVal = -Infinity;
      for (const nbr of neighbors) {
        evaluations += 1;
        const v = valueAt(landscape, nbr);
        if (v > nextVal) {
          nextVal = v;
          next = nbr;
        }
      }
      if (!next || nextVal <= currVal) {
        break;
      }
      curr = next;
      currVal = nextVal;
      allVisited.push(coordKey(curr));
      if (currVal > bestVal) {
        best = curr;
        bestVal = currVal;
      }

      trace.record({
        kind: "visit",
        label: `R${r} climb -> ${formatCoord(curr, landscape)} (${currVal})`,
        state: {
          current: curr,
          currentValue: currVal,
          best,
          bestValue: bestVal,
          candidate: next,
          visitedKeys: [...allVisited],
          tabuKeys: [],
          iteration: totalIterations,
          restartIndex: r,
          reason: "running",
        },
        explanation: {
          everyday: `Climb #${r} steps uphill to ${formatCoord(curr, landscape)} (${currVal}). Best so far: ${bestVal}.`,
          exam: `Restart ${r}: moved to ${formatCoord(curr, landscape)} (f=${currVal}); global best=${bestVal}.`,
        },
        pseudocodeLine: 6,
        highlights: currVal === bestVal ? ["path", "success"] : ["current"],
      });
    }
  }

  const hitGlobal = bestVal >= landscape.globalMaxValue;
  trace.record({
    kind: "complete",
    label: hitGlobal
      ? `Found global max ${bestVal}`
      : `Best after ${restarts} restarts: ${bestVal}`,
    state: {
      current: best,
      currentValue: bestVal,
      best,
      bestValue: bestVal,
      candidate: null,
      visitedKeys: [...allVisited],
      tabuKeys: [],
      iteration: totalIterations,
      restartIndex: restarts,
      reason: hitGlobal ? "global_max" : "local_max",
    },
    explanation: {
      everyday: hitGlobal
        ? `One of the ${restarts} restarts landed in the right valley and reached the global peak (${bestVal})!`
        : `Across ${restarts} climbs, the highest peak discovered was ${bestVal} at ${formatCoord(best, landscape)}.`,
      exam: `Completed ${restarts} restarts (${evaluations} evaluations). Best f=${bestVal} at ${formatCoord(best, landscape)}.`,
    },
    pseudocodeLine: 7,
    highlights: hitGlobal ? ["success", "goal"] : ["path"],
    isComplete: true,
  });

  return trace.finish({
    best,
    bestValue: bestVal,
    stopReason: hitGlobal ? "global_max" : "local_max",
    metrics: {
      evaluations,
      iterations: totalIterations,
      bestValue: bestVal,
      reachedGlobalMax: hitGlobal,
      restartsUsed: restarts,
      acceptedWorse: 0,
      tabuSkips: 0,
      aspirations: 0,
    },
    seed,
  });
}

export const randomRestartDefinition: AlgorithmDefinition<
  LocalSearchInput,
  LocalSearchState,
  LocalSearchResult,
  LocalSearchMetadata
> = {
  id: METADATA.id,
  metadata: METADATA,
  pseudocode: PSEUDOCODE,
  run: runRandomRestart,
};
