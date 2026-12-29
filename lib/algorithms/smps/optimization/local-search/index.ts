import { hillClimbingDefinition } from "@/lib/algorithms/smps/optimization/local-search/hill-climbing";
import { randomRestartDefinition } from "@/lib/algorithms/smps/optimization/local-search/random-restart";
import { simulatedAnnealingLocalDefinition } from "@/lib/algorithms/smps/optimization/local-search/simulated-annealing";
import { tabuSearchDefinition } from "@/lib/algorithms/smps/optimization/local-search/tabu-search";
import type {
  LandscapePreset,
  LocalSearchComparisonRow,
  LocalSearchInput,
  LocalSearchMetadata,
  LocalSearchOptions,
  LocalSearchResult,
  LocalSearchSlug,
  LocalSearchState,
} from "@/lib/algorithms/smps/optimization/local-search/types";
import type { AlgorithmDefinition } from "@/lib/engine/types";

export type LocalSearchAlgorithmDefinition = AlgorithmDefinition<
  LocalSearchInput,
  LocalSearchState,
  LocalSearchResult,
  LocalSearchMetadata
>;

export const LOCAL_SEARCH_ALGORITHMS: readonly LocalSearchAlgorithmDefinition[] = [
  hillClimbingDefinition,
  randomRestartDefinition,
  simulatedAnnealingLocalDefinition,
  tabuSearchDefinition,
] as const;

export const LOCAL_SEARCH_SLUGS: readonly LocalSearchSlug[] =
  LOCAL_SEARCH_ALGORITHMS.map((alg) => alg.metadata.slug);

export function getLocalSearchBySlug(
  slug: string,
): LocalSearchAlgorithmDefinition | undefined {
  return LOCAL_SEARCH_ALGORITHMS.find((alg) => alg.metadata.slug === slug);
}

export function runLocalSearchComparison(
  landscape: LandscapePreset,
  options?: LocalSearchOptions,
): LocalSearchComparisonRow[] {
  return LOCAL_SEARCH_ALGORITHMS.map((alg) => {
    const res = alg.run({ landscape, options }).result;
    return {
      slug: alg.metadata.slug,
      name: alg.metadata.name,
      stochastic: alg.metadata.stochastic,
      bestValue: res.bestValue,
      reachedGlobalMax: res.metrics.reachedGlobalMax,
      iterations: res.metrics.iterations,
      evaluations: res.metrics.evaluations,
      stopReason: res.stopReason,
    };
  });
}

export {
  hillClimbingDefinition,
  randomRestartDefinition,
  simulatedAnnealingLocalDefinition,
  tabuSearchDefinition,
};
export * from "@/lib/algorithms/smps/optimization/local-search/landscapes";
export * from "@/lib/algorithms/smps/optimization/local-search/types";
