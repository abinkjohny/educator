import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";
import type {
  DsaAlgorithmMetadata,
  SortingInput,
  SortingResult,
  SortingState,
} from "@/lib/algorithms/dsa/types";

export const MERGE_SORT_PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "def merge_sort(arr, lo, hi):" },
  { lineNumber: 2, text: "if lo >= hi: return", indent: 1 },
  { lineNumber: 3, text: "mid = lo + (hi - lo) // 2", indent: 1 },
  { lineNumber: 4, text: "merge_sort(arr, lo, mid)", indent: 1 },
  { lineNumber: 5, text: "merge_sort(arr, mid + 1, hi)", indent: 1 },
  { lineNumber: 6, text: "left = arr[lo..mid]; right = arr[mid+1..hi]", indent: 1 },
  { lineNumber: 7, text: "while left and right have items:", indent: 1 },
  { lineNumber: 8, text: "write smaller head (<= favors left) to arr[k]", indent: 2 },
  { lineNumber: 9, text: "copy any remaining items from left or right", indent: 1 },
] as const;

export const MERGE_SORT_METADATA: DsaAlgorithmMetadata = {
  id: "merge-sort",
  slug: "merge-sort",
  name: "Merge Sort",
  track: "dsa",
  category: "sorting",
  dataStructure: "Array + O(n) auxiliary buffer",
  everyday: {
    summary:
      "Split the list in half over and over until every piece has one item, then zip matching halves back together in sorted order.",
    analogy:
      "Like splitting a tall stack of exam papers among friends to sort individually, then merging two already-sorted piles by always picking the smaller top paper.",
  },
  exam: {
    formalDefinition:
      "Divide-and-conquer, stable, non-adaptive comparison sort obeying recurrence T(n) = 2T(n/2) + Θ(n), yielding Θ(n log n) time across best, average, and worst cases with Θ(n) auxiliary space.",
    properties: [
      "Stable (<= picks the left half on ties)",
      "Guaranteed O(n log n) in best, average, and worst cases",
      "Not in-place on arrays (O(n) auxiliary memory)",
      "Predictable performance; great for linked lists and external sorting",
    ],
    commonMistakes: [
      "Claiming Merge Sort is O(1) space on standard arrays (it needs O(n) auxiliary buffer)",
      "Using strict < instead of <= when merging equal elements, breaking stability",
      "Forgetting to copy leftover tail elements after one half finishes",
    ],
    applications: [
      "External disk sorting of huge files",
      "Stable sorting in Java/Python hybrids (Timsort merges runs)",
      "Counting inversions in O(n log n) time",
    ],
  },
  complexity: {
    best: "O(n log n)",
    average: "O(n log n)",
    worst: "O(n log n)",
    space: "O(n)",
    assumptions:
      "Standard top-down array implementation uses O(n) auxiliary buffer plus O(log n) recursion stack.",
  },
  optimality: {
    value: true,
    assumptions:
      "Asymptotically optimal Θ(n log n) worst-case time in the comparison sorting model.",
  },
  pseudocode: MERGE_SORT_PSEUDOCODE,
  pythonTemplate: `def merge_sort(arr: list[int]) -> list[int]:
    if len(arr) <= 1:
        return arr.copy()
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    merged: list[int] = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged`,
  workedExample: {
    title: "Divide and merge",
    inputLabel: "[38, 27, 43, 10]",
    summary:
      "Split into [38, 27] and [43, 10], then singletons. Merge [38] + [27] → [27, 38] and [43] + [10] → [10, 43]. Finally merge [27, 38] + [10, 43] → [10, 27, 38, 43].",
    finalAnswer: "[10, 27, 38, 43]",
  },
  practiceQuestions: [
    {
      id: "msort-space",
      prompt: "What is the auxiliary space complexity of standard array-based Merge Sort?",
      options: [
        { label: "O(1)", explanation: "Standard array merging requires a temporary buffer proportional to n." },
        { label: "O(log n)", explanation: "O(log n) covers only the recursion stack, not the temporary merge arrays." },
        { label: "O(n)", explanation: "Correct: merging halves allocates O(n) temporary storage (plus O(log n) stack, dominated by O(n))." },
        { label: "O(n log n)", explanation: "Temporary buffers are freed/reused rather than kept across every recursion level simultaneously." },
      ],
      correctIndex: 2,
    },
    {
      id: "msort-stability",
      prompt: "When merging `left` and `right`, which comparison preserves stability?",
      options: [
        { label: "left[i] <= right[j]", explanation: "Correct: choosing left on equality keeps elements that appeared earlier in front." },
        { label: "left[i] < right[j]", explanation: "On equality this pulls from the right half first, reversing equal items' relative order." },
        { label: "left[i] >= right[j]", explanation: "That merges in descending order." },
        { label: "Comparing only array lengths", explanation: "Merging must compare element values to maintain sorted order." },
      ],
      correctIndex: 0,
    },
  ],
};

function allIndices(n: number): number[] {
  return Array.from({ length: n }, (_, index) => index);
}

export const mergeSortDefinition: AlgorithmDefinition<
  SortingInput,
  SortingState,
  SortingResult,
  DsaAlgorithmMetadata
> = {
  id: MERGE_SORT_METADATA.id,
  metadata: MERGE_SORT_METADATA,
  pseudocode: MERGE_SORT_PSEUDOCODE,
  run(input) {
    const arr = [...input.values];
    const n = arr.length;
    const builder = createTraceBuilder<SortingInput, SortingState, SortingResult>(
      MERGE_SORT_METADATA.id,
      input,
    );
    let comparisons = 0;
    let writes = 0;

    if (n <= 1) {
      builder.record({
        kind: "complete",
        label: n === 0 ? "Empty array" : "Single element",
        state: {
          array: [...arr],
          activeIndices: [],
          swappedIndices: [],
          sortedIndices: n === 1 ? [0] : [],
          metrics: { comparisons, writes },
        },
        explanation: {
          everyday:
            n === 0
              ? "There are no items to split or merge."
              : `A single value (${arr[0]}) is already sorted.`,
          exam: `Base case lo >= hi satisfied immediately for n = ${n}.`,
        },
        pseudocodeLine: 2,
        highlights: ["success"],
        isComplete: true,
      });
      return builder.finish({ sorted: [...arr], metrics: { comparisons, writes } });
    }

    builder.record({
      kind: "init",
      label: "Initial array",
      state: {
        array: [...arr],
        activeIndices: [],
        swappedIndices: [],
        sortedIndices: [],
        frontierRange: [0, n - 1],
        metrics: { comparisons, writes },
      },
      explanation: {
        everyday: "Start with the full list. We will split it in half recursively, then merge sorted pieces.",
        exam: `Call merge_sort(arr, 0, ${n - 1}); T(n) = 2T(n/2) + Θ(n).`,
      },
      pseudocodeLine: 1,
      highlights: ["frontier"],
    });

    function merge(lo: number, mid: number, hi: number) {
      const left = arr.slice(lo, mid + 1);
      const right = arr.slice(mid + 1, hi + 1);
      const isFinalMerge = lo === 0 && hi === n - 1;

      builder.record({
        kind: "assign",
        label: `Prepare merge [${lo}..${mid}] + [${mid + 1}..${hi}]`,
        state: {
          array: [...arr],
          activeIndices: [],
          swappedIndices: [],
          sortedIndices: [],
          frontierRange: [lo, hi],
          metrics: { comparisons, writes },
        },
        explanation: {
          everyday: `Zip together the sorted left slice [${left.join(", ")}] and right slice [${right.join(", ")}].`,
          exam: `Copy left=arr[${lo}..${mid}] (len=${left.length}) and right=arr[${mid + 1}..${hi}] (len=${right.length}).`,
        },
        pseudocodeLine: 6,
        highlights: ["frontier"],
      });

      let i = 0;
      let j = 0;
      let k = lo;

      while (i < left.length && j < right.length) {
        comparisons += 1;
        const takeLeft = left[i] <= right[j];
        builder.record({
          kind: "compare",
          label: `Compare ${left[i]} and ${right[j]}`,
          state: {
            array: [...arr],
            activeIndices: [lo + i, mid + 1 + j],
            swappedIndices: [],
            sortedIndices: [],
            frontierRange: [lo, hi],
            metrics: { comparisons, writes },
          },
          explanation: {
            everyday: takeLeft
              ? `${left[i]} <= ${right[j]}, so pick ${left[i]} from the left half next.`
              : `${right[j]} < ${left[i]}, so pick ${right[j]} from the right half next.`,
            exam: `Compare left[${i}] (${left[i]}) <= right[${j}] (${right[j]}): ${String(takeLeft)} (<= preserves stability).`,
          },
          pseudocodeLine: 7,
          highlights: ["current", "frontier"],
        });

        const chosen = takeLeft ? left[i] : right[j];
        if (takeLeft) {
          i += 1;
        } else {
          j += 1;
        }
        arr[k] = chosen;
        writes += 1;

        builder.record({
          kind: "update",
          label: `Write ${chosen} to index ${k}`,
          state: {
            array: [...arr],
            activeIndices: [],
            swappedIndices: [k],
            sortedIndices: isFinalMerge ? Array.from({ length: k + 1 }, (_, idx) => idx) : [],
            frontierRange: [lo, hi],
            metrics: { comparisons, writes },
          },
          explanation: {
            everyday: `Place ${chosen} into slot ${k} of the merged slice.`,
            exam: `arr[${k}] = ${chosen} (writes=${writes}).`,
          },
          pseudocodeLine: 8,
          highlights: [isFinalMerge ? "visited" : "frontier"],
        });
        k += 1;
      }

      while (i < left.length) {
        arr[k] = left[i];
        writes += 1;
        builder.record({
          kind: "update",
          label: `Copy leftover ${left[i]} to index ${k}`,
          state: {
            array: [...arr],
            activeIndices: [],
            swappedIndices: [k],
            sortedIndices: isFinalMerge ? Array.from({ length: k + 1 }, (_, idx) => idx) : [],
            frontierRange: [lo, hi],
            metrics: { comparisons, writes },
          },
          explanation: {
            everyday: `Right half is empty, so copy remaining left value ${left[i]} to slot ${k}.`,
            exam: `Drain left[${i}] (${left[i]}) -> arr[${k}].`,
          },
          pseudocodeLine: 9,
          highlights: [isFinalMerge ? "visited" : "frontier"],
        });
        i += 1;
        k += 1;
      }

      while (j < right.length) {
        arr[k] = right[j];
        writes += 1;
        builder.record({
          kind: "update",
          label: `Copy leftover ${right[j]} to index ${k}`,
          state: {
            array: [...arr],
            activeIndices: [],
            swappedIndices: [k],
            sortedIndices: isFinalMerge ? Array.from({ length: k + 1 }, (_, idx) => idx) : [],
            frontierRange: [lo, hi],
            metrics: { comparisons, writes },
          },
          explanation: {
            everyday: `Left half is empty, so copy remaining right value ${right[j]} to slot ${k}.`,
            exam: `Drain right[${j}] (${right[j]}) -> arr[${k}].`,
          },
          pseudocodeLine: 9,
          highlights: [isFinalMerge ? "visited" : "frontier"],
        });
        j += 1;
        k += 1;
      }
    }

    function sort(lo: number, hi: number) {
      if (lo >= hi) {
        return;
      }
      const mid = lo + Math.floor((hi - lo) / 2);
      builder.record({
        kind: "enqueue",
        label: `Split [${lo}..${hi}] at mid=${mid}`,
        state: {
          array: [...arr],
          activeIndices: [mid],
          swappedIndices: [],
          sortedIndices: [],
          frontierRange: [lo, hi],
          metrics: { comparisons, writes },
        },
        explanation: {
          everyday: `Split slice [${lo}..${hi}] into left half [${lo}..${mid}] and right half [${mid + 1}..${hi}].`,
          exam: `Divide [${lo}..${hi}] at mid=${mid}; recurse on [${lo}..${mid}] and [${mid + 1}..${hi}].`,
        },
        pseudocodeLine: 3,
        highlights: ["frontier"],
      });

      sort(lo, mid);
      sort(mid + 1, hi);
      merge(lo, mid, hi);
    }

    sort(0, n - 1);

    builder.record({
      kind: "complete",
      label: "Sorted",
      state: {
        array: [...arr],
        activeIndices: [],
        swappedIndices: [],
        sortedIndices: allIndices(n),
        metrics: { comparisons, writes },
      },
      explanation: {
        everyday: "All halves have been merged back into one completely sorted list.",
        exam: `Merge Sort completed in O(n log n): comparisons=${comparisons}, writes=${writes}.`,
      },
      pseudocodeLine: 1,
      highlights: ["path", "success"],
      isComplete: true,
    });

    return builder.finish({ sorted: [...arr], metrics: { comparisons, writes } });
  },
};
