import { isSortedAscending } from "@/lib/algorithms/dsa/presets";
import type { DsaAlgorithmMetadata } from "@/lib/algorithms/dsa/types";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

export type BinarySearchOutcome =
  | "searching"
  | "found"
  | "not_found"
  | "invalid_unsorted";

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

export const BINARY_SEARCH_PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "lo = 0, hi = len(arr) - 1" },
  { lineNumber: 2, text: "while lo <= hi:" },
  { lineNumber: 3, text: "mid = lo + (hi - lo) // 2", indent: 1 },
  { lineNumber: 4, text: "if arr[mid] == target: return mid", indent: 1 },
  { lineNumber: 5, text: "if arr[mid] < target: lo = mid + 1", indent: 1 },
  { lineNumber: 6, text: "else: hi = mid - 1", indent: 1 },
  { lineNumber: 7, text: "return -1" },
] as const;

export const BINARY_SEARCH_METADATA: DsaAlgorithmMetadata = {
  id: "binary-search",
  slug: "binary-search",
  name: "Binary Search",
  track: "dsa",
  category: "searching",
  dataStructure: "Sorted Array",
  everyday: {
    summary:
      "Cut a sorted list in half at every step instead of checking items one by one.",
    analogy:
      "Like opening a paper dictionary near the middle and discarding the half that cannot contain your word.",
  },
  exam: {
    formalDefinition:
      "Divide-and-conquer search over a monotonically ascending array maintaining loop invariant target ∈ arr[lo..hi]. Each probe eliminates half the remaining interval using overflow-safe midpoint lo + floor((hi - lo) / 2).",
    properties: [
      "Iterative (O(1) auxiliary space)",
      "Deterministic",
      "Requires ascending sorted order with O(1) random access",
      "Returns any matching index when duplicates exist (standard variant)",
    ],
    commonMistakes: [
      "Running Binary Search on an unsorted array",
      "Off-by-one boundary updates (lo = mid instead of mid + 1, causing infinite loops)",
      "Integer overflow in (lo + hi) / 2 in fixed-width integer languages",
    ],
    applications: [
      "Fast lookup in sorted tables and database indexes",
      "Binary search on monotonic answer spaces",
      "Lower/upper bound range queries",
    ],
  },
  complexity: {
    best: "O(1)",
    average: "O(log n)",
    worst: "O(log n)",
    space: "O(1)",
    assumptions:
      "Input array is sorted in ascending order and supports O(1) random access.",
  },
  completeness: {
    value: true,
    assumptions: "Finite ascending sorted array.",
  },
  optimality: {
    value: true,
    assumptions:
      "Optimal comparison count Θ(log n) in the comparison model for sorted arrays.",
  },
  pseudocode: BINARY_SEARCH_PSEUDOCODE,
  pythonTemplate: `def binary_search(arr: list[int], target: int) -> int:
    lo = 0
    hi = len(arr) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
  workedExample: {
    title: "Halving the search window",
    inputLabel: "arr = [4, 11, 18, 25, 34, 42, 57], target = 42",
    summary:
      "lo=0, hi=6 → mid=3 (25 < 42) so lo=4. lo=4, hi=6 → mid=5 (42 == 42) — found in 2 probes!",
    finalAnswer: "Index 5",
  },
  practiceQuestions: [
    {
      id: "bsearch-mid",
      prompt: "Why write `mid = lo + (hi - lo) // 2` instead of `(lo + hi) // 2`?",
      options: [
        { label: "It reduces time complexity from O(log n) to O(1)", explanation: "Both compute the exact same midpoint in O(1) time." },
        { label: "It prevents signed integer overflow in fixed-width languages", explanation: "Correct: hi - lo stays within bounds when lo and hi are both large." },
        { label: "It allows Binary Search to work on unsorted arrays", explanation: "Sorted ascending order is still mandatory." },
        { label: "It handles negative array values differently", explanation: "Indices lo and hi are non-negative positions, not array values." },
      ],
      correctIndex: 1,
    },
    {
      id: "bsearch-unsorted",
      prompt: "What happens if you run Binary Search on an unsorted array?",
      options: [
        { label: "It automatically sorts the array first", explanation: "Standard Binary Search never sorts its input." },
        { label: "It may discard the half containing the target and miss it", explanation: "Correct: without monotonic ordering, comparing arr[mid] tells you nothing safe about either half." },
        { label: "It falls back to O(n) linear scan", explanation: "It still discards half each step." },
        { label: "It always throws a syntax error", explanation: "It compiles and runs silently with wrong answers unless explicitly validated." },
      ],
      correctIndex: 1,
    },
  ],
};

/**
 * Authoritative M3 AlgorithmDefinition for Binary Search shared by both the
 * homepage preview and the M4 DSA Learning Lab.
 */
export const binarySearchDefinition: AlgorithmDefinition<
  BinarySearchInput,
  BinarySearchState,
  number,
  DsaAlgorithmMetadata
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

    if (!isSortedAscending(values)) {
      builder.record({
        kind: "error",
        label: "Unsorted array rejected",
        state: {
          low: 0,
          mid: null,
          high: values.length - 1,
          outcome: "invalid_unsorted",
        },
        explanation: {
          everyday:
            "This list is not sorted from smallest to largest yet. Binary Search needs a sorted list so it can safely throw away half at a time.",
          exam: "Precondition violated: input array is not monotonically non-decreasing. Sort the array first (e.g., Merge Sort) or use Linear Search.",
        },
        pseudocodeLine: 1,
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
