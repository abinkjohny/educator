import { aoStarDefinition } from "@/lib/algorithms/smps/advanced/planning/ao-star";
import { goalStackPlanningDefinition } from "@/lib/algorithms/smps/advanced/planning/blocks-world";
import type { PlanningSlug } from "@/lib/algorithms/smps/advanced/planning/types";

export const PLANNING_SLUGS: readonly PlanningSlug[] = [
  "ao-star",
  "goal-stack-planning",
] as const;

export const PLANNING_NAV_ITEMS: readonly {
  readonly slug: PlanningSlug;
  readonly name: string;
}[] = [
  { slug: "ao-star", name: "AO* Search" },
  { slug: "goal-stack-planning", name: "Goal Stack Planning" },
];

export { aoStarDefinition, goalStackPlanningDefinition };
export * from "@/lib/algorithms/smps/advanced/planning/ao-star";
export * from "@/lib/algorithms/smps/advanced/planning/blocks-world";
export * from "@/lib/algorithms/smps/advanced/planning/types";
