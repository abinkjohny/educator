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

export const BFS_PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "queue = [start]; visited = {start}" },
  { lineNumber: 2, text: "while queue is not empty:" },
  { lineNumber: 3, text: "curr = queue.pop_front()", indent: 1 },
  { lineNumber: 4, text: "if curr == goal: return path(curr)", indent: 1 },
  { lineNumber: 5, text: "for nbr in neighbors(curr):", indent: 1 },
  { lineNumber: 6, text: "if nbr not in visited: mark, enqueue(nbr)", indent: 2 },
  { lineNumber: 7, text: "return NOT_FOUND" },
] as const;

export const BFS_METADATA: SmpsAlgorithmMetadata = {
  id: "bfs",
  slug: "bfs",
  name: "Breadth-First Search (BFS)",
  track: "smps",
  category: "uninformed",
  dataStructure: "FIFO Queue + visited set",
  supportsHeuristic: false,
  supportsDepthLimit: false,
  supportsWeight: false,
  everyday: {
    summary:
      "Explore outward in even rings — check every 1-step neighbor before any 2-step neighbor, guaranteeing the fewest moves on flat maps.",
    analogy:
      "Like ripples spreading across a pond after dropping a pebble at Start: the first ripple to touch Goal arrived in the fewest hops.",
  },
  exam: {
    formalDefinition:
      "Uninformed graph search expanding the shallowest unexpanded node via a FIFO queue. Time and space are O(b^(d+1)) (or O(V+E) on explicit graphs). Complete on finite branching factor b and optimal strictly when all step costs are equal (unit cost).",
    properties: [
      "Complete (when branching factor b is finite)",
      "Optimal ONLY for unit/equal edge costs",
      "Time: O(V + E) / O(b^d)",
      "Space: O(V) / O(b^d) (stores entire frontier)",
    ],
    commonMistakes: [
      "Assuming BFS minimizes total cost on weighted terrain (use Dijkstra/UCS instead)",
      "Marking visited on pop instead of push, causing duplicate queue entries",
    ],
    applications: [
      "Shortest unweighted paths and social-graph degrees of separation",
      "Peer-to-peer broadcasting and connected components",
    ],
  },
  complexity: {
    best: "O(1)",
    average: "O(V + E)",
    worst: "O(V + E)",
    space: "O(V)",
    assumptions: "Branching factor b is finite; grid edges are visited in N/E/S/W order.",
  },
  completeness: { value: true, assumptions: "Finite branching factor b and finite depth d." },
  optimality: {
    value: "conditional",
    assumptions: "Optimal in number of hops / equal edge costs only; NOT optimal on weighted terrain.",
  },
  pseudocode: BFS_PSEUDOCODE,
  pythonTemplate: `from collections import deque

def bfs(grid, start, goal):
    queue = deque([start])
    came_from = {start: None}
    while queue:
        curr = queue.popleft()
        if curr == goal:
            path = []
            while curr is not None:
                path.append(curr)
                curr = came_from[curr]
            return list(reversed(path))
        for nbr in grid.neighbors(curr):
            if nbr not in came_from:
                came_from[nbr] = curr
                queue.append(nbr)
    return []`,
  workedExample: {
    title: "Weighted terrain trap",
    inputLabel: "Weighted Terrain Trap preset (start 2,0 → goal 2,6)",
    summary:
      "BFS walks straight through five cost-3 mud tiles (6 hops, cost 16) because it counts only hops, ignoring terrain weights.",
    finalAnswer: "6 hops (cost 16) — suboptimal vs Dijkstra cost 10",
  },
  practiceQuestions: [
    {
      id: "smps-bfs-opt",
      prompt: "When is BFS guaranteed to return a minimum-cost path?",
      options: [
        { label: "Always on any graph with non-negative weights", explanation: "Variable positive weights require Dijkstra/Uniform-Cost Search." },
        { label: "Only when all step/edge costs are identical (unit cost)", explanation: "Correct: FIFO order visits nodes strictly by hop depth, matching cost iff every edge costs the same." },
        { label: "Only when using Manhattan heuristic", explanation: "BFS is uninformed and uses no heuristic." },
        { label: "Never; DFS is optimal instead", explanation: "DFS offers no optimality guarantee." },
      ],
      correctIndex: 1,
    },
    {
      id: "smps-bfs-mem",
      prompt: "What is BFS's primary practical bottleneck on huge deep trees?",
      options: [
        { label: "Infinite loops on acyclic trees", explanation: "Trees have no cycles." },
        { label: "Exponential memory O(b^d) storing the entire frontier", explanation: "Correct: every level stays in memory simultaneously." },
        { label: "Inability to handle branching factor > 2", explanation: "BFS handles any finite branching factor." },
        { label: "It cannot detect unreachable goals on finite graphs", explanation: "BFS terminates once the queue empties." },
      ],
      correctIndex: 1,
    },
  ],
};

export const bfsDefinition: AlgorithmDefinition<
  SearchInput,
  SearchState,
  SearchResult,
  SmpsAlgorithmMetadata
> = {
  id: BFS_METADATA.id,
  metadata: BFS_METADATA,
  pseudocode: BFS_PSEUDOCODE,
  run(input) {
    const { grid, options } = input;
    const maxSteps = options?.maxSteps ?? DEFAULT_MAX_TRACE_STEPS;
    const builder = createTraceBuilder<SearchInput, SearchState, SearchResult>(
      BFS_METADATA.id,
      input,
    );

    const queue: GridCoord[] = [grid.start];
    const seen = new Set<string>([coordKey(grid.start)]);
    const cameFrom = new Map<string, GridCoord>();
    const closed: GridCoord[] = [];
    const scores = new Map<string, NodeScores>([
      [coordKey(grid.start), { g: 0, h: 0, f: 0 }],
    ]);
    let expanded = 0;
    let maxFrontier = 1;

    builder.record({
      kind: "init",
      label: "Initialize FIFO queue with Start",
      state: {
        current: null,
        open: [...queue],
        closed: [],
        path: [],
        scores: snapshotScores(scores),
        outcome: "searching",
        metrics: { expanded, maxFrontier, pathLength: 0, pathCost: 0 },
      },
      explanation: {
        everyday: `Put Start (${grid.start.row},${grid.start.col}) at the front of the waiting line.`,
        exam: "Initialize FIFO queue OPEN=[start] and mark start visited (depth 0).",
      },
      pseudocodeLine: 1,
      highlights: ["start", "frontier"],
    });

    while (queue.length > 0) {
      if (builder.count() >= maxSteps - 1) {
        return builder.finish(
          buildFailedStep(
            builder,
            "step_limit",
            queue,
            closed,
            scores,
            expanded,
            maxFrontier,
            7,
            "Paused at the safety step limit to keep the browser responsive.",
            `Stopped after ${maxSteps} trace steps.`,
          ),
        );
      }

      const curr = queue.shift()!;
      const currKey = coordKey(curr);
      const currDepth = scores.get(currKey)?.g ?? 0;

      if (sameCoord(curr, grid.goal)) {
        const path = reconstructPath(cameFrom, grid.start, grid.goal);
        return builder.finish(
          buildFoundStep(
            builder,
            grid,
            path,
            queue,
            closed,
            scores,
            expanded,
            maxFrontier,
            4,
            "BFS",
          ),
        );
      }

      closed.push(curr);
      expanded += 1;

      for (const nbr of getNeighbors(grid, curr)) {
        const k = coordKey(nbr);
        if (seen.has(k)) continue;
        seen.add(k);
        cameFrom.set(k, curr);
        scores.set(k, { g: currDepth + 1, h: 0, f: currDepth + 1 });
        queue.push(nbr);
      }

      maxFrontier = Math.max(maxFrontier, queue.length);

      builder.record({
        kind: "visit",
        label: `Expand (${curr.row}, ${curr.col})`,
        state: {
          current: curr,
          open: [...queue],
          closed: [...closed],
          path: [],
          scores: snapshotScores(scores),
          outcome: "searching",
          metrics: { expanded, maxFrontier, pathLength: 0, pathCost: 0 },
        },
        explanation: {
          everyday: `Checked (${curr.row},${curr.col}) at ${currDepth} step(s) from Start and queued any fresh neighbors behind the line.`,
          exam: `Pop (${curr.row},${curr.col}) depth=${currDepth}; OPEN size=${queue.length}, CLOSED size=${closed.length}.`,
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
        "The waiting line is empty — no open route connects Start to Goal.",
        `Queue exhausted after expanding ${expanded} nodes; goal unreachable.`,
      ),
    );
  },
};
