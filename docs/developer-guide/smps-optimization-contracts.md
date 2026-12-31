# SMPS Optimization Contracts

All M7 optimization logic lives in pure TypeScript modules with **zero React or DOM imports** under `lib/algorithms/smps/optimization/`:

```text
lib/algorithms/smps/optimization/
├── tsp/
│   ├── types.ts                # TspCity, TspOptions, TspState, TspResult, TspArenaRow
│   ├── geometry.ts             # Symmetric Euclidean distances, tourLength, isValidTour, twoOptDelta
│   ├── presets.ts              # 5 curated presets (n = 4..10)
│   ├── exact.ts                # Branch-and-bound oracle capped at TSP_EXACT_MAX_CITIES = 9
│   ├── nearest-neighbor.ts     # O(n^2) greedy construction
│   ├── two-opt.ts              # Best-improvement 2-opt edge reversal
│   ├── simulated-annealing.ts  # Seeded Metropolis cooling with 2-opt neighbors
│   ├── genetic-algorithm.ts    # Seeded GA + exported pure orderCrossoverOX helper
│   ├── ant-colony.ts           # Seeded ACO with pheromone floor and normalized overlay
│   └── index.ts                # 5-solver registry and runTspArena()
└── local-search/
    ├── types.ts                # LandscapePreset, LocalSearchState, LocalSearchComparisonRow
    ├── landscapes.ts           # 1D/2D presets + N/E/S/W deterministic neighbor enumeration
    ├── hill-climbing.ts        # Steepest-ascent with explicit local_max/plateau/ridge stop reasons
    ├── random-restart.ts       # Seeded multi-start Hill Climbing
    ├── simulated-annealing.ts  # Maximization SA: P = exp(delta / T) for delta < 0
    ├── tabu-search.ts          # FIFO list of forbidden directions + aspiration override
    └── index.ts                # 4-solver registry and runLocalSearchComparison()
```

## Key Invariants

1. **Zero `Math.random()`:** Every stochastic solver calls `createSeededRng(seed)` from `lib/engine/rng.ts` (Mulberry32). Identical inputs and seeds must yield bit-identical traces.
2. **Valid TSP Permutations:** Every complete tour satisfies `isValidTour(tour, cities.length)` — every index `0..n-1` visited exactly once, closed cycle length computed over `(i, (i+1) % n)`.
3. **Order Crossover (OX):** `orderCrossoverOX(parentA, parentB, sliceStart, sliceEnd)` copies `parentA[sliceStart..sliceEnd]` verbatim and inserts remaining unused genes cyclically in `parentB` order starting after `sliceEnd`.
4. **Exact Oracle Safety Cap:** `solveTspExact` fixes city `0` and canonicalizes cycle orientation (`path[1] <= path[n-1]`), returning `null` for `n < 3` or `n > 9` (`TSP_EXACT_MAX_CITIES`).
5. **Tabu List of Moves:** `LocalSearchState.tabuList` holds forbidden directions (the reverse of each recent move), and `tabuKeys` holds the neighbors of `current` in those directions. A list of visited states would make aspiration impossible, because the best value already includes every visited state.
6. **Pheromone Positivity & Finiteness:** ACO maintains a positive pheromone floor (`1e-4`) and guards `1 / d` against zero-length edges so normalized overlays stay finite in `[0, 1]`.
7. **Non-Colour Visualization Encoding:** UI components under `components/labs/smps/optimization/` contain zero hard-coded hex colours (enforced by `tests/theme/theme-tokens.test.ts`), pairing semantic `--ed-viz-*` tokens with stroke patterns (`strokeDasharray`) and labels (`CUR`, `G`, `T`).
