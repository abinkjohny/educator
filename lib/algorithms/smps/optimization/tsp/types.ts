import type {
  PracticeQuestion,
  WorkedExample,
} from "@/lib/algorithms/dsa/types";
import type { AlgorithmMetadata } from "@/lib/engine/metadata";

export type TspSolverSlug =
  | "nearest-neighbor"
  | "two-opt"
  | "simulated-annealing"
  | "genetic-algorithm"
  | "ant-colony";

export type TspCategory = "construction" | "local-improvement" | "metaheuristic";

export interface TspCity {
  readonly id: number;
  readonly label: string;
  readonly x: number;
  readonly y: number;
}

export interface TspPreset {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly cities: readonly TspCity[];
}

export interface TspEdge {
  readonly from: number;
  readonly to: number;
}

export interface TspOptions {
  /** Index into `cities` for tour start (defaults to 0). */
  readonly startIndex?: number;
  /** Deterministic PRNG seed used by stochastic solvers. */
  readonly seed?: number;
  /** Initial temperature for Simulated Annealing. */
  readonly initialTemp?: number;
  /** Geometric cooling multiplier in (0.5, 0.9999) for Simulated Annealing. */
  readonly coolingRate?: number;
  /** Iteration budget for SA / ACO. */
  readonly iterations?: number;
  /** Population size for Genetic Algorithm. */
  readonly populationSize?: number;
  /** Generation count for Genetic Algorithm. */
  readonly generations?: number;
  /** Per-individual swap mutation probability in [0, 1] for Genetic Algorithm. */
  readonly mutationRate?: number;
  /** Number of top individuals carried over verbatim in Genetic Algorithm. */
  readonly elitismCount?: number;
  /** Colony size (ants per iteration) for ACO. */
  readonly antCount?: number;
  /** Pheromone exponent alpha in ACO. */
  readonly alpha?: number;
  /** Visibility exponent beta in ACO. */
  readonly beta?: number;
  /** Pheromone evaporation rate rho in (0, 1) for ACO. */
  readonly evaporationRate?: number;
}

export interface TspInput {
  readonly cities: readonly TspCity[];
  readonly options?: TspOptions;
}

export interface TspConvergencePoint {
  readonly step: number;
  readonly currentCost: number;
  readonly bestCost: number;
  readonly temperature?: number;
  readonly avgCost?: number;
}

export interface TspOxDetail {
  readonly parentA: readonly number[];
  readonly parentB: readonly number[];
  readonly sliceStart: number;
  readonly sliceEnd: number;
  readonly child: readonly number[];
}

export interface TspMetrics {
  readonly evaluations: number;
  readonly iterations: number;
  readonly initialCost: number;
  readonly bestCost: number;
  readonly improvements: number;
  readonly acceptedWorse?: number;
}

export interface TspState {
  /** Active candidate or current tour (indices into `cities`). */
  readonly currentTour: readonly number[];
  /** Best complete tour discovered so far (empty if partial construction). */
  readonly bestTour: readonly number[];
  readonly currentCost: number;
  readonly bestCost: number;
  readonly activeEdges: readonly TspEdge[];
  readonly rejectedEdges: readonly TspEdge[];
  readonly iteration: number;
  readonly evaluations: number;
  readonly temperature?: number;
  readonly acceptanceProb?: number;
  readonly delta?: number;
  readonly acceptedMove?: boolean;
  readonly oxDetail?: TspOxDetail;
  /** Normalized [0..1] pheromone matrix snapshot for ACO edge overlays. */
  readonly pheromoneMatrix?: readonly (readonly number[])[];
  readonly history: readonly TspConvergencePoint[];
  readonly outcome: "running" | "complete" | "invalid";
}

export interface TspResult {
  readonly bestTour: readonly number[];
  readonly bestCost: number;
  readonly metrics: TspMetrics;
  readonly history: readonly TspConvergencePoint[];
  readonly seed: number;
  readonly valid: boolean;
  readonly reason?: string;
}

export interface TspMetadata extends AlgorithmMetadata {
  readonly slug: TspSolverSlug;
  readonly category: TspCategory;
  readonly stochastic: boolean;
  readonly tagline: string;
  readonly workedExample: WorkedExample;
  readonly practiceQuestions: readonly PracticeQuestion[];
}

export interface TspExactSolution {
  readonly tour: readonly number[];
  readonly cost: number;
  readonly statesExplored: number;
}

export interface TspArenaRow {
  readonly slug: TspSolverSlug;
  readonly name: string;
  readonly category: TspCategory;
  readonly stochastic: boolean;
  readonly bestCost: number;
  readonly initialCost: number;
  readonly improvementPct: number;
  readonly evaluations: number;
  readonly iterations: number;
  readonly bestTour: readonly number[];
  readonly optimalGapPct: number | null;
}
