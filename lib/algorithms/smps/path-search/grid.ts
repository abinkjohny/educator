import type { GridCoord, SearchGrid } from "@/lib/algorithms/smps/path-search/types";

export const DEFAULT_TERRAIN_WEIGHT = 3;
export const DEFAULT_MAX_TRACE_STEPS = 400;

/** Deterministic 4-directional expansion order: North, East, South, West. */
export const DIRECTIONS_4: readonly GridCoord[] = [
  { row: -1, col: 0 },
  { row: 0, col: 1 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
] as const;

/** The same order in words, for learners. */
export const NEIGHBOR_ORDER = "up, right, down, left";

export function coordKey(c: GridCoord): string {
  return `${c.row},${c.col}`;
}

export function sameCoord(a: GridCoord, b: GridCoord): boolean {
  return a.row === b.row && a.col === b.col;
}

export function isInBounds(grid: SearchGrid, c: GridCoord): boolean {
  return c.row >= 0 && c.row < grid.rows && c.col >= 0 && c.col < grid.cols;
}

export function isWall(grid: SearchGrid, c: GridCoord): boolean {
  if (sameCoord(c, grid.start) || sameCoord(c, grid.goal)) {
    return false;
  }
  return grid.walls.includes(coordKey(c));
}

export function cellCost(grid: SearchGrid, c: GridCoord): number {
  const key = coordKey(c);
  const raw = grid.weights[key];
  return raw !== undefined && raw >= 1 ? raw : 1;
}

export function getNeighbors(grid: SearchGrid, c: GridCoord): GridCoord[] {
  const wallSet = new Set(grid.walls);
  const out: GridCoord[] = [];
  for (const d of DIRECTIONS_4) {
    const next: GridCoord = { row: c.row + d.row, col: c.col + d.col };
    if (!isInBounds(grid, next)) continue;
    const key = coordKey(next);
    if (
      wallSet.has(key) &&
      !sameCoord(next, grid.start) &&
      !sameCoord(next, grid.goal)
    ) {
      continue;
    }
    out.push(next);
  }
  return out;
}

export function reconstructPath(
  cameFrom: ReadonlyMap<string, GridCoord>,
  start: GridCoord,
  goal: GridCoord,
): GridCoord[] {
  const path: GridCoord[] = [goal];
  let currKey = coordKey(goal);
  const startKey = coordKey(start);
  const seen = new Set<string>([currKey]);

  while (currKey !== startKey) {
    const prev = cameFrom.get(currKey);
    if (!prev) {
      return [];
    }
    const prevKey = coordKey(prev);
    if (seen.has(prevKey)) {
      return [];
    }
    seen.add(prevKey);
    path.push(prev);
    currKey = prevKey;
  }
  path.reverse();
  return path;
}

export function computePathCost(grid: SearchGrid, path: readonly GridCoord[]): number {
  if (path.length <= 1) return 0;
  let total = 0;
  for (let i = 1; i < path.length; i += 1) {
    total += cellCost(grid, path[i]);
  }
  return total;
}

export function isValidPath(grid: SearchGrid, path: readonly GridCoord[]): boolean {
  if (path.length === 0) return false;
  if (!sameCoord(path[0], grid.start) || !sameCoord(path[path.length - 1], grid.goal)) {
    return false;
  }
  const wallSet = new Set(grid.walls);
  for (let i = 0; i < path.length; i += 1) {
    const curr = path[i];
    if (!isInBounds(grid, curr)) return false;
    if (
      wallSet.has(coordKey(curr)) &&
      !sameCoord(curr, grid.start) &&
      !sameCoord(curr, grid.goal)
    ) {
      return false;
    }
    if (i > 0) {
      const prev = path[i - 1];
      const manhattan = Math.abs(curr.row - prev.row) + Math.abs(curr.col - prev.col);
      if (manhattan !== 1) return false;
    }
  }
  return true;
}

export function toggleWallCell(grid: SearchGrid, cell: GridCoord): SearchGrid {
  if (sameCoord(cell, grid.start) || sameCoord(cell, grid.goal)) {
    return grid;
  }
  const key = coordKey(cell);
  const exists = grid.walls.includes(key);
  const nextWalls = exists
    ? grid.walls.filter((k) => k !== key)
    : [...grid.walls, key];
  const nextWeights = { ...grid.weights };
  if (!exists) {
    delete nextWeights[key];
  }
  return { ...grid, walls: nextWalls, weights: nextWeights };
}

export function toggleWeightCell(
  grid: SearchGrid,
  cell: GridCoord,
  weight: number = DEFAULT_TERRAIN_WEIGHT,
): SearchGrid {
  if (sameCoord(cell, grid.start) || sameCoord(cell, grid.goal)) {
    return grid;
  }
  const key = coordKey(cell);
  const nextWeights = { ...grid.weights };
  if (nextWeights[key] !== undefined) {
    delete nextWeights[key];
  } else {
    nextWeights[key] = weight;
  }
  return {
    ...grid,
    walls: grid.walls.filter((k) => k !== key),
    weights: nextWeights,
  };
}

export function moveMarkerCell(
  grid: SearchGrid,
  which: "start" | "goal",
  cell: GridCoord,
): SearchGrid {
  if (!isInBounds(grid, cell)) return grid;
  if (which === "start" && sameCoord(cell, grid.goal)) return grid;
  if (which === "goal" && sameCoord(cell, grid.start)) return grid;
  const key = coordKey(cell);
  const nextWeights = { ...grid.weights };
  delete nextWeights[key];
  return {
    ...grid,
    [which]: cell,
    walls: grid.walls.filter((k) => k !== key),
    weights: nextWeights,
  };
}

export interface SearchGridPreset {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly defaultDepthLimit: number;
  readonly grid: SearchGrid;
}

export const SEARCH_GRID_PRESETS: readonly SearchGridPreset[] = [
  {
    id: "classic-maze",
    label: "Classic Maze",
    description: "Balanced walls comparing uninformed, Dijkstra, and heuristic search.",
    defaultDepthLimit: 12,
    grid: {
      rows: 6,
      cols: 8,
      start: { row: 4, col: 0 },
      goal: { row: 1, col: 7 },
      walls: ["1,2", "2,2", "3,2", "4,2", "4,4", "3,4", "2,4", "2,5", "1,5"],
      weights: {},
    },
  },
  {
    id: "weighted-trap",
    label: "Weighted Terrain Trap",
    description:
      "Mud cells cost 3 to enter: BFS picks 6 hops (cost 16) while Dijkstra/A*/IDA* detour around (10 hops, cost 10).",
    defaultDepthLimit: 12,
    grid: {
      rows: 5,
      cols: 7,
      start: { row: 2, col: 0 },
      goal: { row: 2, col: 6 },
      walls: [],
      weights: {
        "1,1": 3, "1,2": 3, "1,3": 3, "1,4": 3, "1,5": 3,
        "2,1": 3, "2,2": 3, "2,3": 3, "2,4": 3, "2,5": 3,
        "3,1": 3, "3,2": 3, "3,3": 3, "3,4": 3, "3,5": 3,
      },
    },
  },
  {
    id: "open-field",
    label: "Open Field",
    description: "Zero obstacles — highlights how heuristics cut expanded nodes drastically.",
    defaultDepthLimit: 10,
    grid: {
      rows: 6,
      cols: 8,
      start: { row: 2, col: 1 },
      goal: { row: 2, col: 6 },
      walls: [],
      weights: {},
    },
  },
  {
    id: "detour-trap",
    label: "Greedy Detour Trap",
    description:
      "A wall hides the goal. Greedy Best-First walks into the pocket in front of it and ends with cost 16, while A* finds the best path, cost 12.",
    defaultDepthLimit: 14,
    grid: {
      rows: 6,
      cols: 7,
      start: { row: 2, col: 0 },
      goal: { row: 2, col: 6 },
      walls: ["0,3", "1,3", "2,3", "3,3", "4,3", "4,2", "2,1"],
      weights: {},
    },
  },
  {
    id: "unreachable",
    label: "Unreachable Goal",
    description: "Goal is completely walled off — verifies finite-graph completeness.",
    defaultDepthLimit: 12,
    grid: {
      rows: 5,
      cols: 6,
      start: { row: 2, col: 0 },
      goal: { row: 2, col: 5 },
      walls: ["1,4", "1,5", "2,4", "3,4", "3,5"],
      weights: {},
    },
  },
  {
    id: "tiny-exam",
    label: "Tiny Exam Grid",
    description: "Compact 4×4 grid ideal for hand tracing OPEN/CLOSED sets.",
    defaultDepthLimit: 6,
    grid: {
      rows: 4,
      cols: 4,
      start: { row: 0, col: 0 },
      goal: { row: 3, col: 3 },
      walls: ["1,1", "1,2", "2,2"],
      weights: {},
    },
  },
] as const;
