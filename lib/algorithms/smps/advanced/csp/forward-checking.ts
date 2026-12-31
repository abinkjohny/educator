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
  { lineNumber: 1, text: "function forwardCheck(assignment, domains, vars):" },
  { lineNumber: 2, text: "if all vars assigned: return assignment", indent: 1 },
  { lineNumber: 3, text: "v = nextUnassignedVar(vars)", indent: 1 },
  { lineNumber: 4, text: "for color in domains[v]:", indent: 1 },
  { lineNumber: 5, text: "assign v=color; prune color from unassigned neighbors", indent: 2 },
  { lineNumber: 6, text: "if any neighbor domain becomes EMPTY: undo & continue", indent: 2 },
  { lineNumber: 7, text: "recurse(); if failed: restore domains & backtrack", indent: 2 },
  { lineNumber: 8, text: "return UNSOLVABLE", indent: 1 },
];

const PYTHON_TEMPLATE = `def forward_checking(vars_list, adj, domains, assignment):
    if len(assignment) == len(vars_list):
        return dict(assignment)
    var = next(v for v in vars_list if v not in assignment)
    for color in list(domains[var]):
        saved = {nb: list(domains[nb]) for nb in adj[var] if nb not in assignment}
        assignment[var] = color
        wipeout = False
        for nb in saved:
            if color in domains[nb]:
                domains[nb].remove(color)
                if not domains[nb]:
                    wipeout = True
                    break
        if not wipeout:
            res = forward_checking(vars_list, adj, domains, assignment)
            if res is not None:
                return res
        del assignment[var]
        for nb, prev in saved.items():
            domains[nb] = prev
    return None
`;

const METADATA: CspMetadata = {
  id: "smps-csp-forward-checking",
  slug: "forward-checking",
  name: "Forward Checking",
  track: "smps",
  tagline: "Immediately erase assigned colors from unassigned neighbors to catch dead ends early.",
  dataStructure: "Assignment stack + dynamic per-variable domain lists",
  everyday: {
    summary:
      "Every time you color a region, cross that color off the sticky notes of all its neighboring blank regions. If any neighbor suddenly has zero colors left, back up immediately instead of wasting steps!",
    analogy:
      "Crossing out placed digits from pencil marks in the same row/column/box of Sudoku right after writing a number.",
  },
  exam: {
    formalDefinition:
      "Backtracking enhanced with 1-step arc look-ahead: assigning X=v deletes v from the domain of every unassigned neighbor Y. If any neighbor's domain becomes empty (wipeout), X=v is rejected immediately.",
    properties: [
      "Strictly prevents exploring branches guaranteed to fail at an immediate neighbor.",
      "Does not propagate reductions beyond 1 hop (unlike full AC-3 / MAC).",
      "Complete and sound on finite CSPs.",
    ],
    commonMistakes: [
      "Forgetting to restore pruned neighbor domains when backtracking.",
      "Confusing Forward Checking (1-hop pruning) with full Arc Consistency (AC-3).",
    ],
    applications: [
      "Fast puzzle solvers, graph coloring, and scheduling engines.",
    ],
  },
  complexity: {
    best: "O(n * d)",
    average: "Fewer backtracks than plain Backtracking",
    worst: "O(d^n)",
    space: "O(n * d)",
    assumptions: "Static variable ordering with neighbor domain snapshots.",
  },
  completeness: { value: true, assumptions: "Finite variables and domains." },
  optimality: { value: "not-applicable", assumptions: "Every valid coloring is equally good, so there is no best one to find." },
  pseudocode: PSEUDOCODE,
  pythonTemplate: PYTHON_TEMPLATE,
  workedExample: {
    title: "Immediate wipeout on K3 (2 colors)",
    inputLabel: "A=R -> B={G}, C={G}; assigning B=G wipes C={}",
    summary:
      "The instant B gets G, Forward Checking crosses G from C, sees C's domain is empty, and rejects B=G without recursing into C!",
    finalAnswer: "Detects unsatisfiability with fewer visited nodes than plain Backtracking.",
  },
  practiceQuestions: [
    {
      id: "fc-q1",
      prompt: "What triggers an immediate domain-wipeout failure in Forward Checking?",
      options: [
        {
          label: "An unassigned neighbor's remaining legal domain becomes empty.",
          explanation:
            "Correct. Zero legal values left means the current partial assignment cannot possibly extend to a solution.",
        },
        {
          label: "Two regions share a border.",
          explanation:
            "Incorrect. Shared borders are normal constraints; wipeout only occurs when a domain shrinks to size 0.",
        },
        {
          label: "A variable starts with 3 colors.",
          explanation:
            "Incorrect. A domain of size 3 has plenty of remaining options.",
        },
      ],
      correctIndex: 0,
    },
  ],
};

function runForwardChecking(input: Readonly<CspInput>) {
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
    prunedVars: string[],
    wipeoutVar: string | null,
    outcome: "running" | "solved" | "unsolvable",
  ): CspState => ({
    activeVar,
    assignments: { ...assignment },
    domains: cloneDomains(domains),
    prunedVars,
    wipeoutVar,
    backtracks,
    checks,
    nodesVisited,
    outcome,
  });

  trace.record({
    kind: "init",
    label: `Init domains (${palette.join(", ")}) for ${vars.length} regions`,
    state: snap(vars[0] ?? null, [], null, "running"),
    explanation: {
      everyday: `Each blank region holds a list of legal colors (${palette.join(", ")}). Every assignment will prune its neighbors.`,
      exam: `Initialize Forward Checking: |V|=${vars.length}, initial domains=${palette.length}.`,
    },
    pseudocodeLine: 1,
    highlights: ["start"],
  });

  function dfs(idx: number): boolean {
    if (idx === vars.length) return true;
    const v = vars[idx];
    for (const color of [...domains[v]]) {
      nodesVisited += 1;
      const saved: Record<string, ColorId[]> = {};
      const pruned: string[] = [];
      assignment[v] = color;
      let wipeout: string | null = null;

      for (const nb of adj[v]) {
        if (assignment[nb] !== undefined) continue;
        checks += 1;
        if (domains[nb].includes(color)) {
          saved[nb] = [...domains[nb]];
          domains[nb] = domains[nb].filter((c) => c !== color);
          pruned.push(nb);
          if (domains[nb].length === 0) {
            wipeout = nb;
            break;
          }
        }
      }

      if (wipeout) {
        trace.record({
          kind: "prune",
          label: `Wipeout! ${v}=${color} empties ${wipeout}`,
          state: snap(v, pruned, wipeout, "running"),
          explanation: {
            everyday: `If we color ${v} ${color}, neighbor ${wipeout} runs out of colors completely! Undo right away.`,
            exam: `Domain wipeout at ${wipeout} after ${v}=${color}; restore neighbor domains.`,
          },
          pseudocodeLine: 6,
          highlights: ["conflict", "failure"],
        });
        delete assignment[v];
        for (const [nb, prev] of Object.entries(saved)) domains[nb] = prev;
        backtracks += 1;
        continue;
      }

      trace.record({
        kind: "assign",
        label:
          pruned.length > 0
            ? `Assign ${v}=${color} (prune ${pruned.join(", ")})`
            : `Assign ${v}=${color}`,
        state: snap(v, pruned, null, "running"),
        explanation: {
          everyday:
            pruned.length > 0
              ? `Color ${v} ${color} and cross ${color} off neighbors: ${pruned.join(", ")}.`
              : `Color ${v} ${color} (no unassigned neighbor held ${color}).`,
          exam: `Assigned ${v}=${color}; pruned ${color} from {${pruned.join(", ")}}.`,
        },
        pseudocodeLine: 5,
        highlights: ["current", "frontier"],
      });

      if (dfs(idx + 1)) return true;

      delete assignment[v];
      for (const [nb, prev] of Object.entries(saved)) domains[nb] = prev;
      backtracks += 1;
      trace.record({
        kind: "backtrack",
        label: `Backtrack ${v} (restore domains)`,
        state: snap(v, Object.keys(saved), null, "running"),
        explanation: {
          everyday: `Dead end further down — undo ${v}=${color} and put back the crossed-out colors.`,
          exam: `Backtrack #${backtracks}: unassign ${v}=${color} and restore saved domains.`,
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
    state: snap(null, [], null, solved ? "solved" : "unsolvable"),
    explanation: {
      everyday: solved
        ? `Solved with ${backtracks} backtracks and ${checks} neighbor checks!`
        : `Proven impossible with ${palette.length} colors.`,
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

export const forwardCheckingCspDefinition: AlgorithmDefinition<
  CspInput,
  CspState,
  CspResult,
  CspMetadata
> = {
  id: METADATA.id,
  metadata: METADATA,
  pseudocode: PSEUDOCODE,
  run: runForwardChecking,
};
