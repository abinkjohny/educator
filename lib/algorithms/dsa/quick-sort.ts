import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";
import type {
  DsaAlgorithmMetadata,
  SortingInput,
  SortingResult,
  SortingState,
} from "@/lib/algorithms/dsa/types";

export const QUICK_SORT_PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "def quick_sort(arr, lo, hi):" },
  { lineNumber: 2, text: "if lo >= hi: return", indent: 1 },
  { lineNumber: 3, text: "pivot = arr[hi]; i = lo - 1  # Lomuto", indent: 1 },
  { lineNumber: 4, text: "for j = lo to hi - 1:", indent: 1 },
  { lineNumber: 5, text: "if arr[j] <= pivot:", indent: 2 },
  { lineNumber: 6, text: "i += 1; swap(arr[i], arr[j])", indent: 3 },
  { lineNumber: 7, text: "swap(arr[i + 1], arr[hi]); p = i + 1", indent: 1 },
  { lineNumber: 8, text: "quick_sort(arr, lo, p - 1)", indent: 1 },
  { lineNumber: 9, text: "quick_sort(arr, p + 1, hi)", indent: 1 },
] as const;

export const QUICK_SORT_METADATA: DsaAlgorithmMetadata = {
  id: "quick-sort",
  slug: "quick-sort",
  name: "Quick Sort",
  track: "dsa",
  category: "sorting",
  dataStructure: "Array (in-place, Lomuto partition)",
  everyday: {
    summary:
      "Pick one item as a pivot, move smaller-or-equal values to its left and larger values to its right, then repeat on both sides until everything is sorted.",
    analogy:
      "Like picking a student of average height as a divider: shorter students stand on the left, taller students on the right, then each group repeats the trick.",
  },
  exam: {
    formalDefinition:
      "In-place, unstable divide-and-conquer comparison sort using Lomuto partitioning with last-element pivot arr[hi]. Balances around O(n log n) on average, degrading to O(n²) when pivots split unevenly (e.g., already sorted input).",
    properties: [
      "Unstable (partition swaps can reorder equal values)",
      "In-place array writes (O(log n) avg / O(n) worst recursion stack)",
      "Lomuto scheme chooses last element arr[hi] as pivot",
      "Cache-friendly inner loop with low constant factor",
    ],
    commonMistakes: [
      "Assuming Quick Sort is always O(n log n) (last-element pivot degrades to O(n²) on sorted/reverse inputs)",
      "Saying Quick Sort is O(1) total space while ignoring recursion stack depth",
      "Recursing on [lo..p] instead of [lo..p-1], causing infinite recursion",
    ],
    applications: [
      "General-purpose in-memory sorting (often paired with fallback to Heapsort in Introsort)",
      "Quickselect algorithm for finding kth smallest element in O(n) average time",
    ],
  },
  complexity: {
    best: "O(n log n)",
    average: "O(n log n)",
    worst: "O(n²)",
    space: "O(log n)",
    assumptions:
      "Uses Lomuto partition with last-element pivot arr[hi]. Worst-case time is O(n²) and worst-case call-stack space is O(n) on already sorted or reverse-sorted inputs.",
  },
  optimality: {
    value: false,
    assumptions:
      "Optimal O(n log n) in expectation with randomized pivots, but not worst-case optimal with deterministic last-element Lomuto pivot.",
  },
  pseudocode: QUICK_SORT_PSEUDOCODE,
  pythonTemplate: `def quick_sort(arr: list[int]) -> list[int]:
    a = arr.copy()

    def partition(lo: int, hi: int) -> int:
        pivot = a[hi]  # Lomuto last-element pivot
        i = lo - 1
        for j in range(lo, hi):
            if a[j] <= pivot:
                i += 1
                a[i], a[j] = a[j], a[i]
        a[i + 1], a[hi] = a[hi], a[i + 1]
        return i + 1

    def sort(lo: int, hi: int) -> None:
        if lo >= hi:
            return
        p = partition(lo, hi)
        sort(lo, p - 1)
        sort(p + 1, hi)

    sort(0, len(a) - 1)
    return a`,
  workedExample: {
    title: "Lomuto partition (last-element pivot)",
    inputLabel: "[10, 7, 8, 9, 1, 5]",
    summary:
      "Pivot=5: elements <= 5 move left → [1, 5, 8, 9, 10, 7] (pivot settles at index 1). Recurse on left [1] (done) and right [8, 9, 10, 7] (pivot=7 → [7, 9, 10, 8], etc.).",
    finalAnswer: "[1, 5, 7, 8, 9, 10]",
  },
  practiceQuestions: [
    {
      id: "qsort-worst",
      prompt:
        "When does deterministic Lomuto Quick Sort (last-element pivot) hit its O(n²) worst case?",
      options: [
        { label: "When the pivot is always the median", explanation: "Median pivots produce balanced splits and O(n log n) best-case time." },
        { label: "When the array is already sorted or reverse-sorted", explanation: "Correct: picking arr[hi] peels off only 1 element per call, giving T(n) = T(n-1) + Θ(n) = Θ(n²)." },
        { label: "When n is a power of 2", explanation: "Power-of-2 sizes do not cause unbalanced partitions by themselves." },
        { label: "Never; Quick Sort is always O(n log n)", explanation: "Worst-case deterministic Quick Sort is O(n²)." },
      ],
      correctIndex: 1,
    },
    {
      id: "qsort-pivot",
      prompt: "Right after Lomuto partition returns pivot index `p`, which statement is guaranteed?",
      options: [
        { label: "arr[lo..p-1] and arr[p+1..hi] are completely sorted", explanation: "They are partitioned around pivot, not yet internally sorted." },
        { label: "arr[p] is in its final sorted position forever", explanation: "Correct: every element left of p is <= arr[p] and every element right of p is > arr[p]." },
        { label: "Equal elements stayed in their original order", explanation: "Lomuto swaps break stability." },
        { label: "The pivot always equals the array median", explanation: "The pivot is simply arr[hi] of that slice." },
      ],
      correctIndex: 1,
    },
  ],
};

function toSortedArray(set: ReadonlySet<number>): number[] {
  return Array.from(set).sort((a, b) => a - b);
}

export const quickSortDefinition: AlgorithmDefinition<
  SortingInput,
  SortingState,
  SortingResult,
  DsaAlgorithmMetadata
> = {
  id: QUICK_SORT_METADATA.id,
  metadata: QUICK_SORT_METADATA,
  pseudocode: QUICK_SORT_PSEUDOCODE,
  run(input) {
    const arr = [...input.values];
    const n = arr.length;
    const confirmed = new Set<number>();
    const builder = createTraceBuilder<SortingInput, SortingState, SortingResult>(
      QUICK_SORT_METADATA.id,
      input,
    );
    let comparisons = 0;
    let writes = 0;

    if (n <= 1) {
      if (n === 1) {
        confirmed.add(0);
      }
      builder.record({
        kind: "complete",
        label: n === 0 ? "Empty array" : "Single element",
        state: {
          array: [...arr],
          activeIndices: [],
          swappedIndices: [],
          sortedIndices: toSortedArray(confirmed),
          metrics: { comparisons, writes },
        },
        explanation: {
          everyday:
            n === 0
              ? "There are no values to partition."
              : `A single value (${arr[0]}) is already in its final spot.`,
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
        everyday: "Start with the full list and partition around the rightmost element (Lomuto pivot).",
        exam: `Call quick_sort(arr, 0, ${n - 1}) using Lomuto last-element pivot.`,
      },
      pseudocodeLine: 1,
      highlights: ["frontier"],
    });

    function partition(lo: number, hi: number): number {
      const pivot = arr[hi];
      let i = lo - 1;

      builder.record({
        kind: "assign",
        label: `Choose pivot = ${pivot} (index ${hi})`,
        state: {
          array: [...arr],
          activeIndices: [hi],
          swappedIndices: [],
          sortedIndices: toSortedArray(confirmed),
          frontierRange: [lo, hi],
          pivotIndex: hi,
          metrics: { comparisons, writes },
        },
        explanation: {
          everyday: `Pick ${pivot} at the end of range [${lo}..${hi}] as our pivot divider.`,
          exam: `Lomuto partition [${lo}..${hi}]: pivot = arr[${hi}] (${pivot}), i = ${i}.`,
        },
        pseudocodeLine: 3,
        highlights: ["start", "frontier"],
      });

      for (let j = lo; j < hi; j += 1) {
        comparisons += 1;
        const moveLeft = arr[j] <= pivot;

        builder.record({
          kind: "compare",
          label: `Compare ${arr[j]} <= ${pivot}?`,
          state: {
            array: [...arr],
            activeIndices: [j],
            swappedIndices: [],
            sortedIndices: toSortedArray(confirmed),
            frontierRange: [lo, hi],
            pivotIndex: hi,
            metrics: { comparisons, writes },
          },
          explanation: {
            everyday: moveLeft
              ? `${arr[j]} is <= pivot ${pivot}, so move it into the left group.`
              : `${arr[j]} is > pivot ${pivot}, so leave it in the right group.`,
            exam: `j=${j}: arr[${j}] (${arr[j]}) <= pivot (${pivot}) is ${String(moveLeft)}.`,
          },
          pseudocodeLine: 5,
          highlights: ["current", "frontier"],
        });

        if (moveLeft) {
          i += 1;
          if (i !== j) {
            const temp = arr[i];
            arr[i] = arr[j];
            arr[j] = temp;
            writes += 2;
            builder.record({
              kind: "swap",
              label: `Swap indices ${i} and ${j}`,
              state: {
                array: [...arr],
                activeIndices: [],
                swappedIndices: [i, j],
                sortedIndices: toSortedArray(confirmed),
                frontierRange: [lo, hi],
                pivotIndex: hi,
                metrics: { comparisons, writes },
              },
              explanation: {
                everyday: `Swapped ${arr[j]} and ${arr[i]} so values <= ${pivot} stay grouped on the left.`,
                exam: `i=${i}; swap(arr[${i}], arr[${j}]) maintains arr[${lo}..${i}] <= pivot.`,
              },
              pseudocodeLine: 6,
              highlights: ["conflict"],
            });
          }
        }
      }

      const pivotPos = i + 1;
      if (pivotPos !== hi) {
        const temp = arr[pivotPos];
        arr[pivotPos] = arr[hi];
        arr[hi] = temp;
        writes += 2;
      }
      confirmed.add(pivotPos);

      builder.record({
        kind: "swap",
        label: `Place pivot ${pivot} at final index ${pivotPos}`,
        state: {
          array: [...arr],
          activeIndices: [],
          swappedIndices: pivotPos !== hi ? [pivotPos, hi] : [pivotPos],
          sortedIndices: toSortedArray(confirmed),
          frontierRange: [lo, hi],
          pivotIndex: pivotPos,
          metrics: { comparisons, writes },
        },
        explanation: {
          everyday: `Pivot ${pivot} lands at index ${pivotPos} — everything left is <= ${pivot} and everything right is > ${pivot}.`,
          exam: `swap(arr[${pivotPos}], arr[${hi}]); pivot index p=${pivotPos} is now in its final position.`,
        },
        pseudocodeLine: 7,
        highlights: ["visited"],
      });

      return pivotPos;
    }

    function sort(lo: number, hi: number) {
      if (lo > hi) {
        return;
      }
      if (lo === hi) {
        confirmed.add(lo);
        return;
      }
      const p = partition(lo, hi);
      sort(lo, p - 1);
      sort(p + 1, hi);
    }

    sort(0, n - 1);

    builder.record({
      kind: "complete",
      label: "Sorted",
      state: {
        array: [...arr],
        activeIndices: [],
        swappedIndices: [],
        sortedIndices: toSortedArray(confirmed),
        metrics: { comparisons, writes },
      },
      explanation: {
        everyday: "Every pivot and sub-slice is locked in ascending order.",
        exam: `Quick Sort (Lomuto) completed: comparisons=${comparisons}, writes=${writes}.`,
      },
      pseudocodeLine: 1,
      highlights: ["path", "success"],
      isComplete: true,
    });

    return builder.finish({ sorted: [...arr], metrics: { comparisons, writes } });
  },
};
