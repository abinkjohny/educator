// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  ACTIVITY_PRESETS,
  KNAPSACK_PRESETS,
  MASTER_THEOREM_PRESETS,
  activitySelectionDefinition,
  knapsack01Definition,
  solveMasterTheorem,
} from "@/lib/algorithms/daa";
import type { ActivityItem, KnapsackItem } from "@/lib/algorithms/daa/types";
import { DSA_PRESETS } from "@/lib/algorithms/dsa";
import {
  GAME_TREE_PRESETS,
  alphaBetaDefinition,
} from "@/lib/algorithms/smps/advanced/adversarial";
import {
  CSP_ALGORITHMS,
  CSP_MAP_PRESETS,
  buildAdjacency,
  type CspMapPreset,
  type CspSlug,
} from "@/lib/algorithms/smps/advanced/csp";
import {
  AND_OR_PRESETS,
  BLOCKS_WORLD_PRESETS,
  aoStarDefinition,
  goalStackPlanningDefinition,
  type AndOrGraphPreset,
  type BlocksWorldPreset,
} from "@/lib/algorithms/smps/advanced/planning";
import {
  LANDSCAPE_PRESETS,
  LOCAL_SEARCH_ALGORITHMS,
  runLocalSearchComparison,
  type LandscapePreset,
} from "@/lib/algorithms/smps/optimization/local-search";
import {
  TSP_PRESETS,
  buildDistanceMatrix,
  euclideanDistance,
  runTspArena,
  solveTspExact,
  tourLength,
  type TspCity,
} from "@/lib/algorithms/smps/optimization/tsp";
import {
  HEURISTIC_LIST,
  PATH_SEARCH_ALGORITHMS,
  SEARCH_GRID_PRESETS,
  type SearchAlgorithmSlug,
  type SearchGrid,
  type SearchHeuristicId,
} from "@/lib/algorithms/smps/path-search";
import { PEN_AND_PAPER_EXAMPLES } from "@/lib/prep";

/**
 * Checks what the name and description of each preset promise. A preset without
 * a promise that can be measured has `null`, so that a new one can't be forgotten.
 */
function checkClaims<Preset extends { readonly id: string }>(
  group: string,
  presets: readonly Preset[],
  claims: Record<string, ((preset: Preset) => void) | null>,
) {
  describe(group, () => {
    it("covers every preset", () => {
      expect(Object.keys(claims)).toEqual(presets.map(({ id }) => id));
    });
    for (const preset of presets) {
      const claim = claims[preset.id];
      if (claim) it(preset.id, () => claim(preset));
    }
  });
}

/** The text names each of these numbers. */
function expectNumbers(text: string, ...numbers: number[]) {
  expect(text.match(/\d+/g)?.map(Number)).toEqual(expect.arrayContaining(numbers));
}

const inversions = (values: readonly number[]) =>
  values.flatMap((value, i) => values.slice(i + 1).filter((later) => later < value)).length;

checkClaims("array presets", DSA_PRESETS, {
  classic: null,
  "nearly-sorted": ({ values }) => expect(inversions(values)).toBe(1),
  reverse: ({ values }) =>
    expect(inversions(values)).toBe((values.length * (values.length - 1)) / 2),
  duplicates: ({ values }) => expect(new Set(values).size).toBeLessThan(values.length),
  negatives: ({ values }) => expect(Math.min(...values)).toBeLessThan(0),
  single: ({ values }) => expect(values).toHaveLength(1),
  empty: ({ values }) => expect(values).toHaveLength(0),
});

/** Takes activities in the order of `rule`, skipping those that overlap. */
function countPicked(activities: readonly ActivityItem[], rule: (a: ActivityItem) => number) {
  const picked: ActivityItem[] = [];
  for (const next of [...activities].sort((a, b) => rule(a) - rule(b))) {
    if (picked.every((other) => next.start >= other.finish || next.finish <= other.start)) {
      picked.push(next);
    }
  }
  return picked.length;
}
const byStart = ({ start }: ActivityItem) => start;
const byDuration = ({ start, finish }: ActivityItem) => finish - start;
const countBest = (activities: readonly ActivityItem[]) =>
  activitySelectionDefinition.run({ activities }).result.count;

checkClaims("activity presets", ACTIVITY_PRESETS, {
  classic: ({ activities, description }) => {
    expect(activities).toHaveLength(8);
    expectNumbers(description, countBest(activities));
  },
  "greedy-trap": ({ activities, description }) => {
    const best = countBest(activities);
    const shortest = countPicked(activities, byDuration);
    const earliest = countPicked(activities, byStart);
    expect(shortest).toBeLessThan(best);
    expect(earliest).toBeLessThan(best);
    expectNumbers(description, best, shortest, earliest);

    const onPaper = PEN_AND_PAPER_EXAMPLES.find(({ id }) => id === "pp-greedy-activity");
    expectNumbers(onPaper!.commonMistakes[0], shortest, earliest);
    for (const { id, start, finish } of activities) {
      expect(onPaper!.problemStatement).toContain(`${id}[${start},${finish})`);
    }
  },
  disjoint: ({ activities, description }) => {
    expect(countBest(activities)).toBe(activities.length);
    expectNumbers(description, activities.length);
    activities.slice(1).forEach(({ start }, i) => expect(start).toBe(activities[i].finish));
  },
  single: ({ activities }) => expect(activities).toHaveLength(1),
});

/** Takes items by value per weight, the usual greedy rule, as long as they fit. */
function greedyByRatio(capacity: number, items: readonly KnapsackItem[]) {
  let room = capacity;
  let value = 0;
  for (const item of [...items].sort((a, b) => b.value / b.weight - a.value / a.weight)) {
    if (item.weight > room) continue;
    room -= item.weight;
    value += item.value;
  }
  return value;
}

checkClaims("knapsack presets", KNAPSACK_PRESETS, {
  classic: (preset) => {
    const best = knapsack01Definition.run(preset).result.maxValue;
    const greedy = greedyByRatio(preset.capacity, preset.items);
    expect(greedy).toBeLessThan(best);
    expectNumbers(preset.description, best, greedy);
  },
  "greedy-fails": (preset) => {
    const best = knapsack01Definition.run(preset).result.maxValue;
    const greedy = greedyByRatio(preset.capacity, preset.items);
    expect(greedy).toBeLessThan(best);
    // Taking the most valuable item first fails as well.
    const [a, ...others] = [...preset.items].sort((x, y) => y.value - x.value);
    expect(a.id).toBe("A");
    expect(others.every(({ weight }) => weight > preset.capacity - a.weight)).toBe(true);

    const { workedExample } = knapsack01Definition.metadata;
    const onPaper = PEN_AND_PAPER_EXAMPLES.find(({ id }) => id === "pp-knapsack-dp")!;
    for (const text of [preset.description, workedExample.summary]) {
      expectNumbers(text, greedy, best);
    }
    expectNumbers(workedExample.finalAnswer, best);
    expectNumbers(onPaper.finalAnswer, best);
    expectNumbers(onPaper.commonMistakes[0], greedy);
    for (const { id, weight, value } of preset.items) {
      expect(workedExample.inputLabel).toContain(`${id}(wt=${weight},val=${value})`);
      expect(onPaper.problemStatement).toContain(`${id}(${weight},${value})`);
    }
  },
  overweight: (preset) => {
    const { maxValue, selectedItemIds } = knapsack01Definition.run(preset).result;
    const [heavy] = [...preset.items].sort((a, b) => b.value - a.value);
    expect(heavy.id).toBe("X");
    expect(heavy.weight).toBeGreaterThan(preset.capacity);
    expect(selectedItemIds).not.toContain("X");
    expectNumbers(preset.description, heavy.weight, preset.capacity, maxValue);
  },
  "zero-capacity": (preset) => {
    expect(preset.capacity).toBe(0);
    expect(knapsack01Definition.run(preset).result.maxValue).toBe(0);
  },
});

describe("Master Theorem presets", () => {
  it.each(MASTER_THEOREM_PRESETS)("$id", ({ a, b, d, k, label, exampleNote }) => {
    const { caseId } = solveMasterTheorem({ a, b, d, k });
    const named = `${label} ${exampleNote}`.match(/Case (\d)/);
    expect(`case-${named?.[1]}`).toBe(caseId);
    expect(exampleNote).toContain(`T(n) = ${a === 1 ? "" : a}T(n/${b})`);
  });
});

function search(slug: SearchAlgorithmSlug, grid: SearchGrid, heuristic: SearchHeuristicId = "manhattan") {
  const algorithm = PATH_SEARCH_ALGORITHMS.find(({ metadata }) => metadata.slug === slug)!;
  return algorithm.run({ grid, options: { heuristic } });
}
const example = (slug: SearchAlgorithmSlug) =>
  PATH_SEARCH_ALGORITHMS.find(({ metadata }) => metadata.slug === slug)!.metadata.workedExample;

checkClaims("grid presets", SEARCH_GRID_PRESETS, {
  "classic-maze": null,
  "weighted-trap": ({ grid, description }) => {
    const bfs = search("bfs", grid).result;
    expect(description).toContain(`${bfs.pathLength} hops (cost ${bfs.pathCost})`);
    for (const slug of ["dijkstra", "astar", "ida-star"] as const) {
      const { pathLength, pathCost } = search(slug, grid).result;
      expect(pathCost).toBeLessThan(bfs.pathCost);
      expect(description).toContain(`${pathLength} hops, cost ${pathCost}`);
    }
    const dijkstra = search("dijkstra", grid).result;
    expect(search("astar", grid).result.expanded).toBeLessThan(dijkstra.expanded);

    // The worked example of IDA* lists its thresholds.
    const thresholds = new Set(search("ida-star", grid).steps.map(({ state }) => state.threshold));
    expectNumbers(example("ida-star").summary, ...(thresholds as Set<number>));
    expectNumbers(example("ida-star").finalAnswer, dijkstra.pathCost, thresholds.size);
  },
  "open-field": ({ grid }) => {
    const { expanded } = search("bfs", grid).result;
    expect(search("astar", grid).result.expanded).toBeLessThan(expanded / 4);
    expect(search("greedy-best-first", grid).result.expanded).toBeLessThan(expanded / 4);
  },
  "detour-trap": ({ grid, description }) => {
    for (const { id } of HEURISTIC_LIST) {
      const greedy = search("greedy-best-first", grid, id).result;
      const astar = search("astar", grid, id).result;
      expect(astar.pathCost).toBe(search("dijkstra", grid).result.pathCost);
      expect(greedy.pathCost).toBeGreaterThan(astar.pathCost);
      expectNumbers(description, greedy.pathCost, astar.pathCost);
      expectNumbers(example("greedy-best-first").summary, greedy.pathCost, astar.pathCost);
      expectNumbers(example("greedy-best-first").finalAnswer, greedy.pathCost, astar.pathCost);
    }
    // Greedy's path leads through the pocket in front of the wall.
    expect(search("greedy-best-first", grid).result.path).toContainEqual({ row: 2, col: 2 });
    expect(search("astar", grid).result.path).not.toContainEqual({ row: 2, col: 2 });
  },
  unreachable: ({ grid }) => {
    for (const { metadata } of PATH_SEARCH_ALGORITHMS) {
      const { found, outcome } = search(metadata.slug, grid).result;
      expect(found).toBe(false);
      // Depth-bounded search can't tell an unreachable goal from a distant one.
      expect(outcome).toBe(metadata.slug === "db-dfs" ? "cutoff" : "not_found");
    }
  },
  "tiny-exam": ({ grid }) => expect([grid.rows, grid.cols]).toEqual([4, 4]),
});

checkClaims("game tree presets", GAME_TREE_PRESETS, {
  "classic-2-ply": ({ root, name }) => {
    // One ply is one move, so the plies are the levels below the root.
    const plies = (node: typeof root): number =>
      Math.max(0, ...(node.children ?? []).map((child) => 1 + plies(child)));
    expect(name).toContain(`${plies(root)}-ply`);
    const { rootValue, prunedLeaves, nodeValues } = alphaBetaDefinition.run(root).result;
    expect([rootValue, prunedLeaves]).toEqual([3, 2]);
    expect(nodeValues).not.toHaveProperty("C2");
    expect(nodeValues).not.toHaveProperty("C3");
  },
  "best-order": ({ root }) => {
    const { prunedLeaves, totalLeaves, principalVariation } = alphaBetaDefinition.run(root).result;
    expect([prunedLeaves, totalLeaves]).toEqual([4, 9]);
    expect(principalVariation[1]).toBe("B");
  },
  "reverse-order": ({ root }) =>
    expect(alphaBetaDefinition.run(root).result).toMatchObject({
      prunedLeaves: 0,
      evaluatedLeaves: 9,
    }),
});

const color = (slug: CspSlug, map: CspMapPreset) =>
  CSP_ALGORITHMS.find(({ metadata }) => metadata.slug === slug)!.run({
    map,
    colorCount: map.defaultColors,
  });
const conflicts = (slug: CspSlug, map: CspMapPreset) =>
  color(slug, map).steps.filter(({ kind }) => kind === "prune").length;

checkClaims("map coloring presets", CSP_MAP_PRESETS, {
  australia: (map) => {
    const neighbors = buildAdjacency(map);
    const most = Math.max(...Object.values(neighbors).map(({ length }) => length));
    const first = color("mrv", map).steps.find(({ kind }) => kind === "assign");
    expect(Object.keys(first!.state.assignments)).toEqual(["SA"]);
    expect(neighbors.SA).toHaveLength(most);
    expectNumbers(map.description, most);
    expect(neighbors.T).toHaveLength(0);
    expect(color("mrv", map).result.backtracks).toBe(0);
  },
  "ring-hub": (map) => {
    expect(buildAdjacency(map).H).toHaveLength(4);
    expectNumbers(map.description, conflicts("backtracking", map));
    expect(conflicts("backtracking", map)).toBeGreaterThan(0);
    expect(conflicts("forward-checking", map)).toBe(0);
    expect(conflicts("mrv", map)).toBe(0);
  },
  diamond: (map) => expect(map.regions).toHaveLength(4),
  "triangle-unsat": (map) => {
    for (const { metadata } of CSP_ALGORITHMS) {
      expect(color(metadata.slug, map).result.solved).toBe(false);
    }
    expect(color("backtracking", { ...map, defaultColors: 3 }).result.solved).toBe(true);
  },
});

/** Cost of one way to solve the root: its own cost plus the estimates of its targets. */
const estimate = (preset: AndOrGraphPreset, connector: number) => {
  const { targets, cost } = preset.nodes[0].connectors[connector];
  const heuristic = (id: string) => preset.nodes.find((node) => node.id === id)!.heuristic;
  return targets.reduce((sum, id) => sum + heuristic(id), cost);
};
/** The same, if the graph offered only that way. */
const trueCost = (preset: AndOrGraphPreset, connector: number) => {
  const [root, ...others] = preset.nodes;
  const only = { ...root, connectors: [root.connectors[connector]] };
  return aoStarDefinition.run({ ...preset, nodes: [only, ...others] }).result.rootCost;
};

checkClaims("AND-OR presets", AND_OR_PRESETS, {
  "cost-flip": (preset) => {
    expect([estimate(preset, 0), estimate(preset, 1)]).toEqual([5, 6]);
    expect(trueCost(preset, 0) - preset.nodes[0].connectors[0].cost).toBe(10);
    const { rootCost, markedConnector } = aoStarDefinition.run(preset).result;
    expect(rootCost).toBe(7);
    expect(markedConnector.A).toBe(preset.nodes[0].connectors[1].id);
    expectNumbers(preset.description, 5, 6, 10, 7);
  },
  "classic-and-or": (preset) => {
    expect([trueCost(preset, 0), trueCost(preset, 1)]).toEqual([6, 8]);
    expect(aoStarDefinition.run(preset).result.rootCost).toBe(6);
    expectNumbers(preset.description, 6, 8);
  },
});

const plan = (preset: BlocksWorldPreset) =>
  goalStackPlanningDefinition
    .run(preset)
    .result.plan.map(({ name, a, b }) => (b ? `${name}(${a},${b})` : `${name}(${a})`));

checkClaims("Blocks World presets", BLOCKS_WORLD_PRESETS, {
  "simple-build": (preset) =>
    expect(plan(preset)).toEqual(["PICKUP(B)", "STACK(B,A)", "PICKUP(C)", "STACK(C,B)"]),
  "unstack-and-rebuild": (preset) =>
    expect(plan(preset)).toEqual(["UNSTACK(A,B)", "PUTDOWN(A)", "PICKUP(B)", "STACK(B,A)"]),
});

const peaks = ({ grid: [row] }: LandscapePreset) =>
  row.filter((value, x) => value > (row[x - 1] ?? -1) && value > (row[x + 1] ?? -1));
const climb = (preset: LandscapePreset, slug: string) =>
  runLocalSearchComparison(preset, { seed: 42 }).find((row) => row.slug === slug)!;

checkClaims("landscape presets", LANDSCAPE_PRESETS, {
  "local-max-trap": (preset) => {
    expect(peaks(preset)).toEqual([55, 95]);
    expect(climb(preset, "hill-climbing")).toMatchObject({
      bestValue: 55,
      stopReason: "local_max",
    });
    expectNumbers(preset.description, 4, 55, 10, 95);

    // The worked example of Random-Restart lists where its first climbs start.
    const { metadata, run } = LOCAL_SEARCH_ALGORITHMS.find((a) => a.metadata.slug === "random-restart")!;
    const { steps, result } = run({ landscape: preset, options: { seed: 42 } });
    const starts = steps.flatMap(({ label }) => label.match(/^Restart \d+: land at x=(\d+)/)?.[1] ?? []);
    for (const x of starts.slice(0, 3)) {
      expect(metadata.workedExample.summary).toContain(`starts at x=${x}`);
    }
    expectNumbers(metadata.workedExample.inputLabel, starts.length, 42);
    expectNumbers(metadata.workedExample.finalAnswer, result.bestValue, result.best.col);
  },
  "flat-plateau": (preset) => {
    expect(preset.grid[0].slice(2, 7)).toEqual([40, 40, 40, 40, 40]);
    expect(climb(preset, "hill-climbing")).toMatchObject({ bestValue: 40, stopReason: "plateau" });
    expect(preset.grid[0][9]).toBe(Math.max(...preset.grid[0]));
    expectNumbers(preset.description, 40, 2, 6, 9, 92);
  },
  "diagonal-ridge": (preset) => {
    expect(climb(preset, "hill-climbing")).toMatchObject({ bestValue: 70, stopReason: "ridge" });
    const diagonal = [2, 3, 4, 5].map((i) => preset.grid[i][i]);
    expect(diagonal).toEqual([...diagonal].sort((a, b) => a - b));
    expect(diagonal.at(-1)).toBe(Math.max(...preset.grid.flat()));
    expectNumbers(preset.description, 70, 98);
  },
  "multi-modal": (preset) => {
    expect(peaks(preset)).toEqual([50, 68, 96]);
    expect(climb(preset, "hill-climbing").reachedGlobalMax).toBe(false);
    expectNumbers(preset.description, 50, 68, 96);
  },
  "hidden-summit": (preset) => {
    expect(climb(preset, "hill-climbing")).toMatchObject({ bestValue: 60, stopReason: "local_max" });
    expect([preset.grid[0][2], preset.grid[3][1]]).toEqual([60, 95]);
    expectNumbers(preset.description, 60, 95);

    const search = (tabuTenure: number) =>
      LOCAL_SEARCH_ALGORITHMS.find((a) => a.metadata.slug === "tabu-search")!.run({
        landscape: preset,
        options: { tabuTenure },
      });
    // The guide says what each tenure does here.
    expect(search(1).result).toMatchObject({ bestValue: 60, stopReason: "max_iterations" });
    for (const tenure of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
      const { bestValue, metrics } = search(tenure).result;
      expect(bestValue).toBe(95);
      expect(metrics.aspirations).toBe(tenure < 4 ? 0 : 1);
    }

    const route = search(6).steps.map(({ state }) => `${state.current.row},${state.current.col}`);
    expect(route.slice(0, 7)).toEqual(["0,0", "0,1", "0,2", "1,2", "2,2", "3,2", "3,1"]);
  },
});

function countCrossings(cities: readonly TspCity[], tour: readonly number[]) {
  const edges = tour.map((city, i) => [cities[city], cities[tour[(i + 1) % tour.length]]]);
  const side = (a: TspCity, b: TspCity, c: TspCity) =>
    Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
  const cross = ([a, b]: TspCity[], [c, d]: TspCity[]) =>
    side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
  return edges.flatMap((edge, i) => edges.slice(i + 1).filter((other) => cross(edge, other)))
    .length;
}
/** All tours that start at city 0. Each appears twice, once in each direction. */
function allTours(count: number): number[][] {
  const extend = (tour: number[]): number[][] =>
    tour.length === count
      ? [tour]
      : Array.from({ length: count }, (_, city) => city)
          .filter((city) => !tour.includes(city))
          .flatMap((city) => extend([...tour, city]));
  return extend([0]);
}

checkClaims("TSP presets", TSP_PRESETS, {
  "crossing-trap": ({ cities }) => {
    const { rows } = runTspArena(cities, { seed: 42 });
    const row = (slug: string) => rows.find((entry) => entry.slug === slug)!;
    expect(Math.round(row("nearest-neighbor").optimalGapPct!)).toBe(8);
    expect(countCrossings(cities, row("nearest-neighbor").bestTour)).toBeGreaterThan(0);
    expect(countCrossings(cities, row("two-opt").bestTour)).toBe(0);
    expect(row("two-opt").optimalGapPct!).toBeGreaterThan(0.5);
    for (const slug of ["simulated-annealing", "genetic-algorithm", "ant-colony"]) {
      expect(row(slug).optimalGapPct).toBeCloseTo(0, 6);
    }
  },
  "classic-6": ({ cities }) => {
    expect(cities).toHaveLength(6);
    expect(solveTspExact(cities)).not.toBeNull();
  },
  "tiny-4": ({ cities }) => expect(allTours(cities.length).length / 2).toBe(3),
  "circle-8": ({ cities }) => {
    const distances = buildDistanceMatrix(cities);
    const [best, sameReversed, second] = allTours(cities.length)
      .map((tour) => ({ tour, length: tourLength(tour, distances) }))
      .sort((a, b) => a.length - b.length);
    const perimeter = [0, 1, 2, 3, 4, 5, 6, 7];
    expect([best.tour, sameReversed.tour]).toContainEqual(perimeter);
    expect(second.length).toBeGreaterThan(best.length + 0.01);
  },
  "clustered-10": ({ cities }) => {
    const groups = ["ABCD", "EF", "GH", "IJ"];
    expect(cities.map(({ label }) => label).join("")).toBe(groups.join(""));
    const group = ({ label }: TspCity) => groups.findIndex((labels) => labels.includes(label));
    const inside: number[] = [];
    const between: number[] = [];
    cities.forEach((a, i) => {
      for (const b of cities.slice(i + 1)) {
        (group(a) === group(b) ? inside : between).push(euclideanDistance(a, b));
      }
    });
    expect(Math.max(...inside)).toBeLessThan(Math.min(...between));
    expect(solveTspExact(cities)).toBeNull();
    expect(solveTspExact(cities.slice(1))).not.toBeNull();
  },
});
