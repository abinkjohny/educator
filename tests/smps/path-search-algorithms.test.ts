import { describe, expect, it } from "vitest";
import {
  HEURISTIC_LIST,
  NEIGHBOR_ORDER,
  PATH_SEARCH_ALGORITHMS,
  PATH_SEARCH_SLUGS,
  SEARCH_GRID_PRESETS,
  astarDefinition,
  bfsDefinition,
  computeHeuristic,
  computePathCost,
  coordKey,
  dbDfsDefinition,
  dfsDefinition,
  dfidDefinition,
  dijkstraDefinition,
  getNeighbors,
  getPathSearchBySlug,
  idaStarDefinition,
  isValidPath,
  moveMarkerCell,
  sameCoord,
  toggleWallCell,
  toggleWeightCell,
  weightedAstarDefinition,
  type GridCoord,
  type SearchGrid,
} from "@/lib/algorithms/smps/path-search";
import { createSeededRng } from "@/lib/engine/rng";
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

/** Textbook DFS. Returns the path and the cells in the order of their first visit. */
function recursiveDfs(grid: SearchGrid) {
  const visited: string[] = [];
  const visit = (cell: GridCoord): string[] => {
    visited.push(coordKey(cell));
    if (sameCoord(cell, grid.goal)) return [coordKey(cell)];
    for (const next of getNeighbors(grid, cell)) {
      if (visited.includes(coordKey(next))) continue;
      const rest = visit(next);
      if (rest.length > 0) return [coordKey(cell), ...rest];
    }
    return [];
  };
  return { path: visit(grid.start), visited };
}

describe("DFS shows the tree that it explored", () => {
  const empty = (rows: number, cols: number, start: GridCoord, goal: GridCoord): SearchGrid => ({
    rows, cols, start, goal, walls: [], weights: {},
  });

  it("goes the long way round when Goal is directly below Start", () => {
    const { path } = dfsDefinition.run({
      grid: empty(3, 3, { row: 0, col: 0 }, { row: 1, col: 0 }),
    }).result;
    expect(path.map(coordKey)).toEqual(["0,0", "0,1", "0,2", "1,2", "2,2", "2,1", "1,1", "1,0"]);
  });

  it("matches recursive DFS in path, visiting order, and depth on 500 random grids", () => {
    const rng = createSeededRng(268);
    let found = 0;
    for (let i = 0; i < 500; i += 1) {
      const rows = rng.nextInt(2, 7);
      const cols = rng.nextInt(2, 7);
      const start = { row: rng.nextInt(0, rows - 1), col: rng.nextInt(0, cols - 1) };
      const goal = { row: (start.row + rng.nextInt(1, rows - 1)) % rows, col: rng.nextInt(0, cols - 1) };
      const grid = { ...empty(rows, cols, start, goal), walls: [] as string[] };
      for (let cell = 0; cell < rows * cols; cell += 1) {
        const coord = { row: Math.floor(cell / cols), col: cell % cols };
        const isMarker = sameCoord(coord, start) || sameCoord(coord, goal);
        if (rng.next() < 0.2 && !isMarker) grid.walls.push(coordKey(coord));
      }

      const expected = recursiveDfs(grid);
      const { steps, result } = dfsDefinition.run({ grid });
      const { closed, scores } = steps[steps.length - 1].state;
      const path = result.path.map(coordKey);
      expect(path).toEqual(expected.path);
      const goalKey = result.found ? [coordKey(goal)] : [];
      expect([...closed.map(coordKey), ...goalKey]).toEqual(expected.visited);
      path.forEach((key, depth) => expect(scores[key].g).toBe(depth));
      if (result.found) found += 1;
    }
    expect(found).toBeGreaterThan(400);
  });

  it("states the numbers of the worked example", () => {
    const { grid } = SEARCH_GRID_PRESETS.find(({ id }) => id === "open-field")!;
    const { summary, finalAnswer } = dfsDefinition.metadata.workedExample;
    const { path } = dfsDefinition.run({ grid }).result;
    expect(finalAnswer).toBe(
      `Finds Goal in ${path.length - 1} moves. The shortest path has ${bfsDefinition.run({ grid }).result.pathLength}.`,
    );
    expect(summary).toContain(`Start is at (${coordKey(grid.start)}) and Goal at (${coordKey(grid.goal)})`);
  });

  it("names the neighbor order that the search uses", () => {
    const center = { row: 1, col: 1 };
    const names: Record<string, string> = { "0,1": "up", "1,2": "right", "2,1": "down", "1,0": "left" };
    const order = getNeighbors(empty(3, 3, center, { row: 0, col: 0 }), center);
    expect(order.map((cell) => names[coordKey(cell)]).join(", ")).toBe(NEIGHBOR_ORDER);
  });
});
