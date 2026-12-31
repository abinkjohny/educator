import {
  DEFAULT_MAX_TRACE_STEPS,
  cellCost,
  coordKey,
  getNeighbors,
  sameCoord,
} from "@/lib/algorithms/smps/path-search/grid";
import { computeHeuristic } from "@/lib/algorithms/smps/path-search/heuristics";
import {
  buildFailedStep,
  buildFoundStep,
  snapshotScores,
} from "@/lib/algorithms/smps/path-search/shared";
import type {
  GridCoord,
  NodeScores,
  SearchInput,
  SearchResult,
  SearchState,
  SmpsAlgorithmMetadata,
} from "@/lib/algorithms/smps/path-search/types";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

export const IDA_STAR_PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "threshold = h(start)" },
  { lineNumber: 2, text: "loop:" },
  { lineNumber: 3, text: "t = dfs_f_bound(start, g=0, threshold)", indent: 1 },
  { lineNumber: 4, text: "if t == FOUND: return path", indent: 1 },
  { lineNumber: 5, text: "if t == INF: return NOT_FOUND", indent: 1 },
  { lineNumber: 6, text: "threshold = t  # smallest f > old threshold", indent: 1 },
] as const;

export const IDA_STAR_METADATA: SmpsAlgorithmMetadata = {
  id: "ida-star",
  slug: "ida-star",
  name: "IDA* (Iterative Deepening A*)",
  track: "smps",
  category: "informed",
  dataStructure: "Recursion stack + f-cost threshold",
  supportsHeuristic: true,
  supportsDepthLimit: false,
  supportsWeight: false,
  everyday: {
    summary:
      "Just like A* balances cost + guess, IDA* raises a total-score budget one notch at a time using DFS so it stays optimal while barely using any memory.",
    analogy:
      "Like setting a travel budget threshold: try every route within budget; if none reaches Goal, raise the budget to the cheapest route that just barely exceeded it.",
  },
  exam: {
    formalDefinition:
      "Memory-bounded optimal search performing depth-first traversals pruned whenever f(n) = g(n) + h(n) > threshold. Next threshold is the minimum f-value that exceeded the current bound. Complete & optimal for admissible h and positive step costs with O(b·d) space.",
    properties: [
      "Complete (positive step costs >= ε > 0)",
      "Optimal with admissible heuristic h(n) <= h*(n)",
      "Space: O(b·d) linear! (avoids A*'s OPEN/CLOSED memory blowup)",
      "May re-expand nodes across iterations on cyclic graphs",
    ],
    commonMistakes: [
      "Incrementing threshold by +1 instead of the minimum exceeded f-value (breaks efficiency/costs with real/weighted values)",
      "Omitting current-path cycle detection on grids",
    ],
    applications: [
      "Sliding-tile puzzles (15-puzzle, Rubik's cube) where A* exhausts RAM",
      "Memory-constrained optimal path planning",
    ],
  },
  complexity: {
    best: "O(d)",
    average: "Heuristic-dependent",
    worst: "O(b^d)",
    space: "O(b·d)",
    assumptions: "Admissible heuristic and positive edge costs >= 1; safe step cap guards UI responsiveness.",
  },
  completeness: { value: true, assumptions: "Finite branching factor b and positive step costs >= ε > 0." },
  optimality: { value: true, assumptions: "Admissible heuristic h(n) <= h*(n)." },
  pseudocode: IDA_STAR_PSEUDOCODE,
  pythonTemplate: `def ida_star(grid, start, goal, h_fn):
    threshold = h_fn(start, goal)
    path = [start]
    on_path = {start}

    def search(g, bound):
        curr = path[-1]
        f = g + h_fn(curr, goal)
        if f > bound:
            return f
        if curr == goal:
            return "FOUND"
        minimum = float("inf")
        for nbr in grid.neighbors(curr):
            if nbr in on_path:
                continue
            path.append(nbr); on_path.add(nbr)
            t = search(g + grid.cost(nbr), bound)
            if t == "FOUND":
                return "FOUND"
            if t < minimum:
                minimum = t
            path.pop(); on_path.remove(nbr)
        return minimum

    while True:
        t = search(0, threshold)
        if t == "FOUND":
            return list(path)
        if t == float("inf"):
            return []
        threshold = t`,
  workedExample: {
    title: "Tight memory optimal search",
    inputLabel: "Weighted Terrain Trap preset (Manhattan heuristic)",
    summary:
      "IDA* starts with threshold h(start) = 6 and finds no path within it. The smallest f above 6 is 8, so it searches again with 8, and then with 10, where it reaches Goal.",
    finalAnswer: "Cost 10 after 3 rounds, the same as A* and Dijkstra, using O(bd) space",
  },
  practiceQuestions: [
    {
      id: "smps-idastar-bound",
      prompt: "How does IDA* choose its next f-cost threshold after an iteration fails?",
      options: [
        { label: "Doubles the previous threshold", explanation: "Doubling can overshoot the optimal path cost!" },
        { label: "Sets it to the smallest f-value that exceeded the current threshold", explanation: "Correct: this prevents skipping any optimal cost plateau." },
        { label: "Always adds 1", explanation: "Adding 1 fails on fractional costs (e.g., Euclidean) and wastes iterations on large weights." },
        { label: "Uses the maximum f-value seen", explanation: "Jumping to the max breaks optimality." },
      ],
      correctIndex: 1,
    },
  ],
};

export const idaStarDefinition: AlgorithmDefinition<
  SearchInput,
  SearchState,
  SearchResult,
  SmpsAlgorithmMetadata
> = {
  id: IDA_STAR_METADATA.id,
  metadata: IDA_STAR_METADATA,
  pseudocode: IDA_STAR_PSEUDOCODE,
  run(input) {
    const { grid, options } = input;
    const hId = options?.heuristic ?? "manhattan";
    const maxSteps = options?.maxSteps ?? DEFAULT_MAX_TRACE_STEPS;
    const builder = createTraceBuilder<SearchInput, SearchState, SearchResult>(
      IDA_STAR_METADATA.id,
      input,
    );

    let threshold = computeHeuristic(grid.start, grid.goal, hId);
    let totalExpanded = 0;
    let maxFrontier = 1;
    let iteration = 0;
    let stoppedByCap = false;
    const scores = new Map<string, NodeScores>([
      [coordKey(grid.start), { g: 0, h: threshold, f: threshold }],
    ]);

    builder.record({
      kind: "init",
      label: `Initialize threshold = h(start) = ${threshold}`,
      state: {
        current: grid.start,
        open: [grid.start],
        closed: [],
        path: [grid.start],
        scores: snapshotScores(scores),
        threshold,
        iteration,
        outcome: "searching",
        metrics: { expanded: 0, maxFrontier, pathLength: 0, pathCost: 0 },
      },
      explanation: {
        everyday: `Start with a score budget of ${threshold} (our initial ${hId} guess from Start to Goal).`,
        exam: `threshold = h(start) = ${threshold} using ${hId}.`,
      },
      pseudocodeLine: 1,
      highlights: ["start"],
    });

    while (iteration < 100) {
      const iterClosed: GridCoord[] = [];
      const bestG = new Map<string, number>();

      const search = (
        curr: GridCoord,
        g: number,
        bound: number,
        path: GridCoord[],
        onPath: Set<string>,
      ): { found: boolean; nextBound: number; path: GridCoord[] } => {
        if (stoppedByCap) return { found: false, nextBound: Infinity, path: [] };
        const h = computeHeuristic(curr, grid.goal, hId);
        const f = Math.round((g + h) * 100) / 100;
        const currKey = coordKey(curr);
        scores.set(currKey, { g, h, f });

        if (f > bound) {
          return { found: false, nextBound: f, path: [] };
        }
        if (sameCoord(curr, grid.goal)) {
          return { found: true, nextBound: f, path: [...path] };
        }

        const prevG = bestG.get(currKey);
        if (prevG !== undefined && prevG <= g) {
          return { found: false, nextBound: Infinity, path: [] };
        }
        bestG.set(currKey, g);

        totalExpanded += 1;
        iterClosed.push(curr);
        maxFrontier = Math.max(maxFrontier, path.length);

        let minExceeded = Infinity;
        for (const nbr of getNeighbors(grid, curr)) {
          const nk = coordKey(nbr);
          if (onPath.has(nk)) continue;
          onPath.add(nk);
          path.push(nbr);
          const res = search(nbr, g + cellCost(grid, nbr), bound, path, onPath);
          if (res.found) return res;
          if (res.nextBound < minExceeded) {
            minExceeded = res.nextBound;
          }
          path.pop();
          onPath.delete(nk);
          if (stoppedByCap) return { found: false, nextBound: Infinity, path: [] };
        }
        return { found: false, nextBound: minExceeded, path: [] };
      };

      const res = search(
        grid.start,
        0,
        threshold,
        [grid.start],
        new Set([coordKey(grid.start)]),
      );

      if (res.found) {
        return builder.finish(
          buildFoundStep(
            builder,
            grid,
            res.path,
            [],
            iterClosed,
            scores,
            totalExpanded,
            maxFrontier,
            4,
            `IDA* (threshold=${threshold})`,
            { threshold, iteration },
          ),
        );
      }

      if (builder.count() >= maxSteps - 1) {
        stoppedByCap = true;
        return builder.finish(
          buildFailedStep(
            builder,
            "step_limit",
            [],
            iterClosed,
            scores,
            totalExpanded,
            maxFrontier,
            5,
            "Paused at the safety step limit.",
            `Stopped after ${maxSteps} trace steps.`,
            { threshold, iteration },
          ),
        );
      }

      if (!Number.isFinite(res.nextBound)) {
        return builder.finish(
          buildFailedStep(
            builder,
            "not_found",
            [],
            iterClosed,
            scores,
            totalExpanded,
            maxFrontier,
            5,
            "No route connects Start to Goal.",
            `Threshold iteration ${iteration} exhausted graph (nextBound=INF).`,
            { threshold, iteration },
          ),
        );
      }

      const oldThreshold = threshold;
      threshold = res.nextBound;
      iteration += 1;

      builder.record({
        kind: "update",
        label: `Raise threshold ${oldThreshold} → ${threshold}`,
        state: {
          current: null,
          open: [],
          closed: [...iterClosed],
          path: [],
          scores: snapshotScores(scores),
          threshold,
          iteration,
          outcome: "searching",
          metrics: { expanded: totalExpanded, maxFrontier, pathLength: 0, pathCost: 0 },
        },
        explanation: {
          everyday: `Budget ${oldThreshold} wasn't enough, so raise the budget to the cheapest cutoff we hit: ${threshold}.`,
          exam: `Iteration ${iteration - 1} pruned all paths > ${oldThreshold}; next threshold = ${threshold}, cumulative expanded=${totalExpanded}.`,
        },
        pseudocodeLine: 6,
        highlights: ["visited"],
      });
    }

    return builder.finish(
      buildFailedStep(
        builder,
        "step_limit",
        [],
        [],
        scores,
        totalExpanded,
        maxFrontier,
        5,
        "Stopped after 100 IDA* threshold iterations.",
        "Iteration cap reached before finding goal.",
        { threshold, iteration },
      ),
    );
  },
};
