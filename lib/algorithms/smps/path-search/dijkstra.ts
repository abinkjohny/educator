import {
  DEFAULT_MAX_TRACE_STEPS,
  cellCost,
  coordKey,
  getNeighbors,
  reconstructPath,
  sameCoord,
} from "@/lib/algorithms/smps/path-search/grid";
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

export const DIJKSTRA_PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "open = [(0, start)]; g = {start: 0}" },
  { lineNumber: 2, text: "while open is not empty:" },
  { lineNumber: 3, text: "curr = pop lowest g(n) from open", indent: 1 },
  { lineNumber: 4, text: "if curr == goal: return path(curr)", indent: 1 },
  { lineNumber: 5, text: "for nbr in neighbors(curr):", indent: 1 },
  { lineNumber: 6, text: "new_g = g[curr] + cost(curr, nbr)", indent: 2 },
  { lineNumber: 7, text: "if new_g < g.get(nbr, inf): relax(nbr)", indent: 2 },
  { lineNumber: 8, text: "return NOT_FOUND" },
] as const;

export const DIJKSTRA_METADATA: SmpsAlgorithmMetadata = {
  id: "dijkstra",
  slug: "dijkstra",
  name: "Branch & Bound / Dijkstra (UCS)",
  track: "smps",
  category: "cost",
  dataStructure: "Priority Queue ordered by g(n)",
  supportsHeuristic: false,
  supportsDepthLimit: false,
  supportsWeight: false,
  everyday: {
    summary:
      "Always expand the cell with the smallest *total cost paid so far*, taking detours around expensive mud when the detour is cheaper overall.",
    analogy:
      "Like a GPS ignoring a short jammed mud road because taking a slightly longer clear highway costs less fuel.",
  },
  exam: {
    formalDefinition:
      "Uniform-Cost Search / Dijkstra's algorithm expands the frontier node minimizing accumulated path cost g(n). Complete and optimal on graphs with non-negative edge costs (w(e) >= 0; strictly positive epsilon > 0 for infinite graphs). Time O((V + E) log V).",
    properties: [
      "Complete (when step costs >= ε > 0)",
      "Optimal (requires non-negative edge weights)",
      "Equivalent to A* with heuristic h(n) = 0",
      "Time: O((V + E) log V) with binary heap; Space: O(V)",
    ],
    commonMistakes: [
      "Using Dijkstra with negative edge weights (use Bellman-Ford instead)",
      "Stopping as soon as Goal is *generated* instead of when Goal is *popped* with minimum g",
    ],
    applications: [
      "Road navigation, network routing (OSPF), and weighted state-space planning",
      "Baseline cost-optimal benchmark against A*",
    ],
  },
  complexity: {
    best: "O(1)",
    average: "O((V + E) log V)",
    worst: "O((V + E) log V)",
    space: "O(V)",
    assumptions: "All edge entry costs are non-negative (>= 1 on this grid).",
  },
  completeness: { value: true, assumptions: "Non-negative edge weights (>= ε > 0)." },
  optimality: { value: true, assumptions: "Non-negative edge weights." },
  pseudocode: DIJKSTRA_PSEUDOCODE,
  pythonTemplate: `import heapq

def dijkstra(grid, start, goal):
    pq = [(0, start)]
    g = {start: 0}
    came_from = {start: None}
    closed = set()
    while pq:
        cost, curr = heapq.heappop(pq)
        if curr in closed:
            continue
        closed.add(curr)
        if curr == goal:
            path = []
            while curr is not None:
                path.append(curr)
                curr = came_from[curr]
            return list(reversed(path)), cost
        for nbr in grid.neighbors(curr):
            new_g = cost + grid.cost(nbr)
            if new_g < g.get(nbr, float("inf")):
                g[nbr] = new_g
                came_from[nbr] = curr
                heapq.heappush(pq, (new_g, nbr))
    return [], float("inf")`,
  workedExample: {
    title: "Beating BFS on weighted terrain",
    inputLabel: "Weighted Terrain Trap preset (mud cost = 3)",
    summary:
      "Dijkstra explores free perimeter cells (cost 1 each) before committing across expensive mud cells, finding the 10-hop route of cost 10 instead of BFS's cost 16.",
    finalAnswer: "Cost 10 (10 hops) vs BFS cost 16 (6 hops)",
  },
  practiceQuestions: [
    {
      id: "smps-dijk-pop",
      prompt: "When may Dijkstra safely terminate and guarantee optimality?",
      options: [
        { label: "The moment Goal is first discovered as a neighbor", explanation: "A cheaper path through another frontier node may still exist." },
        { label: "When Goal is popped from the priority queue with the lowest g(n)", explanation: "Correct: assuming non-negative weights, no remaining frontier path can beat Goal's cost." },
        { label: "After expanding exactly half the grid", explanation: "Depends on graph weights and topology." },
        { label: "Even if edges have negative weights", explanation: "Negative edges break the settled-node invariant." },
      ],
      correctIndex: 1,
    },
  ],
};

export const dijkstraDefinition: AlgorithmDefinition<
  SearchInput,
  SearchState,
  SearchResult,
  SmpsAlgorithmMetadata
> = {
  id: DIJKSTRA_METADATA.id,
  metadata: DIJKSTRA_METADATA,
  pseudocode: DIJKSTRA_PSEUDOCODE,
  run(input) {
    const { grid, options } = input;
    const maxSteps = options?.maxSteps ?? DEFAULT_MAX_TRACE_STEPS;
    const builder = createTraceBuilder<SearchInput, SearchState, SearchResult>(
      DIJKSTRA_METADATA.id,
      input,
    );

    const open: GridCoord[] = [grid.start];
    const openKeys = new Set<string>([coordKey(grid.start)]);
    const closedSet = new Set<string>();
    const closed: GridCoord[] = [];
    const cameFrom = new Map<string, GridCoord>();
    const gScore = new Map<string, number>([[coordKey(grid.start), 0]]);
    const scores = new Map<string, NodeScores>([
      [coordKey(grid.start), { g: 0, h: 0, f: 0 }],
    ]);
    let expanded = 0;
    let maxFrontier = 1;

    builder.record({
      kind: "init",
      label: "Initialize min-priority queue (g = 0)",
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
        everyday: `Start at (${grid.start.row},${grid.start.col}) with cost 0 so far. We always expand the cheapest frontier cell next.`,
        exam: "OPEN={(g=0, start)}; CLOSED={}.",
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
            8,
            "Paused at the safety step limit.",
            `Stopped after ${maxSteps} trace steps.`,
          ),
        );
      }

      open.sort((a, b) => {
        const ga = gScore.get(coordKey(a)) ?? Infinity;
        const gb = gScore.get(coordKey(b)) ?? Infinity;
        return ga - gb || compareCoordOrder(a, b);
      });

      const curr = open.shift()!;
      const currKey = coordKey(curr);
      openKeys.delete(currKey);
      if (closedSet.has(currKey)) continue;
      closedSet.add(currKey);

      const currG = gScore.get(currKey) ?? 0;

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
            "Dijkstra",
          ),
        );
      }

      closed.push(curr);
      expanded += 1;

      for (const nbr of getNeighbors(grid, curr)) {
        const k = coordKey(nbr);
        if (closedSet.has(k)) continue;
        const tentativeG = currG + cellCost(grid, nbr);
        if (tentativeG < (gScore.get(k) ?? Infinity)) {
          gScore.set(k, tentativeG);
          scores.set(k, { g: tentativeG, h: 0, f: tentativeG });
          cameFrom.set(k, curr);
          if (!openKeys.has(k)) {
            openKeys.add(k);
            open.push(nbr);
          }
        }
      }

      maxFrontier = Math.max(maxFrontier, open.length);

      builder.record({
        kind: "relax",
        label: `Expand (${curr.row}, ${curr.col}) g=${currG}`,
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
          everyday: `Picked (${curr.row},${curr.col}) — cheapest cell yet (cost ${currG}) — and updated neighbor costs if this route was cheaper.`,
          exam: `Pop min g(${curr.row},${curr.col})=${currG}; relaxed neighbors. OPEN=${open.length}, CLOSED=${closed.length}.`,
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
        "No route connects Start to Goal.",
        `Priority queue exhausted after expanding ${expanded} nodes.`,
      ),
    );
  },
};
