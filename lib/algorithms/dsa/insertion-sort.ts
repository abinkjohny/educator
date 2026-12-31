import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";
import type {
  DsaAlgorithmMetadata,
  SortingInput,
  SortingResult,
  SortingState,
} from "@/lib/algorithms/dsa/types";

export const INSERTION_SORT_PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "for i = 1 to len(arr) - 1:" },
  { lineNumber: 2, text: "key = arr[i]; j = i - 1", indent: 1 },
  { lineNumber: 3, text: "while j >= 0 and arr[j] > key:", indent: 1 },
  { lineNumber: 4, text: "arr[j + 1] = arr[j]; j -= 1", indent: 2 },
  { lineNumber: 5, text: "arr[j + 1] = key", indent: 1 },
] as const;

export const INSERTION_SORT_METADATA: DsaAlgorithmMetadata = {
  id: "insertion-sort",
  slug: "insertion-sort",
  name: "Insertion Sort",
  track: "dsa",
  category: "sorting",
  dataStructure: "Array (in-place)",
  everyday: {
    summary:
      "Grow a sorted section on the left one item at a time by sliding each new value backward until it lands in the exact spot where it belongs.",
    analogy:
      "Just like sorting playing cards in your hand: pick up the next card and slide larger cards slightly right to make room.",
  },
  exam: {
    formalDefinition:
      "Incremental, stable, adaptive, in-place comparison sort maintaining the loop invariant that arr[0..i-1] is sorted at the start of iteration i.",
    properties: [
      "Stable (strict > stops at equal values)",
      "In-place (O(1) auxiliary space)",
      "Adaptive (O(n) on already sorted input, O(n + inversions))",
      "Online (can sort items as they arrive)",
    ],
    commonMistakes: [
      "Overwriting arr[i] before saving it into key",
      "Checking arr[j] > key before j >= 0 (out-of-bounds read)",
      "Placing key at arr[j] instead of arr[j + 1] after the while loop exits",
    ],
    applications: [
      "Small sub-arrays inside hybrid sorts like Timsort and Introsort",
      "Nearly sorted real-time data streams",
    ],
  },
  complexity: {
    best: "O(n)",
    average: "O(n²)",
    worst: "O(n²)",
    space: "O(1)",
    assumptions: "Best case O(n) occurs when input is already sorted (zero shifts).",
  },
  optimality: {
    value: false,
    assumptions: "Optimal for small / O(n)-inversion inputs, but Θ(n²) in worst-case comparison model.",
  },
  pseudocode: INSERTION_SORT_PSEUDOCODE,
  pythonTemplate: `def insertion_sort(arr: list[int]) -> list[int]:
    a = arr.copy()
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
    return a`,
  workedExample: {
    title: "Growing the sorted prefix",
    inputLabel: "[7, 3, 5, 2]",
    summary:
      "i=1: insert 3 before 7 → [3, 7, 5, 2]. i=2: insert 5 between 3 and 7 → [3, 5, 7, 2]. i=3: insert 2 at front → [2, 3, 5, 7].",
    finalAnswer: "[2, 3, 5, 7]",
  },
  practiceQuestions: [
    {
      id: "isort-why-fast",
      prompt: "Why do production algorithms like Timsort switch to Insertion Sort for tiny runs?",
      options: [
        { label: "It is O(n log n) in the worst case", explanation: "Insertion Sort is O(n²) in the worst case." },
        { label: "Low constant overhead and O(n) adaptivity on nearly sorted data", explanation: "Correct: shifting elements in small contiguous slices is cache-friendly with minimal overhead." },
        { label: "It uses O(n) scratch memory to avoid branches", explanation: "Insertion Sort is O(1) in-place." },
        { label: "It always runs in O(1) time", explanation: "It must inspect each element at least once." },
      ],
      correctIndex: 1,
    },
    {
      id: "isort-position",
      prompt: "When the inner while loop `while j >= 0 and arr[j] > key` ends, where is `key` written?",
      options: [
        { label: "arr[j]", explanation: "At exit either j = -1 or arr[j] <= key, so arr[j] is out of bounds or belongs before key." },
        { label: "arr[j + 1]", explanation: "Correct: shifting left a gap right at index j + 1." },
        { label: "arr[0]", explanation: "Only true if key is smaller than every earlier element (when j == -1)." },
        { label: "arr[i - 1]", explanation: "That ignores how many elements were shifted right." },
      ],
      correctIndex: 1,
    },
  ],
};

function prefixIndices(endExclusive: number): number[] {
  const out: number[] = [];
  for (let k = 0; k < endExclusive; k += 1) {
    out.push(k);
  }
  return out;
}

export const insertionSortDefinition: AlgorithmDefinition<
  SortingInput,
  SortingState,
  SortingResult,
  DsaAlgorithmMetadata
> = {
  id: INSERTION_SORT_METADATA.id,
  metadata: INSERTION_SORT_METADATA,
  pseudocode: INSERTION_SORT_PSEUDOCODE,
  run(input) {
    const arr = [...input.values];
    const n = arr.length;
    const builder = createTraceBuilder<SortingInput, SortingState, SortingResult>(
      INSERTION_SORT_METADATA.id,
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
          held: [],
          metrics: { comparisons, writes },
        },
        explanation: {
          everyday:
            n === 0
              ? "There are no items to sort."
              : `A single item (${arr[0]}) is already a sorted hand.`,
          exam: `n = ${n} <= 1 satisfies sortedness trivially.`,
        },
        pseudocodeLine: 1,
        highlights: ["success"],
        isComplete: true,
      });
      return builder.finish({ sorted: [...arr], metrics: { comparisons, writes } });
    }

    builder.record({
      kind: "init",
      label: "Start with first card sorted",
      state: {
        array: [...arr],
        activeIndices: [],
        swappedIndices: [],
        sortedIndices: [0],
        held: [],
        metrics: { comparisons, writes },
      },
      explanation: {
        everyday: `Treat the first value (${arr[0]}) as a sorted section of size 1.`,
        exam: `Base invariant: arr[0..0] is trivially sorted.`,
      },
      pseudocodeLine: 1,
      highlights: ["visited"],
    });

    for (let i = 1; i < n; i += 1) {
      const key = arr[i];
      let j = i - 1;

      /** The key is held outside the array, so its slot is free. A shift moves the free slot left. */
      const holdKey = (freeSlot: number, comparing = false) => ({
        sortedIndices: prefixIndices(i + 1).filter((index) => index !== freeSlot),
        held: [{ name: "Key", values: [key], startIndex: freeSlot, used: 0, comparing } as const],
        staleIndices: [freeSlot],
      });

      builder.record({
        kind: "assign",
        label: `Pick key = ${key}`,
        state: {
          array: [...arr],
          activeIndices: [i],
          swappedIndices: [],
          ...holdKey(i),
          metrics: { comparisons, writes },
        },
        explanation: {
          everyday: `Pick up ${key} and find where it fits inside the sorted section on the left.`,
          exam: `i=${i}: save key = arr[${i}] (${key}), initialize j = ${j}. Invariant: arr[0..${i - 1}] is sorted.`,
        },
        pseudocodeLine: 2,
        highlights: ["current"],
      });

      while (j >= 0) {
        comparisons += 1;
        const greater = arr[j] > key;
        builder.record({
          kind: "compare",
          label: `Compare ${arr[j]} > ${key}?`,
          state: {
            array: [...arr],
            activeIndices: [j],
            swappedIndices: [],
            ...holdKey(j + 1, true),
            metrics: { comparisons, writes },
          },
          explanation: {
            everyday: greater
              ? `${arr[j]} is bigger than ${key}, so slide ${arr[j]} one spot to the right.`
              : `${arr[j]} is <= ${key}, so ${key} goes immediately after ${arr[j]}.`,
            exam: `Compare arr[${j}] (${arr[j]}) > key (${key}): ${String(greater)}.`,
          },
          pseudocodeLine: 3,
          highlights: ["current", "frontier"],
        });

        if (!greater) {
          break;
        }
        arr[j + 1] = arr[j];
        writes += 1;
        builder.record({
          kind: "update",
          label: `Shift ${arr[j]} to index ${j + 1}`,
          state: {
            array: [...arr],
            activeIndices: [],
            swappedIndices: [j + 1],
            ...holdKey(j),
            metrics: { comparisons, writes },
          },
          explanation: {
            everyday: `Shifted ${arr[j]} right to open up room for ${key}.`,
            exam: `arr[${j + 1}] = arr[${j}]; j decremented to ${j - 1}.`,
          },
          pseudocodeLine: 4,
          highlights: ["frontier"],
        });
        j -= 1;
      }

      arr[j + 1] = key;
      writes += 1;
      builder.record({
        kind: "update",
        label: `Insert ${key} at index ${j + 1}`,
        state: {
          array: [...arr],
          activeIndices: [],
          swappedIndices: [j + 1],
          sortedIndices: prefixIndices(i + 1),
          held: [{ name: "Key", values: [key], startIndex: j + 1, used: 1, comparing: false }],
          metrics: { comparisons, writes },
        },
        explanation: {
          everyday: `Placed ${key} into its sorted spot at index ${j + 1}.`,
          exam: `arr[${j + 1}] = ${key}. Invariant extended: arr[0..${i}] is now sorted.`,
        },
        pseudocodeLine: 5,
        highlights: ["visited"],
      });
    }

    builder.record({
      kind: "complete",
      label: "Sorted",
      state: {
        array: [...arr],
        activeIndices: [],
        swappedIndices: [],
        sortedIndices: prefixIndices(n),
        held: [],
        metrics: { comparisons, writes },
      },
      explanation: {
        everyday: "Every item has been inserted into its sorted place.",
        exam: `Insertion Sort completed: comparisons=${comparisons}, writes=${writes}.`,
      },
      pseudocodeLine: 1,
      highlights: ["path", "success"],
      isComplete: true,
    });
    return builder.finish({ sorted: [...arr], metrics: { comparisons, writes } });
  },
};
