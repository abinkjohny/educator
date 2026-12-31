import type {
  GameNode,
  GameTreePreset,
} from "@/lib/algorithms/smps/advanced/adversarial/types";

/**
 * Curated zero-sum game trees demonstrating classic textbook backup values,
 * best-case move ordering (high pruning), and worst-case ordering (zero pruning).
 */
export const GAME_TREE_PRESETS: readonly GameTreePreset[] = [
  {
    id: "classic-2-ply",
    name: "Classic Exam Tree (2-ply)",
    description:
      "The standard Russell & Norvig two-ply tree: one MAX move, then one MIN reply ([3,12,8], [2,4,6], [14,5,2]). The root value is 3 and Alpha-Beta prunes 2 leaves in branch C.",
    root: {
      id: "A",
      label: "A",
      role: "MAX",
      children: [
        {
          id: "B",
          label: "B",
          role: "MIN",
          children: [
            { id: "B1", label: "B1", role: "MAX", value: 3 },
            { id: "B2", label: "B2", role: "MAX", value: 12 },
            { id: "B3", label: "B3", role: "MAX", value: 8 },
          ],
        },
        {
          id: "C",
          label: "C",
          role: "MIN",
          children: [
            { id: "C1", label: "C1", role: "MAX", value: 2 },
            { id: "C2", label: "C2", role: "MAX", value: 4 },
            { id: "C3", label: "C3", role: "MAX", value: 6 },
          ],
        },
        {
          id: "D",
          label: "D",
          role: "MIN",
          children: [
            { id: "D1", label: "D1", role: "MAX", value: 14 },
            { id: "D2", label: "D2", role: "MAX", value: 5 },
            { id: "D3", label: "D3", role: "MAX", value: 2 },
          ],
        },
      ],
    },
  },
  {
    id: "best-order",
    name: "High-Pruning Ordered Tree",
    description:
      "Optimal MAX branch placed first ([14,10,12], [5,2,1], [4,7,3]): Alpha-Beta immediately triggers beta <= alpha cutoffs in branches C and D, skipping 4 of 9 leaves.",
    root: {
      id: "A",
      label: "A",
      role: "MAX",
      children: [
        {
          id: "B",
          label: "B",
          role: "MIN",
          children: [
            { id: "B1", label: "B1", role: "MAX", value: 14 },
            { id: "B2", label: "B2", role: "MAX", value: 10 },
            { id: "B3", label: "B3", role: "MAX", value: 12 },
          ],
        },
        {
          id: "C",
          label: "C",
          role: "MIN",
          children: [
            { id: "C1", label: "C1", role: "MAX", value: 5 },
            { id: "C2", label: "C2", role: "MAX", value: 2 },
            { id: "C3", label: "C3", role: "MAX", value: 1 },
          ],
        },
        {
          id: "D",
          label: "D",
          role: "MIN",
          children: [
            { id: "D1", label: "D1", role: "MAX", value: 4 },
            { id: "D2", label: "D2", role: "MAX", value: 7 },
            { id: "D3", label: "D3", role: "MAX", value: 3 },
          ],
        },
      ],
    },
  },
  {
    id: "reverse-order",
    name: "Worst-Order Tree (No Pruning)",
    description:
      "Branches ordered strictly worst-to-best ([2,5,1], [4,6,3], [8,9,10]): alpha never exceeds beta before the last leaf, so Alpha-Beta evaluates all 9 leaves.",
    root: {
      id: "A",
      label: "A",
      role: "MAX",
      children: [
        {
          id: "B",
          label: "B",
          role: "MIN",
          children: [
            { id: "B1", label: "B1", role: "MAX", value: 2 },
            { id: "B2", label: "B2", role: "MAX", value: 5 },
            { id: "B3", label: "B3", role: "MAX", value: 1 },
          ],
        },
        {
          id: "C",
          label: "C",
          role: "MIN",
          children: [
            { id: "C1", label: "C1", role: "MAX", value: 4 },
            { id: "C2", label: "C2", role: "MAX", value: 6 },
            { id: "C3", label: "C3", role: "MAX", value: 3 },
          ],
        },
        {
          id: "D",
          label: "D",
          role: "MIN",
          children: [
            { id: "D1", label: "D1", role: "MAX", value: 8 },
            { id: "D2", label: "D2", role: "MAX", value: 9 },
            { id: "D3", label: "D3", role: "MAX", value: 10 },
          ],
        },
      ],
    },
  },
];

export function getGameTreePresetById(id: string): GameTreePreset {
  return GAME_TREE_PRESETS.find((p) => p.id === id) ?? GAME_TREE_PRESETS[0];
}

export function isLeafNode(node: GameNode): boolean {
  return !node.children || node.children.length === 0;
}

export function collectLeaves(node: GameNode): GameNode[] {
  if (isLeafNode(node)) return [node];
  return (node.children ?? []).flatMap((child) => collectLeaves(child));
}

export function countLeaves(node: GameNode): number {
  return collectLeaves(node).length;
}

/** Pure immutable update of a single leaf utility value. */
export function updateLeafValue(
  node: GameNode,
  leafId: string,
  newValue: number,
): GameNode {
  if (isLeafNode(node)) {
    return node.id === leafId ? { ...node, value: newValue } : node;
  }
  return {
    ...node,
    children: (node.children ?? []).map((child) =>
      updateLeafValue(child, leafId, newValue),
    ),
  };
}
