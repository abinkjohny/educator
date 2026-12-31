import {
  LOCAL_SEARCH_DEFAULT_SEED,
  coordKey,
  formatCoord,
  getLandscapeNeighbors,
  isValidCoord,
  moveDirection,
  valueAt,
} from "@/lib/algorithms/smps/optimization/local-search/landscapes";
import type {
  LandscapeCoord,
  LocalSearchInput,
  LocalSearchMetadata,
  LocalSearchResult,
  LocalSearchState,
  MoveDirection,
} from "@/lib/algorithms/smps/optimization/local-search/types";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

const PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "function tabuSearch(landscape, tenure, maxSteps):" },
  { lineNumber: 2, text: "curr = best = start; tabu = empty FIFO of size tenure", indent: 1 },
  { lineNumber: 3, text: "for step = 1..maxSteps:", indent: 1 },
  { lineNumber: 4, text: "skip tabu moves unless value > best", indent: 2 },
  { lineNumber: 5, text: "if no neighbor is left: break", indent: 2 },
  { lineNumber: 6, text: "curr = highest neighbor left (may go downhill)", indent: 2 },
  { lineNumber: 7, text: "push the way back to tabu (evict oldest if > tenure)", indent: 2 },
  { lineNumber: 8, text: "if value(curr) > value(best): best = curr", indent: 2 },
  { lineNumber: 9, text: "return best", indent: 1 },
];

const PYTHON_TEMPLATE = `from collections import deque

MOVES = {"up": (-1, 0), "right": (0, 1), "down": (1, 0), "left": (0, -1)}
WAY_BACK = {"up": "down", "down": "up", "left": "right", "right": "left"}

def tabu_search(grid, start, tenure=6, max_steps=28):
    row, col = best = start
    best_val = grid[row][col]
    tabu = deque(maxlen=tenure)  # forbidden directions, oldest first

    for _ in range(max_steps):
        allowed = []
        for move, (dr, dc) in MOVES.items():
            r, c = row + dr, col + dc
            if not (0 <= r < len(grid) and 0 <= c < len(grid[0])):
                continue
            # Aspiration: a tabu move is fine if it beats the best so far.
            if move not in tabu or grid[r][c] > best_val:
                allowed.append((grid[r][c], move, r, c))
        if not allowed:
            break
        value, move, row, col = max(allowed, key=lambda option: option[0])
        tabu.append(WAY_BACK[move])
        if value > best_val:
            best, best_val = (row, col), value
    return best, best_val
`;

const METADATA: LocalSearchMetadata = {
  id: "smps-local-tabu-search",
  slug: "tabu-search",
  name: "Tabu Search",
  track: "smps",
  stochastic: false,
  tagline: "Short-term memory forbids undoing recent moves, so you march past traps instead of bouncing back.",
  dataStructure: "Fixed-tenure FIFO list of forbidden moves + best-so-far record",
  everyday: {
    summary:
      "Remember your last few moves and don't undo them: after a step right, you can't step left for a while. Always take the best allowed step, even downhill. A forbidden step is fine only if it takes you higher than ever before.",
    analogy:
      "Following one-way signs through a museum: you can't turn straight back, so you keep seeing new rooms. You ignore a sign only for the best painting so far.",
  },
  exam: {
    formalDefinition:
      "A deterministic memory-guided local search with a FIFO tabu list of moves: after each move, its reverse is forbidden for the next `tenure` moves. At each step it takes the best admissible neighbor u, even if u is worse than the current state. A tabu move is admissible only if it satisfies the aspiration criterion f(u) > f(best).",
    properties: [
      "Deterministic given fixed landscape and neighbor tie-breaking.",
      "The aspiration criterion ensures that the tabu list never blocks a move to a new best value.",
      "A list of moves can also forbid states that were never visited, so it needs aspiration. A list of visited states doesn't: the best value so far already includes them.",
      "Escapes local maxima, plateaus, and ridges, because it takes the best allowed move even if it goes down.",
    ],
    commonMistakes: [
      "Setting tenure too small (circles around the same local optimum).",
      "Setting tenure too large (forbids so many moves that the search stops early).",
      "Forgetting the aspiration override for moves that beat the best value so far.",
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
    assumptions: "Depends on the start and the tenure: the search can circle, or stop when every move is forbidden.",
  },
  optimality: {
    value: false,
    assumptions: "Deterministic heuristic memory strategy; no universal global optimality guarantee.",
  },
  pseudocode: PSEUDOCODE,
  pythonTemplate: PYTHON_TEMPLATE,
  workedExample: {
    title: "When a forbidden move is allowed",
    inputLabel: "Hidden Summit (tenure = 6)",
    summary:
      "Goes right to the decoy peak (0, 2) = 60, then down to (3, 2) = 54. Left is forbidden there, because the search went right a few moves ago. But the cell on the left is 95, more than the best value so far (60), so the move is allowed.",
    finalAnswer: "Aspiration leads to the global peak: 95 at (3, 1).",
  },
  practiceQuestions: [
    {
      id: "tabu-q1",
      prompt: "When is Tabu Search allowed to make a move that is on the tabu list?",
      options: [
        {
          label: "When it satisfies the aspiration criterion (it leads to a value above the best found so far).",
          explanation:
            "Correct. Aspiration keeps the tabu list from blocking a new best solution.",
        },
        {
          label: "Whenever the temperature is high.",
          explanation:
            "Incorrect. Temperature belongs to Simulated Annealing, not Tabu Search.",
        },
        {
          label: "Never. A move on the tabu list is always forbidden.",
          explanation:
            "Incorrect. Standard Tabu Search overrides tabu status when the aspiration criterion triggers.",
        },
      ],
      correctIndex: 0,
    },
  ],
};

const WAY_BACK: Readonly<Record<MoveDirection, MoveDirection>> = {
  up: "down",
  right: "left",
  down: "up",
  left: "right",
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
  const tabuList: MoveDirection[] = [];
  const visited: string[] = [coordKey(curr)];
  let evaluations = 1;
  let acceptedWorse = 0;
  let tabuSkips = 0;
  let aspirations = 0;
  let iteration = 0;
  let stuck = false;

  const snapshot = () => ({
    best,
    bestValue: bestVal,
    visitedKeys: [...visited],
    tabuList: [...tabuList],
    iteration,
    restartIndex: 0,
  });
  const tabuNeighborKeys = () =>
    getLandscapeNeighbors(landscape, curr)
      .filter((nbr) => tabuList.includes(moveDirection(curr, nbr)))
      .map(coordKey);

  trace.record({
    kind: "init",
    label: `Start at ${formatCoord(curr, landscape)} (${currVal}), tenure=${tenure}`,
    state: {
      ...snapshot(),
      current: curr,
      currentValue: currVal,
      candidate: null,
      tabuKeys: [],
      reason: "running",
    },
    explanation: {
      everyday: `Start at ${formatCoord(curr, landscape)} (height ${currVal}). After each move, the way back is forbidden for ${tenure === 1 ? "one move" : `${tenure} moves`}.`,
      exam: `Init curr=best=${formatCoord(curr, landscape)} (f=${currVal}), tabu FIFO empty, tenure=${tenure}.`,
    },
    pseudocodeLine: 2,
    highlights: ["start", "current"],
  });

  while (iteration < maxSteps) {
    let chosen: LandscapeCoord | null = null;
    let chosenVal = -Infinity;
    let chosenAspirated = false;

    for (const nbr of getLandscapeNeighbors(landscape, curr)) {
      evaluations += 1;
      const val = valueAt(landscape, nbr);
      const isTabu = tabuList.includes(moveDirection(curr, nbr));

      if (isTabu && val <= bestVal) {
        tabuSkips += 1;
        continue;
      }
      if (val > chosenVal) {
        chosen = nbr;
        chosenVal = val;
        chosenAspirated = isTabu;
      }
    }

    if (!chosen) {
      stuck = true;
      break;
    }

    iteration += 1;
    const delta = chosenVal - currVal;
    const previousBest = bestVal;
    const direction = moveDirection(curr, chosen);
    if (delta < 0) acceptedWorse += 1;
    if (chosenAspirated) aspirations += 1;

    curr = chosen;
    currVal = chosenVal;
    visited.push(coordKey(curr));
    tabuList.push(WAY_BACK[direction]);
    if (tabuList.length > tenure) tabuList.shift();

    const improvedBest = currVal > bestVal;
    if (improvedBest) {
      best = curr;
      bestVal = currVal;
    }

    trace.record({
      kind: chosenAspirated ? "assign" : "visit",
      label: `${chosenAspirated ? "Aspiration!" : `Step ${iteration}:`} ${direction} to ${formatCoord(curr, landscape)} (${currVal})`,
      state: {
        ...snapshot(),
        current: curr,
        currentValue: currVal,
        candidate: chosen,
        tabuKeys: tabuNeighborKeys(),
        delta,
        aspiratedKey: chosenAspirated ? coordKey(curr) : null,
        reason: "running",
      },
      explanation: {
        everyday: chosenAspirated
          ? `Going ${direction} was forbidden, but ${formatCoord(curr, landscape)} is higher (${currVal}) than anything before (${previousBest}), so the move was allowed.`
          : delta < 0
            ? `Stepped down to ${formatCoord(curr, landscape)} (${currVal}), the best allowed neighbor.`
            : `Moved to the best allowed neighbor, ${formatCoord(curr, landscape)} (${currVal}).`,
        exam: `Iter ${iteration}: ${direction} to ${formatCoord(curr, landscape)} (f=${currVal}, delta=${delta}${chosenAspirated ? `, ASPIRATED: f(u)=${currVal} > f(best)=${previousBest}` : ""}); tabu=[${tabuList.join(" | ")}].`,
      },
      pseudocodeLine: chosenAspirated ? 4 : improvedBest ? 8 : 6,
      highlights: chosenAspirated
        ? ["frontier", "success"]
        : improvedBest
          ? ["path", "success"]
          : ["current"],
    });
  }

  const hitGlobal = bestVal >= landscape.globalMaxValue;
  const stopReason = hitGlobal ? "global_max" : stuck ? "no_allowed_move" : "max_iterations";
  const stopText = stuck ? "every neighbor was forbidden" : "the step limit was reached";
  trace.record({
    kind: "complete",
    label: hitGlobal ? `Reached global max ${bestVal}` : `Done: best ${bestVal}`,
    state: {
      ...snapshot(),
      current: best,
      currentValue: bestVal,
      candidate: null,
      tabuKeys: [],
      reason: stopReason,
    },
    explanation: {
      everyday: hitGlobal
        ? `Tabu Search marched past the traps and discovered the global peak (${bestVal}) at ${formatCoord(best, landscape)}! It stopped after ${iteration} steps, because ${stopText}.`
        : `Stopped after ${iteration} steps, because ${stopText}. The best height found was ${bestVal} at ${formatCoord(best, landscape)}.`,
      exam: `Terminated after ${iteration} steps (${stuck ? "no admissible move" : "maxSteps"}): best f=${bestVal}, tabuSkips=${tabuSkips}, aspirations=${aspirations}, acceptedWorse=${acceptedWorse}.`,
    },
    pseudocodeLine: 9,
    highlights: hitGlobal ? ["success", "goal"] : ["path"],
    isComplete: true,
  });

  return trace.finish({
    best,
    bestValue: bestVal,
    stopReason,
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
