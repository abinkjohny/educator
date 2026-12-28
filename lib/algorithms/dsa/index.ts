import {
  binarySearchDefinition,
  type BinarySearchInput,
  type BinarySearchState,
} from "@/lib/algorithms/dsa/binary-search";
import { bubbleSortDefinition } from "@/lib/algorithms/dsa/bubble-sort";
import { insertionSortDefinition } from "@/lib/algorithms/dsa/insertion-sort";
import { mergeSortDefinition } from "@/lib/algorithms/dsa/merge-sort";
import { quickSortDefinition } from "@/lib/algorithms/dsa/quick-sort";
import type {
  DsaAlgorithmMetadata,
  DsaAlgorithmSlug,
  SortingInput,
  SortingResult,
  SortingState,
} from "@/lib/algorithms/dsa/types";
import type { AlgorithmDefinition } from "@/lib/engine/types";

export type SortingAlgorithmDefinition = AlgorithmDefinition<
  SortingInput,
  SortingState,
  SortingResult,
  DsaAlgorithmMetadata
>;

export type BinarySearchAlgorithmDefinition = AlgorithmDefinition<
  BinarySearchInput,
  BinarySearchState,
  number,
  DsaAlgorithmMetadata
>;

export type DsaAlgorithmEntry =
  | {
      readonly category: "sorting";
      readonly slug: Exclude<DsaAlgorithmSlug, "binary-search">;
      readonly definition: SortingAlgorithmDefinition;
    }
  | {
      readonly category: "searching";
      readonly slug: "binary-search";
      readonly definition: BinarySearchAlgorithmDefinition;
    };

export const SORTING_ALGORITHMS: readonly SortingAlgorithmDefinition[] = [
  bubbleSortDefinition,
  insertionSortDefinition,
  mergeSortDefinition,
  quickSortDefinition,
] as const;

export const DSA_ALGORITHMS: readonly DsaAlgorithmEntry[] = [
  { category: "sorting", slug: "bubble-sort", definition: bubbleSortDefinition },
  {
    category: "sorting",
    slug: "insertion-sort",
    definition: insertionSortDefinition,
  },
  { category: "sorting", slug: "merge-sort", definition: mergeSortDefinition },
  { category: "sorting", slug: "quick-sort", definition: quickSortDefinition },
  {
    category: "searching",
    slug: "binary-search",
    definition: binarySearchDefinition,
  },
] as const;

export const DSA_ALGORITHM_SLUGS: readonly DsaAlgorithmSlug[] =
  DSA_ALGORITHMS.map((entry) => entry.slug);

export function getDsaAlgorithmBySlug(
  slug: string,
): DsaAlgorithmEntry | undefined {
  return DSA_ALGORITHMS.find((entry) => entry.slug === slug);
}

export {
  binarySearchDefinition,
  bubbleSortDefinition,
  insertionSortDefinition,
  mergeSortDefinition,
  quickSortDefinition,
};
export * from "@/lib/algorithms/dsa/presets";
export * from "@/lib/algorithms/dsa/types";
