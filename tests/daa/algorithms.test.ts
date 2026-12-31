import { describe, expect, it } from "vitest";
import {
  countNQueensSolutions,
  isValidNQueensSolution,
} from "@/lib/algorithms/daa/backtracking";
import {
  ACTIVITY_PRESETS,
  COMPLEXITY_CLASSES,
  DAA_TOPICS,
  DAA_TOPIC_SLUGS,
  KNAPSACK_PRESETS,
  MASTER_THEOREM_PRESETS,
  activitySelectionDefinition,
  evaluateAllComplexities,
  evaluateComplexityLog10,
  getDaaTopicBySlug,
  knapsack01Definition,
  nQueensDefinition,
  parseActivitiesInput,
  parseBoundedFiniteNumber,
  solveMasterTheorem,
} from "@/lib/algorithms/daa";
import type { ActivityItem, KnapsackItem } from "@/lib/algorithms/daa/types";
import { validateTraceInvariants } from "@/lib/engine/testing";

function bruteForceActivityMax(activities: readonly ActivityItem[]): number {
  const n = activities.length;
  let best = 0;
  for (let mask = 0; mask < 1 << n; mask += 1) {
    const chosen: ActivityItem[] = [];
    for (let i = 0; i < n; i += 1) {
      if ((mask & (1 << i)) !== 0) {
        chosen.push(activities[i]);
      }
    }
    chosen.sort((a, b) => a.start - b.start || a.finish - b.finish);
    let ok = true;
    for (let i = 1; i < chosen.length; i += 1) {
      if (chosen[i].start < chosen[i - 1].finish) {
        ok = false;
        break;
      }
    }
    if (ok && chosen.length > best) {
      best = chosen.length;
    }
  }
  return best;
}

function bruteForceKnapsackMax(
  capacity: number,
  items: readonly KnapsackItem[],
): number {
  const n = items.length;
  let best = 0;
  for (let mask = 0; mask < 1 << n; mask += 1) {
    let wt = 0;
    let val = 0;
    for (let i = 0; i < n; i += 1) {
      if ((mask & (1 << i)) !== 0) {
        wt += items[i].weight;
        val += items[i].value;
      }
    }
    if (wt <= capacity && val > best) {
      best = val;
    }
  }
  return best;
}

describe("DAA parsers and topic registry", () => {
  it("registers all 5 DAA topic slugs", () => {
    expect(DAA_TOPIC_SLUGS).toEqual([
      "complexity",
      "greedy",
      "dynamic-programming",
      "backtracking",
      "master-theorem",
    ]);
    expect(DAA_TOPICS).toHaveLength(5);
    expect(getDaaTopicBySlug("master-theorem")?.name).toBe(
      "Master Theorem Solver",
    );
    expect(getDaaTopicBySlug("unknown")).toBeUndefined();
  });

  it("validates bounded numeric and activity interval inputs", () => {
    expect(parseBoundedFiniteNumber("2.5", "b", 1.01, 64)).toEqual({
      ok: true,
      value: 2.5,
    });
    expect(parseBoundedFiniteNumber("NaN", "a", 1, 64).ok).toBe(false);
    expect(parseBoundedFiniteNumber("Infinity", "a", 1, 64).ok).toBe(false);
    expect(parseBoundedFiniteNumber("0", "a", 1, 64).ok).toBe(false);
    expect(parseBoundedFiniteNumber("1.5", "k", 0, 6, true).ok).toBe(false);

    expect(parseActivitiesInput("1-4, 3-5, 5-7")).toEqual({
      ok: true,
      value: [
        { id: "A1", start: 1, finish: 4 },
        { id: "A2", start: 3, finish: 5 },
        { id: "A3", start: 5, finish: 7 },
      ],
    });
    expect(parseActivitiesInput("5-3").ok).toBe(false);
    expect(parseActivitiesInput("0-30").ok).toBe(false);
    expect(parseActivitiesInput("bad").ok).toBe(false);
  });
});

describe("Asymptotic Complexity engine", () => {
  it("includes all 8 canonical classes and preserves ordering at n=20", () => {
    expect(COMPLEXITY_CLASSES).toHaveLength(8);
    const logs = COMPLEXITY_CLASSES.map((c) => evaluateComplexityLog10(c.id, 20));
    for (let i = 1; i < logs.length; i += 1) {
      expect(logs[i]).toBeGreaterThan(logs[i - 1]);
    }
  });

  it("formats extreme sizes safely without NaN or Infinity", () => {
    const evals = evaluateAllComplexities(100);
    for (const row of evals) {
      expect(Number.isFinite(row.log10Ops)).toBe(true);
      expect(row.opsLabel).not.toMatch(/NaN|Infinity/);
      expect(row.humanTimeLabel).not.toMatch(/NaN|Infinity/);
    }
  });
});

describe("Greedy Activity Selection correctness and invariants", () => {
  it("matches brute-force optimal cardinality across all presets and empty input", () => {
    const cases = [...ACTIVITY_PRESETS.map((p) => p.activities), []];
    for (const activities of cases) {
      const trace = activitySelectionDefinition.run({ activities });
      expect(trace.result.count).toBe(bruteForceActivityMax(activities));
      expect(
        validateTraceInvariants(trace, activitySelectionDefinition.pseudocode),
      ).toEqual([]);
    }
  });
});

describe("DP 0/1 Knapsack correctness and invariants", () => {
  it("matches exhaustive 2^n subset oracle across presets and empty input", () => {
    const cases = [
      ...KNAPSACK_PRESETS.map((p) => ({
        capacity: p.capacity,
        items: p.items,
      })),
      { capacity: 5, items: [] },
    ];
    for (const input of cases) {
      const trace = knapsack01Definition.run(input);
      expect(trace.result.maxValue).toBe(
        bruteForceKnapsackMax(input.capacity, input.items),
      );
      expect(
        validateTraceInvariants(trace, knapsack01Definition.pseudocode),
      ).toEqual([]);
    }
  });
});

describe("Backtracking N-Queens correctness and invariants", () => {
  it("matches exact solution counts for n=1..6 and valid conflict-free boards", () => {
    const expectedCounts: Record<number, number> = {
      1: 1,
      2: 0,
      3: 0,
      4: 2,
      5: 10,
      6: 4,
    };
    for (const [nStr, expected] of Object.entries(expectedCounts)) {
      const n = Number(nStr);
      expect(countNQueensSolutions(n)).toBe(expected);
      const trace = nQueensDefinition.run({ n });
      expect(trace.result.totalSolutions).toBe(expected);
      if (expected > 0) {
        expect(trace.result.solution).not.toBeNull();
        expect(isValidNQueensSolution(trace.result.solution!)).toBe(true);
      } else {
        expect(trace.result.solution).toBeNull();
        expect(trace.steps.at(-1)?.state.impossible).toBe(true);
      }
      expect(
        validateTraceInvariants(trace, nQueensDefinition.pseudocode),
      ).toEqual([]);
    }
  });
});

describe("N-Queens on small boards", () => {
  // The quiz and the flashcard give these reasons for having no solution.
  const freeSquares = (n: number, queen: number) =>
    Array.from({ length: n * n }, (_, square) => square).filter((square) => !attacks(n, queen, square));
  const attacks = (n: number, p: number, q: number) => {
    const rows = Math.abs(Math.floor(p / n) - Math.floor(q / n));
    const columns = Math.abs((p % n) - (q % n));
    return rows === 0 || columns === 0 || rows === columns;
  };

  it("leaves no free square on 2×2, and at most two that attack each other on 3×3", () => {
    for (let queen = 0; queen < 4; queen += 1) expect(freeSquares(2, queen)).toEqual([]);
    for (let queen = 0; queen < 9; queen += 1) {
      const free = freeSquares(3, queen);
      expect(free).toHaveLength(queen === 4 ? 0 : 2);
      if (free.length === 2) expect(attacks(3, free[0], free[1])).toBe(true);
    }
  });
});

describe("Master Theorem solver verification", () => {
  it("classifies every curated preset accurately", () => {
    const expected: Record<string, { caseId: string; includes: string }> = {
      "binary-search": { caseId: "case-2", includes: "\\log n" },
      "merge-sort": { caseId: "case-2", includes: "n \\log n" },
      karatsuba: { caseId: "case-1", includes: "1.585" },
      strassen: { caseId: "case-1", includes: "2.807" },
      "naive-matrix": { caseId: "case-1", includes: "n^{3}" },
      "extended-case-2": { caseId: "case-2", includes: "\\log^{2} n" },
      "case-3-quad": { caseId: "case-3", includes: "n^{2}" },
      "exact-power-case-2": { caseId: "case-2", includes: "n^{2} \\log n" },
    };

    for (const preset of MASTER_THEOREM_PRESETS) {
      const sol = solveMasterTheorem({
        a: preset.a,
        b: preset.b,
        d: preset.d,
        k: preset.k,
      });
      expect(sol.valid).toBe(true);
      expect(sol.caseId).toBe(expected[preset.id].caseId);
      expect(sol.resultTex).toContain(expected[preset.id].includes);
    }
  });

  it("handles exact powers reliably and rejects invalid bounds", () => {
    expect(solveMasterTheorem({ a: 4, b: 2, d: 2, k: 0 }).caseId).toBe("case-2");
    expect(solveMasterTheorem({ a: 8, b: 2, d: 3, k: 0 }).caseId).toBe("case-2");
    expect(solveMasterTheorem({ a: 0.5, b: 2, d: 1, k: 0 }).valid).toBe(false);
    expect(solveMasterTheorem({ a: 2, b: 1, d: 1, k: 0 }).valid).toBe(false);
    expect(solveMasterTheorem({ a: 2, b: 2, d: -1, k: 0 }).valid).toBe(false);
    expect(solveMasterTheorem({ a: 2, b: 2, d: 1, k: 0.5 }).valid).toBe(false);
  });

  it.each([
    [{ a: 3, b: 2, d: 1, k: 0 }, "case-1", "plus n work", "d = 1 is less than c* ≈ 1.585, so f(n) = O(n^(c* - ε)) with ε ≈ 0.585."],
    [{ a: 4, b: 2, d: 1, k: 1 }, "case-1", "plus n log n work", "for every ε > 0 below c* - d = 1."],
    [{ a: 1, b: 2, d: 0, k: 0 }, "case-2", "plus a constant amount of work", "The power of log n goes from k = 0 to 1."],
    [{ a: 2, b: 2, d: 1, k: 2 }, "case-2", "plus n log² n work", "The power of log n goes from k = 2 to 3."],
    [{ a: 2, b: 2, d: 2, k: 0 }, "case-3", "plus n² work", "a / b^d = 2 / 2² = 0.5 < 1."],
    [{ a: 2, b: 2, d: 2, k: 2 }, "case-3", "plus n² log² n work", "f(n) = Ω(n^(c* + ε)) with ε = 1."],
  ])("narrates %o in full", (input, caseId, work, comparison) => {
    const solution = solveMasterTheorem(input);
    expect(solution.caseId).toBe(caseId);
    expect(solution.steps[0].everyday).toContain(`${work} to combine the results.`);
    expect(solution.steps[2].exam).toContain(comparison);
  });

  it("never shows formula syntax, gaps, or false comparisons in narration", () => {
    for (const a of [1, 1.5, 2, 3, 4, 7, 8, 64]) {
      for (const b of [1.5, 2, 3, 64]) {
        for (const d of [0, 0.5, 1, 1.5849, 1.585, 2, 3, 12]) {
          for (const k of [0, 1, 2, 6]) {
            const { steps, regularityNote = "", boundaryNote = "" } = solveMasterTheorem({ a, b, d, k });
            const texts = [regularityNote, boundaryNote, ...steps.flatMap((s) => [s.everyday, s.exam])];
            for (const text of texts) {
              expect(text).not.toMatch(/[\\{}]|undefined|NaN| {2}|\( | \)|log[⁰¹] /);
              expect(text).not.toMatch(/[=≈] 1 < 1|= 0 < 1|ε [=≈] 0(?!\.)/);
            }
          }
        }
      }
    }
  });

  it("says so when d is almost the critical exponent, and how to get Case 2", () => {
    const above = solveMasterTheorem({ a: 3, b: 2, d: 1.585, k: 0 });
    expect(above.caseId).toBe("case-3");
    expect(above.boundaryNote).toBe(
      "d = 1.585 is almost c* = log₂(3) ≈ 1.58496, but not equal, so Case 3 applies. If you mean d = log₂(3), enter 1.5849625007 to get Case 2.",
    );
    expect(solveMasterTheorem({ a: 3, b: 2, d: 1.5849625007, k: 0 }).caseId).toBe("case-2");

    const below = solveMasterTheorem({ a: 4, b: 2, d: 1.9995, k: 0 });
    expect(below.caseId).toBe("case-1");
    expect(below.boundaryNote).toContain("enter 2 to get Case 2");

    expect(solveMasterTheorem({ a: 4, b: 2, d: 2, k: 0 }).boundaryNote).toBeUndefined();
    expect(solveMasterTheorem({ a: 4, b: 2, d: 1.99, k: 0 }).boundaryNote).toBeUndefined();
  });
});
