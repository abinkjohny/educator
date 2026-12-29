import type {
  PracticeQuestion,
  WorkedExample,
} from "@/lib/algorithms/dsa/types";
import type { AlgorithmMetadata } from "@/lib/engine/metadata";

export type SearchAlgorithmSlug =
  | "bfs"
  | "dfs"
  | "db-dfs"
  | "dfid"
  | "dijkstra"
  | "greedy-best-first"
  | "astar"
  | "weighted-astar"
  | "ida-star";

export type SearchHeuristicId =
  | "manhattan"
  | "euclidean"
  | "chebyshev"
  | "zero";

export type SearchCategory = "uninformed" | "cost" | "informed";

export interface GridCoord {
  readonly row: number;
  readonly col: number;
}

/**
 * Editable 2D search grid. Keys in `walls` and `weights` use `"row,col"`.
 * Default walkable cell entry cost is 1; weighted terrain entries store cost >= 2.
 */
export interface SearchGrid {
  readonly rows: number;
  readonly cols: number;
  readonly start: GridCoord;
  readonly goal: GridCoord;
  readonly walls: readonly string[];
  readonly weights: Readonly<Record<string, number>>;
}

export interface SearchOptions {
  readonly heuristic?: SearchHeuristicId;
  /** Maximum depth allowed for DB-DFS (and upper cap for DFID). */
  readonly depthLimit?: number;
  /** Heuristic multiplier w >= 1 for Weighted A*. */
  readonly weight?: number;
  /** Safety limit on recorded trace steps for adversarial custom maps. */
  readonly maxSteps?: number;
}

export interface SearchInput {
  readonly grid: SearchGrid;
  readonly options?: SearchOptions;
}

export interface SearchMetrics {
  readonly expanded: number;
  readonly maxFrontier: number;
  readonly pathLength: number;
  readonly pathCost: number;
}

export interface NodeScores {
  readonly g: number;
  readonly h: number;
  readonly f: number;
}

export type SearchOutcome =
  | "searching"
  | "found"
  | "not_found"
  | "cutoff"
  | "step_limit";

export interface SearchState {
  readonly current: GridCoord | null;
  readonly open: readonly GridCoord[];
  readonly closed: readonly GridCoord[];
  readonly path: readonly GridCoord[];
  readonly scores: Readonly<Record<string, NodeScores>>;
  readonly threshold?: number;
  readonly depthLimit?: number;
  readonly iteration?: number;
  readonly outcome: SearchOutcome;
  readonly metrics: SearchMetrics;
}

export interface SearchResult {
  readonly found: boolean;
  readonly outcome: SearchOutcome;
  readonly path: readonly GridCoord[];
  readonly pathCost: number;
  readonly pathLength: number;
  readonly expanded: number;
  readonly maxFrontier: number;
  readonly stepCount: number;
}

export interface SmpsAlgorithmMetadata extends AlgorithmMetadata {
  readonly slug: SearchAlgorithmSlug;
  readonly category: SearchCategory;
  readonly supportsHeuristic: boolean;
  readonly supportsDepthLimit: boolean;
  readonly supportsWeight: boolean;
  readonly workedExample: WorkedExample;
  readonly practiceQuestions: readonly PracticeQuestion[];
}

export type { PracticeQuestion, WorkedExample };
