# SMPS Search Trace Contracts

All nine M6 path-search algorithms live under `lib/algorithms/smps/path-search/` as pure TypeScript modules consuming the M3 execution engine (`createTraceBuilder`).

## Design Rules

1. **Single shared grid model (`SearchGrid`):** Coordinates are `{ row, col }`, keys use `"row,col"`, default entry cost is `1`, and weighted terrain entries store costs `>= 2`.
2. **Deterministic neighbor order:** Always North, East, South, West (`DIRECTIONS_4`). Priority queues break ties consistently using heuristic `h` (for A* family) then `(row, col)`.
3. **Immutable `SearchState` snapshots:** Each step records `current`, `open`, `closed`, `path`, `scores` (`g`/`h`/`f`), `outcome`, and `metrics` (`expanded`, `maxFrontier`, `pathLength`, `pathCost`), plus optional `threshold`, `depthLimit`, and `iteration`.
4. **Safety step cap:** All runners accept `options.maxSteps` (default `400`) and emit `outcome: "step_limit"` instead of risking browser freezes on adversarial custom edits.
5. **Zero duplicated race logic:** `AlgorithmRacePanel` invokes the exact same `PATH_SEARCH_ALGORITHMS` definitions consumed by `/smps/path-search/[algorithm]`.
6. **Non-colour cues:** `SearchGridVisualizer` maps every cell state through `VIZ_STATE_META` (`S`, `G`, `WALL`, `OPEN`, `CLSD`, `CUR`, `PATH`, dashed border for `w=3`).
