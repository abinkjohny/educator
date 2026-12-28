import type { AlgorithmMetadata } from "@/lib/engine/metadata";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

export type BinarySearchOutcome = "searching" | "found" | "not_found";

export interface BinarySearchInput {
  readonly values: readonly number[];
  readonly target: number;
}

export interface BinarySearchState {
  readonly low: number;
  readonly mid: number | null;
  readonly high: number;
  readonly outcome: BinarySearchOutcome;
}

/** Backwards-compatible step view used by M2 preview tests. */
export interface BinarySearchStep extends BinarySearchState {
  readonly step: number;
  readonly everyday: string;
  readonly exam: string;
}

export const BINARY_SEARCH_PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "lo = 0, hi = len(arr) - 1" },
  { lineNumber: 2, text: "while lo <= hi:" },
  { lineNumber: 3, text: "mid = lo + (hi - lo) // 2", indent: 1 },
  { lineNumber: 4, text: "if arr[mid] == target: return mid", indent: 1 },
  { lineNumber: 5, text: "if arr[mid] < target: lo = mid + 1", indent: 1 },
  { lineNumber: 6, text: "else: hi = mid - 1", indent: 1 },
  { lineNumber: 7, text: "return -1" },
] as const;

export const BINARY_SEARCH_METADATA: AlgorithmMetadata = {
  id: "binary-search-preview",
  name: "Binary Search",
  track: "dsa",
  dataStructure: "Sorted Array",
  everyday: {
    summary:
      "Cut a sorted list in half at every step instead of checking items one by one.",
    analogy:
      "Like opening a paper dictionary near the middle and discarding the half that cannot contain your word.",
  },
  exam: {
    formalDefinition:
      "Divide-and-conquer search over a monotonically ordered array maintaining invariant target ∈ arr[lo..hi].",
    properties: ["Iterative", "In-place", "Deterministic"],
    commonMistakes: [
      "Using unsorted input",
      "Off-by-one updates (lo = mid instead of mid + 1)",
      "Integer overflow in (lo + hi) / 2 in fixed-width languages",
    ],
    applications: [
      "Lookup in sorted arrays",
      "Binary search on answer space",
      "Lower/upper bound queries",
    ],
  },
  complexity: {
    best: "O(1)",
    average: "O(log n)",
    worst: "O(log n)",
    space: "O(1)",
    assumptions: "Input array is sorted in ascending order and supports O(1) random access.",
  },
  completeness: {
    value: true,
    assumptions: "Finite sorted array.",
  },
  optimality: {
    value: true,
    assumptions: "Optimal comparison count Θ(log n) in the comparison model for sorted arrays.",
  },
  pseudocode: BINARY_SEARCH_PSEUDOCODE,
};

/**
 * Pure M3 AlgorithmDefinition for Binary Search used by the homepage preview.
 */
export const binarySearchDefinition: AlgorithmDefinition<
  BinarySearchInput,
  BinarySearchState,
  number,
  AlgorithmMetadata
> = {
  id: BINARY_SEARCH_METADATA.id,
  metadata: BINARY_SEARCH_METADATA,
  pseudocode: BINARY_SEARCH_PSEUDOCODE,
  run(input) {
    const { values, target } = input;
    const builder = createTraceBuilder<
      BinarySearchInput,
      BinarySearchState,
      number
    >(BINARY_SEARCH_METADATA.id, input);

    if (values.length === 0) {
      builder.record({
        kind: "complete",
        label: "Empty input",
        state: { low: 0, mid: null, high: -1, outcome: "not_found" },
        explanation: {
          everyday: `The list is empty, so ${target} cannot be inside it.`,
          exam: `lo = 0, hi = -1 violates lo <= hi; return -1 in O(1) time.`,
        },
        pseudocodeLine: 7,
        highlights: ["failure"],
        isComplete: true,
      });
      return builder.finish(-1);
    }

    let low = 0;
    let high = values.length - 1;

    while (low <= high) {
      const mid = low + Math.floor((high - low) / 2);
      const current = values[mid];

      if (current === target) {
        builder.record({
          kind: "complete",
          label: `Found at index ${mid}`,
          state: { low, mid, high, outcome: "found" },
          explanation: {
            everyday: `Look right in the middle at index ${mid} (${current}). Exact match found!`,
            exam: `arr[${mid}] == ${target}. Loop invariant preserved; terminate and return index ${mid}.`,
          },
          pseudocodeLine: 4,
          highlights: ["path", "success"],
          isComplete: true,
        });
        return builder.finish(mid);
      }

      if (current < target) {
        builder.record({
          kind: "compare",
          label: `arr[${mid}] < ${target}`,
          state: { low, mid, high, outcome: "searching" },
          explanation: {
            everyday: `Middle value ${current} is smaller than ${target}, so discard everything on the left.`,
            exam: `arr[${mid}] (${current}) < ${target} => update lo = mid + 1 (${mid + 1}), keeping invariant target ∈ arr[lo..hi].`,
          },
          pseudocodeLine: 5,
          highlights: ["current", "visited"],
        });
        low = mid + 1;
      } else {
        builder.record({
          kind: "compare",
          label: `arr[${mid}] > ${target}`,
          state: { low, mid, high, outcome: "searching" },
          explanation: {
            everyday: `Middle value ${current} is bigger than ${target}, so discard everything on the right.`,
            exam: `arr[${mid}] (${current}) > ${target} => update hi = mid - 1 (${mid - 1}), keeping invariant target ∈ arr[lo..hi].`,
          },
          pseudocodeLine: 6,
          highlights: ["current", "visited"],
        });
        high = mid - 1;
      }
    }

    builder.record({
      kind: "complete",
      label: "Not found",
      state: { low, mid: null, high, outcome: "not_found" },
      explanation: {
        everyday: `No positions remain to check, so ${target} is not in the list.`,
        exam: `Search space exhausted (lo = ${low} > hi = ${high}); return -1 after O(log n) probes.`,
      },
      pseudocodeLine: 7,
      highlights: ["failure"],
      isComplete: true,
    });
    return builder.finish(-1);
  },
};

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
