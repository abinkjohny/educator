# SMPS Optimization Lab

The **SMPS Optimization Lab** (`/smps/optimization`) explores combinatorial routing and discrete state-space optimization across **9 interactive solvers** with deterministic seeded execution (`createSeededRng`) so every run is reproducible across classrooms, exams, and automated tests.

Use the section bar at the top of any `/smps` page to jump between **Path Search (9)**, **TSP Arena (5)**, and **Local & Stochastic (4)**.

## TSP Arena (5 Solvers)

Route: `/smps/optimization/tsp/[algorithm]`

| Solver | Category | Deterministic? | Key Idea |
|---|---|---|---|
| **Nearest Neighbor** | Construction | Yes | Always visit the closest unvisited city next (`O(n^2)`). Fast baseline, often creates crossings. |
| **2-Opt Local Search** | Local Improvement | Yes | Repeatedly swap pairs of edges and reverse the interior segment until 2-optimal. |
| **Simulated Annealing** | Metaheuristic | Seeded | Accepts worsening swaps with Metropolis probability `exp(-delta / T)` as `T` cools. |
| **Genetic Algorithm (OX)** | Metaheuristic | Seeded | Evolves permutations using **Order Crossover (OX)**, swap mutation, and elitism. |
| **Ant Colony Optimization** | Metaheuristic | Seeded | Virtual ants reinforce shorter tours with pheromone `tau`, evaporation `rho`, and visibility `1/d`. |

### Interactive Controls

- **Presets:** Crossing Trap (8 cities), Classic Exam (6), Tiny Intro (4), Perimeter Ring (8), and Clustered Hubs (10).
- **City Editor:** Switch between **Drag city** (pointer events), **Click to add**, and **Click to remove**, plus quick **Add city**, **Remove city**, and **Reset map** buttons. A city dropped or added outside the grid goes to its nearest edge.
- **City Position:** Choose a city under **Selected city**, then type its **X position** and **Y position** or change them with the **Up** and **Down** arrow keys. No mouse is needed. Positions go from `6` to `94`, starting at the top left; a number outside that range moves to the nearest limit when you leave the field.
- **Exact Optimality Baseline:** For maps with **`n <= 9`** cities, an exact branch-and-bound solver displays the true minimum tour length and each solver's `% gap vs exact` in the **TSP Arena Comparison** table. Above `9` cities, the exact baseline pauses (`n > 9`) to keep the browser instantaneous.
- **Deterministic Seed:** Enter any integer seed (default `42`) or click **Next seed** to compare stochastic trajectories fairly.

## Local & Stochastic Search (4 Solvers)

Route: `/smps/optimization/local-search/[algorithm]`

| Solver | Key Mechanism |
|---|---|
| **Hill Climbing** | Steepest-ascent greedy climber (`O(1)` space); halts on traps. |
| **Random-Restart Hill Climbing** | Runs steepest-ascent from multiple seeded landing points. |
| **Simulated Annealing** | Maximization form accepts flat moves and downhill steps with probability `exp(delta / T)`. |
| **Tabu Search** | Deterministic short-term FIFO memory forbidding recent states unless the **aspiration criterion** (`f(u) > f(best)`) triggers. |

### Curated Trap Landscapes

- **Local Maximum Trap (1D):** Decoy peak at `x=4` (`55`) hides the global peak at `x=10` (`95`).
- **Flat Plateau (1D):** Flat shoulder (`40` across `x=2..6`) stalls zero-gradient climbers.
- **Diagonal Ridge (2D):** Axis-aligned N/E/S/W steps drop off both sides of the ridge at `(2, 2)` (`70`) even though diagonal steps lead straight to `(5, 5)` (`98`).
- **Multi-Modal Rugged (1D):** Three separated peaks (`50`, `68`, `96`) ideal for comparing restarts, temperature cooling, and tabu tenure.

Click any node or grid cell to reposition the starting coordinate and watch the live 4-solver comparison table update instantly.
