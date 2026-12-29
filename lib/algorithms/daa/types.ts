import type {
  PracticeQuestion,
  WorkedExample,
} from "@/lib/algorithms/dsa/types";
import type { AlgorithmMetadata } from "@/lib/engine/metadata";

export type DaaTopicSlug =
  | "complexity"
  | "greedy"
  | "dynamic-programming"
  | "backtracking"
  | "master-theorem";

export type DaaTopicCategory = "analysis" | "paradigm" | "recurrence";

export interface DaaTopicSummary {
  readonly slug: DaaTopicSlug;
  readonly name: string;
  readonly category: DaaTopicCategory;
  readonly everydaySummary: string;
  readonly examSummary: string;
}

export interface DaaAlgorithmMetadata extends AlgorithmMetadata {
  readonly slug: DaaTopicSlug;
  readonly category: DaaTopicCategory;
  readonly workedExample: WorkedExample;
  readonly practiceQuestions: readonly PracticeQuestion[];
}

export interface ActivityItem {
  readonly id: string;
  readonly start: number;
  readonly finish: number;
}

export interface ActivitySelectionInput {
  readonly activities: readonly ActivityItem[];
}

export type ActivityStatus = "pending" | "active" | "selected" | "rejected";

export interface ActivitySelectionState {
  readonly activities: readonly ActivityItem[];
  readonly statuses: readonly ActivityStatus[];
  readonly currentIndex: number | null;
  readonly lastFinish: number | null;
  readonly selectedIds: readonly string[];
}

export interface ActivitySelectionResult {
  readonly selectedIds: readonly string[];
  readonly count: number;
}

export interface KnapsackItem {
  readonly id: string;
  readonly weight: number;
  readonly value: number;
}

export interface KnapsackInput {
  readonly capacity: number;
  readonly items: readonly KnapsackItem[];
}

export interface KnapsackCell {
  readonly row: number;
  readonly col: number;
}

export interface KnapsackState {
  readonly capacity: number;
  readonly items: readonly KnapsackItem[];
  readonly table: readonly (readonly number[])[];
  readonly currentCell: KnapsackCell | null;
  readonly dependencyCells: readonly KnapsackCell[];
  readonly tracebackCells: readonly KnapsackCell[];
  readonly selectedItemIds: readonly string[];
  readonly phase: "init" | "fill" | "traceback" | "complete";
}

export interface KnapsackResult {
  readonly maxValue: number;
  readonly selectedItemIds: readonly string[];
}

export interface NQueensInput {
  readonly n: number;
}

export interface QueenCell {
  readonly row: number;
  readonly col: number;
}

export interface NQueensState {
  readonly n: number;
  /** Row -> placed column index, or -1 if empty. */
  readonly placements: readonly number[];
  readonly testingCell: QueenCell | null;
  readonly conflictCells: readonly QueenCell[];
  readonly visitedNodes: number;
  readonly prunedBranches: number;
  readonly backtracks: number;
  readonly solved: boolean;
  readonly impossible: boolean;
}

export interface NQueensResult {
  readonly n: number;
  readonly solution: readonly number[] | null;
  readonly totalSolutions: number;
  readonly visitedNodes: number;
  readonly prunedBranches: number;
  readonly backtracks: number;
}

export type { PracticeQuestion, WorkedExample };
