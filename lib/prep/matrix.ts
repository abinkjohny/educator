import {
  activitySelectionDefinition,
  knapsack01Definition,
  nQueensDefinition,
} from "@/lib/algorithms/daa";
import { DSA_ALGORITHMS } from "@/lib/algorithms/dsa";
import { ADVERSARIAL_ALGORITHMS } from "@/lib/algorithms/smps/advanced/adversarial";
import { CSP_ALGORITHMS } from "@/lib/algorithms/smps/advanced/csp";
import {
  aoStarDefinition,
  goalStackPlanningDefinition,
} from "@/lib/algorithms/smps/advanced/planning";
import { LOCAL_SEARCH_ALGORITHMS } from "@/lib/algorithms/smps/optimization/local-search";
import { TSP_SOLVERS } from "@/lib/algorithms/smps/optimization/tsp";
import { PATH_SEARCH_ALGORITHMS } from "@/lib/algorithms/smps/path-search";
import type { AlgorithmMetadata } from "@/lib/engine/metadata";
import type { PageHref } from "@/lib/navigation";
import type { PrepTrack, RevisionMatrixRow } from "@/lib/prep/types";

function fmtGuarantee(g?: { value: boolean | "conditional" }): string {
  if (!g) return "N/A";
  if (g.value === true) return "Yes";
  if (g.value === "conditional") return "Conditional";
  return "No";
}

function toRow(
  meta: AlgorithmMetadata,
  track: PrepTrack,
  labHref: PageHref,
): RevisionMatrixRow {
  return {
    id: meta.id,
    algorithm: meta.name,
    track,
    timeBest: meta.complexity.best,
    timeAverage: meta.complexity.average,
    timeWorst: meta.complexity.worst,
    space: meta.complexity.space,
    completeness: fmtGuarantee(meta.completeness),
    optimality: fmtGuarantee(meta.optimality),
    dataStructure: meta.dataStructure,
    pitfalls: meta.exam.commonMistakes[0] ?? "Verify assumptions before applying.",
    labHref,
    pythonTemplate: meta.pythonTemplate ?? "# No Python template available.",
  };
}

/** Aggregated straight from live algorithm registries — zero duplicated tables. */
export const REVISION_MATRIX: readonly RevisionMatrixRow[] = [
  ...DSA_ALGORITHMS.map((e) =>
    toRow(e.definition.metadata, "dsa", `/dsa/${e.slug}`),
  ),
  toRow(activitySelectionDefinition.metadata, "daa", "/daa/greedy"),
  toRow(knapsack01Definition.metadata, "daa", "/daa/dynamic-programming"),
  toRow(nQueensDefinition.metadata, "daa", "/daa/backtracking"),
  ...PATH_SEARCH_ALGORITHMS.map((a) =>
    toRow(a.metadata, "smps", `/smps/path-search/${a.metadata.slug}`),
  ),
  ...TSP_SOLVERS.map((a) =>
    toRow(a.metadata, "smps", `/smps/optimization/tsp/${a.metadata.slug}`),
  ),
  ...LOCAL_SEARCH_ALGORITHMS.map((a) =>
    toRow(a.metadata, "smps", `/smps/optimization/local-search/${a.metadata.slug}`),
  ),
  ...ADVERSARIAL_ALGORITHMS.map((a) =>
    toRow(a.metadata, "smps", `/smps/advanced/adversarial/${a.metadata.slug}`),
  ),
  toRow(aoStarDefinition.metadata, "smps", "/smps/advanced/planning/ao-star"),
  toRow(
    goalStackPlanningDefinition.metadata,
    "smps",
    "/smps/advanced/planning/goal-stack-planning",
  ),
  ...CSP_ALGORITHMS.map((a) =>
    toRow(a.metadata, "smps", `/smps/advanced/csp/${a.metadata.slug}`),
  ),
];
