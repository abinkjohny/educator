import { backtrackingCspDefinition } from "@/lib/algorithms/smps/advanced/csp/backtracking";
import { forwardCheckingCspDefinition } from "@/lib/algorithms/smps/advanced/csp/forward-checking";
import { mrvCspDefinition } from "@/lib/algorithms/smps/advanced/csp/mrv";
import type {
  CspComparisonRow,
  CspInput,
  CspMapPreset,
  CspMetadata,
  CspResult,
  CspSlug,
  CspState,
} from "@/lib/algorithms/smps/advanced/csp/types";
import type { AlgorithmDefinition } from "@/lib/engine/types";

export type CspAlgorithmDefinition = AlgorithmDefinition<
  CspInput,
  CspState,
  CspResult,
  CspMetadata
>;

export const CSP_ALGORITHMS: readonly CspAlgorithmDefinition[] = [
  backtrackingCspDefinition,
  forwardCheckingCspDefinition,
  mrvCspDefinition,
] as const;

export const CSP_SLUGS: readonly CspSlug[] = CSP_ALGORITHMS.map(
  (alg) => alg.metadata.slug,
);

export function getCspBySlug(slug: string): CspAlgorithmDefinition | undefined {
  return CSP_ALGORITHMS.find((alg) => alg.metadata.slug === slug);
}

export function runCspComparison(
  map: CspMapPreset,
  colorCount: number,
): CspComparisonRow[] {
  return CSP_ALGORITHMS.map((alg) => {
    const res = alg.run({ map, colorCount }).result;
    return {
      slug: alg.metadata.slug,
      name: alg.metadata.name,
      solved: res.solved,
      backtracks: res.backtracks,
      checks: res.checks,
      nodesVisited: res.nodesVisited,
    };
  });
}

export {
  backtrackingCspDefinition,
  forwardCheckingCspDefinition,
  mrvCspDefinition,
};
export * from "@/lib/algorithms/smps/advanced/csp/maps";
export * from "@/lib/algorithms/smps/advanced/csp/types";
