import { describe, expect, it } from "vitest";
import {
  DSA_ALGORITHMS,
  DSA_ALGORITHM_SLUGS,
  DSA_PRESETS,
  MAX_DSA_ARRAY_LENGTH,
  SORTING_ALGORITHMS,
  binarySearchDefinition,
  bubbleSortDefinition,
  getDsaAlgorithmBySlug,
  insertionSortDefinition,
  isSortedAscending,
  mergeSortDefinition,
  parseNumberArrayInput,
  parseTargetInput,
  quickSortDefinition,
} from "@/lib/algorithms/dsa";
import { validateTraceInvariants } from "@/lib/engine/testing";

const SORT_CASES: ReadonlyArray<{ name: string; values: readonly number[] }> = [
  { name: "empty", values: [] },
  { name: "single", values: [42] },
  { name: "already sorted", values: [1, 2, 3, 4, 5] },
  { name: "reverse sorted", values: [9, 7, 5, 3, 1] },
  { name: "duplicates", values: [4, 2, 4, 1, 2, 4, 0] },
  { name: "negatives and zero", values: [-15, 3, 0, -2, 8, -15, 4] },
  { name: "classic unsorted", values: [38, 12, 45, 7, 29, 19, 4] },
];

describe("DSA input parser and presets", () => {
  it("parses valid integer lists separated by commas or whitespace", () => {
    expect(parseNumberArrayInput("")).toEqual({ ok: true, value: [] });
    expect(parseNumberArrayInput("   ")).toEqual({ ok: true, value: [] });
    expect(parseNumberArrayInput("5, -3, 0, 12")).toEqual({
      ok: true,
      value: [5, -3, 0, 12],
    });
    expect(parseNumberArrayInput("10   20\t-5\n7")).toEqual({
      ok: true,
      value: [10, 20, -5, 7],
    });
  });

  it("rejects non-integers, excessive length, and out-of-range values", () => {
    expect(parseNumberArrayInput("1, abc, 3").ok).toBe(false);
    expect(parseNumberArrayInput("1.5, 2").ok).toBe(false);
    expect(parseNumberArrayInput("1000").ok).toBe(false);
    expect(parseNumberArrayInput("-1000").ok).toBe(false);

    const tooMany = Array.from({ length: MAX_DSA_ARRAY_LENGTH + 1 }, (_, i) => i).join(
      ",",
    );
    expect(parseNumberArrayInput(tooMany).ok).toBe(false);
  });

  it("parses targets and validates ascending order", () => {
    expect(parseTargetInput("-42")).toEqual({ ok: true, value: -42 });
    expect(parseTargetInput("0")).toEqual({ ok: true, value: 0 });
    expect(parseTargetInput("3.14").ok).toBe(false);
    expect(parseTargetInput("").ok).toBe(false);
    expect(parseTargetInput("1000").ok).toBe(false);

    expect(isSortedAscending([])).toBe(true);
    expect(isSortedAscending([7])).toBe(true);
    expect(isSortedAscending([-5, -5, 0, 3, 9])).toBe(true);
    expect(isSortedAscending([1, 3, 2])).toBe(false);
  });

  it("registers all 5 DSA algorithm slugs", () => {
    expect(DSA_ALGORITHM_SLUGS).toEqual([
      "bubble-sort",
      "insertion-sort",
      "merge-sort",
      "quick-sort",
      "binary-search",
    ]);
    expect(DSA_ALGORITHMS).toHaveLength(5);
    expect(getDsaAlgorithmBySlug("quick-sort")?.definition.metadata.name).toBe(
      "Quick Sort",
    );
    expect(getDsaAlgorithmBySlug("unknown-algo")).toBeUndefined();
  });
});

describe("DSA sorting algorithms correctness and invariants", () => {
  for (const algorithm of SORTING_ALGORITHMS) {
    describe(algorithm.metadata.name, () => {
      for (const testCase of SORT_CASES) {
        it(`sorts ${testCase.name} and satisfies trace invariants`, () => {
          const snapshot = [...testCase.values];
          const expected = [...testCase.values].sort((a, b) => a - b);
          const trace = algorithm.run({ values: testCase.values });

          expect(testCase.values).toEqual(snapshot);
          expect(trace.result.sorted).toEqual(expected);
          expect(trace.steps.at(-1)?.state.array).toEqual(expected);
          expect(validateTraceInvariants(trace, algorithm.pseudocode)).toEqual([]);
        });
      }

      it("handles every curated preset cleanly", () => {
        for (const preset of DSA_PRESETS) {
          const expected = [...preset.values].sort((a, b) => a - b);
          const trace = algorithm.run({ values: preset.values });
          expect(trace.result.sorted).toEqual(expected);
          expect(validateTraceInvariants(trace, algorithm.pseudocode)).toEqual([]);
        }
      });
    });
  }

  it("exits early in Bubble Sort on already sorted input", () => {
    const trace = bubbleSortDefinition.run({ values: [1, 2, 3, 4, 5] });
    expect(trace.result.metrics.comparisons).toBe(4);
    expect(trace.result.metrics.writes).toBe(0);
    expect(trace.steps.at(-1)?.label).toMatch(/early exit/i);
  });

  it("runs Insertion Sort adaptively on already sorted input", () => {
    const trace = insertionSortDefinition.run({ values: [1, 2, 3, 4, 5] });
    expect(trace.result.metrics.comparisons).toBe(4);
    expect(trace.result.metrics.writes).toBe(4);
  });

  it("documents Merge Sort O(n) space and Quick Sort Lomuto pivot", () => {
    expect(mergeSortDefinition.metadata.complexity.space).toBe("O(n)");
    expect(quickSortDefinition.metadata.dataStructure.toLowerCase()).toContain(
      "lomuto",
    );
  });
});

describe("what each sorting step shows", () => {
  // Fixed seed, so a failure can be repeated.
  let seed = 263;
  const random = (limit: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return Math.floor((seed / 2147483648) * limit);
  };
  const arrays = Array.from({ length: 1000 }, () =>
    Array.from({ length: random(MAX_DSA_ARRAY_LENGTH + 1) }, () => random(199) - 99),
  );

  for (const algorithm of SORTING_ALGORITHMS) {
    it(`${algorithm.metadata.name} highlights the values that it compares`, () => {
      let comparisons = 0;
      for (const values of arrays) {
        for (const { kind, label, state } of algorithm.run({ values }).steps) {
          if (kind !== "compare") continue;
          comparisons += 1;
          const highlighted = [
            ...state.activeIndices.map((index) => state.array[index]),
            ...(state.held ?? [])
              .filter(({ comparing }) => comparing)
              .map((held) => held.values[held.used]),
            ...(state.pivotIndex === undefined ? [] : [state.array[state.pivotIndex]]),
          ];
          const named = label.match(/-?\d+/g)?.map(Number);
          if (String(highlighted) !== String(named)) {
            expect.fail(`[${values}]: "${label}" highlights ${highlighted.join(" and ")}`);
          }
        }
      }
      expect(comparisons).toBeGreaterThan(10_000);
    });

    it(`${algorithm.metadata.name} always shows every value exactly once`, () => {
      const sorted = (values: readonly number[]) => String([...values].sort((a, b) => a - b));
      for (const values of arrays) {
        for (const { label, state } of algorithm.run({ values }).steps) {
          const shown = [
            ...state.array.filter((_, index) => !state.staleIndices?.includes(index)),
            ...(state.held ?? []).flatMap((held) => held.values.slice(held.used)),
          ];
          if (sorted(shown) !== sorted(values)) {
            expect.fail(`[${values}]: "${label}" shows ${shown.join(", ")}`);
          }
        }
      }
    });
  }
});

describe("Binary Search correctness, validation, and invariants", () => {
  const sorted = [-20, -4, 0, 6, 9, 15, 29];

  it("finds boundary, middle, negative, and duplicate targets", () => {
    for (const target of sorted) {
      const trace = binarySearchDefinition.run({ values: sorted, target });
      expect(trace.result).toBe(sorted.indexOf(target));
      expect(trace.steps.at(-1)?.state.outcome).toBe("found");
      expect(
        validateTraceInvariants(trace, binarySearchDefinition.pseudocode),
      ).toEqual([]);
    }

    const withDupes = [1, 2, 2, 2, 9];
    const dupTrace = binarySearchDefinition.run({ values: withDupes, target: 2 });
    expect(withDupes[dupTrace.result]).toBe(2);
    expect(
      validateTraceInvariants(dupTrace, binarySearchDefinition.pseudocode),
    ).toEqual([]);
  });

  it("returns -1 for missing and empty inputs", () => {
    for (const missing of [-100, -1, 10, 999]) {
      const trace = binarySearchDefinition.run({ values: sorted, target: missing });
      expect(trace.result).toBe(-1);
      expect(trace.steps.at(-1)?.state.outcome).toBe("not_found");
      expect(
        validateTraceInvariants(trace, binarySearchDefinition.pseudocode),
      ).toEqual([]);
    }

    const emptyTrace = binarySearchDefinition.run({ values: [], target: 5 });
    expect(emptyTrace.result).toBe(-1);
    expect(emptyTrace.steps.at(-1)?.state.outcome).toBe("not_found");
    expect(
      validateTraceInvariants(emptyTrace, binarySearchDefinition.pseudocode),
    ).toEqual([]);
  });

  it("rejects unsorted input with an explicit error trace step", () => {
    const trace = binarySearchDefinition.run({
      values: [10, 2, 8, 4],
      target: 8,
    });
    expect(trace.result).toBe(-1);
    expect(trace.steps.at(-1)?.kind).toBe("error");
    expect(trace.steps.at(-1)?.state.outcome).toBe("invalid_unsorted");
    expect(
      validateTraceInvariants(trace, binarySearchDefinition.pseudocode),
    ).toEqual([]);
  });
});

describe("DSA educational metadata completeness", () => {
  it("provides worked examples, Python templates, and valid MCQs for all 5 algorithms", () => {
    for (const entry of DSA_ALGORITHMS) {
      const meta = entry.definition.metadata;
      expect(meta.workedExample.title.trim().length).toBeGreaterThan(0);
      expect(meta.workedExample.finalAnswer.trim().length).toBeGreaterThan(0);
      expect(meta.pythonTemplate?.trim().length).toBeGreaterThan(20);
      expect(meta.practiceQuestions.length).toBeGreaterThanOrEqual(2);
      for (const question of meta.practiceQuestions) {
        expect(question.correctIndex).toBeGreaterThanOrEqual(0);
        expect(question.correctIndex).toBeLessThan(question.options.length);
        for (const option of question.options) {
          expect(option.explanation.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });
});
