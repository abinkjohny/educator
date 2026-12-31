import {
  DEFAULT_MAX_TRACE_STEPS,
  coordKey,
  getNeighbors,
  reconstructPath,
  sameCoord,
} from "@/lib/algorithms/smps/path-search/grid";
import { computeHeuristic } from "@/lib/algorithms/smps/path-search/heuristics";
import {
  buildFailedStep,
  buildFoundStep,
  compareCoordOrder,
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

export const GREEDY_BFS_PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "open = [(h(start), start)]; visited = {start}" },
  { lineNumber: 2, text: "while open is not empty:" },
  { lineNumber: 3, text: "curr = pop lowest h(n) from open", indent: 1 },
  { lineNumber: 4, text: "if curr == goal: return path(curr)", indent: 1 },
  { lineNumber: 5, text: "for nbr in neighbors(curr):", indent: 1 },
  { lineNumber: 6, text: "if nbr not in visited: mark, push(h(nbr), nbr)", indent: 2 },
  { lineNumber: 7, text: "return NOT_FOUND" },
] as const;

export const GREEDY_BFS_METADATA: SmpsAlgorithmMetadata = {
  id: "greedy-best-first",
  slug: "greedy-best-first",
  name: "Greedy Best-First Search",
  track: "smps",
  category: "informed",
  dataStructure: "Priority Queue ordered solely by h(n)",
  supportsHeuristic: true,
  supportsDepthLimit: false,
  supportsWeight: false,
  everyday: {
    summary:
      "Always sprint toward whichever square looks closest to Goal, ignoring how far you already walked or how expensive the path is.",
    analogy:
      "Like walking straight toward a landmark skyscraper without checking for a river or fence — super fast in an open park, easily fooled by dead ends.",
  },
  exam: {
    formalDefinition:
      "Informed best-first search expanding the frontier node minimizing heuristic estimate h(n) alone (ignoring path cost g(n)). Complete on finite graphs with visited tracking (incomplete in tree search / infinite graphs). NOT optimal.",
    properties: [
      "Complete on finite graphs with cycle detection; incomplete in infinite tree search",
      "NOT optimal (ignores accumulated cost g(n))",
      "Time / Space: O(b^m) worst case (often much faster in open maps)",
      "Sensitive to dead-end traps (C-shaped walls) and terrain weights",
    ],
    commonMistakes: [
      "Assuming an admissible heuristic makes Greedy Best-First optimal (only A* guarantees optimality!)",
      "Confusing Greedy Best-First f(n)=h(n) with A* f(n)=g(n)+h(n)",
    ],
    applications: [
      "Fast approximate navigation when speed beats guaranteed shortest cost",
      "Pedagogical contrast motivating A*'s g(n) + h(n) balance",
    ],
  },
  complexity: {
    best: "O(d)",
    average: "Heuristic-dependent",
    worst: "O(b^m)",
    space: "O(b^m)",
    assumptions: "Uses selected heuristic h(n); cycle tracking enabled on finite grids.",
  },
  completeness: {
    value: "conditional",
    assumptions: "Complete on finite graphs with visited set; incomplete on infinite graphs or tree search.",
  },
  optimality: {
    value: false,
    assumptions: "Ignores g(n); may return longer or higher-cost paths even when h is admissible.",
  },
  pseudocode: GREEDY_BFS_PSEUDOCODE,
  pythonTemplate: `import heapq

def greedy_best_first(grid, start, goal, h_fn):
    pq = [(h_fn(start, goal), start)]
    came_from = {start: None}
    closed = []
    while pq:
        _, curr = heapq.heappop(pq)
        if curr == goal:
            path = []
            while curr is not None:
                path.append(curr)
                curr = came_from[curr]
            return list(reversed(path))
        closed.append(curr)
        for nbr in grid.neighbors(curr):
            if nbr not in came_from:
                came_from[nbr] = curr
                heapq.heappush(pq, (h_fn(nbr, goal), nbr))
    return []`,
  workedExample: {
    title: "Pulled into a dead end",
    inputLabel: "Greedy Detour Trap preset (Manhattan heuristic)",
    summary:
      "h(n) falls from 6 at Start to 4 at (2, 2), so Greedy walks into the pocket in front of the wall. It then has to go around the wall, but its path still leads through the pocket: 16 steps. A* also counts the steps so far and finds a path with 12.",
    finalAnswer: "Cost 16, while the best path costs 12 (A*)",
  },
  practiceQuestions: [
    {
      id: "smps-gbfs-opt",
      prompt: "Does an admissible heuristic make Greedy Best-First Search optimal?",
      options: [
        { label: "Yes, admissibility always guarantees optimality", explanation: "Admissibility guarantees optimality only when combined with g(n) in A*." },
        { label: "No — ignoring g(n) can still pick an expensive or longer route", explanation: "Correct: Greedy evaluates f(n) = h(n) and ignores cost already paid." },
        { label: "Yes on weighted grids only", explanation: "Ignoring g(n) makes weighted grids even worse for Greedy." },
        { label: "Only with Chebyshev distance", explanation: "No heuristic alone fixes ignoring g(n)." },
      ],
      correctIndex: 1,
    },
  ],
};

export const greedyBestFirstDefinition: AlgorithmDefinition<
  SearchInput,
  SearchState,
  SearchResult,
  SmpsAlgorithmMetadata
> = {
  id: GREEDY_BFS_METADATA.id,
  metadata: GREEDY_BFS_METADATA,
  pseudocode: GREEDY_BFS_PSEUDOCODE,
  run(input) {
    const { grid, options } = input;
    const hId = options?.heuristic ?? "manhattan";
    const maxSteps = options?.maxSteps ?? DEFAULT_MAX_TRACE_STEPS;
    const builder = createTraceBuilder<SearchInput, SearchState, SearchResult>(
      GREEDY_BFS_METADATA.id,
      input,
    );

    const startH = computeHeuristic(grid.start, grid.goal, hId);
    const open: GridCoord[] = [grid.start];
    const seen = new Set<string>([coordKey(grid.start)]);
    const closed: GridCoord[] = [];
    const cameFrom = new Map<string, GridCoord>();
    const gMap = new Map<string, number>([[coordKey(grid.start), 0]]);
    const scores = new Map<string, NodeScores>([
      [coordKey(grid.start), { g: 0, h: startH, f: startH }],
    ]);
    let expanded = 0;
    let maxFrontier = 1;

    builder.record({
      kind: "init",
      label: `Initialize priority queue by h (${hId})`,
      state: {
        current: null,
        open: [...open],
        closed: [],
        path: [],
        scores: snapshotScores(scores),
        outcome: "searching",
        metrics: { expanded, maxFrontier, pathLength: 0, pathCost: 0 },
      },
      explanation: {
        everyday: `Queue Start (${grid.start.row},${grid.start.col}), estimated ${startH} away from Goal using ${hId}.`,
        exam: `OPEN={(h=${startH}, start)}; heuristic=${hId}, ignoring g(n).`,
      },
      pseudocodeLine: 1,
      highlights: ["start", "frontier"],
    });

    while (open.length > 0) {
      if (builder.count() >= maxSteps - 1) {
        return builder.finish(
          buildFailedStep(
            builder,
            "step_limit",
            open,
            closed,
            scores,
            expanded,
            maxFrontier,
            7,
            "Paused at the safety step limit.",
            `Stopped after ${maxSteps} trace steps.`,
          ),
        );
      }

      open.sort((a, b) => {
        const ha = scores.get(coordKey(a))?.h ?? Infinity;
        const hb = scores.get(coordKey(b))?.h ?? Infinity;
        return ha - hb || compareCoordOrder(a, b);
      });

      const curr = open.shift()!;
      const currKey = coordKey(curr);
      const currH = scores.get(currKey)?.h ?? 0;
      const currG = gMap.get(currKey) ?? 0;

      if (sameCoord(curr, grid.goal)) {
        const path = reconstructPath(cameFrom, grid.start, grid.goal);
        return builder.finish(
          buildFoundStep(
            builder,
            grid,
            path,
            open,
            closed,
            scores,
            expanded,
            maxFrontier,
            4,
            `Greedy Best-First (${hId})`,
          ),
        );
      }

      closed.push(curr);
      expanded += 1;

      for (const nbr of getNeighbors(grid, curr)) {
        const k = coordKey(nbr);
        if (seen.has(k)) continue;
        seen.add(k);
        const h = computeHeuristic(nbr, grid.goal, hId);
        cameFrom.set(k, curr);
        gMap.set(k, currG + 1);
        scores.set(k, { g: currG + 1, h, f: h });
        open.push(nbr);
      }

      maxFrontier = Math.max(maxFrontier, open.length);

      builder.record({
        kind: "visit",
        label: `Expand (${curr.row}, ${curr.col}) h=${currH}`,
        state: {
          current: curr,
          open: [...open],
          closed: [...closed],
          path: [],
          scores: snapshotScores(scores),
          outcome: "searching",
          metrics: { expanded, maxFrontier, pathLength: 0, pathCost: 0 },
        },
        explanation: {
          everyday: `Chose (${curr.row},${curr.col}) because it looks closest to Goal (estimate h=${currH}).`,
          exam: `Pop min h(${curr.row},${curr.col})=${currH}; OPEN=${open.length}, CLOSED=${closed.length}.`,
        },
        pseudocodeLine: 6,
        highlights: ["current", "frontier", "visited"],
      });
    }

    return builder.finish(
      buildFailedStep(
        builder,
        "not_found",
        [],
        closed,
        scores,
        expanded,
        maxFrontier,
        7,
        "No open route connects Start to Goal.",
        `Queue exhausted after expanding ${expanded} nodes.`,
      ),
    );
  },
};
