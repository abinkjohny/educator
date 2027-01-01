# SMPS Path Search Lab

The **SMPS Path Search Lab** (`/smps` and `/smps/path-search/[algorithm]`) implements all nine uninformed, cost-optimal, and heuristic search algorithms on one shared editable 2D grid with live **Algorithm Race** comparison.

## Included Algorithms

| Algorithm | Route | Complete? | Optimal? | Key Assumptions |
|---|---|---|---|---|
| BFS | `/smps/path-search/bfs` | Yes (finite `b`) | Conditional | Optimal for equal/unit edge costs only |
| DFS | `/smps/path-search/dfs` | Conditional | No | Complete on finite graphs with visited set |
| DB-DFS | `/smps/path-search/db-dfs` | Conditional (`L >= d`) | No | Reports `CUTOFF` separately from `NOT_FOUND` |
| DFID | `/smps/path-search/dfid` | Yes (finite `b`) | Conditional | Unit edge costs; `O(bd)` linear memory |
| Branch & Bound / Dijkstra | `/smps/path-search/dijkstra` | Yes | Yes | Non-negative edge costs (`>= 1` on grid) |
| Greedy Best-First | `/smps/path-search/greedy-best-first` | Conditional | No | Expands solely by `h(n)`; ignores `g(n)` |
| A* Search | `/smps/path-search/astar` | Yes | Yes | Admissible `h` (tree) / consistent `h` (graph) |
| Weighted A* | `/smps/path-search/weighted-astar` | Yes | Conditional | Optimal at `w = 1`; else `cost <= w · C*` |
| IDA* | `/smps/path-search/ida-star` | Yes | Yes | Admissible `h`, positive step costs, `O(bd)` space |

## Interactive Controls

- **Editable grid:** Toggle **Walls** (`WALL`), **Heavy Terrain (`w=3`)**, or move **Start (`S`)** / **Goal (`G`)** using pointer or keyboard (`Enter`/`Space`).
- **Curated presets:** *Classic Maze*, *Weighted Terrain Trap* (BFS picks cost 16 vs Dijkstra/A*/IDA* cost 10), *Open Field*, *Greedy Detour Trap* (Greedy Best-First ends with cost 16, A* with 12), *Unreachable Goal*, and *Tiny Exam Grid*.
- **Heuristics:** *Manhattan (L1)*, *Euclidean (L2)*, *Chebyshev (L∞)*, and *Zero (h = 0)* — all admissible & consistent on 4-directional grids with cost `>= 1`.
- **Parameters:** Adjust DB-DFS depth limit `L`, Weighted A* factor `w` (`1.0`–`5.0`), and optional cell `f`-score overlay.
- **Neighbor order:** BFS, DFS, DB-DFS, DFID, and IDA* try neighbors in the order up, right, down, left. The labs say so below the grid, because another order can give another path.
- **DFS path:** DFS shows the path that it really took, which is the same as in recursive DFS. If the goal is directly below the start on an empty grid, DFS still goes right first and reaches the goal the long way round.
- **Algorithm Race:** Runs all 9 real algorithm definitions on the active grid to compare Outcome, Path Cost, Hops, Expanded Nodes, Max Frontier, and Trace Steps side by side.
