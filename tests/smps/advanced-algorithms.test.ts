import { describe, expect, it } from "vitest";
import {
  ADVERSARIAL_ALGORITHMS,
  GAME_TREE_PRESETS,
  alphaBetaDefinition,
  getGameTreePresetById,
  minimaxDefinition,
  updateLeafValue,
  type GameNode,
} from "@/lib/algorithms/smps/advanced/adversarial";
import {
  CSP_ALGORITHMS,
  CSP_MAP_PRESETS,
  getCspMapById,
  isValidColoring,
  runCspComparison,
} from "@/lib/algorithms/smps/advanced/csp";
import {
  AND_OR_PRESETS,
  BLOCKS_WORLD_PRESETS,
  aoStarDefinition,
  computeExactAndOrCost,
  goalStackPlanningDefinition,
  verifyBlocksWorldPlan,
} from "@/lib/algorithms/smps/advanced/planning";
import { validateTraceInvariants } from "@/lib/engine/testing";

function oracleMinimax(node: GameNode): number {
  if (!node.children || node.children.length === 0) return node.value ?? 0;
  const vals = node.children.map(oracleMinimax);
  return node.role === "MAX" ? Math.max(...vals) : Math.min(...vals);
}

describe("M8 Adversarial Search (Minimax & Alpha-Beta)", () => {
  it("matches exact recursive oracle and preserves Alpha-Beta root equivalence across presets", () => {
    for (const preset of GAME_TREE_PRESETS) {
      const mmTrace = minimaxDefinition.run(preset.root);
      const abTrace = alphaBetaDefinition.run(preset.root);
      const exact = oracleMinimax(preset.root);

      expect(validateTraceInvariants(mmTrace, minimaxDefinition.pseudocode)).toEqual([]);
      expect(validateTraceInvariants(abTrace, alphaBetaDefinition.pseudocode)).toEqual([]);
      expect(mmTrace.result.rootValue).toBe(exact);
      expect(abTrace.result.rootValue).toBe(exact);
      expect(mmTrace.result.prunedLeaves).toBe(0);
    }
  });

  it("prunes strictly more leaves on Best-Order than Worst-Order and stays invariant under edits", () => {
    const classic = getGameTreePresetById("classic-3-ply").root;
    const best = getGameTreePresetById("best-order").root;
    const worst = getGameTreePresetById("reverse-order").root;

    expect(alphaBetaDefinition.run(classic).result.prunedLeaves).toBe(2);
    expect(alphaBetaDefinition.run(best).result.prunedLeaves).toBe(4);
    expect(alphaBetaDefinition.run(worst).result.prunedLeaves).toBe(0);

    const mutated = updateLeafValue(classic, "C1", 9);
    expect(classic.children![1].children![0].value).toBe(2);
    for (const alg of ADVERSARIAL_ALGORITHMS) {
      expect(alg.run(mutated).result.rootValue).toBe(oracleMinimax(mutated));
    }
  });
});

describe("M8 AO* & Goal Stack Planning (Blocks World)", () => {
  it("computes exact optimal AND-OR solution cost and flips root plan on cost-flip", () => {
    for (const preset of AND_OR_PRESETS) {
      const trace = aoStarDefinition.run(preset);
      expect(validateTraceInvariants(trace, aoStarDefinition.pseudocode)).toEqual([]);
      expect(trace.result.solved).toBe(true);
      expect(trace.result.rootCost).toBe(computeExactAndOrCost(preset));
    }
    const costFlip = aoStarDefinition.run(AND_OR_PRESETS[0]);
    expect(costFlip.result.solutionNodes).toEqual(["A", "C", "F", "D", "G"]);
  });

  it("generates STRIPS-verified Blocks World plans across all scenarios", () => {
    for (const preset of BLOCKS_WORLD_PRESETS) {
      const trace = goalStackPlanningDefinition.run(preset);
      expect(
        validateTraceInvariants(trace, goalStackPlanningDefinition.pseudocode),
      ).toEqual([]);
      expect(trace.result.solved).toBe(true);
      const check = verifyBlocksWorldPlan(
        preset.initial,
        trace.result.plan,
        preset.goal,
      );
      expect(check.valid).toBe(true);
    }
  });

  it("rejects plans violating STRIPS preconditions", () => {
    const bw = BLOCKS_WORLD_PRESETS[0];
    const invalid = verifyBlocksWorldPlan(
      bw.initial,
      [{ name: "STACK", a: "B", b: "A" }],
      bw.goal,
    );
    expect(invalid.valid).toBe(false);
  });
});

describe("M8 Map Coloring CSP (Backtracking, Forward Checking, MRV)", () => {
  it("validates symmetric edges and satisfies trace invariants across all maps and solvers", () => {
    for (const map of CSP_MAP_PRESETS) {
      for (const [u, v] of map.edges) {
        expect(u).not.toBe(v);
      }
      for (const alg of CSP_ALGORITHMS) {
        const trace = alg.run({ map, colorCount: map.defaultColors });
        expect(validateTraceInvariants(trace, alg.pseudocode)).toEqual([]);
        if (map.id === "triangle-unsat") {
          expect(trace.result.solved).toBe(false);
        } else {
          expect(trace.result.solved).toBe(true);
          expect(isValidColoring(map, trace.result.assignments, map.defaultColors)).toBe(
            true,
          );
        }
      }
    }
  });

  it("shows Forward Checking and MRV visiting strictly fewer nodes than plain Backtracking", () => {
    const australia = getCspMapById("australia");
    const rows = runCspComparison(australia, 3);
    const bySlug = new Map(rows.map((r) => [r.slug, r]));
    expect(bySlug.get("forward-checking")!.nodesVisited).toBeLessThan(
      bySlug.get("backtracking")!.nodesVisited,
    );
    expect(bySlug.get("mrv")!.nodesVisited).toBeLessThan(
      bySlug.get("backtracking")!.nodesVisited,
    );
  });
});
