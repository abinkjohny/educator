import {
  DEFAULT_MAX_TRACE_STEPS,
  cellCost,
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

export const ASTAR_PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "open = [(f=h(start), start)]; g = {start: 0}" },
  { lineNumber: 2, text: "while open is not empty:" },
  { lineNumber: 3, text: "curr = pop lowest f = g + w·h from open", indent: 1 },
  { lineNumber: 4, text: "if curr == goal: return path(curr)", indent: 1 },
  { lineNumber: 5, text: "for nbr in neighbors(curr):", indent: 1 },
  { lineNumber: 6, text: "new_g = g[curr] + cost(curr, nbr)", indent: 2 },
  { lineNumber: 7, text: "if new_g < g.get(nbr, inf): update & push", indent: 2 },
  { lineNumber: 8, text: "return NOT_FOUND" },
] as const;

export function runAStarFamily(
  input: SearchInput,
  algorithmId: string,
  label: string,
  pseudocode: readonly PseudocodeLine[],
  weight: number,
): ReturnType<
  AlgorithmDefinition<
    SearchInput,
    SearchState,
    SearchResult,
    SmpsAlgorithmMetadata
  >["run"]
> {
  const { grid, options } = input;
  const hId = options?.heuristic ?? "manhattan";
  const maxSteps = options?.maxSteps ?? DEFAULT_MAX_TRACE_STEPS;
  const w = Math.max(1, weight);
  const builder = createTraceBuilder<SearchInput, SearchState, SearchResult>(
    algorithmId,
    input,
  );

  const startH = computeHeuristic(grid.start, grid.goal, hId);
  const startF = Math.round(w * startH * 100) / 100;
  const open: GridCoord[] = [grid.start];
  const openKeys = new Set<string>([coordKey(grid.start)]);
  const closedSet = new Set<string>();
  const closed: GridCoord[] = [];
  const cameFrom = new Map<string, GridCoord>();
  const gScore = new Map<string, number>([[coordKey(grid.start), 0]]);
  const scores = new Map<string, NodeScores>([
    [coordKey(grid.start), { g: 0, h: startH, f: startF }],
  ]);
  let expanded = 0;
  let maxFrontier = 1;

  builder.record({
    kind: "init",
    label: `Initialize ${label} (h=${hId}${w > 1 ? `, w=${w}` : ""})`,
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
      everyday:
        w === 1
          ? `Balance exact cost paid so far (g) plus remaining estimate (h) using ${hId}.`
          : `Multiply remaining estimate (h) by w=${w} so search aims aggressively toward Goal.`,
      exam: `OPEN={(f=${startF}, start)}; g=0, h=${startH}, w=${w}, heuristic=${hId}.`,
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
      const sa = scores.get(coordKey(a));
      const sb = scores.get(coordKey(b));
      const fa = sa?.f ?? Infinity;
      const fb = sb?.f ?? Infinity;
      const ha = sa?.h ?? Infinity;
      const hb = sb?.h ?? Infinity;
      // Tie-break on smaller h (closer to goal) then row/col for crisp determinism.
      return fa - fb || ha - hb || compareCoordOrder(a, b);
    });

    const curr = open.shift()!;
    const currKey = coordKey(curr);
    openKeys.delete(currKey);
    if (closedSet.has(currKey)) continue;
    closedSet.add(currKey);

    const currG = gScore.get(currKey) ?? 0;
    const currScores = scores.get(currKey) ?? { g: currG, h: 0, f: currG };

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
          label,
        ),
      );
    }

    closed.push(curr);
    expanded += 1;

    for (const nbr of getNeighbors(grid, curr)) {
      const k = coordKey(nbr);
      const tentativeG = currG + cellCost(grid, nbr);
      if (tentativeG < (gScore.get(k) ?? Infinity)) {
        const h = computeHeuristic(nbr, grid.goal, hId);
        const f = Math.round((tentativeG + w * h) * 100) / 100;
        gScore.set(k, tentativeG);
        scores.set(k, { g: tentativeG, h, f });
        cameFrom.set(k, curr);
        // Re-open if a strictly better g was discovered (guards inadmissible/weighted runs).
        closedSet.delete(k);
        if (!openKeys.has(k)) {
          openKeys.add(k);
          open.push(nbr);
        }
      }
    }

    maxFrontier = Math.max(maxFrontier, open.length);

    builder.record({
      kind: "relax",
      label: `Expand (${curr.row}, ${curr.col}) f=${currScores.f}`,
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
        everyday: `Chose (${curr.row},${curr.col}) with best total score f=${currScores.f} (paid ${currScores.g} + est. ${currScores.h}${w > 1 ? ` × ${w}` : ""}).`,
        exam: `Pop (${curr.row},${curr.col}) g=${currScores.g}, h=${currScores.h}, f=${currScores.f}; OPEN=${open.length}, CLOSED=${closed.length}.`,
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
}

export const ASTAR_METADATA: SmpsAlgorithmMetadata = {
  id: "astar",
  slug: "astar",
  name: "A* Search",
  track: "smps",
  category: "informed",
  dataStructure: "Priority Queue ordered by f(n) = g(n) + h(n)",
  supportsHeuristic: true,
  supportsDepthLimit: false,
  supportsWeight: false,
  everyday: {
    summary:
      "Balance how far you have *already walked* (g) with a smart *estimate of what's left* (h) — optimal AND far faster than blind search.",
    analogy:
      "Like a smart GPS checking both miles already driven and straight-line miles still left before deciding which highway exit to inspect next.",
  },
  exam: {
    formalDefinition:
      "Best-first graph search ordering nodes by f(n) = g(n) + h(n). Optimal under tree search when h(n) is admissible (h(n) <= h*(n)), and optimal under graph search without reopening when h(n) is consistent/monotone (h(n) <= c(n,n') + h(n')).",
    properties: [
      "Complete (finite b, edge costs >= ε > 0)",
      "Optimal with admissible h (tree) / consistent h (graph without reopening)",
      "Optimally efficient among algorithms using the same consistent heuristic",
      "Main weakness: exponential memory O(b^d) storing OPEN & CLOSED",
    ],
    commonMistakes: [
      "Forgetting consistency vs admissibility distinction for graph search without reopening",
      "Claiming A* beats Dijkstra even with an inadmissible heuristic while staying optimal",
    ],
    applications: [
      "Game pathfinding, robotics planning, GPS routing",
      "Benchmark optimal informed search",
    ],
  },
  complexity: {
    best: "O(d)",
    average: "Heuristic-dependent",
    worst: "O(b^d)",
    space: "O(b^d)",
    assumptions: "Admissible & consistent heuristic with non-negative step costs >= 1.",
  },
  completeness: { value: true, assumptions: "Finite branching factor b and positive step costs >= ε > 0." },
  optimality: {
    value: true,
    assumptions: "Tree search: admissible h(n) <= h*(n). Graph search without reopening: consistent h(n).",
  },
  pseudocode: ASTAR_PSEUDOCODE,
  pythonTemplate: `import heapq

def astar(grid, start, goal, h_fn):
    pq = [(h_fn(start, goal), 0, start)]
    g = {start: 0}
    came_from = {start: None}
    closed = set()
    while pq:
        _, curr_g, curr = heapq.heappop(pq)
        if curr in closed:
            continue
        closed.add(curr)
        if curr == goal:
            path = []
            while curr is not None:
                path.append(curr)
                curr = came_from[curr]
            return list(reversed(path)), curr_g
        for nbr in grid.neighbors(curr):
            new_g = curr_g + grid.cost(nbr)
            if new_g < g.get(nbr, float("inf")):
                g[nbr] = new_g
                came_from[nbr] = curr
                heapq.heappush(pq, (new_g + h_fn(nbr, goal), new_g, nbr))
    return [], float("inf")`,
  workedExample: {
    title: "Optimal detour with fewer expansions",
    inputLabel: "Weighted Terrain Trap preset (Manhattan heuristic)",
    summary:
      "A* matches Dijkstra's exact optimal cost 10 while avoiding wasted expansions backward away from Goal.",
    finalAnswer: "Cost 10 (optimal) with fewer expanded nodes than Dijkstra",
  },
  practiceQuestions: [
    {
      id: "smps-astar-admissible",
      prompt: "What condition guarantees A* optimality in graph search without reopening closed nodes?",
      options: [
        { label: "h(n) must always overestimate", explanation: "Overestimating breaks optimality." },
        { label: "h(n) must be consistent (monotonic): h(n) <= c(n, n') + h(n')", explanation: "Correct: consistency ensures every popped node already holds its exact optimal g(n)." },
        { label: "h(n) must equal 0", explanation: "h=0 works (Dijkstra) but isn't required — any consistent heuristic works." },
        { label: "Tie-breaking must prefer larger g", explanation: "Tie-breaking affects expansion count, not optimality." },
      ],
      correctIndex: 1,
    },
    {
      id: "smps-astar-h0",
      prompt: "What algorithm does A* reduce to when h(n) = 0 everywhere?",
      options: [
        { label: "Depth-First Search", explanation: "DFS uses LIFO order." },
        { label: "Branch & Bound / Dijkstra (Uniform-Cost Search)", explanation: "Correct: f(n) = g(n) + 0 = g(n)." },
        { label: "Greedy Best-First Search", explanation: "Greedy uses h(n) alone." },
        { label: "IDA*", explanation: "IDA* performs depth-first f-bounded iterations." },
      ],
      correctIndex: 1,
    },
  ],
};

export const astarDefinition: AlgorithmDefinition<
  SearchInput,
  SearchState,
  SearchResult,
  SmpsAlgorithmMetadata
> = {
  id: ASTAR_METADATA.id,
  metadata: ASTAR_METADATA,
  pseudocode: ASTAR_PSEUDOCODE,
  run(input) {
    return runAStarFamily(
      input,
      ASTAR_METADATA.id,
      `A* (${input.options?.heuristic ?? "manhattan"})`,
      ASTAR_PSEUDOCODE,
      1,
    );
  },
};
