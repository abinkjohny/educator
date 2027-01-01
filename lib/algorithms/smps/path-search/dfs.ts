import {
  DEFAULT_MAX_TRACE_STEPS,
  coordKey,
  getNeighbors,
  reconstructPath,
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

export const DFS_PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "stack = [start]; visited = set()" },
  { lineNumber: 2, text: "while stack is not empty:" },
  { lineNumber: 3, text: "curr = stack.pop()", indent: 1 },
  { lineNumber: 4, text: "if curr in visited: continue", indent: 1 },
  { lineNumber: 5, text: "visited.add(curr)", indent: 1 },
  { lineNumber: 6, text: "if curr == goal: return path(curr)", indent: 1 },
  { lineNumber: 7, text: "for nbr in reversed(neighbors(curr)): push(nbr)", indent: 1 },
  { lineNumber: 8, text: "return NOT_FOUND" },
] as const;

export const DFS_METADATA: SmpsAlgorithmMetadata = {
  id: "dfs",
  slug: "dfs",
  name: "Depth-First Search (DFS)",
  track: "smps",
  category: "uninformed",
  dataStructure: "LIFO Stack + visited set",
  supportsHeuristic: false,
  supportsDepthLimit: false,
  supportsWeight: false,
  everyday: {
    summary:
      "Always follow the newest corridor as deep as possible before backing up at a dead end.",
    analogy:
      "Like committing to one hallway in a building and walking until you hit a wall before turning back to try the last fork.",
  },
  exam: {
    formalDefinition:
      "Uninformed search expanding the deepest node in the frontier using a LIFO stack. Linear space O(b·m) in tree search (O(V) with cycle tracking). Complete on finite graphs with visited tracking; NOT optimal.",
    properties: [
      "Complete on finite graphs (with visited set); incomplete on infinite-depth graphs",
      "NOT optimal (first path found may be far longer than shortest)",
      "Time: O(V + E) / O(b^m)",
      "Space: O(V) with visited set, O(b·m) in tree search",
    ],
    commonMistakes: [
      "Claiming DFS finds the shortest path",
      "Forgetting cycle detection on graphs with loops",
    ],
    applications: [
      "Topological sorting, cycle detection, and maze exploration",
      "Connected components and strongly connected components",
    ],
  },
  complexity: {
    best: "O(1)",
    average: "O(V + E)",
    worst: "O(V + E)",
    space: "O(V)",
    assumptions: "Graph search with visited set prevents cycles on finite grids.",
  },
  completeness: {
    value: "conditional",
    assumptions: "Complete on finite graphs with cycle checking; incomplete on infinite paths.",
  },
  optimality: {
    value: false,
    assumptions: "Does not minimize hop count or path cost.",
  },
  pseudocode: DFS_PSEUDOCODE,
  pythonTemplate: `def dfs(grid, start, goal):
    stack = [start]
    visited = set()
    came_from = {start: None}
    while stack:
        curr = stack.pop()
        if curr in visited:
            continue
        visited.add(curr)
        if curr == goal:
            path = []
            while curr is not None:
                path.append(curr)
                curr = came_from[curr]
            return list(reversed(path))
        for nbr in reversed(grid.neighbors(curr)):
            if nbr not in visited:
                came_from[nbr] = curr  # the latest push wins
                stack.append(nbr)
    return []`,
  workedExample: {
    title: "Wandering before hitting Goal",
    inputLabel: "Open Field preset",
    summary:
      "Start is at (2,1) and Goal at (2,6), five moves to the right. DFS tries up first, so it climbs to the top edge and follows it to the right. It then goes down to the bottom edge, one column left, and back up to Goal.",
    finalAnswer: "Finds Goal in 17 moves. The shortest path has 5.",
  },
  practiceQuestions: [
    {
      id: "smps-dfs-opt",
      prompt: "Is Depth-First Search guaranteed to find the shortest path?",
      options: [
        { label: "Yes, always", explanation: "DFS may plunge down a long detour before exploring a direct 1-hop neighbor." },
        { label: "No — DFS stops at the first path found regardless of length", explanation: "Correct: LIFO order ignores both hop count and edge weights." },
        { label: "Yes on weighted graphs", explanation: "Weighted graphs require Dijkstra/UCS or A*." },
        { label: "Only when there are no walls", explanation: "Even on an open grid DFS can take a long winding route." },
      ],
      correctIndex: 1,
    },
    {
      id: "smps-dfs-inf",
      prompt: "Why is tree-search DFS incomplete on infinite-depth graphs?",
      options: [
        { label: "It uses too much memory", explanation: "DFS uses linear memory." },
        { label: "It can dive down an infinite branch forever and never backtrack to the goal", explanation: "Correct: without a depth bound or cycle detection it never returns." },
        { label: "Stacks cannot store coordinates", explanation: "Stacks can store any state object." },
        { label: "It expands only even depths", explanation: "DFS explores all depths along the current branch." },
      ],
      correctIndex: 1,
    },
  ],
};

export const dfsDefinition: AlgorithmDefinition<
  SearchInput,
  SearchState,
  SearchResult,
  SmpsAlgorithmMetadata
> = {
  id: DFS_METADATA.id,
  metadata: DFS_METADATA,
  pseudocode: DFS_PSEUDOCODE,
  run(input) {
    const { grid, options } = input;
    const maxSteps = options?.maxSteps ?? DEFAULT_MAX_TRACE_STEPS;
    const builder = createTraceBuilder<SearchInput, SearchState, SearchResult>(
      DFS_METADATA.id,
      input,
    );

    const stack: GridCoord[] = [grid.start];
    const visited = new Set<string>();
    const cameFrom = new Map<string, GridCoord>();
    const closed: GridCoord[] = [];
    const scores = new Map<string, NodeScores>([
      [coordKey(grid.start), { g: 0, h: 0, f: 0 }],
    ]);
    let expanded = 0;
    let maxFrontier = 1;

    builder.record({
      kind: "init",
      label: "Push Start onto LIFO stack",
      state: {
        current: null,
        open: [...stack],
        closed: [],
        path: [],
        scores: snapshotScores(scores),
        outcome: "searching",
        metrics: { expanded, maxFrontier, pathLength: 0, pathCost: 0 },
      },
      explanation: {
        everyday: `Place Start (${grid.start.row},${grid.start.col}) on top of the stack so we dive down the first open branch.`,
        exam: "Initialize LIFO stack OPEN=[start], CLOSED={}.",
      },
      pseudocodeLine: 1,
      highlights: ["start", "frontier"],
    });

    while (stack.length > 0) {
      if (builder.count() >= maxSteps - 1) {
        return builder.finish(
          buildFailedStep(
            builder,
            "step_limit",
            stack,
            closed,
            scores,
            expanded,
            maxFrontier,
            8,
            "Paused at the safety step limit.",
            `Stopped after ${maxSteps} trace steps.`,
          ),
        );
      }

      const curr = stack.pop()!;
      const currKey = coordKey(curr);
      if (visited.has(currKey)) continue;
      visited.add(currKey);

      if (sameCoord(curr, grid.goal)) {
        const path = reconstructPath(cameFrom, grid.start, grid.goal);
        return builder.finish(
          buildFoundStep(
            builder,
            grid,
            path,
            stack,
            closed,
            scores,
            expanded,
            maxFrontier,
            6,
            "DFS",
          ),
        );
      }

      closed.push(curr);
      expanded += 1;
      const currDepth = scores.get(currKey)?.g ?? 0;

      const nbrs = [...getNeighbors(grid, curr)].reverse();
      for (const nbr of nbrs) {
        const k = coordKey(nbr);
        if (visited.has(k)) continue;
        // A cell can be on the stack more than once. The latest push is popped
        // first, so it decides the parent.
        cameFrom.set(k, curr);
        scores.set(k, { g: currDepth + 1, h: 0, f: currDepth + 1 });
        stack.push(nbr);
      }

      maxFrontier = Math.max(maxFrontier, stack.length);

      builder.record({
        kind: "visit",
        label: `Expand (${curr.row}, ${curr.col})`,
        state: {
          current: curr,
          open: [...stack],
          closed: [...closed],
          path: [],
          scores: snapshotScores(scores),
          outcome: "searching",
          metrics: { expanded, maxFrontier, pathLength: 0, pathCost: 0 },
        },
        explanation: {
          everyday: `Stepped into (${curr.row},${curr.col}) and pushed its unvisited neighbors onto the top of the stack.`,
          exam: `Pop (${curr.row},${curr.col}) depth=${currDepth}; stack size=${stack.length}, visited=${visited.size}.`,
        },
        pseudocodeLine: 7,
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
        8,
        "Every reachable corridor ended without reaching Goal.",
        `Stack exhausted after expanding ${expanded} nodes.`,
      ),
    );
  },
};
