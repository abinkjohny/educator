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

export const DB_DFS_PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "def dls(node, depth, limit, path):" },
  { lineNumber: 2, text: "if node == goal: return FOUND(path)", indent: 1 },
  { lineNumber: 3, text: "if depth == limit: return CUTOFF", indent: 1 },
  { lineNumber: 4, text: "for nbr in neighbors(node):", indent: 1 },
  { lineNumber: 5, text: "if nbr not in path: recurse(nbr, depth + 1)", indent: 2 },
  { lineNumber: 6, text: "return CUTOFF if any_cutoff else NOT_FOUND", indent: 1 },
] as const;

export const DB_DFS_METADATA: SmpsAlgorithmMetadata = {
  id: "db-dfs",
  slug: "db-dfs",
  name: "Depth-Bounded DFS (DB-DFS)",
  track: "smps",
  category: "uninformed",
  dataStructure: "Recursion stack + current path set",
  supportsHeuristic: false,
  supportsDepthLimit: true,
  supportsWeight: false,
  everyday: {
    summary:
      "Search deep like DFS, but enforce a hard leash of at most L steps from Start so you never wander off forever.",
    analogy:
      "Like tying a rope of length L to your waist at Start — if you haven't reached Goal when the rope runs out, stop and turn back.",
  },
  exam: {
    formalDefinition:
      "Depth-limited DFS cutting off expansion at depth == limit (L). Distinguishes CUTOFF (solution may lie deeper) from NOT_FOUND (graph exhausted within L). Time O(b^L), space O(b·L). Incomplete if d > L and non-optimal.",
    properties: [
      "Solves infinite-path diving issue of unbounded DFS",
      "Incomplete if depth limit L < shallowest goal depth d",
      "NOT optimal",
      "Time: O(b^L), Space: O(b·L)",
    ],
    commonMistakes: [
      "Confusing CUTOFF with proving no goal exists",
      "Choosing L too small and concluding the maze is unsolvable",
    ],
    applications: [
      "Core building block of DFID (Iterative Deepening)",
      "Bounded game/state exploration with known max depth",
    ],
  },
  complexity: {
    best: "O(1)",
    average: "O(b^L)",
    worst: "O(b^L)",
    space: "O(b·L)",
    assumptions: "Branching factor b, depth limit L >= 0; avoids cycles along current path.",
  },
  completeness: {
    value: "conditional",
    assumptions: "Complete only when limit L >= depth of shallowest goal.",
  },
  optimality: {
    value: false,
    assumptions: "May find a suboptimal path within limit L.",
  },
  pseudocode: DB_DFS_PSEUDOCODE,
  pythonTemplate: `def db_dfs(grid, start, goal, limit):
    def dls(curr, depth, path, on_path):
        if curr == goal:
            return "found", list(path)
        if depth == limit:
            return "cutoff", []
        saw_cutoff = False
        for nbr in grid.neighbors(curr):
            if nbr in on_path:
                continue
            path.append(nbr); on_path.add(nbr)
            status, res = dls(nbr, depth + 1, path, on_path)
            if status == "found":
                return status, res
            if status == "cutoff":
                saw_cutoff = True
            path.pop(); on_path.remove(nbr)
        return ("cutoff" if saw_cutoff else "not_found"), []

    return dls(start, 0, [start], {start})`,
  workedExample: {
    title: "Cutoff vs Found",
    inputLabel: "Tiny Exam Grid with L = 4 vs L = 6",
    summary:
      "If the shortest detour needs 6 steps and L = 4, DB-DFS returns CUTOFF (not proof of failure). Raising L to 6 finds Goal.",
    finalAnswer: "CUTOFF when L < d; FOUND when L >= d",
  },
  practiceQuestions: [
    {
      id: "smps-dls-cutoff",
      prompt: "Why does DB-DFS return CUTOFF separately from NOT_FOUND?",
      options: [
        { label: "They mean the exact same thing", explanation: "CUTOFF means deeper branches were skipped without exploring them." },
        { label: "CUTOFF warns that a solution might still exist deeper than L", explanation: "Correct: DFID relies on CUTOFF to know whether to increase the limit." },
        { label: "CUTOFF means memory ran out", explanation: "Space usage is only O(b·L)." },
        { label: "NOT_FOUND means limit L was negative", explanation: "Limit L is non-negative." },
      ],
      correctIndex: 1,
    },
  ],
};

export const dbDfsDefinition: AlgorithmDefinition<
  SearchInput,
  SearchState,
  SearchResult,
  SmpsAlgorithmMetadata
> = {
  id: DB_DFS_METADATA.id,
  metadata: DB_DFS_METADATA,
  pseudocode: DB_DFS_PSEUDOCODE,
  run(input) {
    const { grid, options } = input;
    const limit = Math.max(0, Math.floor(options?.depthLimit ?? 12));
    const maxSteps = options?.maxSteps ?? DEFAULT_MAX_TRACE_STEPS;
    const builder = createTraceBuilder<SearchInput, SearchState, SearchResult>(
      DB_DFS_METADATA.id,
      input,
    );

    const closed: GridCoord[] = [];
    const scores = new Map<string, NodeScores>([
      [coordKey(grid.start), { g: 0, h: 0, f: 0 }],
    ]);
    let expanded = 0;
    let maxFrontier = 1;
    let stoppedByCap = false;

    // Track best depth seen to avoid explosive cyclic re-exploration in interactive UI.
    const bestSeenDepth = new Map<string, number>();

    builder.record({
      kind: "init",
      label: `Start DB-DFS (limit L=${limit})`,
      state: {
        current: grid.start,
        open: [grid.start],
        closed: [],
        path: [grid.start],
        scores: snapshotScores(scores),
        depthLimit: limit,
        outcome: "searching",
        metrics: { expanded, maxFrontier, pathLength: 0, pathCost: 0 },
      },
      explanation: {
        everyday: `Begin walking from Start, but stop any branch that tries to go deeper than ${limit} steps.`,
        exam: `Initialize depth-limited DFS with L = ${limit}.`,
      },
      pseudocodeLine: 1,
      highlights: ["start", "frontier"],
    });

    function dls(
      curr: GridCoord,
      depth: number,
      path: GridCoord[],
      onPath: Set<string>,
    ): { status: "found" | "cutoff" | "not_found"; path: GridCoord[] } {
      if (stoppedByCap) return { status: "not_found", path: [] };
      if (sameCoord(curr, grid.goal)) {
        return { status: "found", path: [...path] };
      }
      if (depth === limit) {
        return { status: "cutoff", path: [] };
      }
      if (builder.count() >= maxSteps - 1) {
        stoppedByCap = true;
        return { status: "not_found", path: [] };
      }

      const currKey = coordKey(curr);
      const prevBest = bestSeenDepth.get(currKey);
      if (prevBest !== undefined && prevBest <= depth) {
        return { status: "not_found", path: [] };
      }
      bestSeenDepth.set(currKey, depth);

      expanded += 1;
      closed.push(curr);
      scores.set(currKey, { g: depth, h: 0, f: depth });
      maxFrontier = Math.max(maxFrontier, path.length);

      builder.record({
        kind: "visit",
        label: `Visit (${curr.row}, ${curr.col}) depth ${depth}/${limit}`,
        state: {
          current: curr,
          open: [...getNeighbors(grid, curr)].filter((n) => !onPath.has(coordKey(n))),
          closed: [...closed],
          path: [...path],
          scores: snapshotScores(scores),
          depthLimit: limit,
          outcome: "searching",
          metrics: { expanded, maxFrontier, pathLength: 0, pathCost: 0 },
        },
        explanation: {
          everyday: `Exploring (${curr.row},${curr.col}) at step ${depth} of our limit ${limit}.`,
          exam: `dls(${curr.row},${curr.col}, depth=${depth}, L=${limit}); expanded=${expanded}.`,
        },
        pseudocodeLine: 5,
        highlights: ["current", "visited"],
      });

      let sawCutoff = false;
      for (const nbr of getNeighbors(grid, curr)) {
        const k = coordKey(nbr);
        if (onPath.has(k)) continue;
        onPath.add(k);
        path.push(nbr);
        const res = dls(nbr, depth + 1, path, onPath);
        if (res.status === "found") return res;
        if (res.status === "cutoff") sawCutoff = true;
        path.pop();
        onPath.delete(k);
        if (stoppedByCap) return { status: "not_found", path: [] };
      }

      return { status: sawCutoff ? "cutoff" : "not_found", path: [] };
    }

    const res = dls(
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
          closed,
          scores,
          expanded,
          maxFrontier,
          2,
          `DB-DFS (L=${limit})`,
          { depthLimit: limit },
        ),
      );
    }

    if (stoppedByCap) {
      return builder.finish(
        buildFailedStep(
          builder,
          "step_limit",
          [],
          closed,
          scores,
          expanded,
          maxFrontier,
          6,
          "Paused at the safety step limit.",
          `Stopped after ${maxSteps} trace steps with limit L=${limit}.`,
          { depthLimit: limit },
        ),
      );
    }

    return builder.finish(
      buildFailedStep(
        builder,
        res.status,
        [],
        closed,
        scores,
        expanded,
        maxFrontier,
        6,
        res.status === "cutoff"
          ? `Reached depth limit L=${limit} before finding Goal — try raising the depth limit!`
          : "All reachable cells within the map were explored and no route reaches Goal.",
        res.status === "cutoff"
          ? `CUTOFF at L=${limit}; goal may exist beyond depth ${limit}.`
          : `NOT_FOUND: graph exhausted with expanded=${expanded}.`,
        { depthLimit: limit },
      ),
    );
  },
};
