# Advanced SMPS Lab

The **Advanced SMPS Lab** (`/smps/advanced`) completes the university AI/SMPS curriculum across three tracks reachable directly from the SMPS section bar:

## Adversarial Search (`/smps/advanced/adversarial/[algorithm]`)

- **Minimax (`minimax`):** Exact two-player zero-sum backup across alternating MAX (`▲`) and MIN (`▼`) plies. Evaluates every terminal leaf.
- **Alpha-Beta Pruning (`alpha-beta`):** Tracks inherited `(alpha, beta)` bounds and skips remaining siblings whenever `alpha >= beta`, guaranteeing the exact same root score as Minimax.
- **Presets & Editing:** Compare Classic Exam Tree (2-ply: one MAX move, then one MIN reply; `2` leaves pruned), High-Pruning Ordered (`4` pruned), and Worst-Order (`0` pruned), or edit any leaf value inline to verify root equivalence live.

## Decomposition & Planning (`/smps/advanced/planning/[algorithm]`)

- **AO\* Search (`ao-star`):** Solves acyclic AND-OR graphs with upward heuristic revision. On the **Cost-Flipping Revision Graph**, expanding `B` inflates its cost and visibly flips root `A` to `C AND D` (optimal total cost `7`). The **Worked Example** tab calculates each of these steps, so you can follow them on paper. The Python template is a complete AO* search with estimates, marked connectors, and upward cost revision.
- **Goal Stack Planning (`goal-stack-planning`):** STRIPS backward-chaining solver on Blocks World (`PICKUP`, `PUTDOWN`, `STACK`, `UNSTACK`) displaying live block towers, arm holding state, the LIFO Goal Stack, and emitted action plan.

## CSP Map Coloring (`/smps/advanced/csp/[algorithm]`)

- **Backtracking (`backtracking`):** Static variable order with conflict checks against assigned neighbors.
- **Forward Checking (`forward-checking`):** Prunes assigned colors from unassigned neighbors immediately and detects empty-domain wipeouts early.
- **MRV + Forward Checking (`mrv`):** Fail-first variable ordering selecting the region with the fewest remaining colors (degree tie-breaker).
- **Optimality:** All three find a valid coloring whenever there is one. Every valid coloring is equally good, so the revision matrix shows `N/A` for optimality.
- **Maps:** Australia (`7` regions, `3` colors), Hub & Rim (`5` regions), Diamond (`4` regions), and Triangle UNSAT (`3` regions, `2` colors). Letter badges `R` / `G` / `B` / `Y` encode assignments without relying on colour alone.
