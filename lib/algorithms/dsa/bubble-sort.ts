import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";
import type {
  DsaAlgorithmMetadata,
  SortingInput,
  SortingResult,
  SortingState,
} from "@/lib/algorithms/dsa/types";

export const BUBBLE_SORT_PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "n = len(arr)" },
  { lineNumber: 2, text: "for i = 0 to n - 2:" },
  { lineNumber: 3, text: "swapped = False", indent: 1 },
  { lineNumber: 4, text: "for j = 0 to n - i - 2:", indent: 1 },
  { lineNumber: 5, text: "if arr[j] > arr[j + 1]:", indent: 2 },
  { lineNumber: 6, text: "swap(arr[j], arr[j + 1]); swapped = True", indent: 3 },
  { lineNumber: 7, text: "if not swapped: break", indent: 1 },
] as const;

export const BUBBLE_SORT_METADATA: DsaAlgorithmMetadata = {
  id: "bubble-sort",
  slug: "bubble-sort",
  name: "Bubble Sort",
  track: "dsa",
  category: "sorting",
  dataStructure: "Array (in-place)",
  everyday: {
    summary:
      "Repeatedly walk down the line comparing neighbours and swapping them when the left item is bigger than the right — the largest value bubbles to the end on every pass.",
    analogy:
      "Like heavy air bubbles rising to the top of water: each pass pushes the largest remaining number all the way to the right end.",
  },
  exam: {
    formalDefinition:
      "Comparison-based, stable, in-place sorting algorithm that performs adjacent swaps across shrinking unsorted prefixes. With an early-exit swapped flag, it terminates in one pass when input is already sorted.",
    properties: [
      "Stable (strict > preserves equal-element order)",
      "In-place (O(1) auxiliary space)",
      "Adaptive with early-exit flag (O(n) best case)",
      "Comparison-based",
    ],
    commonMistakes: [
      "Forgetting the early-exit swapped flag and claiming best case is always O(n²)",
      "Swapping on >= instead of >, which breaks stability",
      "Running the inner loop all the way to n - 2 instead of n - i - 2",
    ],
    applications: [
      "Teaching loop invariants and stability",
      "Quickly verifying tiny or nearly sorted lists in educational demos",
    ],
  },
  complexity: {
    best: "O(n)",
    average: "O(n²)",
    worst: "O(n²)",
    space: "O(1)",
    assumptions:
      "Best case O(n) requires the early-exit swapped flag; naive Bubble Sort without it is always Θ(n²).",
  },
  optimality: {
    value: false,
    assumptions: "Optimal comparison sorting requires O(n log n) worst-case time; Bubble Sort takes O(n²).",
  },
  pseudocode: BUBBLE_SORT_PSEUDOCODE,
  pythonTemplate: `def bubble_sort(arr: list[int]) -> list[int]:
    a = arr.copy()
    n = len(a)
    for i in range(n - 1):
        swapped = False
        for j in range(n - i - 1):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break
    return a`,
  workedExample: {
    title: "Pass-by-pass Bubble Sort",
    inputLabel: "[5, 1, 4, 2]",
    summary:
      "Pass 1 pushes 5 to index 3 ([1, 4, 2, 5]). Pass 2 pushes 4 to index 2 ([1, 2, 4, 5]). Pass 3 makes 0 swaps and exits early.",
    finalAnswer: "[1, 2, 4, 5]",
  },
  practiceQuestions: [
    {
      id: "bsort-best",
      prompt:
        "What is the best-case time complexity of Bubble Sort WITH the early-exit swapped flag on an already sorted array of size n?",
      options: [
        { label: "O(1)", explanation: "It still must scan adjacent pairs once to prove no inversions exist." },
        { label: "O(n)", explanation: "Correct: one pass checks n - 1 adjacent pairs, sees zero swaps, and breaks immediately." },
        { label: "O(n log n)", explanation: "Bubble Sort never splits the array logarithmically." },
        { label: "O(n²)", explanation: "That applies to naive Bubble Sort without the early-exit flag or worst-case reverse input." },
      ],
      correctIndex: 1,
    },
    {
      id: "bsort-stable",
      prompt: "Which change would break Bubble Sort's stability?",
      options: [
        { label: "Using >= instead of > when swapping", explanation: "Correct: swapping equal elements flips their original relative order." },
        { label: "Tracking a swapped boolean flag", explanation: "Early exit stops only when no swaps occur, leaving equal elements untouched." },
        { label: "Shrinking the inner loop by i", explanation: "Elements from n - i onward are already in final position." },
        { label: "Copying the input first", explanation: "Copying does not affect swap ordering." },
      ],
      correctIndex: 0,
    },
  ],
};

function sortedIndicesFrom(n: number, start: number): number[] {
  const out: number[] = [];
  for (let k = start; k < n; k += 1) {
    out.push(k);
  }
  return out;
}

export const bubbleSortDefinition: AlgorithmDefinition<
  SortingInput,
  SortingState,
  SortingResult,
  DsaAlgorithmMetadata
> = {
  id: BUBBLE_SORT_METADATA.id,
  metadata: BUBBLE_SORT_METADATA,
  pseudocode: BUBBLE_SORT_PSEUDOCODE,
  run(input) {
    const arr = [...input.values];
    const n = arr.length;
    const builder = createTraceBuilder<SortingInput, SortingState, SortingResult>(
      BUBBLE_SORT_METADATA.id,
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
              ? "There are no numbers to sort, so we are done right away."
              : `A single number (${arr[0]}) is already sorted.`,
          exam: `n = ${n} <= 1 satisfies sortedness trivially with 0 comparisons and 0 swaps.`,
        },
        pseudocodeLine: 1,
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
        metrics: { comparisons, writes },
      },
      explanation: {
        everyday: "Start with the unsorted list. Each pass will bubble the biggest remaining number to the right.",
        exam: `Initialize Bubble Sort over n = ${n} elements with early-exit swapped flag.`,
      },
      pseudocodeLine: 1,
      highlights: ["default"],
    });

    for (let i = 0; i < n - 1; i += 1) {
      let swapped = false;
      const fixedTail = sortedIndicesFrom(n, n - i);

      for (let j = 0; j < n - i - 1; j += 1) {
        comparisons += 1;
        const shouldSwap = arr[j] > arr[j + 1];
        builder.record({
          kind: "compare",
          label: `Compare ${arr[j]} and ${arr[j + 1]}`,
          state: {
            array: [...arr],
            activeIndices: [j, j + 1],
            swappedIndices: [],
            sortedIndices: fixedTail,
            frontierRange: [0, n - i - 1],
            metrics: { comparisons, writes },
          },
          explanation: {
            everyday: shouldSwap
              ? `${arr[j]} is bigger than ${arr[j + 1]}, so we will swap them.`
              : `${arr[j]} is already <= ${arr[j + 1]}, so leave them in place.`,
            exam: `Pass ${i + 1}, j=${j}: arr[${j}] (${arr[j]}) ${shouldSwap ? ">" : "<="} arr[${j + 1}] (${arr[j + 1]}).`,
          },
          pseudocodeLine: 5,
          highlights: ["current", "frontier"],
        });

        if (shouldSwap) {
          const temp = arr[j];
          arr[j] = arr[j + 1];
          arr[j + 1] = temp;
          writes += 2;
          swapped = true;

          builder.record({
            kind: "swap",
            label: `Swap indices ${j} and ${j + 1}`,
            state: {
              array: [...arr],
              activeIndices: [],
              swappedIndices: [j, j + 1],
              sortedIndices: fixedTail,
              frontierRange: [0, n - i - 1],
              metrics: { comparisons, writes },
            },
            explanation: {
              everyday: `Swapped ${arr[j + 1]} and ${arr[j]} so the larger value moves right.`,
              exam: `swap(arr[${j}], arr[${j + 1}]); swapped = True (writes=${writes}).`,
            },
            pseudocodeLine: 6,
            highlights: ["conflict"],
          });
        }
      }

      if (!swapped) {
        builder.record({
          kind: "complete",
          label: "Early exit (already sorted)",
          state: {
            array: [...arr],
            activeIndices: [],
            swappedIndices: [],
            sortedIndices: sortedIndicesFrom(n, 0),
            metrics: { comparisons, writes },
          },
          explanation: {
            everyday: "No swaps happened during this whole pass, which means the entire list is already in order!",
            exam: `Pass ${i + 1}: swapped == False => break early. Comparisons=${comparisons}, writes=${writes}.`,
          },
          pseudocodeLine: 7,
          highlights: ["path", "success"],
          isComplete: true,
        });
        return builder.finish({ sorted: [...arr], metrics: { comparisons, writes } });
      }
    }

    builder.record({
      kind: "complete",
      label: "Sorted",
      state: {
        array: [...arr],
        activeIndices: [],
        swappedIndices: [],
        sortedIndices: sortedIndicesFrom(n, 0),
        metrics: { comparisons, writes },
      },
      explanation: {
        everyday: "Every number has settled into ascending order.",
        exam: `Bubble Sort completed: comparisons=${comparisons}, writes=${writes}.`,
      },
      pseudocodeLine: 2,
      highlights: ["path", "success"],
      isComplete: true,
    });
    return builder.finish({ sorted: [...arr], metrics: { comparisons, writes } });
  },
};
