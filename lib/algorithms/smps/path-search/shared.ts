import {
  computePathCost,
  coordKey,
} from "@/lib/algorithms/smps/path-search/grid";
import type {
  GridCoord,
  NodeScores,
  SearchGrid,
  SearchInput,
  SearchOutcome,
  SearchResult,
  SearchState,
} from "@/lib/algorithms/smps/path-search/types";
import type { TraceBuilder } from "@/lib/engine/trace";

export function snapshotScores(
  scores: ReadonlyMap<string, NodeScores>,
): Record<string, NodeScores> {
  const out: Record<string, NodeScores> = {};
  for (const [k, v] of scores.entries()) {
    out[k] = v;
  }
  return out;
}

export function buildFoundStep(
  builder: TraceBuilder<SearchInput, SearchState, SearchResult>,
  grid: SearchGrid,
  path: GridCoord[],
  open: GridCoord[],
  closed: GridCoord[],
  scores: ReadonlyMap<string, NodeScores>,
  expanded: number,
  maxFrontier: number,
  pseudocodeLine: number,
  algoLabel: string,
  extra?: Pick<SearchState, "threshold" | "depthLimit" | "iteration">,
): SearchResult {
  const pathCost = computePathCost(grid, path);
  const pathLength = Math.max(0, path.length - 1);
  const goal = grid.goal;
  builder.record({
    kind: "complete",
    label: `Goal reached (${pathLength} hops, cost ${pathCost})`,
    state: {
      current: goal,
      open: [...open],
      closed: [...closed],
      path: [...path],
      scores: snapshotScores(scores),
      ...extra,
      outcome: "found",
      metrics: { expanded, maxFrontier, pathLength, pathCost },
    },
    explanation: {
      everyday: `${algoLabel} reached the goal at (${goal.row},${goal.col}) in ${pathLength} move(s) with total cost ${pathCost}.`,
      exam: `Goal (${goal.row},${goal.col}) found. Expanded=${expanded}, maxFrontier=${maxFrontier}, hops=${pathLength}, cost=${pathCost}.`,
    },
    pseudocodeLine,
    highlights: ["path", "success"],
    isComplete: true,
  });
  return {
    found: true,
    outcome: "found",
    path,
    pathCost,
    pathLength,
    expanded,
    maxFrontier,
    stepCount: builder.count(),
  };
}

export function buildFailedStep(
  builder: TraceBuilder<SearchInput, SearchState, SearchResult>,
  outcome: Exclude<SearchOutcome, "searching" | "found">,
  open: GridCoord[],
  closed: GridCoord[],
  scores: ReadonlyMap<string, NodeScores>,
  expanded: number,
  maxFrontier: number,
  pseudocodeLine: number,
  everyday: string,
  exam: string,
  extra?: Pick<SearchState, "threshold" | "depthLimit" | "iteration">,
): SearchResult {
  const label =
    outcome === "cutoff"
      ? "Depth limit reached (cutoff)"
      : outcome === "step_limit"
        ? "Trace step cap reached"
        : "Goal unreachable";
  builder.record({
    kind: "complete",
    label,
    state: {
      current: null,
      open: [...open],
      closed: [...closed],
      path: [],
      scores: snapshotScores(scores),
      ...extra,
      outcome,
      metrics: { expanded, maxFrontier, pathLength: 0, pathCost: 0 },
    },
    explanation: { everyday, exam },
    pseudocodeLine,
    highlights: ["failure"],
    isComplete: true,
  });
  return {
    found: false,
    outcome,
    path: [],
    pathCost: 0,
    pathLength: 0,
    expanded,
    maxFrontier,
    stepCount: builder.count(),
  };
}

export function compareCoordOrder(a: GridCoord, b: GridCoord): number {
  return a.row - b.row || a.col - b.col;
}

export function hasCoord(list: readonly GridCoord[], target: GridCoord): boolean {
  const k = coordKey(target);
  return list.some((item) => coordKey(item) === k);
}
