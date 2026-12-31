import type {
  DaaAlgorithmMetadata,
  NQueensInput,
  NQueensResult,
  NQueensState,
  QueenCell,
} from "@/lib/algorithms/daa/types";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

export const NQUEENS_PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "def solve(row):" },
  { lineNumber: 2, text: "if row == n: return True  # placed all n queens", indent: 1 },
  { lineNumber: 3, text: "for col = 0 to n - 1:", indent: 1 },
  { lineNumber: 4, text: "if has_conflict(row, col): prune & continue", indent: 2 },
  { lineNumber: 5, text: "place queen at (row, col)", indent: 2 },
  { lineNumber: 6, text: "if solve(row + 1): return True", indent: 2 },
  { lineNumber: 7, text: "remove queen (backtrack)", indent: 2 },
  { lineNumber: 8, text: "return False" },
] as const;

export const NQUEENS_METADATA: DaaAlgorithmMetadata = {
  id: "n-queens",
  slug: "backtracking",
  name: "Backtracking: N-Queens",
  track: "daa",
  category: "paradigm",
  dataStructure: "Placement array + recursion stack",
  everyday: {
    summary:
      "Place one chess queen per row; whenever a new queen is attacked by an earlier one, skip that branch immediately, and if a row gets stuck, step back and try the next column.",
    analogy:
      "Like walking through a maze with chalk: mark your turns, stop as soon as you hit a dead end, erase the last step, and try the next hallway.",
  },
  exam: {
    formalDefinition:
      "Constraint-based depth-first state-space search placing one queen per row while pruning partial assignments violating column (col_i == col_j) or diagonal (|row_i - row_j| == |col_i - col_j|) constraints.",
    properties: [
      "Systematically prunes invalid subtrees before reaching leaves",
      "Worst-case time remains O(n!) with heavy practical pruning",
      "Space: O(n) placement array and recursion stack",
      "No solution exists for n = 2 or n = 3; exact counts: n=1→1, 4→2, 5→10, 6→4",
    ],
    commonMistakes: [
      "Generating all nⁿ boards first instead of pruning partial conflicts immediately",
      "Forgetting to undo/remove the queen on backtrack before testing the next column",
      "Assuming every n >= 1 has a solution (n = 2 and n = 3 have zero)",
    ],
    applications: [
      "Sudoku, graph coloring, Hamiltonian path, and CSP solvers",
      "General template for branch-and-bound optimization",
    ],
  },
  complexity: {
    best: "O(n)",
    average: "O(n!)",
    worst: "O(n!)",
    space: "O(n)",
    assumptions:
      "Stopping at the first solution on board sizes n = 1..6. Exact search explores substantially fewer nodes than brute-force nⁿ because conflicts prune entire subtrees.",
  },
  completeness: {
    value: true,
    assumptions: "Finds a solution whenever one exists (and proves unsatisfiability for n=2, 3).",
  },
  optimality: {
    value: "not-applicable",
    assumptions: "Every conflict-free placement is equally good, so there is no best one to find.",
  },
  pseudocode: NQUEENS_PSEUDOCODE,
  pythonTemplate: `def solve_n_queens(n: int) -> list[int] | None:
    placements = [-1] * n
    cols: set[int] = set()
    diag1: set[int] = set()  # row - col
    diag2: set[int] = set()  # row + col

    def backtrack(row: int) -> bool:
        if row == n:
            return True
        for col in range(n):
            if col in cols or (row - col) in diag1 or (row + col) in diag2:
                continue
            placements[row] = col
            cols.add(col); diag1.add(row - col); diag2.add(row + col)
            if backtrack(row + 1):
                return True
            cols.remove(col); diag1.remove(row - col); diag2.remove(row + col)
            placements[row] = -1
        return False

    return placements if backtrack(0) else None`,
  workedExample: {
    title: "First valid 4-Queens solution",
    inputLabel: "n = 4 board",
    summary:
      "Row 0=col 0 dead-ends quickly (row 2 has no safe cell after col 2). Backtracking to Row 0=col 1 yields placements [1, 3, 0, 2] with zero attacks.",
    finalAnswer: "[1, 3, 0, 2] (2 total solutions for n=4)",
  },
  practiceQuestions: [
    {
      id: "daa-bt-diag",
      prompt: "When do two queens at (r₁, c₁) and (r₂, c₂) share a diagonal?",
      options: [
        {
          label: "When r₁ + r₂ == c₁ + c₂",
          explanation: "Opposite-side sums do not measure diagonal slope.",
        },
        {
          label: "When |r₁ - r₂| == |c₁ - c₂|",
          explanation:
            "Correct: equal vertical and horizontal separation means slope ±1 (same main or anti-diagonal).",
        },
        {
          label: "Only when r₁ == c₁ and r₂ == c₂",
          explanation: "That checks only the single main diagonal through (0, 0).",
        },
        {
          label: "When r₁ * c₂ == r₂ * c₁",
          explanation: "That tests proportionality from the origin, not chess diagonals.",
        },
      ],
      correctIndex: 1,
    },
    {
      id: "daa-bt-unsat",
      prompt: "Which board sizes below have ZERO valid N-Queens solutions?",
      options: [
        { label: "n = 1 and n = 4", explanation: "n=1 has 1 solution; n=4 has 2 solutions." },
        { label: "n = 2 and n = 3", explanation: "Correct: on 2×2, any queen attacks every other square. On 3×3, a corner or edge queen leaves only two free squares, and those attack each other. A center queen leaves none. So at most two queens fit." },
        { label: "n = 5 only", explanation: "n=5 has 10 valid solutions." },
        { label: "n = 6 only", explanation: "n=6 has 4 valid solutions." },
      ],
      correctIndex: 1,
    },
  ],
};

function findConflicts(
  placements: readonly number[],
  row: number,
  col: number,
): QueenCell[] {
  const conflicts: QueenCell[] = [];
  for (let r = 0; r < row; r += 1) {
    const c = placements[r];
    if (c === col || Math.abs(r - row) === Math.abs(c - col)) {
      conflicts.push({ row: r, col: c });
    }
  }
  return conflicts;
}

/** Exact solver returning total distinct N-Queens solutions (safe for small n). */
export function countNQueensSolutions(n: number): number {
  const safeN = Math.floor(n);
  if (safeN <= 0) return 0;
  let total = 0;
  const cols = new Set<number>();
  const diag1 = new Set<number>();
  const diag2 = new Set<number>();

  function dfs(row: number) {
    if (row === safeN) {
      total += 1;
      return;
    }
    for (let col = 0; col < safeN; col += 1) {
      if (cols.has(col) || diag1.has(row - col) || diag2.has(row + col)) {
        continue;
      }
      cols.add(col);
      diag1.add(row - col);
      diag2.add(row + col);
      dfs(row + 1);
      cols.delete(col);
      diag1.delete(row - col);
      diag2.delete(row + col);
    }
  }

  dfs(0);
  return total;
}

export function isValidNQueensSolution(placements: readonly number[]): boolean {
  const n = placements.length;
  for (let r = 0; r < n; r += 1) {
    const c = placements[r];
    if (!Number.isInteger(c) || c < 0 || c >= n) {
      return false;
    }
    if (findConflicts(placements, r, c).length > 0) {
      return false;
    }
  }
  return true;
}

export const nQueensDefinition: AlgorithmDefinition<
  NQueensInput,
  NQueensState,
  NQueensResult,
  DaaAlgorithmMetadata
> = {
  id: NQUEENS_METADATA.id,
  metadata: NQUEENS_METADATA,
  pseudocode: NQUEENS_PSEUDOCODE,
  run(input) {
    const n = Math.max(1, Math.min(6, Math.floor(input.n)));
    const totalSolutions = countNQueensSolutions(n);
    const placements = Array.from({ length: n }, () => -1);
    const builder = createTraceBuilder<
      NQueensInput,
      NQueensState,
      NQueensResult
    >(NQUEENS_METADATA.id, { n });

    let visitedNodes = 0;
    let prunedBranches = 0;
    let backtracks = 0;

    builder.record({
      kind: "init",
      label: `Start ${n}-Queens search`,
      state: {
        n,
        placements: [...placements],
        testingCell: null,
        conflictCells: [],
        visitedNodes,
        prunedBranches,
        backtracks,
        solved: false,
        impossible: false,
      },
      explanation: {
        everyday: `Try placing ${n} queens on a ${n}×${n} board so none attack each other along a row, column, or diagonal.`,
        exam: `Initialize row-by-row backtracking for n=${n} (${totalSolutions} total distinct solutions exist).`,
      },
      pseudocodeLine: 1,
      highlights: ["default"],
    });

    function solve(row: number): boolean {
      if (row === n) {
        return true;
      }

      for (let col = 0; col < n; col += 1) {
        visitedNodes += 1;
        const conflicts = findConflicts(placements, row, col);

        if (conflicts.length > 0) {
          prunedBranches += 1;
          builder.record({
            kind: "prune",
            label: `Prune (${row}, ${col})`,
            state: {
              n,
              placements: [...placements],
              testingCell: { row, col },
              conflictCells: conflicts,
              visitedNodes,
              prunedBranches,
              backtracks,
              solved: false,
              impossible: false,
            },
            explanation: {
              everyday: `Queen at row ${row}, col ${col} clashes with an earlier queen — skip this branch immediately.`,
              exam: `Conflict at (${row},${col}) with ${conflicts.map((c) => `(${c.row},${c.col})`).join(", ")}; prune subtree.`,
            },
            pseudocodeLine: 4,
            highlights: ["conflict"],
          });
          continue;
        }

        placements[row] = col;
        builder.record({
          kind: "assign",
          label: `Place queen at (${row}, ${col})`,
          state: {
            n,
            placements: [...placements],
            testingCell: { row, col },
            conflictCells: [],
            visitedNodes,
            prunedBranches,
            backtracks,
            solved: false,
            impossible: false,
          },
          explanation: {
            everyday: `Safe! Place a queen at row ${row}, column ${col} and move down to row ${row + 1}.`,
            exam: `No column/diagonal conflict; assign placements[${row}]=${col} and recurse on row=${row + 1}.`,
          },
          pseudocodeLine: 5,
          highlights: ["current"],
        });

        if (solve(row + 1)) {
          return true;
        }

        placements[row] = -1;
        backtracks += 1;
        builder.record({
          kind: "backtrack",
          label: `Backtrack from (${row}, ${col})`,
          state: {
            n,
            placements: [...placements],
            testingCell: { row, col },
            conflictCells: [],
            visitedNodes,
            prunedBranches,
            backtracks,
            solved: false,
            impossible: false,
          },
          explanation: {
            everyday: `Dead end deeper down! Pick up the queen from (${row}, ${col}) and try the next column.`,
            exam: `Undo placements[${row}] = -1 (backtracks=${backtracks}).`,
          },
          pseudocodeLine: 7,
          highlights: ["visited"],
        });
      }

      return false;
    }

    const found = solve(0);
    builder.record({
      kind: "complete",
      label: found ? `Solved (${n}-Queens)` : `No solution for n=${n}`,
      state: {
        n,
        placements: [...placements],
        testingCell: null,
        conflictCells: [],
        visitedNodes,
        prunedBranches,
        backtracks,
        solved: found,
        impossible: !found,
      },
      explanation: {
        everyday: found
          ? `All ${n} queens stand safely with zero attacks! (${totalSolutions} total solutions exist for n=${n}.)`
          : `Every option was exhausted — it is mathematically impossible to place ${n} non-attacking queens on a ${n}×${n} board.`,
        exam: found
          ? `Valid placement [${placements.join(", ")}] verified (nodes=${visitedNodes}, pruned=${prunedBranches}, backtracks=${backtracks}).`
          : `Unsatisfiable for n=${n}: total solutions = 0 (nodes=${visitedNodes}, pruned=${prunedBranches}).`,
      },
      pseudocodeLine: found ? 2 : 8,
      highlights: found ? ["path", "success"] : ["failure"],
      isComplete: true,
    });

    return builder.finish({
      n,
      solution: found ? [...placements] : null,
      totalSolutions,
      visitedNodes,
      prunedBranches,
      backtracks,
    });
  },
};
