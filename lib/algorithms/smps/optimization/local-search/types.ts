import type {
  PracticeQuestion,
  WorkedExample,
} from "@/lib/algorithms/dsa/types";
import type { AlgorithmMetadata } from "@/lib/engine/metadata";

export type LocalSearchSlug =
  | "hill-climbing"
  | "random-restart"
  | "simulated-annealing"
  | "tabu-search";

export type LandscapeKind = "1d" | "2d";

export type MoveDirection = "up" | "right" | "down" | "left";

export interface LandscapeCoord {
  readonly row: number;
  readonly col: number;
}

export interface LandscapePreset {
  readonly id: string;
  readonly name: string;
  readonly trapType: "local_max" | "plateau" | "ridge" | "multi_modal";
  readonly kind: LandscapeKind;
  readonly description: string;
  /** Always `rows x cols` (`rows === 1` for 1D elevation profiles). */
  readonly grid: readonly (readonly number[])[];
  readonly start: LandscapeCoord;
  readonly globalMax: LandscapeCoord;
  readonly globalMaxValue: number;
}

export interface LocalSearchOptions {
  readonly start?: LandscapeCoord;
  readonly seed?: number;
  readonly maxIterations?: number;
  /** Number of independent restarts for Random-Restart Hill Climbing. */
  readonly restarts?: number;
  /** Initial temperature for Simulated Annealing. */
  readonly initialTemp?: number;
  /** Geometric cooling multiplier for Simulated Annealing. */
  readonly coolingRate?: number;
  /** Number of moves for which Tabu Search forbids turning back. */
  readonly tabuTenure?: number;
}

export interface LocalSearchInput {
  readonly landscape: LandscapePreset;
  readonly options?: LocalSearchOptions;
}

export type LocalSearchStopReason =
  | "running"
  | "global_max"
  | "local_max"
  | "plateau"
  | "ridge"
  | "no_allowed_move"
  | "max_iterations";

export interface LocalSearchMetrics {
  readonly evaluations: number;
  readonly iterations: number;
  readonly bestValue: number;
  readonly reachedGlobalMax: boolean;
  readonly restartsUsed: number;
  readonly acceptedWorse: number;
  readonly tabuSkips: number;
  readonly aspirations: number;
}

export interface LocalSearchState {
  readonly current: LandscapeCoord;
  readonly currentValue: number;
  readonly best: LandscapeCoord;
  readonly bestValue: number;
  readonly candidate: LandscapeCoord | null;
  readonly visitedKeys: readonly string[];
  /** Neighbors of `current` that lie in a forbidden direction (Tabu Search). */
  readonly tabuKeys: readonly string[];
  /** Forbidden directions, oldest first: the reverse of each recent move (Tabu Search). */
  readonly tabuList?: readonly MoveDirection[];
  readonly iteration: number;
  readonly restartIndex: number;
  readonly temperature?: number;
  readonly acceptanceProb?: number;
  readonly delta?: number;
  readonly aspiratedKey?: string | null;
  readonly reason: LocalSearchStopReason;
}

export interface LocalSearchResult {
  readonly best: LandscapeCoord;
  readonly bestValue: number;
  readonly stopReason: LocalSearchStopReason;
  readonly metrics: LocalSearchMetrics;
  readonly seed: number;
}

export interface LocalSearchMetadata extends AlgorithmMetadata {
  readonly slug: LocalSearchSlug;
  readonly stochastic: boolean;
  readonly tagline: string;
  readonly workedExample: WorkedExample;
  readonly practiceQuestions: readonly PracticeQuestion[];
}

export interface LocalSearchComparisonRow {
  readonly slug: LocalSearchSlug;
  readonly name: string;
  readonly stochastic: boolean;
  readonly bestValue: number;
  readonly reachedGlobalMax: boolean;
  readonly iterations: number;
  readonly evaluations: number;
  readonly stopReason: LocalSearchStopReason;
}
