import {
  DEFAULT_MAX_TRACE_STEPS,
  coordKey,
  getNeighbors,
  sameCoord,
} from "@/lib/algorithms/smps/path-search/grid";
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

export const DFID_PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "for limit = 0, 1, 2, ... :" },
  { lineNumber: 2, text: "status, path = db_dfs(start, limit)", indent: 1 },
  { lineNumber: 3, text: "if status == FOUND: return path", indent: 1 },
  { lineNumber: 4, text: "if status == NOT_FOUND: return NOT_FOUND", indent: 1 },
] as const;

export const DFID_METADATA: SmpsAlgorithmMetadata = {
  id: "dfid",
  slug: "dfid",
  name: "Iterative Deepening DFS (DFID)",
  track: "smps",
  category: "uninformed",
  dataStructure: "Repeated depth-limited DFS (O(bd) stack)",
  supportsHeuristic: false,
  supportsDepthLimit: false,
  supportsWeight: false,
  everyday: {
    summary:
      "Try depth limit 0, then 1, then 2, then 3... restarting each time so you get BFS's fewest-steps guarantee using almost no memory.",
    analogy:
      "Like searching for lost keys up to 1 room away, then 2 rooms away, then 3 rooms away — repeating small rooms feels wasteful, yet finds the closest room without storing a giant map.",
  },
  exam: {
    formalDefinition:
      "Depth-First Iterative Deepening repeatedly runs Depth-Bounded DFS with L = 0, 1, 2, ... until the goal is found or the graph is exhausted. Combines BFS completeness/unit-cost optimality with DFS linear space O(b·d). Time O(b^d).",
    properties: [
      "Complete (finite branching factor b)",
      "Optimal strictly for unit/equal edge costs",
      "Time: O(b^d) (most work is on the final level)",
      "Space: O(b·d) (linear!)",
    ],
    commonMistakes: [
      "Assuming restarting from depth 0 makes DFID exponentially slower than BFS (it adds only a small constant factor for b >= 2)",
      "Claiming DFID minimizes total cost on weighted terrain",
    ],
    applications: [
      "Preferred uninformed search when search depth d is unknown and memory is tight",
      "Conceptually inspires IDA*",
    ],
  },
  complexity: {
    best: "O(1)",
    average: "O(b^d)",
    worst: "O(b^d)",
    space: "O(b·d)",
    assumptions: "Finite branching factor b; optimal for equal/unit step costs only.",
  },
  completeness: { value: true, assumptions: "Finite branching factor b and finite depth d." },
  optimality: {
    value: "conditional",
    assumptions: "Optimal hop count / equal edge costs only; NOT weighted cost.",
  },
  pseudocode: DFID_PSEUDOCODE,
  pythonTemplate: `def dfid(grid, start, goal, max_depth=30):
    for limit in range(max_depth + 1):
        status, path = db_dfs(grid, start, goal, limit)
        if status == "found":
            return path
        if status == "not_found":
            return []
    return []`,
  workedExample: {
    title: "Fewest hops with tiny memory",
    inputLabel: "Tiny Exam Grid (4×4)",
    summary:
      "DFID tries L=0..5 (cutoff), then finds Goal at L=6 — matching BFS's exact minimum hop count while holding only the active path in memory.",
    finalAnswer: "Same optimal depth as BFS (unit-cost edges)",
  },
  practiceQuestions: [
    {
      id: "smps-dfid-why",
      prompt: "What is the key advantage of DFID over BFS?",
      options: [
        { label: "Handles weighted graphs optimally", explanation: "Like BFS, DFID is optimal only for equal/unit step costs." },
        { label: "Linear O(b·d) space instead of exponential O(b^d)", explanation: "Correct: DFID matches BFS depth optimality using only DFS stack space." },
        { label: "Expands strictly fewer nodes than BFS", explanation: "DFID re-expands shallow levels, so it expands slightly more nodes." },
        { label: "Requires an admissible heuristic", explanation: "DFID is uninformed." },
      ],
      correctIndex: 1,
    },
  ],
};

export const dfidDefinition: AlgorithmDefinition<
  SearchInput,
  SearchState,
  SearchResult,
  SmpsAlgorithmMetadata
> = {
  id: DFID_METADATA.id,
  metadata: DFID_METADATA,
  pseudocode: DFID_PSEUDOCODE,
  run(input) {
    const { grid, options } = input;
    const maxSteps = options?.maxSteps ?? DEFAULT_MAX_TRACE_STEPS;
    const maxAllowedDepth = grid.rows * grid.cols;
    const builder = createTraceBuilder<SearchInput, SearchState, SearchResult>(
      DFID_METADATA.id,
      input,
    );

    let totalExpanded = 0;
    let maxFrontier = 1;
    let stoppedByCap = false;
    const scores = new Map<string, NodeScores>([
      [coordKey(grid.start), { g: 0, h: 0, f: 0 }],
    ]);

    builder.record({
      kind: "init",
      label: "Start Iterative Deepening (L = 0)",
      state: {
        current: grid.start,
        open: [grid.start],
        closed: [],
        path: [grid.start],
        scores: snapshotScores(scores),
        iteration: 0,
        depthLimit: 0,
        outcome: "searching",
        metrics: { expanded: 0, maxFrontier, pathLength: 0, pathCost: 0 },
      },
      explanation: {
        everyday: "Start with depth limit 0 and widen the leash by +1 after each cutoff.",
        exam: "Initialize DFID loop over L = 0, 1, 2, ...",
      },
      pseudocodeLine: 1,
      highlights: ["start"],
    });

    for (let limit = 0; limit <= maxAllowedDepth; limit += 1) {
      const iterClosed: GridCoord[] = [];
      const bestSeen = new Map<string, number>();

      const runDls = (
        curr: GridCoord,
        depth: number,
        path: GridCoord[],
        onPath: Set<string>,
      ): { status: "found" | "cutoff" | "not_found"; path: GridCoord[] } => {
        if (stoppedByCap) return { status: "not_found", path: [] };
        if (sameCoord(curr, grid.goal)) {
          return { status: "found", path: [...path] };
        }
        if (depth === limit) {
          return { status: "cutoff", path: [] };
        }
        const key = coordKey(curr);
        const prev = bestSeen.get(key);
        if (prev !== undefined && prev <= depth) {
          return { status: "not_found", path: [] };
        }
        bestSeen.set(key, depth);

        totalExpanded += 1;
        iterClosed.push(curr);
        scores.set(key, { g: depth, h: 0, f: depth });
        maxFrontier = Math.max(maxFrontier, path.length);

        let sawCutoff = false;
        for (const nbr of getNeighbors(grid, curr)) {
          const nk = coordKey(nbr);
          if (onPath.has(nk)) continue;
          onPath.add(nk);
          path.push(nbr);
          const sub = runDls(nbr, depth + 1, path, onPath);
          if (sub.status === "found") return sub;
          if (sub.status === "cutoff") sawCutoff = true;
          path.pop();
          onPath.delete(nk);
          if (stoppedByCap) return { status: "not_found", path: [] };
        }
        return { status: sawCutoff ? "cutoff" : "not_found", path: [] };
      };

      const res = runDls(
        grid.start,
        0,
        [grid.start],
        new Set([coordKey(grid.start)]),
      );

      if (res.status === "found") {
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
            3,
            `DFID (found at L=${limit})`,
            { iteration: limit, depthLimit: limit },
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
            4,
            "Paused at the safety step limit.",
            `Stopped after ${maxSteps} trace steps.`,
            { iteration: limit, depthLimit: limit },
          ),
        );
      }

      builder.record({
        kind: "update",
        label: `Iteration L=${limit} ${res.status === "cutoff" ? "→ cutoff" : "→ exhausted"}`,
        state: {
          current: null,
          open: [],
          closed: [...iterClosed],
          path: [],
          scores: snapshotScores(scores),
          iteration: limit,
          depthLimit: limit,
          outcome: "searching",
          metrics: { expanded: totalExpanded, maxFrontier, pathLength: 0, pathCost: 0 },
        },
        explanation: {
          everyday:
            res.status === "cutoff"
              ? `Searched every path up to ${limit} steps without reaching Goal — restart with limit ${limit + 1}!`
              : `No deeper paths exist anywhere after limit ${limit}.`,
          exam: `DLS(L=${limit}) returned ${res.status.toUpperCase()}; cumulative expanded=${totalExpanded}.`,
        },
        pseudocodeLine: 2,
        highlights: ["visited"],
      });

      if (res.status === "not_found") {
        return builder.finish(
          buildFailedStep(
            builder,
            "not_found",
            [],
            iterClosed,
            scores,
            totalExpanded,
            maxFrontier,
            4,
            "Every reachable cell on the grid has been checked — Goal is unreachable.",
            `Graph exhausted at L=${limit}; cumulative expanded=${totalExpanded}.`,
            { iteration: limit, depthLimit: limit },
          ),
        );
      }
    }

    return builder.finish(
      buildFailedStep(
        builder,
        "not_found",
        [],
        [],
        scores,
        totalExpanded,
        maxFrontier,
        4,
        "Goal unreachable within grid diameter.",
        `Max depth ${maxAllowedDepth} exceeded without reaching goal.`,
      ),
    );
  },
};
