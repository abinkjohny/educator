import type {
  GridCoord,
  SearchHeuristicId,
} from "@/lib/algorithms/smps/path-search/types";

export interface HeuristicMeta {
  readonly id: SearchHeuristicId;
  readonly name: string;
  readonly formula: string;
  readonly admissible4Dir: boolean;
  readonly note: string;
}

export const HEURISTIC_LIST: readonly HeuristicMeta[] = [
  {
    id: "manhattan",
    name: "Manhattan (L1)",
    formula: "|r₁ - r₂| + |c₁ - c₂|",
    admissible4Dir: true,
    note: "Exact minimum steps on empty 4-directional unit-cost grids; admissible & consistent whenever every step costs >= 1.",
  },
  {
    id: "euclidean",
    name: "Euclidean (L2)",
    formula: "√((r₁ - r₂)² + (c₁ - c₂)²)",
    admissible4Dir: true,
    note: "Straight-line distance; never overestimates 4-directional travel when step cost >= 1 (admissible & consistent, slightly weaker than Manhattan).",
  },
  {
    id: "chebyshev",
    name: "Chebyshev (L∞)",
    formula: "max(|r₁ - r₂|, |c₁ - c₂|)",
    admissible4Dir: true,
    note: "Lower bound allowing diagonal jumps; always <= Manhattan, so admissible & consistent on 4-directional grids with cost >= 1.",
  },
  {
    id: "zero",
    name: "Zero (h = 0)",
    formula: "0",
    admissible4Dir: true,
    note: "Trivially admissible & consistent; reduces A* directly to Branch & Bound / Dijkstra (Uniform-Cost Search).",
  },
] as const;

export function getHeuristicMeta(id: SearchHeuristicId): HeuristicMeta {
  return HEURISTIC_LIST.find((h) => h.id === id) ?? HEURISTIC_LIST[0];
}

export function computeHeuristic(
  a: GridCoord,
  b: GridCoord,
  id: SearchHeuristicId,
): number {
  const dr = Math.abs(a.row - b.row);
  const dc = Math.abs(a.col - b.col);
  switch (id) {
    case "manhattan":
      return dr + dc;
    case "euclidean":
      return Math.round(Math.hypot(dr, dc) * 100) / 100;
    case "chebyshev":
      return Math.max(dr, dc);
    case "zero":
      return 0;
  }
}
