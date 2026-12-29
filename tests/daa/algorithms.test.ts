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
});
