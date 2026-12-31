import {
  buildAdjacency,
  cloneDomains,
  getPalette,
} from "@/lib/algorithms/smps/advanced/csp/maps";
import type {
  ColorId,
  CspInput,
  CspMetadata,
  CspResult,
  CspState,
} from "@/lib/algorithms/smps/advanced/csp/types";
import { createTraceBuilder } from "@/lib/engine/trace";
import type { AlgorithmDefinition, PseudocodeLine } from "@/lib/engine/types";

const PSEUDOCODE: readonly PseudocodeLine[] = [
  { lineNumber: 1, text: "function backtrack(assignment, vars):" },
  { lineNumber: 2, text: "if all vars assigned: return assignment", indent: 1 },
  { lineNumber: 3, text: "v = nextUnassignedVar(vars)", indent: 1 },
  { lineNumber: 4, text: "for color in domain(v):", indent: 1 },
  { lineNumber: 5, text: "if consistent(v=color, assignment):", indent: 2 },
  { lineNumber: 6, text: "assign v=color; recurse()", indent: 3 },
  { lineNumber: 7, text: "if failed: unassign v (backtrack)", indent: 3 },
  { lineNumber: 8, text: "return UNSOLVABLE", indent: 1 },
];

const PYTHON_TEMPLATE = `def backtrack_coloring(vars_list, adj, colors, assignment):
    if len(assignment) == len(vars_list):
        return dict(assignment)
    var = next(v for v in vars_list if v not in assignment)
    for color in colors:
        if all(assignment.get(nb) != color for nb in adj[var]):
            assignment[var] = color
            result = backtrack_coloring(vars_list, adj, colors, assignment)
            if result is not None:
                return result
            del assignment[var]
    return None
`;

const METADATA: CspMetadata = {
  id: "smps-csp-backtracking",
  slug: "backtracking",
  name: "Backtracking Search",
  track: "smps",
  tagline: "Assign regions in fixed order and undo choices whenever a neighbor conflicts.",
  dataStructure: "Recursive assignment stack + adjacency conflict check",
  everyday: {
    summary:
      "Color one region at a time using the first allowed color. If you later reach a region with no safe color left, erase the previous choice and try the next color.",
    analogy:
      "Solving Sudoku with a pencil and eraser without looking ahead at which empty squares are nearly out of options.",
  },
  exam: {
    formalDefinition:
      "Depth-first constraint satisfaction search assigning one unassigned variable per level in fixed static order, checking consistency against already assigned neighbors, and backtracking on dead ends.",
    properties: [
      "Complete and sound on finite CSPs.",
      "Zero look-ahead: discovers conflicts only when reaching the conflicting variable itself.",
      "Worst-case time O(d^n), space O(n).",
    ],
    commonMistakes: [
      "Forgetting to remove failed assignments during backtracking.",
      "Confusing naive Backtracking with Forward Checking (no domain pruning occurs here).",
    ],
    applications: [
      "Register allocation, exam timetabling, map coloring, and Sudoku baselines.",
    ],
  },
  complexity: {
    best: "O(n * d)",
    average: "Exponential (order-dependent)",
    worst: "O(d^n)",
    space: "O(n)",
    assumptions: "n regions, palette size d, static variable ordering.",
  },
  completeness: { value: true, assumptions: "Finite variables and domains." },
  optimality: { value: "not-applicable", assumptions: "Every valid coloring is equally good, so there is no best one to find." },
  pseudocode: PSEUDOCODE,
  pythonTemplate: PYTHON_TEMPLATE,
  workedExample: {
    title: "Triangle UNSAT with 2 colors",
    inputLabel: "K3 ({A, B, C}) with {R, G}",
    summary:
      "Assigns A=R, B=G; C conflicts with both R and G. Backtracks to B (none), A=G, B=R, C fails again -> proves UNSOLVABLE.",
    finalAnswer: "UNSOLVABLE proven after exhausting all branches.",
  },
  practiceQuestions: [
    {
      id: "bt-csp-q1",
      prompt: "When does plain Backtracking detect that assigning A=Red wipes out a neighbor's options?",
      options: [
        {
          label: "Only later when recursion reaches that neighbor and finds every color conflicts.",
          explanation:
            "Correct. Plain Backtracking never trims unassigned variables' domains ahead of time.",
        },
        {
          label: "Immediately at the instant A=Red is assigned.",
          explanation:
            "Incorrect. Immediate neighbor domain pruning is Forward Checking.",
        },
        {
          label: "Never — it returns invalid colorings.",
          explanation:
            "Incorrect. Backtracking checks consistency before accepting assignments and rejects invalid ones.",
        },
      ],
      correctIndex: 0,
    },
  ],
};

function runBacktracking(input: Readonly<CspInput>) {
  const { map, colorCount } = input;
  const palette = getPalette(colorCount);
  const adj = buildAdjacency(map);
  const vars = map.regions.map((r) => r.id);
  const domains: Record<string, ColorId[]> = {};
  for (const v of vars) domains[v] = [...palette];

  const trace = createTraceBuilder<CspInput, CspState, CspResult>(
    METADATA.id,
    input,
  );

  const assignment: Record<string, ColorId> = {};
  let checks = 0;
  let backtracks = 0;
  let nodesVisited = 0;

  const snap = (
    activeVar: string | null,
    wipeoutVar: string | null,
    outcome: "running" | "solved" | "unsolvable",
  ): CspState => ({
    activeVar,
    assignments: { ...assignment },
    domains: cloneDomains(domains),
    prunedVars: [],
    wipeoutVar,
    backtracks,
    checks,
    nodesVisited,
    outcome,
  });

  trace.record({
    kind: "init",
    label: `Init ${map.regions.length} regions with ${palette.length} colors`,
    state: snap(vars[0] ?? null, null, "running"),
    explanation: {
      everyday: `Every region starts blank with ${palette.length} possible colors (${palette.join(", ")}).`,
      exam: `Initialized CSP variables=[${vars.join(", ")}], domain size d=${palette.length}.`,
    },
    pseudocodeLine: 1,
    highlights: ["start"],
  });

  function dfs(idx: number): boolean {
    if (idx === vars.length) return true;
    const v = vars[idx];
    for (const color of palette) {
      nodesVisited += 1;
      let ok = true;
      for (const nb of adj[v]) {
        if (assignment[nb] !== undefined) {
          checks += 1;
          if (assignment[nb] === color) {
            ok = false;
            break;
          }
        }
      }
      if (!ok) {
        trace.record({
          kind: "prune",
          label: `Conflict: ${v}=${color}`,
          state: snap(v, v, "running"),
          explanation: {
            everyday: `Cannot color ${v} ${color} because a neighbor already uses it.`,
            exam: `Consistency check failed for ${v}=${color}; try next domain value.`,
          },
          pseudocodeLine: 5,
          highlights: ["conflict"],
        });
        continue;
      }

      assignment[v] = color;
      trace.record({
        kind: "assign",
        label: `Assign ${v} = ${color}`,
        state: snap(v, null, "running"),
        explanation: {
          everyday: `Color ${v} ${color} — matches no assigned neighbor so far.`,
          exam: `Assigned ${v}=${color}; recurse on next variable.`,
        },
        pseudocodeLine: 6,
        highlights: ["current", "path"],
      });

      if (dfs(idx + 1)) return true;

      delete assignment[v];
      backtracks += 1;
      trace.record({
        kind: "backtrack",
        label: `Backtrack ${v} (undo ${color})`,
        state: snap(v, null, "running"),
        explanation: {
          everyday: `Dead end ahead! Erase ${color} from ${v} and try another color.`,
          exam: `Backtrack #${backtracks}: unassign ${v}=${color}.`,
        },
        pseudocodeLine: 7,
        highlights: ["failure"],
      });
    }
    return false;
  }

  const solved = dfs(0);
  trace.record({
    kind: "complete",
    label: solved ? "Valid coloring found!" : "UNSOLVABLE — no valid coloring",
    state: snap(null, null, solved ? "solved" : "unsolvable"),
    explanation: {
      everyday: solved
        ? `Every region is colored with no touching pair sharing a color (${backtracks} backtracks).`
        : `Exhausted all possibilities — ${map.name} cannot be colored with ${palette.length} colors.`,
      exam: `Result=${solved ? "SOLVED" : "UNSOLVABLE"}, nodes=${nodesVisited}, checks=${checks}, backtracks=${backtracks}.`,
    },
    pseudocodeLine: solved ? 2 : 8,
    highlights: solved ? ["success", "path"] : ["failure"],
    isComplete: true,
  });

  return trace.finish({
    solved,
    assignments: { ...assignment },
    backtracks,
    checks,
    nodesVisited,
  });
}

export const backtrackingCspDefinition: AlgorithmDefinition<
  CspInput,
  CspState,
  CspResult,
  CspMetadata
> = {
  id: METADATA.id,
  metadata: METADATA,
  pseudocode: PSEUDOCODE,
  run: runBacktracking,
};
