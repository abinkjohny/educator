import { astarDefinition } from "@/lib/algorithms/smps/path-search/astar";
import { bfsDefinition } from "@/lib/algorithms/smps/path-search/bfs";
import { dbDfsDefinition } from "@/lib/algorithms/smps/path-search/db-dfs";
import { dfidDefinition } from "@/lib/algorithms/smps/path-search/dfid";
import { dfsDefinition } from "@/lib/algorithms/smps/path-search/dfs";
import { dijkstraDefinition } from "@/lib/algorithms/smps/path-search/dijkstra";
import { greedyBestFirstDefinition } from "@/lib/algorithms/smps/path-search/greedy-best-first";
import { idaStarDefinition } from "@/lib/algorithms/smps/path-search/ida-star";
import type {
  SearchAlgorithmSlug,
  SearchInput,
  SearchResult,
  SearchState,
  SmpsAlgorithmMetadata,
} from "@/lib/algorithms/smps/path-search/types";
import { weightedAstarDefinition } from "@/lib/algorithms/smps/path-search/weighted-astar";
import type { AlgorithmDefinition } from "@/lib/engine/types";

export type PathSearchAlgorithmDefinition = AlgorithmDefinition<
  SearchInput,
  SearchState,
  SearchResult,
  SmpsAlgorithmMetadata
>;

export const PATH_SEARCH_ALGORITHMS: readonly PathSearchAlgorithmDefinition[] = [
  bfsDefinition,
  dfsDefinition,
  dbDfsDefinition,
  dfidDefinition,
  dijkstraDefinition,
  greedyBestFirstDefinition,
  astarDefinition,
  weightedAstarDefinition,
  idaStarDefinition,
] as const;

export const PATH_SEARCH_SLUGS: readonly SearchAlgorithmSlug[] =
  PATH_SEARCH_ALGORITHMS.map((alg) => alg.metadata.slug);

export function getPathSearchBySlug(
  slug: string,
): PathSearchAlgorithmDefinition | undefined {
  return PATH_SEARCH_ALGORITHMS.find((alg) => alg.metadata.slug === slug);
}

export {
  astarDefinition,
  bfsDefinition,
  dbDfsDefinition,
  dfidDefinition,
  dfsDefinition,
  dijkstraDefinition,
  greedyBestFirstDefinition,
  idaStarDefinition,
  weightedAstarDefinition,
};
export * from "@/lib/algorithms/smps/path-search/grid";
export * from "@/lib/algorithms/smps/path-search/heuristics";
export * from "@/lib/algorithms/smps/path-search/types";
