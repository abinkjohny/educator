import { alphaBetaDefinition } from "@/lib/algorithms/smps/advanced/adversarial/alpha-beta";
import { minimaxDefinition } from "@/lib/algorithms/smps/advanced/adversarial/minimax";
import type {
  AdversarialComparisonRow,
  AdversarialMetadata,
  AdversarialResult,
  AdversarialSlug,
  AdversarialState,
  GameNode,
} from "@/lib/algorithms/smps/advanced/adversarial/types";
import type { AlgorithmDefinition } from "@/lib/engine/types";

export type AdversarialAlgorithmDefinition = AlgorithmDefinition<
  GameNode,
  AdversarialState,
  AdversarialResult,
  AdversarialMetadata
>;

export const ADVERSARIAL_ALGORITHMS: readonly AdversarialAlgorithmDefinition[] = [
  minimaxDefinition,
  alphaBetaDefinition,
] as const;

export const ADVERSARIAL_SLUGS: readonly AdversarialSlug[] =
  ADVERSARIAL_ALGORITHMS.map((alg) => alg.metadata.slug);

export function getAdversarialBySlug(
  slug: string,
): AdversarialAlgorithmDefinition | undefined {
  return ADVERSARIAL_ALGORITHMS.find((alg) => alg.metadata.slug === slug);
}

export function runAdversarialComparison(
  root: Readonly<GameNode>,
): AdversarialComparisonRow[] {
  return ADVERSARIAL_ALGORITHMS.map((alg) => {
    const res = alg.run(root).result;
    return {
      slug: alg.metadata.slug,
      name: alg.metadata.name,
      rootValue: res.rootValue,
      evaluatedLeaves: res.evaluatedLeaves,
      totalLeaves: res.totalLeaves,
      prunedLeaves: res.prunedLeaves,
      cutoffCount: res.cutoffCount,
      principalVariation: res.principalVariation,
    };
  });
}

export { alphaBetaDefinition, minimaxDefinition };
export * from "@/lib/algorithms/smps/advanced/adversarial/presets";
export * from "@/lib/algorithms/smps/advanced/adversarial/types";
