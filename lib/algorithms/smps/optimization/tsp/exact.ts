import {
  TSP_EXACT_MAX_CITIES,
  buildDistanceMatrix,
} from "@/lib/algorithms/smps/optimization/tsp/geometry";
import type {
  TspCity,
  TspExactSolution,
} from "@/lib/algorithms/smps/optimization/tsp/types";

/**
 * Exact branch-and-bound solver for small symmetric Euclidean TSP instances
 * (`n <= 9`) used as an optimality-gap baseline in tests and the TSP Arena.
 *
 * Fixes city 0 as origin and prunes symmetric reversals (`path[1] > path[n-1]`),
 * exploring at most `(n-1)! / 2` complete tours. Returns `null` when
 * `cities.length > TSP_EXACT_MAX_CITIES` or `cities.length < 3`.
 */
export function solveTspExact(cities: readonly TspCity[]): TspExactSolution | null {
  const n = cities.length;
  if (n < 3 || n > TSP_EXACT_MAX_CITIES) {
    return null;
  }

  const dist = buildDistanceMatrix(cities);
  const visited = new Uint8Array(n);
  const path = new Array<number>(n);
  path[0] = 0;
  visited[0] = 1;

  let bestCost = Infinity;
  let bestTour: number[] = [];
  let statesExplored = 0;

  function dfs(depth: number, currentCost: number): void {
    statesExplored += 1;
    if (currentCost >= bestCost - 1e-12) {
      return;
    }

    if (depth === n) {
      // Canonicalize undirected cycle orientation so mirror duplicates are skipped.
      if (path[1] > path[n - 1]) {
        return;
      }
      const total = currentCost + dist[path[n - 1]][0];
      if (total < bestCost - 1e-12) {
        bestCost = total;
        bestTour = [...path];
      }
      return;
    }

    const prev = path[depth - 1];
    for (let next = 1; next < n; next += 1) {
      if (visited[next] === 1) {
        continue;
      }
      visited[next] = 1;
      path[depth] = next;
      dfs(depth + 1, currentCost + dist[prev][next]);
      visited[next] = 0;
    }
  }

  dfs(1, 0);

  return {
    tour: bestTour,
    cost: bestCost,
    statesExplored,
  };
}
