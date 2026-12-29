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
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

const PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "function tabuSearch(landscape, tenure, maxSteps):" },
  { lineNumber: 2, text: "curr = best = start; tabu = FIFO([start], tenure)", indent: 1 },
  { lineNumber: 3, text: "for step = 1..maxSteps:", indent: 1 },
  { lineNumber: 4, text: "filter neighbors not in tabu (or beats best: aspiration)", indent: 2 },
  { lineNumber: 5, text: "pick highest-value admissible neighbor (may go downhill)", indent: 2 },
  { lineNumber: 6, text: "curr = next; push curr to tabu (evict oldest if > tenure)", indent: 2 },
  { lineNumber: 7, text: "if value(curr) > value(best): best = curr", indent: 2 },
  { lineNumber: 8, text: "return best", indent: 1 },
];

const PYTHON_TEMPLATE = `from collections import deque

def tabu_search(value_fn, neighbors_fn, start, tenure=5, max_steps=30):
    curr = best = start
    best_val = value_fn(best)
    tabu = deque([start], maxlen=tenure)

    for _ in range(max_steps):
        candidates = [
            u for u in neighbors_fn(curr)
            if u not in tabu or value_fn(u) > best_val
        ]
        if not candidates:
            break
        nxt = max(candidates, key=value_fn)
        curr = nxt
        tabu.append(curr)
        if value_fn(curr) > best_val:
            best, best_val = curr, value_fn(curr)
    return best, best_val
`;

const METADATA: LocalSearchMetadata = {
  id: "smps-local-tabu-search",
  slug: "tabu-search",
  name: "Tabu Search",
  track: "smps",
  stochastic: false,
  tagline: "Short-term memory forbids revisiting recent states so you march past traps instead of bouncing back.",
  dataStructure: "Fixed-tenure FIFO tabu list + best-so-far record",
  everyday: {
    summary:
      "Carry a short 'do not step back here yet' notepad. Always take the best allowed step — even slightly downhill — and forbid stepping back onto your last few positions so you naturally keep exploring forward.",
    analogy:
      "Leaving sticky notes behind you on a trail so you never walk in tiny back-and-forth circles at the top of a small hill.",
  },
  exam: {
    formalDefinition:
      "A deterministic memory-guided local search maintaining a FIFO tabu list of recent states (length = tenure). At each step it moves to the highest-value non-tabu neighbor (even if worse than current), overriding tabu status only when the aspiration criterion f(u) > f(best) is satisfied.",
    properties: [
      "Deterministic given fixed landscape and neighbor tie-breaking.",
      "Aspiration criterion ensures short-term memory never blocks a new global best.",
      "Escapes local maxima, plateaus, and ridges when tenure exceeds the trap width.",
    ],
    commonMistakes: [
      "Setting tenure too small (cycles back into the same local optimum).",
      "Forgetting the aspiration override for states beating the global best.",
    ],
    applications: [
      "Job-shop scheduling, vehicle routing, and graph coloring.",
    ],
  },
  complexity: {
    best: "O(steps * b)",
    average: "O(steps * b)",
    worst: "O(steps * b)",
    space: "O(tenure)",
    assumptions: "Fixed FIFO tenure queue and neighborhood size b.",
  },
  completeness: {
    value: "conditional",
    assumptions: "Escapes traps wider than tenure only if tenure is sufficiently large.",
  },
  optimality: {
    value: false,
    assumptions: "Deterministic heuristic memory strategy; no universal global optimality guarantee.",
  },
  pseudocode: PSEUDOCODE,
  pythonTemplate: PYTHON_TEMPLATE,
  workedExample: {
    title: "Walking out of a decoy peak",
    inputLabel: "Local Maximum Trap (tenure = 6)",
    summary:
      "Reaches x=4 (55), marks x=3 and x=4 tabu, steps down to x=5 (42) -> x=6 (25), then climbs out to global peak x=10 (95).",
    finalAnswer: "Tabu memory prevents oscillating back to x=4.",
  },
  practiceQuestions: [
    {
      id: "tabu-q1",
      prompt: "When is Tabu Search allowed to move into a state that is currently inside the tabu list?",
      options: [
        {
          label: "When it satisfies the aspiration criterion (its value beats the best state found so far).",
          explanation:
            "Correct. Aspiration prevents short-term memory from blocking a strictly superior global-best solution.",
        },
        {
          label: "Whenever the temperature is high.",
          explanation:
            "Incorrect. Temperature belongs to Simulated Annealing, not Tabu Search.",
        },
        {
          label: "Never — tabu entries can never be visited under any circumstance.",
          explanation:
            "Incorrect. Standard Tabu Search overrides tabu status when the aspiration criterion triggers.",
        },
      ],
      correctIndex: 0,
    },
  ],
};

function runTabuSearch(input: Readonly<LocalSearchInput>) {
  const { landscape } = input;
  const seed = Math.trunc(input.options?.seed ?? LOCAL_SEARCH_DEFAULT_SEED);
  const maxSteps = Math.max(8, Math.min(80, Math.trunc(input.options?.maxIterations ?? 28)));
  const tenure = Math.max(1, Math.min(14, Math.trunc(input.options?.tabuTenure ?? 6)));
  const start =
    input.options?.start && isValidCoord(landscape, input.options.start)
      ? input.options.start
      : landscape.start;

  const trace = createTraceBuilder<LocalSearchInput, LocalSearchState, LocalSearchResult>(
    METADATA.id,
    input,
  );

  let curr: LandscapeCoord = start;
  let currVal = valueAt(landscape, curr);
  let best: LandscapeCoord = curr;
  let bestVal = currVal;
  const tabuQueue: string[] = [coordKey(curr)];
  const visited: string[] = [coordKey(curr)];
  let evaluations = 1;
  let acceptedWorse = 0;
  let tabuSkips = 0;
  let aspirations = 0;
  let iteration = 0;

  trace.record({
    kind: "init",
    label: `Start at ${formatCoord(curr, landscape)} (${currVal}), tenure=${tenure}`,
    state: {
      current: curr,
      currentValue: currVal,
      best,
      bestValue: bestVal,
      candidate: null,
      visitedKeys: [...visited],
      tabuKeys: [...tabuQueue],
      iteration: 0,
      restartIndex: 0,
      reason: "running",
    },
    explanation: {
      everyday: `Start at ${formatCoord(curr, landscape)} (height ${currVal}) and remember the last ${tenure} visited positions so we do not backtrack in circles.`,
      exam: `Init curr=best=${formatCoord(curr, landscape)} (f=${currVal}), tabu FIFO tenure=${tenure}.`,
    },
    pseudocodeLine: 2,
    highlights: ["start", "current"],
  });

  while (iteration < maxSteps) {
    iteration += 1;
    const neighbors = getLandscapeNeighbors(landscape, curr);
    const tabuSet = new Set(tabuQueue);
    let chosen: LandscapeCoord | null = null;
    let chosenVal = -Infinity;
    let chosenAspirated = false;

    for (const nbr of neighbors) {
      evaluations += 1;
      const key = coordKey(nbr);
      const val = valueAt(landscape, nbr);
      const isTabu = tabuSet.has(key);
      const beatsGlobal = val > bestVal;

      if (isTabu && !beatsGlobal) {
        tabuSkips += 1;
        continue;
      }
      if (val > chosenVal) {
        chosen = nbr;
        chosenVal = val;
        chosenAspirated = isTabu && beatsGlobal;
      }
    }

    if (!chosen) {
      break;
    }

    const delta = chosenVal - currVal;
    if (delta < 0) acceptedWorse += 1;
    if (chosenAspirated) aspirations += 1;

    curr = chosen;
    currVal = chosenVal;
    const key = coordKey(curr);
    visited.push(key);
    if (!tabuSet.has(key)) {
      tabuQueue.push(key);
      while (tabuQueue.length > tenure) {
        tabuQueue.shift();
      }
    }
    const improvedGlobal = currVal > bestVal;
    if (improvedGlobal) {
      best = curr;
      bestVal = currVal;
    }

    trace.record({
      kind: chosenAspirated ? "assign" : "visit",
      label: chosenAspirated
        ? `Aspiration! ${formatCoord(curr, landscape)} (${currVal})`
        : `Step ${iteration}: ${formatCoord(curr, landscape)} (${currVal})`,
      state: {
        current: curr,
        currentValue: currVal,
        best,
        bestValue: bestVal,
        candidate: chosen,
        visitedKeys: [...visited],
        tabuKeys: [...tabuQueue],
        iteration,
        restartIndex: 0,
        delta,
        aspiratedKey: chosenAspirated ? key : null,
        reason: "running",
      },
      explanation: {
        everyday: chosenAspirated
          ? `Overrode the 'do not revisit' list because ${formatCoord(curr, landscape)} beats the best height ever seen (${currVal})!`
          : delta < 0
            ? `Stepped downhill to ${formatCoord(curr, landscape)} (${currVal}) to leave the trap — tabu list blocks bouncing back.`
            : `Moved to best allowed neighbor ${formatCoord(curr, landscape)} (${currVal}).`,
        exam: `Iter ${iteration}: picked ${formatCoord(curr, landscape)} (f=${currVal}, delta=${delta}${chosenAspirated ? ", ASPIRATED" : ""}); tabu=[${tabuQueue.join(" | ")}].`,
      },
      pseudocodeLine: improvedGlobal ? 7 : 6,
      highlights: improvedGlobal
        ? ["path", "success"]
        : chosenAspirated
          ? ["frontier", "success"]
          : ["current"],
    });
  }

  const hitGlobal = bestVal >= landscape.globalMaxValue;
  trace.record({
    kind: "complete",
    label: hitGlobal ? `Reached global max ${bestVal}` : `Done: best ${bestVal}`,
    state: {
      current: best,
      currentValue: bestVal,
      best,
      bestValue: bestVal,
      candidate: null,
      visitedKeys: [...visited],
      tabuKeys: [...tabuQueue],
      iteration,
      restartIndex: 0,
      reason: hitGlobal ? "global_max" : "max_iterations",
    },
    explanation: {
      everyday: hitGlobal
        ? `Tabu Search marched past the traps and discovered the global peak (${bestVal}) at ${formatCoord(best, landscape)}!`
        : `Finished ${iteration} steps; best height found was ${bestVal} at ${formatCoord(best, landscape)}.`,
      exam: `Terminated after ${iteration} steps: best f=${bestVal}, tabuSkips=${tabuSkips}, aspirations=${aspirations}, acceptedWorse=${acceptedWorse}.`,
    },
    pseudocodeLine: 8,
    highlights: hitGlobal ? ["success", "goal"] : ["path"],
    isComplete: true,
  });

  return trace.finish({
    best,
    bestValue: bestVal,
    stopReason: hitGlobal ? "global_max" : "max_iterations",
    metrics: {
      evaluations,
      iterations: iteration,
      bestValue: bestVal,
      reachedGlobalMax: hitGlobal,
      restartsUsed: 1,
      acceptedWorse,
      tabuSkips,
      aspirations,
    },
    seed,
  });
}

export const tabuSearchDefinition: AlgorithmDefinition<
  LocalSearchInput,
  LocalSearchState,
  LocalSearchResult,
  LocalSearchMetadata
> = {
  id: METADATA.id,
  metadata: METADATA,
  pseudocode: PSEUDOCODE,
  run: runTabuSearch,
};
