import { describe, expect, it } from "vitest";
import {
  LANDSCAPE_PRESETS,
  LOCAL_SEARCH_ALGORITHMS,
  getLandscapePresetById,
  runLocalSearchComparison,
} from "@/lib/algorithms/smps/optimization/local-search";
import {
  TSP_EXACT_MAX_CITIES,
  TSP_PRESETS,
  TSP_SOLVERS,
  addCity,
  buildDistanceMatrix,
  getTspPresetById,
  isValidTour,
  orderCrossoverOX,
  removeCity,
  runTspArena,
  solveTspExact,
  tourLength,
} from "@/lib/algorithms/smps/optimization/tsp";
import { validateTraceInvariants } from "@/lib/engine/testing";

function bruteForcePermutations(citiesCount: number): number[][] {
  const out: number[][] = [];
  const arr = Array.from({ length: citiesCount - 1 }, (_, i) => i + 1);
  function permute(start: number): void {
    if (start === arr.length) {
      out.push([0, ...arr]);
      return;
    }
    for (let i = start; i < arr.length; i += 1) {
      [arr[start], arr[i]] = [arr[i], arr[start]];
      permute(start + 1);
      [arr[start], arr[i]] = [arr[i], arr[start]];
    }
  }
  permute(0);
  return out;
}

describe("SMPS TSP geometry, presets & exact oracle", () => {
  it("computes symmetric Euclidean distances and validates tours", () => {
    const preset = getTspPresetById("classic-6");
    const dist = buildDistanceMatrix(preset.cities);
    for (let i = 0; i < dist.length; i += 1) {
      expect(dist[i][i]).toBe(0);
      for (let j = i + 1; j < dist.length; j += 1) {
        expect(dist[i][j]).toBeCloseTo(dist[j][i], 10);
      }
    }
    expect(isValidTour([0, 1, 2, 3, 4, 5], 6)).toBe(true);
    expect(isValidTour([0, 1, 1, 3, 4, 5], 6)).toBe(false);
    expect(isValidTour([0, 1, 2], 6)).toBe(false);
  });

  it("matches an independent full permutation oracle on small presets", () => {
    for (const id of ["tiny-4", "classic-6"]) {
      const preset = getTspPresetById(id);
      const dist = buildDistanceMatrix(preset.cities);
      const exact = solveTspExact(preset.cities);
      expect(exact).not.toBeNull();
      const all = bruteForcePermutations(preset.cities.length);
      const bruteBest = Math.min(...all.map((t) => tourLength(t, dist)));
      expect(exact!.cost).toBeCloseTo(bruteBest, 9);
      expect(isValidTour(exact!.tour, preset.cities.length)).toBe(true);
    }
  });

  it("returns null from exact oracle above TSP_EXACT_MAX_CITIES", () => {
    const clustered = getTspPresetById("clustered-10");
    expect(clustered.cities.length).toBeGreaterThan(TSP_EXACT_MAX_CITIES);
    expect(solveTspExact(clustered.cities)).toBeNull();
    expect(solveTspExact(clustered.cities.slice(0, 2))).toBeNull();
  });

  it("preserves exact city count bounds on add/remove", () => {
    const tiny = getTspPresetById("tiny-4").cities;
    const three = removeCity(tiny, tiny[0].id);
    expect(three).toHaveLength(3);
    expect(removeCity(three, three[0].id)).toHaveLength(3);
    expect(addCity(tiny, 50, 50)).toHaveLength(5);
  });
});

describe("SMPS TSP solvers & Order Crossover (OX)", () => {
  it("orderCrossoverOX copies slice verbatim and preserves permutation validity", () => {
    const pA = [0, 1, 2, 3, 4, 5];
    const pB = [4, 2, 0, 5, 1, 3];
    const child = orderCrossoverOX(pA, pB, 1, 3);
    expect(child.slice(1, 4)).toEqual([1, 2, 3]);
    expect(isValidTour(child, 6)).toBe(true);
    expect(child).toEqual([5, 1, 2, 3, 4, 0]);
  });

  it("satisfies M3 trace invariants across all 5 TSP solvers", () => {
    const preset = TSP_PRESETS[0];
    for (const solver of TSP_SOLVERS) {
      const trace = solver.run({ cities: preset.cities, options: { seed: 42 } });
      expect(validateTraceInvariants(trace, solver.pseudocode)).toEqual([]);
      expect(trace.result.valid).toBe(true);
      expect(isValidTour(trace.result.bestTour, preset.cities.length)).toBe(true);
    }
  });

  it("handles invalid < 3 city inputs cleanly across all 5 TSP solvers", () => {
    const tooFew = TSP_PRESETS[0].cities.slice(0, 2);
    for (const solver of TSP_SOLVERS) {
      const trace = solver.run({ cities: tooFew, options: { seed: 42 } });
      expect(validateTraceInvariants(trace, solver.pseudocode)).toEqual([]);
      expect(trace.result.valid).toBe(false);
    }
  });

  it("is 100% deterministic for a pinned seed across stochastic solvers", () => {
    const preset = getTspPresetById("classic-6");
    for (const solver of TSP_SOLVERS) {
      const runA = solver.run({ cities: preset.cities, options: { seed: 1337 } });
      const runB = solver.run({ cities: preset.cities, options: { seed: 1337 } });
      expect(runA.result.bestTour).toEqual(runB.result.bestTour);
      expect(runA.result.bestCost).toBeCloseTo(runB.result.bestCost, 10);
      expect(runA.steps.length).toBe(runB.steps.length);
    }
  });

  it("shows 2-Opt strictly improving Nearest Neighbor on Crossing Trap and ACO pheromones finite", () => {
    const trap = getTspPresetById("crossing-trap");
    const arena = runTspArena(trap.cities, { seed: 42 });
    expect(arena.exactCost).not.toBeNull();
    const bySlug = new Map(arena.rows.map((r) => [r.slug, r]));
    expect(bySlug.get("two-opt")!.bestCost).toBeLessThan(
      bySlug.get("nearest-neighbor")!.bestCost,
    );
    expect(bySlug.get("simulated-annealing")!.bestCost).toBeCloseTo(arena.exactCost!, 6);
    expect(bySlug.get("genetic-algorithm")!.bestCost).toBeCloseTo(arena.exactCost!, 6);
    expect(bySlug.get("ant-colony")!.bestCost).toBeCloseTo(arena.exactCost!, 6);

    const aco = TSP_SOLVERS.find((s) => s.metadata.slug === "ant-colony")!;
    const acoTrace = aco.run({ cities: trap.cities, options: { seed: 42 } });
    const matrix = acoTrace.steps[acoTrace.steps.length - 1].state.pheromoneMatrix;
    expect(matrix).toBeDefined();
    for (const row of matrix!) {
      for (const v of row) {
        expect(Number.isFinite(v)).toBe(true);
        expect(v).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("keeps Arena exact gap null on 10-city Clustered Hubs preset", () => {
    const arena = runTspArena(getTspPresetById("clustered-10").cities, { seed: 42 });
    expect(arena.exactCost).toBeNull();
    for (const row of arena.rows) {
      expect(row.optimalGapPct).toBeNull();
    }
  });
});

describe("SMPS Local & Stochastic Search engine", () => {
  it("satisfies M3 trace invariants across all 4 solvers and all 4 landscapes", () => {
    for (const landscape of LANDSCAPE_PRESETS) {
      for (const alg of LOCAL_SEARCH_ALGORITHMS) {
        const trace = alg.run({ landscape, options: { seed: 42 } });
        expect(validateTraceInvariants(trace, alg.pseudocode)).toEqual([]);
      }
    }
  });

  it("traps Hill Climbing on every named preset while RR and Tabu escape", () => {
    const expectedReason: Record<string, string> = {
      "local-max-trap": "local_max",
      "flat-plateau": "plateau",
      "diagonal-ridge": "ridge",
      "multi-modal": "local_max",
    };

    for (const landscape of LANDSCAPE_PRESETS) {
      const rows = runLocalSearchComparison(landscape, { seed: 42 });
      const bySlug = new Map(rows.map((r) => [r.slug, r]));
      expect(bySlug.get("hill-climbing")!.reachedGlobalMax).toBe(false);
      expect(bySlug.get("hill-climbing")!.stopReason).toBe(expectedReason[landscape.id]);
      expect(bySlug.get("random-restart")!.reachedGlobalMax).toBe(true);
      expect(bySlug.get("tabu-search")!.reachedGlobalMax).toBe(true);
    }
  });

  it("reaches global max deterministically with SA on Local Maximum Trap (seed 42)", () => {
    const landscape = getLandscapePresetById("local-max-trap");
    const sa = LOCAL_SEARCH_ALGORITHMS.find(
      (a) => a.metadata.slug === "simulated-annealing",
    )!;
    const run1 = sa.run({ landscape, options: { seed: 42 } });
    const run2 = sa.run({ landscape, options: { seed: 42 } });
    expect(run1.result.metrics.reachedGlobalMax).toBe(true);
    expect(run1.result.best).toEqual(run2.result.best);
    expect(run1.result.metrics.acceptedWorse).toBeGreaterThan(0);
  });

  it("records tabu skips and respects tenure bounds in Tabu Search", () => {
    const landscape = getLandscapePresetById("local-max-trap");
    const tabu = LOCAL_SEARCH_ALGORITHMS.find((a) => a.metadata.slug === "tabu-search")!;
    const trace = tabu.run({ landscape, options: { tabuTenure: 6 } });
    expect(trace.result.metrics.tabuSkips).toBeGreaterThan(0);
    for (const step of trace.steps) {
      expect(step.state.tabuKeys.length).toBeLessThanOrEqual(6);
    }
  });
});
