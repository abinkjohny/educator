import { antColonyTspDefinition } from "@/lib/algorithms/smps/optimization/tsp/ant-colony";
import { solveTspExact } from "@/lib/algorithms/smps/optimization/tsp/exact";
import { geneticAlgorithmTspDefinition } from "@/lib/algorithms/smps/optimization/tsp/genetic-algorithm";
import { nearestNeighborTspDefinition } from "@/lib/algorithms/smps/optimization/tsp/nearest-neighbor";
import { simulatedAnnealingTspDefinition } from "@/lib/algorithms/smps/optimization/tsp/simulated-annealing";
import { twoOptTspDefinition } from "@/lib/algorithms/smps/optimization/tsp/two-opt";
import type {
  TspArenaRow,
  TspCity,
  TspInput,
  TspMetadata,
  TspOptions,
  TspResult,
  TspSolverSlug,
  TspState,
} from "@/lib/algorithms/smps/optimization/tsp/types";
import type { AlgorithmDefinition } from "@/lib/engine/types";

export type TspSolverDefinition = AlgorithmDefinition<
  TspInput,
  TspState,
  TspResult,
  TspMetadata
>;

export const TSP_SOLVERS: readonly TspSolverDefinition[] = [
  nearestNeighborTspDefinition,
  twoOptTspDefinition,
  simulatedAnnealingTspDefinition,
  geneticAlgorithmTspDefinition,
  antColonyTspDefinition,
] as const;

export const TSP_SOLVER_SLUGS: readonly TspSolverSlug[] = TSP_SOLVERS.map(
  (solver) => solver.metadata.slug,
);

export function getTspSolverBySlug(
  slug: string,
): TspSolverDefinition | undefined {
  return TSP_SOLVERS.find((solver) => solver.metadata.slug === slug);
}

/**
 * Executes all 5 TSP solvers on identical city layouts and seed so students
 * can compare tour quality, evaluations, and gap against the exact optimum
 * (computed automatically when `cities.length <= 9`).
 */
export function runTspArena(
  cities: readonly TspCity[],
  options?: TspOptions,
): { rows: TspArenaRow[]; exactCost: number | null; exactTour: readonly number[] | null } {
  const exact = solveTspExact(cities);
  const rows: TspArenaRow[] = TSP_SOLVERS.map((solver) => {
    const trace = solver.run({ cities, options });
    const res = trace.result;
    const init = res.metrics.initialCost;
    const improvementPct =
      init > 0 ? Math.max(0, ((init - res.bestCost) / init) * 100) : 0;
    const optimalGapPct =
      exact && exact.cost > 0
        ? Math.max(0, ((res.bestCost - exact.cost) / exact.cost) * 100)
        : null;

    return {
      slug: solver.metadata.slug,
      name: solver.metadata.name,
      category: solver.metadata.category,
      stochastic: solver.metadata.stochastic,
      bestCost: res.bestCost,
      initialCost: init,
      improvementPct,
      evaluations: res.metrics.evaluations,
      iterations: res.metrics.iterations,
      bestTour: res.bestTour,
      optimalGapPct,
    };
  });

  return {
    rows,
    exactCost: exact?.cost ?? null,
    exactTour: exact?.tour ?? null,
  };
}

export {
  antColonyTspDefinition,
  geneticAlgorithmTspDefinition,
  nearestNeighborTspDefinition,
  simulatedAnnealingTspDefinition,
  twoOptTspDefinition,
};
export { orderCrossoverOX } from "@/lib/algorithms/smps/optimization/tsp/genetic-algorithm";
export * from "@/lib/algorithms/smps/optimization/tsp/exact";
export * from "@/lib/algorithms/smps/optimization/tsp/geometry";
export * from "@/lib/algorithms/smps/optimization/tsp/presets";
export * from "@/lib/algorithms/smps/optimization/tsp/types";
