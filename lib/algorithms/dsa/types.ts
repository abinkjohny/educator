import type { AlgorithmMetadata } from "@/lib/engine/metadata";

export type DsaAlgorithmSlug =
  | "bubble-sort"
  | "insertion-sort"
  | "merge-sort"
  | "quick-sort"
  | "binary-search";

export type DsaCategory = "sorting" | "searching";

export interface SortingInput {
  readonly values: readonly number[];
}

export interface SortingMetrics {
  readonly comparisons: number;
  readonly writes: number;
}

/** Values that a sort keeps outside the array, so it can overwrite their slots. */
export interface HeldValues {
  readonly name: "Left" | "Right" | "Key";
  readonly values: readonly number[];
  /** The array slot that the first value belongs below. */
  readonly startIndex: number;
  /** How many values, from the front, are already back in the array. */
  readonly used: number;
  /** Whether this step compares the first value that isn't back yet. */
  readonly comparing: boolean;
}

export interface SortingState {
  readonly array: readonly number[];
  /** Indices currently being compared or operated on. */
  readonly activeIndices: readonly number[];
  /** Indices that just swapped or received a merged/shifted write. */
  readonly swappedIndices: readonly number[];
  /** Indices known to be in their final sorted position. */
  readonly sortedIndices: readonly number[];
  /** Optional inclusive [low, high] sub-array range (merge/quick sort). */
  readonly frontierRange?: readonly [number, number];
  /** Optional active pivot index (quick sort). */
  readonly pivotIndex?: number;
  /** Set by sorts that hold values outside the array, also while they hold none. */
  readonly held?: readonly HeldValues[];
  /** Slots that show an old value. The value itself is in `held` or in another slot. */
  readonly staleIndices?: readonly number[];
  readonly metrics: SortingMetrics;
}

export interface SortingResult {
  readonly sorted: readonly number[];
  readonly metrics: SortingMetrics;
}

export interface WorkedExample {
  readonly title: string;
  readonly inputLabel: string;
  readonly summary: string;
  /** A table to follow by hand, for examples that need more than the summary. */
  readonly steps?: {
    readonly columns: readonly string[];
    readonly rows: readonly (readonly string[])[];
  };
  readonly finalAnswer: string;
}

export interface PracticeOption {
  readonly label: string;
  readonly explanation: string;
}

export interface PracticeQuestion {
  readonly id: string;
  readonly prompt: string;
  readonly options: readonly PracticeOption[];
  readonly correctIndex: number;
}

export interface DsaAlgorithmMetadata extends AlgorithmMetadata {
  readonly slug: DsaAlgorithmSlug;
  readonly category: DsaCategory;
  readonly workedExample: WorkedExample;
  readonly practiceQuestions: readonly PracticeQuestion[];
}
