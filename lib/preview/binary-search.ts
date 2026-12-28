import {
  binarySearchDefinition,
  type BinarySearchOutcome,
  type BinarySearchState,
} from "@/lib/algorithms/dsa/binary-search";

export {
  BINARY_SEARCH_METADATA,
  BINARY_SEARCH_PSEUDOCODE,
  binarySearchDefinition,
  type BinarySearchInput,
  type BinarySearchOutcome,
  type BinarySearchState,
} from "@/lib/algorithms/dsa/binary-search";

/** Backwards-compatible step view used by M2 preview tests. */
export interface BinarySearchStep extends BinarySearchState {
  readonly step: number;
  readonly outcome: BinarySearchOutcome;
  readonly everyday: string;
  readonly exam: string;
}

export function generateBinarySearchTrace(
  values: readonly number[],
  target: number,
): BinarySearchStep[] {
  const result = binarySearchDefinition.run({ values, target });
  return result.steps.map((step) => ({
    step: step.index,
    low: step.state.low,
    mid: step.state.mid,
    high: step.state.high,
    outcome: step.state.outcome,
    everyday: step.explanation.everyday,
    exam: step.explanation.exam,
  }));
}
