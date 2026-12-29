import { nQueensDefinition } from "@/lib/algorithms/daa/backtracking";
import { knapsack01Definition } from "@/lib/algorithms/daa/dynamic-programming";
import { activitySelectionDefinition } from "@/lib/algorithms/daa/greedy";
import type { DaaTopicSlug, DaaTopicSummary } from "@/lib/algorithms/daa/types";

export const DAA_TOPICS: readonly DaaTopicSummary[] = [
  {
    slug: "complexity",
    name: "Asymptotic Complexity",
    category: "analysis",
    everydaySummary:
      "Compare how fast algorithms slow down as input grows from 10 items to 1,000,000.",
    examSummary:
      "Formal Big O, Big Omega, Big Theta bounds, best/average/worst cases, and 8 growth classes.",
  },
  {
    slug: "greedy",
    name: activitySelectionDefinition.metadata.name,
    category: "paradigm",
    everydaySummary: activitySelectionDefinition.metadata.everyday.summary,
    examSummary: activitySelectionDefinition.metadata.exam.formalDefinition,
  },
  {
    slug: "dynamic-programming",
    name: knapsack01Definition.metadata.name,
    category: "paradigm",
    everydaySummary: knapsack01Definition.metadata.everyday.summary,
    examSummary: knapsack01Definition.metadata.exam.formalDefinition,
  },
  {
    slug: "backtracking",
    name: nQueensDefinition.metadata.name,
    category: "paradigm",
    everydaySummary: nQueensDefinition.metadata.everyday.summary,
    examSummary: nQueensDefinition.metadata.exam.formalDefinition,
  },
  {
    slug: "master-theorem",
    name: "Master Theorem Solver",
    category: "recurrence",
    everydaySummary:
      "Quickly solve divide-and-conquer recurrences by seeing whether work dominates at the leaves, balances evenly, or dominates at the top.",
    examSummary:
      "Interactive solver for T(n) = aT(n/b) + Θ(n^d log^k n) with Cases 1–3, regularity notes, and gap limitations.",
  },
] as const;

export const DAA_TOPIC_SLUGS: readonly DaaTopicSlug[] = DAA_TOPICS.map(
  (topic) => topic.slug,
);

export function getDaaTopicBySlug(slug: string): DaaTopicSummary | undefined {
  return DAA_TOPICS.find((topic) => topic.slug === slug);
}

export {
  activitySelectionDefinition,
  knapsack01Definition,
  nQueensDefinition,
};
export * from "@/lib/algorithms/daa/complexity";
export * from "@/lib/algorithms/daa/master-theorem";
export * from "@/lib/algorithms/daa/presets";
export * from "@/lib/algorithms/daa/types";
