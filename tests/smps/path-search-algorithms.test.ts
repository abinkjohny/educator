import { describe, expect, it } from "vitest";
import {
  HEURISTIC_LIST,
  PATH_SEARCH_ALGORITHMS,
  PATH_SEARCH_SLUGS,
  SEARCH_GRID_PRESETS,
  astarDefinition,
  bfsDefinition,
  computeHeuristic,
  computePathCost,
  dbDfsDefinition,
  dfidDefinition,
  dijkstraDefinition,
  getPathSearchBySlug,
  idaStarDefinition,
  isValidPath,
  moveMarkerCell,
  toggleWallCell,
  toggleWeightCell,
  weightedAstarDefinition,
} from "@/lib/algorithms/smps/path-search";
import { validateTraceInvariants } from "@/lib/engine/testing";

describe("SMPS grid helpers, heuristics, and registry", () => {
  it("registers all 9 path-search algorithm slugs", () => {
    expect(PATH_SEARCH_SLUGS).toEqual([
      "bfs",
      "dfs",
      "db-dfs",
      "dfid",
      "dijkstra",
      "greedy-best-first",
      "astar",
      "weighted-astar",
      "ida-star",
    ]);
    expect(PATH_SEARCH_ALGORITHMS).toHaveLength(9);
    expect(getPathSearchBySlug("ida-star")?.metadata.slug).toBe("ida-star");
    expect(getPathSearchBySlug("nonexistent")).toBeUndefined();
  });

  it("edits walls, weights, start, and goal safely without overwriting markers", () => {
    const base = SEARCH_GRID_PRESETS[2].grid; // open field
    const withWall = toggleWallCell(base, { row: 0, col: 0 });
    expect(withWall.walls).toContain("0,0");
    expect(toggleWallCell(withWall, { row: 0, col: 0 }).walls).not.toContain("0,0");

    // Cannot wall start or goal
    expect(toggleWallCell(base, base.start).walls).toEqual([]);
    expect(toggleWallCell(base, base.goal).walls).toEqual([]);

    const weighted = toggleWeightCell(withWall, { row: 0, col: 0 }, 3);
    expect(weighted.walls).not.toContain("0,0");
    expect(weighted.weights["0,0"]).toBe(3);

    const moved = moveMarkerCell(weighted, "start", { row: 0, col: 0 });
    expect(moved.start).toEqual({ row: 0, col: 0 });
    expect(moved.weights["0,0"]).toBeUndefined();
  });

  it("computes admissible heuristics ordered <= Manhattan on 4-dir grids", () => {
    const a = { row: 1, col: 2 };
    const b = { row: 4, col: 6 };
    const manhattan = computeHeuristic(a, b, "manhattan");
    const euclidean = computeHeuristic(a, b, "euclidean");
    const chebyshev = computeHeuristic(a, b, "chebyshev");
    const zero = computeHeuristic(a, b, "zero");

    expect(manhattan).toBe(7);
    expect(euclidean).toBe(5);
    expect(chebyshev).toBe(4);
    expect(zero).toBe(0);
    for (const h of HEURISTIC_LIST) {
      expect(h.admissible4Dir).toBe(true);
      expect(computeHeuristic(a, b, h.id)).toBeLessThanOrEqual(manhattan);
    }
  });
});

describe("All 9 search algorithms invariants and completeness", () => {
  for (const alg of PATH_SEARCH_ALGORITHMS) {
    describe(alg.metadata.name, () => {
      it("passes M3 trace invariants and returns valid paths across presets", () => {
        for (const preset of SEARCH_GRID_PRESETS) {
          const trace = alg.run({
            grid: preset.grid,
            options: {
              heuristic: "manhattan",
              depthLimit: preset.defaultDepthLimit,
              weight: 1.5,
            },
          });
          expect(validateTraceInvariants(trace, alg.pseudocode)).toEqual([]);

          if (preset.id === "unreachable") {
            expect(trace.result.found).toBe(false);
          }

          if (trace.result.found) {
            expect(isValidPath(preset.grid, trace.result.path)).toBe(true);
            expect(trace.result.pathCost).toBe(
              computePathCost(preset.grid, trace.result.path),
            );
          }
        }
      });

      it("is deterministic and carries complete metadata", () => {
        const input = {
          grid: SEARCH_GRID_PRESETS[5].grid,
          options: { heuristic: "manhattan" as const, depthLimit: 10, weight: 1.5 },
        };
        const r1 = alg.run(input);
        const r2 = alg.run(input);
        expect(r1.result).toEqual(r2.result);
        expect(alg.metadata.pythonTemplate?.trim().length).toBeGreaterThan(20);
        expect(alg.metadata.practiceQuestions.length).toBeGreaterThanOrEqual(1);
      });
    });
  }
});

describe("Optimality, weighted costs, cutoffs, and w-admissibility", () => {
  it("matches exact optimal cost on unit-cost Classic Maze across BFS/DFID/Dijkstra/A*/IDA*", () => {
    const grid = SEARCH_GRID_PRESETS[0].grid;
    const bfs = bfsDefinition.run({ grid }).result;
    const dfid = dfidDefinition.run({ grid }).result;
    const dijkstra = dijkstraDefinition.run({ grid }).result;
    const astar = astarDefinition.run({ grid, options: { heuristic: "manhattan" } }).result;
    const ida = idaStarDefinition.run({ grid, options: { heuristic: "manhattan" } }).result;

    expect(bfs.found && dfid.found && dijkstra.found && astar.found && ida.found).toBe(true);
    expect(dijkstra.pathCost).toBe(bfs.pathCost);
    expect(dfid.pathCost).toBe(bfs.pathCost);
    expect(astar.pathCost).toBe(dijkstra.pathCost);
    expect(ida.pathCost).toBe(dijkstra.pathCost);
  });

  it("beats BFS on Weighted Terrain Trap (cost 10 vs BFS cost 16)", () => {
    const grid = SEARCH_GRID_PRESETS[1].grid;
    const bfs = bfsDefinition.run({ grid }).result;
    const dijkstra = dijkstraDefinition.run({ grid }).result;
    const astar = astarDefinition.run({ grid, options: { heuristic: "manhattan" } }).result;
    const ida = idaStarDefinition.run({ grid, options: { heuristic: "manhattan" } }).result;

    expect(bfs.pathCost).toBe(16);
    expect(dijkstra.pathCost).toBe(10);
    expect(astar.pathCost).toBe(10);
    expect(ida.pathCost).toBe(10);
    expect(dijkstra.pathCost).toBeLessThan(bfs.pathCost);
  });

  it("reports cutoff cleanly in DB-DFS when limit is too small", () => {
    const grid = SEARCH_GRID_PRESETS[0].grid;
    const shortRun = dbDfsDefinition.run({ grid, options: { depthLimit: 3 } }).result;
    expect(shortRun.found).toBe(false);
    expect(shortRun.outcome).toBe("cutoff");

    const wideRun = dbDfsDefinition.run({ grid, options: { depthLimit: 20 } }).result;
    expect(wideRun.found).toBe(true);
  });

  it("enforces w-admissibility bound cost <= w * C* for Weighted A*", () => {
    const grid = SEARCH_GRID_PRESETS[1].grid;
    const optimal = dijkstraDefinition.run({ grid }).result.pathCost;
    for (const w of [1, 1.5, 2, 3]) {
      const res = weightedAstarDefinition.run({
        grid,
        options: { heuristic: "manhattan", weight: w },
      }).result;
      expect(res.found).toBe(true);
      expect(res.pathCost).toBeLessThanOrEqual(w * optimal);
    }
  });
});
