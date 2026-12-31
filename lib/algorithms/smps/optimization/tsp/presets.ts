import type { TspPreset } from "@/lib/algorithms/smps/optimization/tsp/types";

/**
 * Curated deterministic TSP layouts spanning exact-solvable exam examples
 * (`n <= 9`) and a larger clustered heuristic comparison (`n = 10`).
 */
export const TSP_PRESETS: readonly TspPreset[] = [
  {
    id: "crossing-trap",
    name: "Crossing Trap (8 cities)",
    description:
      "Greedy Nearest Neighbor picks a costly detour with crossing edges (~8% suboptimal); 2-Opt uncrosses it and metaheuristics can close the remaining gap.",
    cities: [
      { id: 0, label: "A", x: 50, y: 44 },
      { id: 1, label: "B", x: 50, y: 56 },
      { id: 2, label: "C", x: 36, y: 38 },
      { id: 3, label: "D", x: 64, y: 38 },
      { id: 4, label: "E", x: 20, y: 20 },
      { id: 5, label: "F", x: 80, y: 20 },
      { id: 6, label: "G", x: 20, y: 80 },
      { id: 7, label: "H", x: 80, y: 80 },
    ],
  },
  {
    id: "classic-6",
    name: "Classic Exam (6 cities)",
    description:
      "Small 6-city map fast enough to trace by hand and compare directly against the exact optimal tour.",
    cities: [
      { id: 0, label: "A", x: 18, y: 26 },
      { id: 1, label: "B", x: 52, y: 18 },
      { id: 2, label: "C", x: 82, y: 34 },
      { id: 3, label: "D", x: 74, y: 78 },
      { id: 4, label: "E", x: 40, y: 72 },
      { id: 5, label: "F", x: 20, y: 58 },
    ],
  },
  {
    id: "tiny-4",
    name: "Tiny Intro (4 cities)",
    description:
      "Minimal rectangle-plus-offset example where only 3 distinct undirected tours exist.",
    cities: [
      { id: 0, label: "A", x: 22, y: 24 },
      { id: 1, label: "B", x: 76, y: 22 },
      { id: 2, label: "C", x: 78, y: 76 },
      { id: 3, label: "D", x: 24, y: 74 },
    ],
  },
  {
    id: "circle-8",
    name: "Perimeter Ring (8 cities)",
    description:
      "Convex ring where the perimeter cycle is uniquely optimal — useful for checking whether metaheuristics untangle crossings.",
    cities: [
      { id: 0, label: "A", x: 50, y: 14 },
      { id: 1, label: "B", x: 75, y: 25 },
      { id: 2, label: "C", x: 86, y: 50 },
      { id: 3, label: "D", x: 75, y: 75 },
      { id: 4, label: "E", x: 50, y: 86 },
      { id: 5, label: "F", x: 25, y: 75 },
      { id: 6, label: "G", x: 14, y: 50 },
      { id: 7, label: "H", x: 25, y: 25 },
    ],
  },
  {
    id: "clustered-10",
    name: "Clustered Hubs (10 cities)",
    description:
      "Four small groups of cities with gaps between them. The exact answer is only computed for up to 9 cities, so here the solvers compete with each other.",
    cities: [
      { id: 0, label: "A", x: 16, y: 26 },
      { id: 1, label: "B", x: 28, y: 18 },
      { id: 2, label: "C", x: 32, y: 34 },
      { id: 3, label: "D", x: 20, y: 42 },
      { id: 4, label: "E", x: 18, y: 72 },
      { id: 5, label: "F", x: 34, y: 76 },
      { id: 6, label: "G", x: 72, y: 24 },
      { id: 7, label: "H", x: 84, y: 36 },
      { id: 8, label: "I", x: 78, y: 72 },
      { id: 9, label: "J", x: 64, y: 64 },
    ],
  },
];

export function getTspPresetById(id: string): TspPreset {
  return TSP_PRESETS.find((preset) => preset.id === id) ?? TSP_PRESETS[0];
}
