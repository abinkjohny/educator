import type {
  LandscapeCoord,
  LandscapePreset,
  MoveDirection,
} from "@/lib/algorithms/smps/optimization/local-search/types";

export const LOCAL_SEARCH_DEFAULT_SEED = 42;

export function coordKey(c: LandscapeCoord): string {
  return `${c.row},${c.col}`;
}

export function formatCoord(c: LandscapeCoord, landscape: LandscapePreset): string {
  return landscape.kind === "1d" ? `x=${c.col}` : `(${c.row}, ${c.col})`;
}

export function valueAt(landscape: LandscapePreset, c: LandscapeCoord): number {
  return landscape.grid[c.row][c.col];
}

export function isValidCoord(landscape: LandscapePreset, c: LandscapeCoord): boolean {
  const rows = landscape.grid.length;
  const cols = landscape.grid[0]?.length ?? 0;
  return (
    Number.isInteger(c.row) &&
    Number.isInteger(c.col) &&
    c.row >= 0 &&
    c.row < rows &&
    c.col >= 0 &&
    c.col < cols
  );
}

/** The direction of a single step from one cell to a neighbor. */
export function moveDirection(from: LandscapeCoord, to: LandscapeCoord): MoveDirection {
  if (to.row !== from.row) return to.row < from.row ? "up" : "down";
  return to.col < from.col ? "left" : "right";
}

/**
 * Deterministic neighbor order:
 * - 1D: left (`col - 1`), right (`col + 1`)
 * - 2D: axis-aligned N, E, S, W (deliberately demonstrating diagonal ridge stalls!)
 */
export function getLandscapeNeighbors(
  landscape: LandscapePreset,
  c: LandscapeCoord,
): LandscapeCoord[] {
  if (landscape.kind === "1d") {
    const out: LandscapeCoord[] = [];
    if (c.col > 0) out.push({ row: 0, col: c.col - 1 });
    if (c.col < landscape.grid[0].length - 1) out.push({ row: 0, col: c.col + 1 });
    return out;
  }

  const dirs: readonly LandscapeCoord[] = [
    { row: -1, col: 0 },
    { row: 0, col: 1 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
  ];
  const out: LandscapeCoord[] = [];
  for (const d of dirs) {
    const next = { row: c.row + d.row, col: c.col + d.col };
    if (isValidCoord(landscape, next)) {
      out.push(next);
    }
  }
  return out;
}

/**
 * Curated discrete elevation landscapes guaranteed to demonstrate:
 * 1. Local Maximum Trap (1D): HC stalls at x=4 (h=55) while global peak x=10 is h=95.
 * 2. Flat Plateau (1D): HC stalls at x=2 (h=40) facing equal neighbors at x=3..6.
 * 3. Diagonal Ridge (2D): axis-aligned HC stalls at (2, 2) (h=70) because all N/E/S/W
 *    neighbors are strictly lower even though diagonal (3, 3) climbs to peak (5, 5) = 98!
 * 4. Multi-Modal Rugged (1D): multiple peaks of escalating heights.
 * 5. Hidden Summit (2D): HC stalls at (0, 2) (h=60). Tabu Search passes the summit (3, 1)
 *    (h=95) while going left is forbidden, so only the aspiration rule lets it in.
 */
export const LANDSCAPE_PRESETS: readonly LandscapePreset[] = [
  {
    id: "local-max-trap",
    name: "Local Maximum Trap (1D)",
    trapType: "local_max",
    kind: "1d",
    description:
      "Classic decoy hill near the start (x=4, height 55) separated by a deep valley from the true peak (x=10, height 95).",
    grid: [[18, 28, 39, 48, 55, 42, 25, 36, 58, 79, 95, 76, 48, 22]],
    start: { row: 0, col: 1 },
    globalMax: { row: 0, col: 10 },
    globalMaxValue: 95,
  },
  {
    id: "flat-plateau",
    name: "Flat Plateau (1D)",
    trapType: "plateau",
    kind: "1d",
    description:
      "A broad flat shoulder (height 40 across x=2..6) gives steepest-ascent Hill Climbing zero gradient toward the global peak at x=9 (92).",
    grid: [[15, 28, 40, 40, 40, 40, 40, 56, 74, 92, 70, 44, 24, 12]],
    start: { row: 0, col: 0 },
    globalMax: { row: 0, col: 9 },
    globalMaxValue: 92,
  },
  {
    id: "diagonal-ridge",
    name: "Diagonal Ridge (2D)",
    trapType: "ridge",
    kind: "2d",
    description:
      "Axis-aligned N/E/S/W moves fall off the ridge sides, trapping Hill Climbing at (2, 2) = 70 even though diagonal steps climb straight to (5, 5) = 98.",
    grid: [
      [25, 18, 12, 8, 5, 4],
      [19, 46, 30, 18, 10, 6],
      [12, 32, 70, 40, 22, 12],
      [8, 18, 42, 78, 48, 26],
      [5, 10, 24, 52, 88, 60],
      [3, 6, 14, 30, 64, 98],
    ],
    start: { row: 2, col: 2 },
    globalMax: { row: 5, col: 5 },
    globalMaxValue: 98,
  },
  {
    id: "multi-modal",
    name: "Multi-Modal Rugged (1D)",
    trapType: "multi_modal",
    kind: "1d",
    description:
      "Three distinct hills of heights 50, 68, and 96 separated by narrow troughs. Compare which solvers get past the first two.",
    grid: [[20, 38, 50, 32, 16, 44, 68, 50, 22, 18, 48, 76, 96, 62]],
    start: { row: 0, col: 0 },
    globalMax: { row: 0, col: 12 },
    globalMaxValue: 96,
  },
  {
    id: "hidden-summit",
    name: "Hidden Summit (2D)",
    trapType: "local_max",
    kind: "2d",
    description:
      "The way down from the decoy peak (0, 2) = 60 passes the summit (3, 1) = 95 on its left. Tabu Search may not go left at that moment, so it needs the aspiration rule to get there.",
    grid: [
      [30, 45, 60, 38, 26],
      [18, 42, 50, 34, 22],
      [14, 16, 40, 30, 20],
      [62, 95, 54, 32, 18],
      [48, 70, 46, 28, 12],
    ],
    start: { row: 0, col: 0 },
    globalMax: { row: 3, col: 1 },
    globalMaxValue: 95,
  },
];

export function getLandscapePresetById(id: string): LandscapePreset {
  return LANDSCAPE_PRESETS.find((p) => p.id === id) ?? LANDSCAPE_PRESETS[0];
}
