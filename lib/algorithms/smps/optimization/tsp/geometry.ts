import type { TspCity, TspEdge } from "@/lib/algorithms/smps/optimization/tsp/types";

export const TSP_CANVAS_MIN = 6;
export const TSP_CANVAS_MAX = 94;
export const TSP_MAX_CITIES = 16;
export const TSP_MIN_CITIES = 3;
export const TSP_EXACT_MAX_CITIES = 9;
export const TSP_DEFAULT_SEED = 42;

export function clampCityCoord(value: number): number {
  if (!Number.isFinite(value)) {
    return 50;
  }
  return Math.round(Math.min(TSP_CANVAS_MAX, Math.max(TSP_CANVAS_MIN, value)) * 10) / 10;
}

export function euclideanDistance(a: TspCity, b: TspCity): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Symmetric Euclidean distance matrix indexed by city array position. */
export function buildDistanceMatrix(cities: readonly TspCity[]): number[][] {
  const n = cities.length;
  const matrix: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      const d = euclideanDistance(cities[i], cities[j]);
      matrix[i][j] = d;
      matrix[j][i] = d;
    }
  }
  return matrix;
}

/** Computes closed Hamiltonian cycle length using a precomputed matrix. */
export function tourLength(
  tour: readonly number[],
  dist: readonly (readonly number[])[],
): number {
  const n = tour.length;
  if (n < 2) {
    return 0;
  }
  let total = 0;
  for (let i = 0; i < n; i += 1) {
    const a = tour[i];
    const b = tour[(i + 1) % n];
    total += dist[a][b];
  }
  return total;
}

/** Computes open path length (used while constructing partial tours). */
export function openPathLength(
  path: readonly number[],
  dist: readonly (readonly number[])[],
): number {
  let total = 0;
  for (let i = 0; i < path.length - 1; i += 1) {
    total += dist[path[i]][path[i + 1]];
  }
  return total;
}

/** Validates that `tour` is a permutation of `0..cityCount-1`. */
export function isValidTour(tour: readonly number[], cityCount: number): boolean {
  if (cityCount < 0 || tour.length !== cityCount) {
    return false;
  }
  const seen = new Uint8Array(cityCount);
  for (let i = 0; i < cityCount; i += 1) {
    const idx = tour[i];
    if (!Number.isInteger(idx) || idx < 0 || idx >= cityCount || seen[idx] === 1) {
      return false;
    }
    seen[idx] = 1;
  }
  return true;
}

/** Rotates a valid tour so `startIndex` appears first while keeping edge order. */
export function rotateTour(tour: readonly number[], startIndex: number): number[] {
  const pos = tour.indexOf(startIndex);
  if (pos <= 0) {
    return [...tour];
  }
  return [...tour.slice(pos), ...tour.slice(0, pos)];
}

/** Reverses slice `[i, j]` in-place on a cloned array (2-opt move). */
export function applyTwoOptSwap(
  tour: readonly number[],
  i: number,
  j: number,
): number[] {
  const next = [...tour];
  let left = i;
  let right = j;
  while (left < right) {
    const tmp = next[left];
    next[left] = next[right];
    next[right] = tmp;
    left += 1;
    right -= 1;
  }
  return next;
}

/**
 * Exact O(1) cost change for reversing segment `[i, j]` (breaking edges
 * `(i-1, i)` and `(j, j+1)` and adding `(i-1, j)` and `(i, j+1)`).
 */
export function twoOptDelta(
  tour: readonly number[],
  i: number,
  j: number,
  dist: readonly (readonly number[])[],
): number {
  const n = tour.length;
  const a = tour[(i - 1 + n) % n];
  const b = tour[i];
  const c = tour[j];
  const d = tour[(j + 1) % n];
  return dist[a][c] + dist[b][d] - (dist[a][b] + dist[c][d]);
}

export function tourToEdges(tour: readonly number[], closed = true): TspEdge[] {
  const edges: TspEdge[] = [];
  if (tour.length < 2) {
    return edges;
  }
  const limit = closed ? tour.length : tour.length - 1;
  for (let i = 0; i < limit; i += 1) {
    edges.push({ from: tour[i], to: tour[(i + 1) % tour.length] });
  }
  return edges;
}

/** Deterministic Nearest Neighbor tour construction (used by NN & as seed tour). */
export function buildNearestNeighborTour(
  dist: readonly (readonly number[])[],
  startIndex = 0,
): number[] {
  const n = dist.length;
  if (n === 0) {
    return [];
  }
  const safeStart = Math.max(0, Math.min(n - 1, Math.trunc(startIndex)));
  const visited = new Uint8Array(n);
  const tour: number[] = [safeStart];
  visited[safeStart] = 1;

  while (tour.length < n) {
    const current = tour[tour.length - 1];
    let bestNext = -1;
    let bestDist = Infinity;
    for (let candidate = 0; candidate < n; candidate += 1) {
      if (visited[candidate] === 1) {
        continue;
      }
      const d = dist[current][candidate];
      if (d < bestDist - 1e-12) {
        bestDist = d;
        bestNext = candidate;
      }
    }
    visited[bestNext] = 1;
    tour.push(bestNext);
  }
  return tour;
}

export function formatCost(cost: number): string {
  return Number.isFinite(cost) ? cost.toFixed(1) : "—";
}

export function nextCityLabel(cities: readonly TspCity[]): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const used = new Set(cities.map((c) => c.label));
  for (const ch of alphabet) {
    if (!used.has(ch)) {
      return ch;
    }
  }
  return `C${cities.length + 1}`;
}

export function addCity(
  cities: readonly TspCity[],
  x: number,
  y: number,
): readonly TspCity[] {
  if (cities.length >= TSP_MAX_CITIES) {
    return cities;
  }
  const maxId = cities.reduce((acc, c) => Math.max(acc, c.id), -1);
  return [
    ...cities,
    {
      id: maxId + 1,
      label: nextCityLabel(cities),
      x: clampCityCoord(x),
      y: clampCityCoord(y),
    },
  ];
}

export function moveCity(
  cities: readonly TspCity[],
  cityId: number,
  x: number,
  y: number,
): readonly TspCity[] {
  const cx = clampCityCoord(x);
  const cy = clampCityCoord(y);
  return cities.map((city) =>
    city.id === cityId ? { ...city, x: cx, y: cy } : city,
  );
}

export function removeCity(
  cities: readonly TspCity[],
  cityId: number,
): readonly TspCity[] {
  if (cities.length <= TSP_MIN_CITIES) {
    return cities;
  }
  return cities.filter((city) => city.id !== cityId);
}

export function normalizePheromoneMatrix(
  raw: readonly (readonly number[])[],
): number[][] {
  let maxVal = 0;
  for (let i = 0; i < raw.length; i += 1) {
    for (let j = i + 1; j < raw.length; j += 1) {
      if (raw[i][j] > maxVal) {
        maxVal = raw[i][j];
      }
    }
  }
  if (maxVal <= 0) {
    return raw.map((row) => row.map(() => 0));
  }
  return raw.map((row) =>
    row.map((val) => Math.round((val / maxVal) * 1000) / 1000),
  );
}
