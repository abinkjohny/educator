# DAA Learning Lab

The **DAA Learning Lab** (`/daa`) covers asymptotic complexity analysis, three foundational algorithm design paradigms built on the M3 engine, and an interactive Master Theorem solver with KaTeX mathematical typesetting.

## Available Modules

| Topic | Route | Highlights |
|---|---|---|
| Asymptotic Complexity | `/daa/complexity` | Big O, Ω, Θ formal bounds, best/avg/worst cases, interactive log-scale SVG chart & human-scale table across `O(1)`–`O(n!)` |
| Greedy: Activity Selection | `/daa/greedy` | Earliest-finish interval timeline, `last_finish` cursor, exchange argument, non-canonical coin-change counterexample |
| DP: 0/1 Knapsack | `/daa/dynamic-programming` | Step-by-step DP table, cell dependency highlights, item traceback, explicit pseudo-polynomial `O(n·W)` nuance |
| Backtracking: N-Queens | `/daa/backtracking` | Interactive `1×1` to `6×6` chessboard, conflict pruning, backtracks, unsatisfiability proof for `n=2, 3`, exact counts |
| Master Theorem Solver | `/daa/master-theorem` | `T(n) = aT(n/b) + Θ(n^d log^k n)`, Cases 1–3 + extended Case 2, regularity check, non-applicable gap example |

## Presets that Show Why a Rule Fails

In the Greedy and Knapsack labs, a short text says what the chosen preset shows. Two presets are built to defeat a rule that sounds right:

| Preset | Rule that sounds right | Result | Best result |
|---|---|---|---|
| **Short-vs-Early Trap** (Greedy) | Shortest activity first | 2 activities | 3, with the earliest finish first |
| **Short-vs-Early Trap** (Greedy) | Earliest start first | 1 activity | 3, with the earliest finish first |
| **Greedy Fails (W=6)** (Knapsack) | Best value per weight first | Value 6 | Value 8 |

## Mathematical Caveats Emphasized

- **Pseudo-polynomial DP:** 0/1 Knapsack runs in `O(n·W)`, which depends on the numeric value of capacity `W` — exponential in `W`'s binary encoding length.
- **Greedy is not universally optimal:** Earliest-finish Greedy maximizes *count* of compatible intervals, but fails on Weighted Interval Scheduling and non-canonical coin change (`[1, 3, 4]`, target `6`).
- **Master Theorem limitations:** Cases 1 and 3 require a polynomial gap `n^ε` (`ε > 0`); Case 3 additionally requires regularity `a·f(n/b) <= c·f(n)`. Recurrences such as `T(n) = 2T(n/2) + n / log n` fall outside the standard theorem.
- **Exponents close to the boundary:** Case 2 needs `d` to equal `log_b(a)` exactly. If `d` is less than `0.001` away, as with `d = 1.585` for `a = 3, b = 2`, the solver says which case applies and which value gives Case 2.
- **N-Queens on small boards:** On `2×2`, any queen attacks every other square. On `3×3`, the squares that a queen leaves free attack each other, so at most two queens fit.
- **Read-only Python templates:** Educator never executes user-submitted Python code.
